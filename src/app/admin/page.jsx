import { requireAdmin } from '@/lib/auth';
import { getReservationStatusMeta } from '@/lib/admin-display';
import { getSupabaseServerClient, queryTimeout } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function getAdminOverviewStats() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return {
      dbError: 'Booking database is not configured (Supabase environment variables are missing).',
      pendingRequestsCount: 0,
      newMessagesCount: 0,
      eventsCount: 0,
      reservationsCount: 0,
      recentRequests: [],
      recentReservations: [],
    };
  }

  /* One time limit shared by the six queries below. */
  const signal = queryTimeout();

  const [
    pendingRes,
    messagesRes,
    eventsRes,
    reservationsRes,
    recentReqRes,
    recentResRes,
  ] = await Promise.all([
    supabase
      .from('booking_requests')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'new')
      .abortSignal(signal),
    supabase
      .from('contact_messages')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'new')
      .abortSignal(signal),
    supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
      .abortSignal(signal),
    supabase
      .from('event_reservations')
      .select('*', { count: 'exact', head: true })
      .neq('status', 'cancelled')
      .abortSignal(signal),
    supabase
      .from('booking_requests')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)
      .abortSignal(signal),
    supabase
      .from('event_reservations')
      .select('*, events(title)')
      .order('created_at', { ascending: false })
      .limit(5)
      .abortSignal(signal),
  ]);

  const firstError =
    pendingRes.error ||
    messagesRes.error ||
    eventsRes.error ||
    reservationsRes.error ||
    recentReqRes.error ||
    recentResRes.error;

  if (firstError) {
    console.error('[admin/overview] query failed:', firstError.message);
  }

  return {
    dbError: firstError ? 'Some dashboard metrics could not be loaded from Supabase.' : null,
    pendingRequestsCount: pendingRes.count || 0,
    newMessagesCount: messagesRes.count || 0,
    eventsCount: eventsRes.count || 0,
    reservationsCount: reservationsRes.count || 0,
    recentRequests: recentReqRes.data || [],
    recentReservations: recentResRes.data || [],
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

      {stats.dbError ? (
        <div className="admin-notice" role="status">
          <span className="admin-notice__title">Database Notice</span>
          {stats.dbError}
        </div>
      ) : null}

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
                  stats.recentReservations.map((res) => {
                    const statusMeta = getReservationStatusMeta(res.status);
                    return (
                      <tr key={res.id}>
                        <td>
                          {res.event_id ? (
                            <a
                              href={`/admin/events/${res.event_id}/reservations`}
                              style={{ textDecoration: 'underline' }}
                            >
                              <strong>{res.events?.title || 'Event'}</strong>
                            </a>
                          ) : (
                            <strong>{res.events?.title || 'Event'}</strong>
                          )}
                          <div className={`text-2xs admin-status--${statusMeta.tone}`}>
                            {statusMeta.label}
                          </div>
                        </td>
                        <td>
                          {res.name}
                          <div className="text-xs text-muted">{res.email}</div>
                        </td>
                        <td>
                          <span className="editorial-label">{res.seats}</span>
                        </td>
                      </tr>
                    );
                  })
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
