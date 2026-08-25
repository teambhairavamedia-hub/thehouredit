import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { verifyPaymentSignature } from '@/lib/razorpay';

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

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    eventId,
    slug,
    name,
    email,
    phone,
    seats = 1,
    bookingType = 'event',
  } = body;

  const cleanName = typeof name === 'string' ? name.trim().slice(0, 120) : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 254) : '';
  const cleanPhone = typeof phone === 'string' ? phone.trim().slice(0, 40) : '';
  const seatCount = Math.max(1, Math.min(10, parseInt(seats, 10) || 1));

  // 1. Verify that Razorpay payment signature and required IDs are present
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json(
      { error: 'Incomplete payment details received from Razorpay.' },
      { status: 400 },
    );
  }

  // 2. Cryptographic signature verification
  const isValid = verifyPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isValid) {
    console.error(
      `[payments/verify-payment] Invalid signature received for order ${razorpay_order_id} / payment ${razorpay_payment_id}`,
    );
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
        reservationId: `temp_${razorpay_payment_id.slice(-8)}`,
      },
      { status: 200 },
    );
  }

  // 3. Resolve target event ID
  let targetEventId = eventId;
  let eventPrice = 0;

  if (!targetEventId && slug) {
    const { data: ev } = await supabase
      .from('events')
      .select('id, price')
      .eq('slug', slug)
      .maybeSingle();
    if (ev) {
      targetEventId = ev.id;
      eventPrice = Number(ev.price) || 0;
    }
  } else if (targetEventId) {
    const { data: ev } = await supabase
      .from('events')
      .select('id, price')
      .eq('id', targetEventId)
      .maybeSingle();
    if (ev) {
      eventPrice = Number(ev.price) || 0;
    }
  }

  const totalAmountPaid = eventPrice * seatCount;

  // 4. Update the payment record in Supabase
  await supabase
    .from('payments')
    .update({
      razorpay_payment_id,
      razorpay_signature,
      status: 'paid',
      updated_at: new Date().toISOString(),
    })
    .eq('razorpay_order_id', razorpay_order_id);

  // 5. If booking an experience / event, atomically confirm reservation
  if (bookingType === 'event' && targetEventId) {
    const { data: rpcData, error: rpcError } = await supabase.rpc('reserve_event_seats', {
      p_event_id: targetEventId,
      p_user_id: userId || null,
      p_name: cleanName,
      p_email: cleanEmail,
      p_phone: cleanPhone,
      p_seats: seatCount,
      p_payment_id: razorpay_payment_id,
      p_order_id: razorpay_order_id,
      p_amount_paid: totalAmountPaid,
      p_payment_status: 'paid',
    });

    if (!rpcError && rpcData && rpcData.ok) {
      return NextResponse.json(
        {
          ok: true,
          reservationId: rpcData.reservation_id,
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id,
          eventTitle: rpcData.event_title,
          seats: seatCount,
          amountPaid: totalAmountPaid,
        },
        { status: 200 },
      );
    }

    // Direct insert fallback if rpc function is not upgraded with payment parameters yet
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
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id,
        amount_paid: totalAmountPaid,
        payment_status: 'paid',
      })
      .select('id')
      .single();

    if (insertError) {
      console.error('[payments/verify-payment] Failed to record reservation after payment:', insertError.message);
      return NextResponse.json(
        {
          ok: true,
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id,
          warning: 'Payment received successfully, but confirmation record could not be updated. Please contact support.',
        },
        { status: 200 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        reservationId: directData.id,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        seats: seatCount,
        amountPaid: totalAmountPaid,
      },
      { status: 200 },
    );
  }

  return NextResponse.json({
    ok: true,
    paymentId: razorpay_payment_id,
    orderId: razorpay_order_id,
  });
}
