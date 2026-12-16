import { requireAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function getAdminOverviewStats() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return {
      pendingRequestsCount: 0,
      newMessagesCount: 0,
      eventsCount: 0,
      reservationsCount: 0,
      recentRequests: [],
      recentReservations: [],
    };
  }

  const { count: pendingRequestsCount } = await supabase
    .from('booking_requests')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'new');

  const { count: newMessagesCount } = await supabase
    .from('contact_messages')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'new');

  const { count: eventsCount } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'published');

  const { count: reservationsCount } = await supabase
    .from('event_reservations')
    .select('*', { count: 'exact', head: true })
    .neq('status', 'cancelled');

  const { data: recentRequests } = await supabase
    .from('booking_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5);

  const { data: recentReservations } = await supabase
    .from('event_reservations')
    .select('*, events(title)')
    .order('created_at', { ascending: false })
    .limit(5);

  return {
    pendingRequestsCount: pendingRequestsCount || 0,
    newMessagesCount: newMessagesCount || 0,
    eventsCount: eventsCount || 0,
    reservationsCount: reservationsCount || 0,
    recentRequests: recentRequests || [],
    recentReservations: recentReservations || [],
  };
}

export default async function AdminOverviewPage() {
  await requireAdmin('/admin');
  const stats = await getAdminOverviewStats();

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <span className="editorial-label">Overview</span>
        <h1 className="editorial-heading" style={{ fontSize: 'var(--text-3xl)', marginTop: '0.25rem' }}>
          Dashboard Overview
        </h1>
      </div>

      <div className="admin-card-grid">
        <div className="admin-stat-card">
          <span className="editorial-label">Space Requests Queue</span>
          <div className="admin-stat-val" style={{ color: 'var(--accent-brand)' }}>
            {stats.pendingRequestsCount}
          </div>
          <span className="text-xs text-muted">Pending review</span>
        </div>

        <div className="admin-stat-card">
          <span className="editorial-label">Unread Messages</span>
          <div className="admin-stat-val" style={{ color: stats.newMessagesCount > 0 ? 'var(--accent-brand)' : undefined }}>
            {stats.newMessagesCount}
          </div>
          <span className="text-xs text-muted">From the contact form</span>
        </div>

        <div className="admin-stat-card">
          <span className="editorial-label">Active Events</span>
          <div className="admin-stat-val">{stats.eventsCount}</div>
          <span className="text-xs text-muted">Published on Our Calendar</span>
        </div>

        <div className="admin-stat-card">
          <span className="editorial-label">Total Reservations</span>
          <div className="admin-stat-val">{stats.reservationsCount}</div>
          <span className="text-xs text-muted">Confirmed Reservations</span>
        </div>
      </div>

      <div className="grid-12" style={{ gap: 'var(--grid-gap)' }}>
        {/* Left: Recent Space Requests */}
        <div className="col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
            <span className="editorial-label">Recent Space Inquiries</span>
            <a href="/admin/bookings" className="editorial-label" style={{ borderBottom: '1px solid currentColor' }}>
              View Queue &rarr;
            </a>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Purpose</th>
                  <th>Name</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentRequests.length > 0 ? (
                  stats.recentRequests.map((req) => (
                    <tr key={req.id}>
                      <td>
                        <strong>{req.purpose}</strong>
                        <div className="text-xs text-muted">{req.timing}</div>
                      </td>
                      <td>
                        {req.name}
                        <div className="text-xs text-muted">{req.email}</div>
                      </td>
                      <td>
                        <span className="editorial-label" style={{ color: req.status === 'new' ? 'var(--accent-brand)' : 'inherit' }}>
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center text-muted" style={{ padding: '2rem' }}>
                      No space requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Recent Reservations */}
        <div className="col-span-6">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
            <span className="editorial-label">Recent Event Reservations</span>
            <a href="/admin/events" className="editorial-label" style={{ borderBottom: '1px solid currentColor' }}>
              Manage Events &rarr;
            </a>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Attendee</th>
                  <th>Seats</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentReservations.length > 0 ? (
                  stats.recentReservations.map((res) => (
                    <tr key={res.id}>
                      <td>
                        <strong>{res.events?.title || 'Event'}</strong>
                      </td>
                      <td>
                        {res.name}
                        <div className="text-xs text-muted">{res.email}</div>
                      </td>
                      <td>
                        <span className="editorial-label">{res.seats}</span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center text-muted" style={{ padding: '2rem' }}>
                      No event reservations yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
