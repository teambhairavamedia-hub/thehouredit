import { requireAdmin } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import AdminEventsClient from './AdminEventsClient';

export const dynamic = 'force-dynamic';

async function getAdminEvents() {
  const supabase = getSupabaseServerClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from('events')
    .select('*, event_reservations(seats, status, payment_status)')
    .order('starts_at', { ascending: false });

  if (!data) return [];

  return data.map((ev) => {
    const reservations = ev.event_reservations || [];
    const active = reservations.filter((r) => r.status !== 'cancelled');
    const seatsTaken = active.reduce((acc, r) => acc + (r.seats || 1), 0);

    /* Counted here so the table can say why Delete is unavailable before the
       admin clicks it — the route refuses either way (see its DELETE handler),
       but a disabled button with a reason beats a rejection after the fact. */
    return {
      ...ev,
      seats_taken: seatsTaken,
      reservations_active: active.length,
      reservations_paid: active.filter((r) => r.payment_status === 'paid').length,
    };
  });
}

export default async function AdminEventsPage() {
  await requireAdmin('/admin/events');
  const events = await getAdminEvents();

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <span className="editorial-label">Our Calendar</span>
        <h1 className="editorial-heading" style={{ fontSize: 'var(--text-3xl)', marginTop: '0.25rem' }}>
          Event Management
        </h1>
      </div>

      <AdminEventsClient initialEvents={events} />
    </div>
  );
}
