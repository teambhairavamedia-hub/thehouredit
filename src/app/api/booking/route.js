import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { sendEmail, buildBookingInquiryEmail } from '@/lib/email';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* Generous but finite — the form has no field that needs more than this, and an
   unbounded body is an invitation to fill the table with junk. */
const LIMITS = {
  purpose: 80,
  timing: 120,
  timeOfDay: 40,
  guests: 60,
  name: 120,
  email: 254,
  phone: 40,
  details: 2000,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value, max) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 });
  }

  const { userId } = await auth();

  const record = {
    user_id: userId || null,
    purpose: clean(body.purpose, LIMITS.purpose),
    timing: clean(body.timing, LIMITS.timing),
    time_of_day: clean(body.timeOfDay, LIMITS.timeOfDay),
    guests: clean(body.guests, LIMITS.guests),
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    phone: clean(body.phone, LIMITS.phone),
    details: clean(body.details, LIMITS.details),
  };

  /* The same three answers the booking flow refuses to continue without */
  if (!record.purpose || !record.name || !EMAIL.test(record.email)) {
    return NextResponse.json(
      { error: 'A purpose, a name and a valid email are required.' },
      { status: 422 },
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    /* No backend wired up — say so plainly rather than returning a success the
       visitor would reasonably read as "my request was received". */
    console.error('[booking] Supabase is not configured; request was not stored.');
    return NextResponse.json(
      { error: 'The booking backend is not configured yet.' },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from('booking_requests')
    .insert(record)
    .select('id')
    .single();

  if (error) {
    console.error('[booking] insert failed:', error.message);
    return NextResponse.json({ error: 'Could not store the request.' }, { status: 500 });
  }

  // Fire-and-forget inquiry acknowledgement email
  if (record.email) {
    const { subject, html } = buildBookingInquiryEmail({
      name: record.name, purpose: record.purpose,
    });
    sendEmail({ to: record.email, subject, html }).catch(() => {});
  }

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}
