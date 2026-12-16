import { requireAdmin } from '@/lib/auth';
import { formatShortDateWithYearIST } from '@/lib/dates';
import { isUuid } from '@/lib/invoice';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

async function getEventReservations(eventId) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return { event: null, reservations: [] };

  /* maybeSingle: an unknown id is a 404 below, not a database error */
  const { data: event } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .maybeSingle();

  if (!event) return { event: null, reservations: [] };

  const { data: reservations } = await supabase
    .from('event_reservations')
    .select('*')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false });

  return { event, reservations: reservations || [] };
}

export default async function EventReservationsPage({ params }) {
  const { id } = await params;
  await requireAdmin(`/admin/events/${id}/reservations`);
  if (!isUuid(id)) notFound();
  const { event, reservations } = await getEventReservations(id);

  if (!event) notFound();

  const totalReservedSeats = reservations
    .filter((r) => r.status !== 'cancelled')
    .reduce((acc, r) => acc + (r.seats || 1), 0);

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <a href="/admin/events" className="editorial-label" style={{ borderBottom: '1px solid currentColor' }}>
          &larr; Back to Events
        </a>
        <h1 className="editorial-heading" style={{ fontSize: 'var(--text-3xl)', marginTop: '0.5rem' }}>
          Attendees for &quot;{event.title}&quot;
        </h1>
        <p className="text-secondary mt-xs">
          {totalReservedSeats} seats reserved out of {event.seats_total || '∞'} total
        </p>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Attendee Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Seats</th>
              <th>Payment</th>
              <th>Reserved On</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length > 0 ? (
              reservations.map((res) => (
                <tr key={res.id}>
                  <td>
                    <strong>{res.name}</strong>
                  </td>
                  <td>{res.email}</td>
                  <td>{res.phone || '—'}</td>
                  <td>
                    <strong>{res.seats}</strong>
                  </td>
                  <td>
                    {res.payment_status === 'paid' ? (
                      <div>
                        <strong style={{ color: 'var(--accent-brand)' }}>Paid ₹{res.amount_paid}</strong>
                        {res.payment_id ? (
                          <div className="text-2xs text-muted" style={{ fontFamily: 'monospace' }}>
                            {res.payment_id}
                          </div>
                        ) : null}
                        {/* Staff can open any receipt — the page checks for the
                            admin allowlist alongside the guest's own ownership. */}
                        <a
                          href={`/account/invoice/${res.id}`}
                          className="text-2xs"
                          style={{ borderBottom: '1px solid currentColor' }}
                        >
                          View receipt
                        </a>
                      </div>
                    ) : (
                      <span className="text-xs text-muted">Free RSVP</span>
                    )}
                  </td>
                  <td>
                    {formatShortDateWithYearIST(res.created_at)}
                  </td>
                  <td>
                    <span className="editorial-label" style={{ color: res.status === 'confirmed' ? 'green' : 'var(--text-muted)' }}>
                      {res.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center text-muted" style={{ padding: '2rem' }}>
                  No reservations yet for this event.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
