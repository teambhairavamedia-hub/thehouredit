import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { enforceRateLimits, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const RATE_WINDOW_MS = 10 * 60 * 1000;

/* Same reasoning as the booking route: generous but finite, so an unbounded body
   cannot fill the table with junk. */
const LIMITS = {
  name: 120,
  email: 254,
  phone: 40,
  message: 4000,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value, max) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

export async function POST(request) {
  const clientIp = getClientIp(request);
  const ipLimited = enforceRateLimits([
    { namespace: 'contact:ip', key: clientIp, limit: 5, windowMs: RATE_WINDOW_MS },
  ]);
  if (ipLimited) return ipLimited;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 });
  }

  const record = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email),
    phone: clean(body.phone, LIMITS.phone),
    message: clean(body.message, LIMITS.message),
  };

  /* The same three the form insists on */
  if (!record.name || !EMAIL.test(record.email) || !record.message) {
    return NextResponse.json(
      { error: 'A name, a valid email and a message are required.' },
      { status: 422 },
    );
  }

  const emailLimited = enforceRateLimits([
    { namespace: 'contact:email', key: record.email.toLowerCase(), limit: 3, windowMs: RATE_WINDOW_MS },
  ]);
  if (emailLimited) return emailLimited;

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    /* No backend wired up — say so plainly rather than returning a success the
       visitor would reasonably read as "my message was received". */
    console.error('[contact] Supabase is not configured; message was not stored.');
    return NextResponse.json(
      { error: 'The contact backend is not configured yet.' },
      { status: 503 },
    );
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .insert(record)
    .select('id')
    .single();

  if (error) {
    console.error('[contact] insert failed:', error.message);
    return NextResponse.json({ error: 'Could not store the message.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}
