import { requireAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import AdminBookingsClient from './AdminBookingsClient';

export const dynamic = 'force-dynamic';

async function getSpaceRequests() {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from('booking_requests')
    .select('*')
    .order('created_at', { ascending: false });

  return data || [];
}

export default async function AdminBookingsPage() {
  await requireAdmin('/admin/bookings');
  const requests = await getSpaceRequests();

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <span className="editorial-label">Host With Us Queue</span>
        <h1 className="editorial-heading" style={{ fontSize: 'var(--text-3xl)', marginTop: '0.25rem' }}>
          Space Request Queue
        </h1>
      </div>

      <AdminBookingsClient initialRequests={requests} />
    </div>
  );
}
