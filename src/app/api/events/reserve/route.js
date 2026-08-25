import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { isEventExpired } from '@/lib/dates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 });
  }

  const { eventId, slug, name, email, phone, seats = 1 } = body;
  const cleanName = typeof name === 'string' ? name.trim().slice(0, 120) : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 254) : '';
  const cleanPhone = typeof phone === 'string' ? phone.trim().slice(0, 40) : '';
  const seatCount = Math.max(1, Math.min(10, parseInt(seats, 10) || 1));

  if (!cleanName || !EMAIL_REGEX.test(cleanEmail)) {
    return NextResponse.json({ error: 'Name and a valid email address are required.' }, { status: 422 });
  }

  const { userId } = await auth();
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    /* Nothing is stored without a backend, so confirming a seat here would be a
       lie the visitor acts on. Fail loudly instead — same contract as
       /api/booking. */
    console.error('[events/reserve] Supabase is not configured; reservation was not stored.');
    return NextResponse.json(
      { error: 'Reservations are not available yet. Please get in touch and we will hold your spot.' },
      { status: 503 },
    );
  }

  // 1. Resolve event ID and check expiry
  let targetEventId = eventId;
  let targetStartsAt = null;

  if (slug) {
    const { data: ev } = await supabase
      .from('events')
      .select('id, starts_at')
      .eq('slug', slug)
      .maybeSingle();
    if (ev) {
      targetEventId = ev.id;
      targetStartsAt = ev.starts_at;
    }
  } else if (targetEventId) {
    const { data: ev } = await supabase
      .from('events')
      .select('id, starts_at')
      .eq('id', targetEventId)
      .maybeSingle();
    if (ev) {
      targetStartsAt = ev.starts_at;
    }
  }

  if (!targetEventId) {
    return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
  }

  if (targetStartsAt && isEventExpired(targetStartsAt)) {
    return NextResponse.json(
      { error: 'This experience has concluded and is no longer accepting reservations.' },
      { status: 410 },
    );
  }

  // 2. Attempt atomic reservation via stored procedure
  const { data: rpcData, error: rpcError } = await supabase.rpc('reserve_event_seats', {
    p_event_id: targetEventId,
    p_user_id: userId || null,
    p_name: cleanName,
    p_email: cleanEmail,
    p_phone: cleanPhone,
    p_seats: seatCount,
  });

  if (!rpcError && rpcData) {
    if (rpcData.ok === false) {
      const status = rpcData.error === 'sold_out' ? 409 : 400;
      return NextResponse.json({ error: rpcData.error || 'Could not reserve spot.' }, { status });
    }
    return NextResponse.json({ ok: true, reservationId: rpcData.reservation_id }, { status: 201 });
  }

  /* The direct insert below performs no capacity check — only the stored
     procedure holds the row lock that makes overbooking impossible. So it is
     reserved strictly for the case it was written for: the procedure not
     existing yet (PostgREST reports a missing function as PGRST202). Falling
     back on *any* rpc error, as this used to, meant a transient database blip
     silently sold seats past capacity. */
  const procedureMissing = rpcError?.code === 'PGRST202';

  if (!procedureMissing) {
    console.error('[events/reserve] reserve_event_seats failed:', rpcError?.message);
    return NextResponse.json(
      { error: 'Could not reserve your spot just now. Please try again.' },
      { status: 503 },
    );
  }

  console.warn(
    '[events/reserve] reserve_event_seats is missing — inserting without a capacity check. Apply supabase/migrations/0005_event_reservations.sql.',
  );

  const { data: directData, error: insertError } = await supabase
    .from('event_reservations')
    .insert({
      event_id: targetEventId,
      user_id: userId || null,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      seats: seatCount,
      status: 'confirmed',
    })
    .select('id')
    .single();

  if (insertError) {
    if (insertError.code === '23505') {
      return NextResponse.json({ error: 'You have already reserved a spot for this event.' }, { status: 409 });
    }
    console.error('[events/reserve] Insert error:', insertError.message);
    return NextResponse.json({ error: 'Could not store reservation.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, reservationId: directData.id }, { status: 201 });
}
