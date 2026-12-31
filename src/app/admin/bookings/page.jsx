import { requireAdmin } from '@/lib/auth';
import { getSupabaseServerClient, queryTimeout } from '@/lib/supabase/server';
import AdminBookingsClient from './AdminBookingsClient';

export const dynamic = 'force-dynamic';

async function getSpaceRequests() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return {
      requests: [],
      dbError: 'Booking database is not configured (Supabase environment variables are missing).',
    };
  }

  const { data, error } = await supabase
    .from('booking_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .abortSignal(queryTimeout());

  if (error) {
    console.error('[admin/bookings] read failed:', error.message);
    return {
      requests: [],
      dbError: 'Could not load space requests from Supabase.',
    };
  }

  return { requests: data || [], dbError: null };
}

export default async function AdminBookingsPage() {
  await requireAdmin('/admin/bookings');
  const { requests, dbError } = await getSpaceRequests();

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <span className="editorial-label">Host With Us Queue</span>
        <h1 className="editorial-heading" style={{ fontSize: 'var(--text-3xl)', marginTop: '0.25rem' }}>
          Space Request Queue
        </h1>
      </div>

      {dbError ? (
        <div className="admin-notice" role="status">
          <span className="admin-notice__title">Database Notice</span>
          {dbError}
        </div>
      ) : null}

      <AdminBookingsClient initialRequests={requests} />
    </div>
  );
}
