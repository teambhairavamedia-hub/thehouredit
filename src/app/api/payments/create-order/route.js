import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { getRazorpayServerClient, isRazorpayConfigured } from '@/lib/razorpay';
import { isEventExpired } from '@/lib/dates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DEFAULT_EVENTS = {
  'morning-movement': { price: 0, title: 'Morning Movement' },
  'open-studio': { price: 0, title: 'Open Studio' },
  'dance-the-hour': { price: 0, title: 'Dance / The Hour' },
};

export async function POST(request) {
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

  // Fallback defaults if database event is not found
  if (!eventData) {
    const fallback = slug ? DEFAULT_EVENTS[slug] : null;
    if (fallback) {
      eventData = {
        id: targetEventId || slug,
        title: fallback.title,
        price: fallback.price || 0,
        currency: 'INR',
        seats_total: 15,
        status: 'published',
      };
      targetEventId = eventData.id;
    }
  }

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
