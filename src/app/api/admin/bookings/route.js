import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/* Mirrors the check constraint in 0001_booking_requests.sql */
const STATUSES = ['new', 'contacted', 'confirmed', 'closed'];

export async function PUT(request) {
  /* isAdmin() rather than requireAdmin(): the latter signals failure by throwing
     Next's notFound(), and catching a framework control-flow error to turn it
     into a 403 also swallows genuine faults. */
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

  /* updated_at is maintained by a trigger as of 0007, so it is not set here. */
  const { data, error } = await supabase
    .from('booking_requests')
    .update({ status })
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    console.error('[admin/bookings] update failed:', error.message);
    return NextResponse.json({ error: 'Could not update the request.' }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: 'Request not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, request: data });
}
