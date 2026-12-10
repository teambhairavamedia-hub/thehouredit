import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { puneInputToIso } from '@/lib/dates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* Mirrors the check constraints in 0004_events.sql. Validating here turns a bad
   value into a 422 the admin UI can show, rather than a 500 carrying a raw
   Postgres constraint message. */
const CATEGORIES = ['wellness', 'dance', 'experiences', 'events'];
const STATUSES = ['draft', 'published', 'cancelled'];
/* 0012_event_format.sql — splits Dance and Wellness on Our Calendar. */
const FORMATS = ['regular', 'workshop'];

/* The only columns an admin may write. PUT used to spread the whole body into
   the update, so any key the client sent — id, created_at, anything added to the
   table later — went straight through. */
const WRITABLE = [
  'title',
  'slug',
  'category',
  'category_label',
  'format',
  'starts_at',
  'time_label',
  'duration_minutes',
  'summary',
  'description',
  'image_url',
  'portrait_image_url',
  'badge',
  'seats_total',
  'price',
  'price_note',
  'currency',
  'status',
];

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80';

async function guard() {
  /* isAdmin() rather than requireAdmin(): the latter signals failure by throwing
     Next's notFound(), and catching a framework control-flow error to turn it
     into a 403 also swallows genuine faults — a Clerk outage would read as
     "not an admin". */
  if (await isAdmin()) return null;
  return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
}

async function readJson(request) {
  try {
    return { body: await request.json() };
  } catch {
    return { error: NextResponse.json({ error: 'Expected JSON body' }, { status: 400 }) };
  }
}

function validateEnums({ category, status, format }) {
  if (category !== undefined && !CATEGORIES.includes(category)) {
    return `Category must be one of: ${CATEGORIES.join(', ')}.`;
  }
  if (format !== undefined && !FORMATS.includes(format)) {
    return `Format must be one of: ${FORMATS.join(', ')}.`;
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return `Status must be one of: ${STATUSES.join(', ')}.`;
  }
  return null;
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

  if (!title || !slug || !category || !starts_at) {
    return NextResponse.json({ error: 'Title, slug, category, and date are required.' }, { status: 422 });
  }

  const invalid = validateEnums({ category, status, format });
  if (invalid) return NextResponse.json({ error: invalid }, { status: 422 });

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
    title,
    slug,
    category,
    category_label: category_label || category,
    format,
    starts_at: startsAtIso,
    time_label: time_label || '08:00',
    duration_minutes: parseInt(duration_minutes, 10) || 60,
    summary: summary || '',
    description: description || '',
    image_url: image_url || DEFAULT_IMAGE,
    /* Null, not a default: the rail falls back to image_url itself, and a
       stand-in here would just be the house photo cropped badly. */
    portrait_image_url: portrait_image_url || null,
    badge: badge || '',
    seats_total: seats_total ? parseInt(seats_total, 10) : null,
    price: Math.max(0, parseFloat(price) || 0),
    price_note: price_note || (parseFloat(price) > 0 ? `₹${price}` : 'Free Spot'),
    currency: currency || 'INR',
    status,
  };

  const { data, error } = await supabase.from('events').insert(record).select('*').single();

  if (error) {
    console.error('[admin/events] insert failed:', error.message);
    /* 23505 is the unique violation on events.slug — the one case the admin can
       actually act on, so it is worth naming. */
    if (error.code === '23505') {
      return NextResponse.json({ error: `An event with the slug "${slug}" already exists.` }, { status: 409 });
    }
    return NextResponse.json({ error: 'Could not create the event.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, event: data }, { status: 201 });
}

export async function PUT(request) {
  const denied = await guard();
  if (denied) return denied;

  const { body, error: parseError } = await readJson(request);
  if (parseError) return parseError;

  const { id } = body;
  if (!id) return NextResponse.json({ error: 'Event ID required.' }, { status: 400 });

  const updates = {};
  for (const column of WRITABLE) {
    if (body[column] !== undefined) updates[column] = body[column];
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No writable fields supplied.' }, { status: 422 });
  }

  const invalid = validateEnums(updates);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 422 });

  /* Clearing the image field means "go back to the house image", not "store an
     empty string" — an empty src renders as a broken image on the live event
     page, which is the failure this column keeps producing. */
  if (updates.image_url !== undefined && !String(updates.image_url).trim()) {
    updates.image_url = DEFAULT_IMAGE;
  }

  /* Clearing the upright crop drops back to image_url rather than storing '', so
     the rail keeps rendering something. */
  if (updates.portrait_image_url !== undefined && !String(updates.portrait_image_url).trim()) {
    updates.portrait_image_url = null;
  }

  if (updates.starts_at !== undefined) {
    const startsAtIso = puneInputToIso(updates.starts_at);
    if (!startsAtIso) {
      return NextResponse.json({ error: 'Date is not a valid date.' }, { status: 422 });
    }
    updates.starts_at = startsAtIso;
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: 'Supabase unavailable' }, { status: 503 });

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

  if (!id) return NextResponse.json({ error: 'Event ID required.' }, { status: 400 });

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

  return NextResponse.json({ ok: true });
}
