import { getOptionalUser } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';
import EventRsvpPanel from '@/components/EventRsvpPanel';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

const DEFAULT_EVENTS = {
  'morning-movement': {
    id: 'morning-movement',
    slug: 'morning-movement',
    title: 'Morning Movement',
    category_label: 'Wellness',
    category: 'wellness',
    starts_at: new Date(Date.now() + 86400000).toISOString(),
    time_label: '08:00',
    duration_minutes: 60,
    summary: 'A quiet start to the day. Gentle flow followed by guided meditation.',
    description: 'Join us for an intentional hour of movement and breathwork. Designed for all experience levels in our quiet, natural light filled room in Erandwane.',
    badge: 'Limited Seats',
    price_note: 'Free Spot',
    seats_total: 15,
    image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=80',
  },
  'open-studio': {
    id: 'open-studio',
    slug: 'open-studio',
    title: 'Open Studio',
    category_label: 'Experience',
    category: 'experiences',
    starts_at: new Date(Date.now() + 172800000).toISOString(),
    time_label: '11:00',
    duration_minutes: 120,
    summary: 'The space is open for independent work, quiet reading, and coffee.',
    description: 'Spend an uninterrupted hour or two in our multipurpose space. High speed Wi-Fi, pour-over coffee, and quiet acoustics provided.',
    badge: 'Open Access',
    price_note: 'Free Entry',
    seats_total: 25,
    image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
  },
  'dance-the-hour': {
    id: 'dance-the-hour',
    slug: 'dance-the-hour',
    title: 'Dance / The Hour',
    category_label: 'Dance',
    category: 'dance',
    starts_at: new Date(Date.now() + 259200000).toISOString(),
    time_label: '17:00',
    duration_minutes: 90,
    summary: 'Contemporary movement workshop exploring space and time.',
    description: 'An expressive dance & movement lab led by guest artists. Explore rhythm, weight, and spatial connection in an intimate environment.',
    badge: 'Workshop',
    price_note: 'Free RSVP',
    seats_total: 12,
    image_url: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=1200&q=80',
  },
};

import { isEventExpired } from '@/lib/dates';

async function getEvent(slug) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (data) {
      // Calculate seats reserved
      const { data: resData } = await supabase
        .from('event_reservations')
        .select('seats')
        .eq('event_id', data.id)
        .neq('status', 'cancelled');

      const seatsTaken = (resData || []).reduce((acc, r) => acc + (r.seats || 1), 0);
      const seatsLeft = data.seats_total ? Math.max(0, data.seats_total - seatsTaken) : null;
      const expired = isEventExpired(data.starts_at);

      return {
        ...data,
        seats_left: seatsLeft,
        seats_taken: seatsTaken,
        is_expired: expired,
      };
    }
  }

  /* Placeholder copy shown before the events table is populated. It carries no
     seat count on purpose — "15 seats remaining" against a table that isn't
     tracking anything is invented availability. */
  const fallback = DEFAULT_EVENTS[slug];
  if (fallback) {
    return { ...fallback, seats_left: null, seats_taken: 0, is_expired: false };
  }

  return null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: 'Event Not Found - The Hour Edit' };
  return {
    title: `${event.title} - The Hour Edit | Pune`,
    description: event.summary || event.description,
  };
}

export default async function EventDetailPage({ params }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const user = await getOptionalUser();
  const userDetails = user
    ? {
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || '',
        email: user.emailAddresses[0]?.emailAddress || '',
      }
    : null;

  const startDate = new Date(event.starts_at);
  const formattedDate = startDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <SiteHeader active="whats-happening" />

      <main className="page-main" id="event-detail">
        <div className="container" style={{ paddingBottom: 'var(--space-sm)' }}>
          <a
            href="/whats-happening"
            className="editorial-label"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', borderBottom: '1px solid currentColor', paddingBottom: '0.1rem' }}
          >
            &larr; Back to Our Calendar
          </a>
        </div>

        <PageMasthead
          label={event.category_label || 'Experience'}
          headline={event.title}
          intro={event.summary || event.description}
          aside={
            <>
              <span className="editorial-label">When &amp; Where</span>
              <p className="contact-detail__value" style={{ marginTop: '0.25rem' }}>
                {formattedDate} at {event.time_label}<br />
                The Hour Edit, Erandwane, Pune
              </p>
            </>
          }
        />

        <section className="page-section" data-animate style={{ paddingBottom: 'var(--space-2xl)' }}>
          <div className="container">
            <div className="grid-12">
              
              {/* Left Column: Visual & Editorial Details */}
              <div className="col-span-7">
                <div style={{ position: 'relative', aspectRatio: '16/9', overflow: 'hidden', backgroundColor: 'var(--bg-alt)' }}>
                  <img
                    src={event.image_url}
                    alt={event.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    decoding="async"
                    fetchPriority="high"
                  />
                  {event.badge ? (
                    <span
                      className="editorial-label"
                      style={{
                        position: 'absolute',
                        top: 'var(--space-sm)',
                        left: 'var(--space-sm)',
                        padding: '0.3rem 0.6rem',
                        backgroundColor: 'rgba(240,239,235,0.92)',
                      }}
                    >
                      {event.badge}
                    </span>
                  ) : null}
                </div>

                <div className="mt-xl">
                  <h3 className="editorial-heading" style={{ fontSize: 'var(--text-xl)' }}>About this experience</h3>
                  <p className="mt-md text-secondary" style={{ lineHeight: '1.7', maxWidth: '60ch' }}>
                    {event.description}
                  </p>

                  <div className="spec-grid mt-xl">
                    <div className="spec-item">
                      <span className="editorial-label">Duration</span>
                      <div className="spec-item__value">{event.duration_minutes || 60} mins</div>
                    </div>
                    <div className="spec-item">
                      <span className="editorial-label">Admission</span>
                      <div className="spec-item__value">
                        {Number(event.price) > 0 ? `₹${event.price}` : (event.price_note || 'Free Spot')}
                      </div>
                    </div>
                    <div className="spec-item">
                      <span className="editorial-label">Seat Availability</span>
                      <div className="spec-item__value">
                        {event.seats_left !== null
                          ? event.seats_left > 0
                            ? `${event.seats_left} seats left`
                            : 'Sold Out'
                          : 'Open'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: RSVP Reservation Panel */}
              <div className="col-span-5 col-start-8">
                <EventRsvpPanel
                  event={event}
                  user={userDetails}
                />
              </div>

            </div>
          </div>
        </section>

        <PageCta
          label="Have questions?"
          headline={<>Need custom arrangements<br />for a private group?</>}
          href="/host"
          action="Host With Us &rarr;"
        />
      </main>
    </>
  );
}
