import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { getRazorpayServerClient } from '@/lib/razorpay';
import { isEventExpired } from '@/lib/dates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Online payment is on hold: bookings go through WhatsApp and are settled with
   the team directly. The Razorpay code below is kept intact for when payments
   are switched back on — set PAYMENTS_ENABLED=true to do that, after the event
   panel is wired back to this route. Until then no order is ever opened. */
const PAYMENTS_ENABLED = process.env.PAYMENTS_ENABLED === 'true';

export async function POST(request) {
  if (!PAYMENTS_ENABLED) {
    return NextResponse.json(
      { error: 'Online payment is not available. Please book on WhatsApp.' },
      { status: 503 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 });
  }

  const { eventId, slug, name, email, phone, seats = 1, bookingType = 'event' } = body;
  const cleanName = typeof name === 'string' ? name.trim().slice(0, 120) : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 254) : '';
  const cleanPhone = typeof phone === 'string' ? phone.trim().slice(0, 40) : '';
  const seatCount = Math.max(1, Math.min(10, parseInt(seats, 10) || 1));

  if (!cleanName || !EMAIL_REGEX.test(cleanEmail)) {
    return NextResponse.json(
      { error: 'Name and a valid email address are required to proceed with payment.' },
      { status: 422 },
    );
  }

  const { userId } = await auth();
  const supabase = getSupabaseServerClient();

  // 1. Fetch event server-side to determine true unit price and availability
  let eventData = null;
  let targetEventId = eventId;

  if (supabase) {
    let query = supabase.from('events').select('id, title, slug, price, currency, seats_total, starts_at, status');
    if (targetEventId) {
      query = query.eq('id', targetEventId);
    } else if (slug) {
      query = query.eq('slug', slug);
    }
    const { data: ev, error: evError } = await query.maybeSingle();
    if (!evError && ev) {
      eventData = ev;
      targetEventId = ev.id;
    }
  }

  /* No stand-in event here any more. Three sample slugs used to resolve to a
     hardcoded zero-price record, so an order could be opened against an
     experience that had no row behind it — and nothing downstream could record
     the reservation. Only a real row can be paid for. */
  if (!eventData) {
    return NextResponse.json({ error: 'Experience not found.' }, { status: 404 });
  }

  // Check if event has expired (past its scheduled day)
  if (eventData.starts_at && isEventExpired(eventData.starts_at)) {
    return NextResponse.json(
      { error: 'This experience has concluded and is no longer accepting bookings.' },
      { status: 410 },
    );
  }

  // 2. Check seat availability if tracking capacity
  if (supabase && targetEventId && eventData.seats_total) {
    const { data: resData } = await supabase
      .from('event_reservations')
      .select('seats')
      .eq('event_id', targetEventId)
      .neq('status', 'cancelled');

    const seatsTaken = (resData || []).reduce((sum, r) => sum + (r.seats || 1), 0);
    const seatsRemaining = eventData.seats_total - seatsTaken;

    if (seatsRemaining < seatCount) {
      return NextResponse.json(
        { error: `Only ${Math.max(0, seatsRemaining)} seats remaining for this experience.` },
        { status: 409 },
      );
    }
  }

  // 3. Calculate total amount server-side in INR and Paise (1 INR = 100 Paise)
  const unitPriceINR = Math.max(0, Number(eventData.price) || 0);
  const totalAmountINR = unitPriceINR * seatCount;
  const totalAmountPaise = Math.round(totalAmountINR * 100);

  // If the event is free, inform client to proceed with free reservation
  if (totalAmountINR === 0) {
    return NextResponse.json({
      ok: true,
      isFree: true,
      amount: 0,
      totalAmountINR: 0,
      eventId: targetEventId,
    });
  }

  /* Razorpay will not accept an order under ₹1, so anything between zero and
     that floor is a price someone typed wrong in the admin form. Caught here it
     is a sentence the visitor can act on; sent to the gateway it comes back as
     a failed order and reads like the payment broke. */
  if (totalAmountPaise < 100) {
    return NextResponse.json(
      {
        error:
          'The total for this booking is below the ₹1 minimum for an online payment. Please contact us and we will take this booking directly.',
      },
      { status: 422 },
    );
  }

  // 4. Initialize Razorpay server client
  const razorpay = getRazorpayServerClient();
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;

  if (!razorpay || !keyId) {
    console.error('[payments/create-order] Razorpay is not configured on the server.');
    return NextResponse.json(
      {
        error: 'Razorpay payment gateway is not configured. Please add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.',
      },
      { status: 503 },
    );
  }

  // 5. Create Razorpay order
  const shortReceipt = `rcpt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  let order;
  try {
    order = await razorpay.orders.create({
      amount: totalAmountPaise,
      currency: 'INR',
      receipt: shortReceipt.slice(0, 40),
      notes: {
        eventId: String(targetEventId),
        eventTitle: String(eventData.title || '').slice(0, 100),
        seats: String(seatCount),
        customerName: cleanName,
        customerEmail: cleanEmail,
        bookingType,
      },
    });
  } catch (err) {
    console.error('[payments/create-order] Razorpay order creation failed:', err);

    /* Razorpay answers bad or mismatched keys with a 401. That is the one
       failure here that is ours rather than the gateway's, and it needs saying
       plainly in the log — otherwise "could not initiate payment" sends someone
       looking for an outage when the key pair is simply wrong or is a test key
       being used against live. */
    if (err?.statusCode === 401) {
      console.error(
        '[payments/create-order] Razorpay rejected our credentials — check RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are a matching pair from the same (test or live) mode.',
      );
      return NextResponse.json(
        { error: 'The payment gateway rejected this site’s credentials. Please contact us so we can take your booking directly.' },
        { status: 401 },
      );
    }

    return NextResponse.json(
      { error: err?.error?.description || 'Could not initiate payment with Razorpay.' },
      { status: 500 },
    );
  }

  // 6. Record payment intent in Supabase if backend is available
  if (supabase) {
    const { error: dbError } = await supabase.from('payments').insert({
      user_id: userId || null,
      booking_type: bookingType,
      reference_id: targetEventId && targetEventId.includes('-') && targetEventId.length === 36 ? targetEventId : null,
      razorpay_order_id: order.id,
      amount: totalAmountINR,
      currency: 'INR',
      status: 'created',
      customer_name: cleanName,
      customer_email: cleanEmail,
      customer_phone: cleanPhone || null,
      metadata: {
        eventId: targetEventId,
        eventTitle: eventData.title,
        seats: seatCount,
        unitPrice: unitPriceINR,
      },
    });

    if (dbError) {
      console.warn('[payments/create-order] Could not log payment in database:', dbError.message);
    }
  }

  return NextResponse.json({
    ok: true,
    isFree: false,
    orderId: order.id,
    amount: order.amount, // in paise
    amountINR: totalAmountINR,
    currency: order.currency || 'INR',
    keyId: keyId,
    eventTitle: eventData.title,
    seats: seatCount,
    unitPrice: unitPriceINR,
    customer: {
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
    },
  });
}
