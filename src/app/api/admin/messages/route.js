import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* Mirrors the check constraint on contact_messages.status. Validating here means
   a bad value is a 422 rather than a 500 carrying a Postgres error string. */
const STATUSES = ['new', 'replied', 'closed'];

export async function PUT(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Expected JSON body' }, { status: 400 });
  }

  const { id, status } = body;
  if (!id || !status) {
    return NextResponse.json({ error: 'ID and status are required.' }, { status: 400 });
  }
  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Unrecognised status.' }, { status: 422 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase unavailable' }, { status: 503 });
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .update({ status })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    console.error('[admin/messages] update failed:', error.message);
    return NextResponse.json({ error: 'Could not update the message.' }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: 'Message not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, message: data });
}
