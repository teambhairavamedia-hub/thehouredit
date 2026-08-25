import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* Mirrors the check constraints in 0004_events.sql. Validating here turns a bad
   value into a 422 the admin UI can show, rather than a 500 carrying a raw
   Postgres constraint message. */
const CATEGORIES = ['wellness', 'dance', 'experiences', 'events'];
const STATUSES = ['draft', 'published', 'cancelled'];

/* The only columns an admin may write. PUT used to spread the whole body into
   the update, so any key the client sent — id, created_at, anything added to the
   table later — went straight through. */
const WRITABLE = [
  'title',
  'slug',
  'category',
  'category_label',
  'starts_at',
  'time_label',
  'duration_minutes',
  'summary',
  'description',
  'image_url',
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

function validateEnums({ category, status }) {
  if (category !== undefined && !CATEGORIES.includes(category)) {
    return `Category must be one of: ${CATEGORIES.join(', ')}.`;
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
    starts_at,
    time_label,
    duration_minutes = 60,
    summary,
    description,
    image_url,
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

  const invalid = validateEnums({ category, status });
  if (invalid) return NextResponse.json({ error: invalid }, { status: 422 });

  const startsAt = new Date(starts_at);
  if (Number.isNaN(startsAt.getTime())) {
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
    starts_at: startsAt.toISOString(),
    time_label: time_label || '08:00',
    duration_minutes: parseInt(duration_minutes, 10) || 60,
    summary: summary || '',
    description: description || '',
    image_url: image_url || DEFAULT_IMAGE,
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

  if (updates.starts_at !== undefined) {
    const startsAt = new Date(updates.starts_at);
    if (Number.isNaN(startsAt.getTime())) {
      return NextResponse.json({ error: 'Date is not a valid date.' }, { status: 422 });
    }
    updates.starts_at = startsAt.toISOString();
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

export async function DELETE(request) {
  const denied = await guard();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'Event ID required.' }, { status: 400 });

  const supabase = getSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: 'Supabase unavailable' }, { status: 503 });

  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) {
    console.error('[admin/events] delete failed:', error.message);
    return NextResponse.json({ error: 'Could not delete the event.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
