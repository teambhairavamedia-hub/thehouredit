import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { puneInputToIso } from '@/lib/dates';
import { isUuid } from '@/lib/invoice';
import {
  DEFAULT_EVENT_IMAGE,
  FORMAT_CATEGORIES,
  buildAdminEventUpdate,
  parseDurationMinutes,
  parsePrice,
  parseSeatsTotal,
  validateEventEnums,
} from '@/lib/admin-event-validation';
import { ROUTES } from '@/lib/routes';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function guard() {
  const { response } = await requireAdminApi();
  return response;
}

async function readJson(request) {
  try {
    return { body: await request.json() };
  } catch {
    return { error: NextResponse.json({ error: 'Expected JSON body' }, { status: 400 }) };
  }
}

/* Our Calendar is served from cache (revalidate = 60 in its page). Throw that
   copy away on every successful change so staff see their edit at once instead
   of up to a minute later. */
function refreshCalendar() {
  try {
    revalidatePath(ROUTES.calendar);
  } catch (err) {
    console.error('[admin/events] calendar revalidation failed:', err?.message);
  }
}

export async function POST(request) {
  const denied = await guard();
  if (denied) return denied;

  const { body, error: parseError } = await readJson(request);
  if (parseError) return parseError;

  const {
    title,
    slug,
    category,
    category_label,
    format = 'regular',
    starts_at,
    time_label,
    duration_minutes = 60,
    summary,
    description,
    image_url,
    portrait_image_url,
    badge,
    seats_total,
    price = 0,
    price_note = 'Free Spot',
    currency = 'INR',
    status = 'published',
  } = body;

  const cleanTitle = typeof title === 'string' ? title.trim() : '';
  const cleanSlug = typeof slug === 'string' ? slug.trim().toLowerCase() : '';

  if (!cleanTitle || !cleanSlug || !category || !starts_at) {
    return NextResponse.json({ error: 'Title, slug, category, and date are required.' }, { status: 422 });
  }

  if (!SLUG_REGEX.test(cleanSlug)) {
    return NextResponse.json(
      { error: 'URL slug must contain only lowercase letters, numbers, and hyphens.' },
      { status: 422 },
    );
  }

  const invalid = validateEventEnums({ category, status, format });
  if (invalid) return NextResponse.json({ error: invalid }, { status: 422 });

  const seatsParsed = parseSeatsTotal(seats_total);
  if (!seatsParsed.ok) return NextResponse.json({ error: seatsParsed.error }, { status: 422 });

  const priceParsed = parsePrice(price);
  if (!priceParsed.ok) return NextResponse.json({ error: priceParsed.error }, { status: 422 });

  const durationParsed = parseDurationMinutes(duration_minutes);
  if (!durationParsed.ok) return NextResponse.json({ error: durationParsed.error }, { status: 422 });

  /* The admin form sends a datetime-local string with no offset. Reading it as
     Pune wall-clock time rather than server-local keeps a 7:00 PM session at
     7:00 PM once this is deployed to a UTC host. */
  const startsAtIso = puneInputToIso(starts_at);
  if (!startsAtIso) {
    return NextResponse.json({ error: 'Date is not a valid date.' }, { status: 422 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase server client unavailable.' }, { status: 503 });
  }

  const record = {
    title: cleanTitle,
    slug: cleanSlug,
    category,
    category_label: category_label || category,
    format: FORMAT_CATEGORIES.includes(category) ? format : 'regular',
    starts_at: startsAtIso,
    time_label: time_label || '08:00',
    duration_minutes: durationParsed.value,
    summary: summary || '',
    description: description || '',
    image_url: (typeof image_url === 'string' && image_url.trim()) ? image_url.trim() : DEFAULT_EVENT_IMAGE,
    /* Null, not a default: the rail falls back to image_url itself, and a
       stand-in here would just be the house photo cropped badly. */
    portrait_image_url: (typeof portrait_image_url === 'string' && portrait_image_url.trim()) ? portrait_image_url.trim() : null,
    badge: badge || '',
    seats_total: seatsParsed.value,
    price: priceParsed.value,
    price_note: price_note || (priceParsed.value > 0 ? `₹${priceParsed.value}` : 'Free Spot'),
    currency: currency || 'INR',
    status,
  };

  const { data, error } = await supabase.from('events').insert(record).select('*').single();

  if (error) {
    console.error('[admin/events] insert failed:', error.message);
    /* 23505 is the unique violation on events.slug — the one case the admin can
       actually act on, so it is worth naming. */
    if (error.code === '23505') {
      return NextResponse.json({ error: `An event with the slug "${cleanSlug}" already exists.` }, { status: 409 });
    }
    return NextResponse.json({ error: 'Could not create the event.' }, { status: 500 });
  }

  refreshCalendar();
  return NextResponse.json({ ok: true, event: data }, { status: 201 });
}

export async function PUT(request) {
  const denied = await guard();
  if (denied) return denied;

  const { body, error: parseError } = await readJson(request);
  if (parseError) return parseError;

  const { id } = body;
  if (!id || !isUuid(id)) {
    return NextResponse.json({ error: 'Valid event ID required.' }, { status: 400 });
  }

  const built = buildAdminEventUpdate(body);
  if (!built.ok) {
    return NextResponse.json({ error: built.error }, { status: built.status });
  }

  const { updates } = built;

  const supabase = getSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: 'Supabase unavailable' }, { status: 503 });

  /* Never let an edit shrink total seats below the seats already held by
     active attendees. */
  if (updates.seats_total !== undefined && updates.seats_total !== null) {
    const { data: activeRes, error: resError } = await supabase
      .from('event_reservations')
      .select('seats')
      .eq('event_id', id)
      .neq('status', 'cancelled');

    if (resError) {
      console.error('[admin/events] could not verify current bookings before capacity update:', resError.message);
      return NextResponse.json(
        { error: 'Could not verify existing bookings before updating capacity.' },
        { status: 500 },
      );
    }

    const seatsTaken = (activeRes || []).reduce((sum, r) => sum + (r.seats || 1), 0);
    if (updates.seats_total < seatsTaken) {
      return NextResponse.json(
        { error: `Total seats cannot be set below the ${seatsTaken} seats already reserved.` },
        { status: 409 },
      );
    }
  }

  /* updated_at is maintained by a trigger as of 0007, so it is not set here. */
  const { data, error } = await supabase
    .from('events')
    .update(updates)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    console.error('[admin/events] update failed:', error.message);
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Another event already uses that slug.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Could not update the event.' }, { status: 500 });
  }

  if (!data) return NextResponse.json({ error: 'Event not found.' }, { status: 404 });

  refreshCalendar();
  return NextResponse.json({ ok: true, event: data });
}

