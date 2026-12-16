import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { getRazorpayServerClient, verifyPaymentSignature } from '@/lib/razorpay';
import { sendEmail, buildPaymentConfirmationEmail } from '@/lib/email';
import { enforceRateLimits, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RATE_WINDOW_MS = 10 * 60 * 1000;

function clampSeats(value) {
  return Math.max(1, Math.min(10, parseInt(value, 10) || 1));
}

/**
 * What was actually ordered — read from the order, never from the request body.
 *
 * A Razorpay signature proves one thing: that this payment id belongs to this
 * order id. It says nothing about how many seats the payer asked for. This
 * route used to take the seat count, the customer and the price out of the
 * JSON body it was handed, which meant a genuine one-seat payment could be
 * posted back with `seats: 10` and the signature would still check out — ten
 * seats booked, ten seats' worth of money recorded, one seat's worth paid.
 *
 * Both sources here are written before the payer ever reaches the checkout
 * modal: our own payments row, and the notes stored on the order at Razorpay.
 * The second is the fallback for the case where the database was unreachable
 * when the order was created.
 */
async function resolveOrderContext(supabase, orderId) {
  if (supabase) {
    const { data } = await supabase
      .from('payments')
      .select('*')
      .eq('razorpay_order_id', orderId)
      .maybeSingle();

    if (data) {
      const meta = data.metadata || {};
      return {
        source: 'payments',
        eventRef: meta.eventId || data.reference_id || null,
        eventTitle: meta.eventTitle || '',
        seats: clampSeats(meta.seats),
        amountINR: Number(data.amount) || 0,
        bookingType: data.booking_type || 'event',
        name: data.customer_name || '',
        email: (data.customer_email || '').toLowerCase(),
        phone: data.customer_phone || '',
        userId: data.user_id || null,
      };
    }
  }

  const razorpay = getRazorpayServerClient();
  if (!razorpay) return null;

  try {
    const order = await razorpay.orders.fetch(orderId);
    const notes = order?.notes || {};
    return {
      source: 'razorpay',
      eventRef: notes.eventId || null,
      eventTitle: notes.eventTitle || '',
      seats: clampSeats(notes.seats),
      /* Razorpay holds the amount in paise. This is the figure the payer was
         actually charged, so it is the one that belongs on the receipt. */
      amountINR: (Number(order?.amount) || 0) / 100,
      bookingType: notes.bookingType || 'event',
      name: notes.customerName || '',
      email: (notes.customerEmail || '').toLowerCase(),
      phone: '',
      userId: null,
    };
  } catch (err) {
    console.error('[payments/verify-payment] Could not fetch the order from Razorpay:', err?.message || err);
    return null;
  }
}

/* The order carries either an event uuid or, for the placeholder listings, a
   slug — resolve whichever it is to a real row. */
async function resolveEventDetails(supabase, eventRef) {
  if (!supabase || !eventRef) return null;

  if (UUID.test(String(eventRef))) {
    const { data } = await supabase
      .from('events')
      .select('id, title, starts_at, time_label')
      .eq('id', eventRef)
      .maybeSingle();
    return data || null;
  }

  const { data } = await supabase
    .from('events')
    .select('id, title, starts_at, time_label')
    .eq('slug', eventRef)
    .maybeSingle();
  return data || null;
}

export async function POST(request) {
  if (process.env.PAYMENTS_ENABLED !== 'true') {
    return NextResponse.json(
      { error: 'Online payment is not available. Please book on WhatsApp.' },
      { status: 503 },
    );
  }

  const clientIp = getClientIp(request);
  const limited = enforceRateLimits([
    { namespace: 'payments:verify:ip', key: clientIp, limit: 15, windowMs: RATE_WINDOW_MS },
  ]);
  if (limited) return limited;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

  // 1. Every field the signature check needs must be present
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json(
      { error: 'Incomplete payment details received from Razorpay.' },
      { status: 400 },
    );
  }

  // 2. Cryptographic signature verification — HMAC-SHA256(order|payment, secret)
  const isValid = verifyPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isValid) {
    console.error(
      `[payments/verify-payment] Invalid signature received for order ${razorpay_order_id} / payment ${razorpay_payment_id}`,
    );
    /* Nothing is written on a mismatch, in either direction. Marking the order
       failed here would let anyone who knows an order id post a bad signature
       and knock a real booking over. */
    return NextResponse.json(
      { error: 'Payment signature verification failed. The transaction may be invalid or tampered.' },
      { status: 400 },
    );
  }

  const { userId } = await auth();
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    console.warn('[payments/verify-payment] Supabase not configured. Payment verified in memory.');
    return NextResponse.json(
      {
        ok: true,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        warning:
          'Payment verified, but the booking could not be recorded because the booking database is unavailable. Please contact us with your payment reference.',
      },
      { status: 200 },
    );
  }

  // 3. What this payment was for, according to the order rather than the caller
  const context = await resolveOrderContext(supabase, razorpay_order_id);

  if (!context) {
    console.error(
      `[payments/verify-payment] Signature is valid for order ${razorpay_order_id} but the order itself could not be read from either the payments table or Razorpay.`,
    );
    return NextResponse.json(
      {
        ok: true,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        warning:
          'Payment received successfully, but we could not match it to a booking. Please contact us with your payment reference and we will confirm your seats.',
      },
      { status: 200 },
    );
  }

  // 4. Mark the payment paid
  const { error: paymentUpdateError } = await supabase
    .from('payments')
    .update({
      razorpay_payment_id,
      razorpay_signature,
      status: 'paid',
      /* payments post-dates the touch_updated_at triggers in 0007 and never got
         one, so this column is maintained by hand here and in the webhook. */
      updated_at: new Date().toISOString(),
    })
    .eq('razorpay_order_id', razorpay_order_id);

  if (paymentUpdateError) {
    console.error('[payments/verify-payment] Could not update the payment record:', paymentUpdateError.message);
  }

  if (context.bookingType !== 'event') {
    return NextResponse.json({
      ok: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      amountPaid: context.amountINR,
    });
  }

  /* 5. Idempotency. The checkout handler can fire twice — a retried request, a
     double-submitted modal — and the webhook may arrive alongside it. One order
     is one reservation, so an order that already has one returns that same
     reservation instead of booking a second set of seats. */
  const { data: existing } = await supabase
    .from('event_reservations')
    .select('id, seats, amount_paid')
    .eq('order_id', razorpay_order_id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({
      ok: true,
      reservationId: existing.id,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      eventTitle: context.eventTitle,
      seats: existing.seats,
      amountPaid: Number(existing.amount_paid) || context.amountINR,
    });
  }

  const eventDetails = await resolveEventDetails(supabase, context.eventRef);
  const targetEventId = eventDetails?.id || null;

  if (!targetEventId) {
    console.error(
      `[payments/verify-payment] Order ${razorpay_order_id} points at event "${context.eventRef}", which no longer resolves to a row.`,
    );
    return NextResponse.json(
      {
        ok: true,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        warning:
          'Payment received successfully, but the experience it was for could not be found. Please contact us with your payment reference.',
      },
      { status: 200 },
    );
  }

  // 6. Atomically confirm the reservation, on the terms the order was placed on
  const { data: rpcData, error: rpcError } = await supabase.rpc('reserve_event_seats', {
    p_event_id: targetEventId,
    p_user_id: context.userId || userId || null,
    p_name: context.name,
    p_email: context.email,
    p_phone: context.phone,
    p_seats: context.seats,
    p_payment_id: razorpay_payment_id,
    p_order_id: razorpay_order_id,
    p_amount_paid: context.amountINR,
    p_payment_status: 'paid',
  });

  if (!rpcError && rpcData && rpcData.ok) {
    // Fire-and-forget confirmation email
    const title = rpcData.event_title || eventDetails?.title || context.eventTitle;
    if (context.email) {
      const { subject, html } = buildPaymentConfirmationEmail({
        name: context.name,
        eventTitle: title,
        startsAt: eventDetails?.starts_at,
        timeLabel: eventDetails?.time_label,
        seats: context.seats,
        amountPaid: context.amountINR,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
      });
      sendEmail({ to: context.email, subject, html }).catch(() => {});
    }

    return NextResponse.json(
      {
        ok: true,
        reservationId: rpcData.reservation_id,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        eventTitle: title,
        seats: context.seats,
        amountPaid: context.amountINR,
      },
      { status: 200 },
    );
  }

  /* Direct insert fallback, for a database still on the pre-0008 version of the
     procedure. It deliberately skips the seat-availability check the procedure
     does: the money has already been taken, so the booking is recorded and the
     overbooking is ours to sort out, rather than the payer's to lose. */
  const { data: directData, error: insertError } = await supabase
    .from('event_reservations')
    .insert({
      event_id: targetEventId,
      user_id: context.userId || userId || null,
      name: context.name,
      email: context.email,
      phone: context.phone,
      seats: context.seats,
      status: 'confirmed',
      payment_id: razorpay_payment_id,
      order_id: razorpay_order_id,
      amount_paid: context.amountINR,
      payment_status: 'paid',
    })
    .select('id')
    .single();

  if (insertError) {
    console.error(
      '[payments/verify-payment] Failed to record reservation after payment:',
      rpcError?.message || rpcData?.error || '',
      insertError.message,
    );
    return NextResponse.json(
      {
        ok: true,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        warning:
          'Payment received successfully, but confirmation record could not be updated. Please contact support.',
      },
      { status: 200 },
    );
  }

  // Fire-and-forget confirmation email (direct insert path)
  if (context.email) {
    const { subject, html } = buildPaymentConfirmationEmail({
      name: context.name,
      eventTitle: eventDetails?.title || context.eventTitle,
      startsAt: eventDetails?.starts_at,
      timeLabel: eventDetails?.time_label,
      seats: context.seats,
      amountPaid: context.amountINR,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
    sendEmail({ to: context.email, subject, html }).catch(() => {});
  }

  return NextResponse.json(
    {
      ok: true,
      reservationId: directData.id,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      eventTitle: context.eventTitle,
      seats: context.seats,
      amountPaid: context.amountINR,
    },
    { status: 200 },
  );
}
