import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { isEventExpired } from '@/lib/dates';
import { sendEmail, buildRsvpConfirmationEmail } from '@/lib/email';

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
  let targetPrice = 0;

  if (slug) {
    const { data: ev } = await supabase
      .from('events')
      .select('id, starts_at, price')
      .eq('slug', slug)
      .maybeSingle();
    if (ev) {
      targetEventId = ev.id;
      targetStartsAt = ev.starts_at;
      targetPrice = Number(ev.price) || 0;
    }
  } else if (targetEventId) {
    const { data: ev } = await supabase
      .from('events')
      .select('id, starts_at, price')
      .eq('id', targetEventId)
      .maybeSingle();
    if (ev) {
      targetStartsAt = ev.starts_at;
      targetPrice = Number(ev.price) || 0;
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

  /* This is the free-RSVP endpoint, and until now it took nobody's word for it
     but its own caller's. The panel only calls it for a zero-price event, but
     the route is public — posting to it directly for a ticketed experience
     booked a seat and never asked for the money. Price is read from the row,
     the same way create-order reads it, and a ticketed event is sent to the
     payment flow. */
  if (targetPrice > 0) {
    return NextResponse.json(
      { error: 'This experience is ticketed. Please complete payment to reserve a seat.' },
      { status: 402 },
    );
  }

  /* 2. Atomic reservation via the stored procedure.

     The payment arguments are passed explicitly even though they all take their
     default. 0008 added a ten-argument reserve_event_seats without dropping the
     six-argument one from 0005, so both live in the database — and a call
     naming only the first six matches both. PostgREST will not guess: it
     answers PGRST203 ("could not choose the best candidate function"), which
     this route reported as a 503 and every free RSVP on the site failed with
     "please try again". Naming all ten leaves exactly one candidate.
     0009 drops the stale overload; this stays regardless, since it costs
     nothing and does not depend on the migration having been run. */
  const { data: rpcData, error: rpcError } = await supabase.rpc('reserve_event_seats', {
    p_event_id: targetEventId,
    p_user_id: userId || null,
    p_name: cleanName,
    p_email: cleanEmail,
    p_phone: cleanPhone,
    p_seats: seatCount,
    p_payment_id: null,
    p_order_id: null,
    p_amount_paid: 0,
    p_payment_status: 'free',
  });

  if (!rpcError && rpcData) {
    if (rpcData.ok === false) {
      const status = rpcData.error === 'sold_out' ? 409 : 400;
      return NextResponse.json({ error: rpcData.error || 'Could not reserve spot.' }, { status });
    }

    // Fire-and-forget RSVP confirmation email
    if (cleanEmail) {
      const { subject, html } = buildRsvpConfirmationEmail({
        name: cleanName, eventTitle: '', seats: seatCount,
      });
      sendEmail({ to: cleanEmail, subject, html }).catch(() => {});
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

  // Fire-and-forget RSVP confirmation email (direct insert path)
  if (cleanEmail) {
    const { subject, html } = buildRsvpConfirmationEmail({
      name: cleanName, eventTitle: '', seats: seatCount,
    });
    sendEmail({ to: cleanEmail, subject, html }).catch(() => {});
  }

  return NextResponse.json({ ok: true, reservationId: directData.id }, { status: 201 });
}