/* event_reservations.event_id is ON DELETE CASCADE, so deleting an event takes
   its attendees with it — including paid ones, whose reservation row is the
   record behind a receipt the guest has already been shown. Nothing about that
   is recoverable from the admin table, so the delete is refused while people
   are still attached to the event.

   Cancelling (status = 'cancelled') is the operation the admin actually wants:
   it takes the event off the calendar and leaves the money trail intact. */
export async function DELETE(request) {
  const denied = await guard();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const force = searchParams.get('force') === '1';

  if (!id || !isUuid(id)) {
    return NextResponse.json({ error: 'Valid event ID required.' }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: 'Supabase unavailable' }, { status: 503 });

  const { data: holds, error: holdsError } = await supabase
    .from('event_reservations')
    .select('id, status, payment_status')
    .eq('event_id', id);

  /* Fail closed: if we cannot tell whether anyone is booked, we do not delete. */
  if (holdsError) {
    console.error('[admin/events] could not read reservations before delete:', holdsError.message);
    return NextResponse.json(
      { error: 'Could not check this event for existing reservations, so it was not deleted.' },
      { status: 500 },
    );
  }

  const active = (holds || []).filter((r) => r.status !== 'cancelled');
  const paid = active.filter((r) => r.payment_status === 'paid');

  if (paid.length > 0) {
    return NextResponse.json(
      {
        error: `${paid.length} paid ${paid.length === 1 ? 'reservation' : 'reservations'} exist for this event, and each one has a receipt behind it. Cancel the event instead — deleting it would erase those payment records.`,
        reservations: active.length,
        paid: paid.length,
      },
      { status: 409 },
    );
  }

  if (active.length > 0 && !force) {
    return NextResponse.json(
      {
        error: `${active.length} ${active.length === 1 ? 'person has' : 'people have'} RSVP'd to this event. Cancel it instead, or confirm again to delete the event and their RSVPs.`,
        reservations: active.length,
        paid: 0,
        confirmable: true,
      },
      { status: 409 },
    );
  }

  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) {
    console.error('[admin/events] delete failed:', error.message);
    return NextResponse.json({ error: 'Could not delete the event.' }, { status: 500 });
  }

  refreshCalendar();
  return NextResponse.json({ ok: true });
}
