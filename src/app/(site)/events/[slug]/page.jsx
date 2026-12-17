import { getOptionalUser } from '@/lib/auth';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';
import EventRsvpPanel from '@/components/EventRsvpPanel';
import { notFound } from 'next/navigation';
import { cache } from 'react';

export const dynamic = 'force-dynamic';

import { formatEventLongDateIST, isEventExpired } from '@/lib/dates';

/* Seat counts must be live, so this page stays per-request. A paused or
   unreachable database must still not hang it: each query gives up after this. */
const QUERY_TIMEOUT_MS = 4000;

/* cache(): generateMetadata and the page both ask for the event. Without it
   every visit ran both queries twice. */
const getEvent = cache(async function getEvent(slug) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle()
      .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));

    if (data) {
      // Calculate seats reserved
      const { data: resData, error: resError } = await supabase
        .from('event_reservations')
        .select('seats')
        .eq('event_id', data.id)
        .neq('status', 'cancelled')
        .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));

      /* An unread count must not render as a full house of empty seats (or as
         "Open capacity"): fail the request instead of inventing availability. */
      if (resError) throw new Error(`Seat count unavailable: ${resError.message}`);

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

  /* No row, no page. There used to be three hand-written sample experiences
     here, served for their slugs whether or not anything was scheduled — a full
     event page, with a working RSVP panel, for a session that did not exist.
     A slug with nothing behind it is a 404. */
  return null;
});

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

  const formattedDate = formatEventLongDateIST(event.starts_at);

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

        <section className="page-section" data-animate>
          <div className="container">
            <div className="grid-12">
              
              {/* Left Column: Visual & Editorial Details */}
              <div className="col-span-7">
                {/* No fixed frame here. Event art is usually a poster with the
                    title, times and price set right to its edges, and a 16:9
                    window cropped all of that away. The image sets its own
                    height and nothing is lost. */}
                <div style={{ position: 'relative', overflow: 'hidden', backgroundColor: 'var(--bg-alt)' }}>
                  <img
                    src={event.image_url}
                    alt={event.title}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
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
