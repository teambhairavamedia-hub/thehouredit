import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';
import EventsExplorer from '@/components/EventsExplorer';

export const metadata = {
  title: "What's Happening - The Hour Edit | Pune",
  description:
    'Experiences, workshops, gatherings and performances happening at The Hour Edit, Pune.',
};

/* Rendered per request so the date rail is always today-forward rather than
   frozen at build time. */
export const dynamic = 'force-dynamic';

const TIME_ZONE = 'Asia/Kolkata';
const RAIL_DAYS = 14;

/* Today in the venue's timezone, as a plain YYYY-MM-DD string */
function todayInPune() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const get = (type) => parts.find((p) => p.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function addDays(iso, days) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function describe(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });
  const month = d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
  const day = d.getUTCDate();

  return {
    date: iso,
    num: String(day).padStart(2, '0'),
    weekday,
    full: d.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }),
    /* Matches the homepage's meta format: "Sat / 10 Aug" */
    label: `${weekday} / ${day} ${month}`,
  };
}

/* PLACEHOLDER LISTINGS.
   These are the same three entries the homepage shows, anchored to real
   upcoming dates so the date rail demonstrably filters. They are shaped like
   rows a Supabase `events` table would return — swapping the source later is a
   data change, not a rewrite. */
function buildEvents(today) {
  return [
    {
      id: 'morning-movement',
      offset: 1,
      cat: 'wellness',
      catLabel: 'Wellness',
      title: 'Morning Movement',
      time: '08:00',
      copy: 'A quiet start to the day. Gentle flow followed by guided meditation.',
      badge: 'Limited Seats',
      img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
      timeframe: 'today',
    },
    {
      id: 'open-studio',
      offset: 1,
      cat: 'experiences',
      catLabel: 'Experience',
      title: 'Open Studio',
      time: '11:00',
      copy: 'The space is open for independent work, quiet reading, and coffee.',
      badge: '',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
      timeframe: 'this-week',
    },
    {
      id: 'dance-the-hour',
      offset: 2,
      cat: 'dance',
      catLabel: 'Dance',
      title: 'Dance / The Hour',
      time: '17:00',
      copy: 'Contemporary movement workshop exploring space and time.',
      badge: '',
      img: 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80',
      timeframe: 'coming-soon',
    },
  ].map((event) => {
    const date = addDays(today, event.offset);
    return { ...event, date, dateLabel: describe(date).label };
  });
}

export default function WhatsHappeningPage() {
  const today = todayInPune();
  const days = Array.from({ length: RAIL_DAYS }, (_, i) => describe(addDays(today, i)));
  const events = buildEvents(today);

  return (
    <>
      <SiteHeader active="whats-happening" />

      <main className="page-main" id="happening">

        <PageMasthead
          label="What's Happening"
          headline={<>What will you<br />make time for?</>}
          intro="Experiences, gatherings and moments happening at The Hour Edit. Pick a date, or filter by what you are in the mood for."
          aside={
            <>
              <span className="editorial-label">Hosting something?</span>
              <a href="/host" className="contact-detail__value">Host with us &rarr;</a>
            </>
          }
        />

        <section className="section event-section" id="experiences">
          <div className="container">

            <div className="grid-12 event-layout">

              {/* Left: The Index */}
              <div className="col-span-8 event-list-col">

                {/* Date Rail */}
                <div className="date-rail" role="group" aria-label="Filter by date">
                  <button type="button" className="date-chip" aria-pressed="true" data-date-filter="all">
                    <span className="date-chip__num">All</span>
                    <span className="date-chip__day">Dates</span>
                  </button>
                  {days.map((day) => (
                    <button
                      type="button"
                      key={day.date}
                      className="date-chip"
                      aria-pressed="false"
                      data-date-filter={day.date}
                    >
                      <span className="date-chip__num">{day.num}</span>
                      <span className="date-chip__day">{day.weekday}</span>
                      {events.some(e => e.date === day.date) ? <span className="date-chip__mark" aria-hidden="true" /> : null}
                    </button>
                  ))}
                </div>

                {/* Category Selectors */}
                <div className="event-filters mt-xl">
                  <div className="category-selector">
                    <button className="cat-btn active" data-cat="all">
                      <span className="grid-marker"></span> All
                    </button>
                    <button className="cat-btn" data-cat="wellness">
                      <span className="grid-marker"></span> Wellness
                    </button>
                    <button className="cat-btn" data-cat="dance">
                      <span className="grid-marker"></span> Dance
                    </button>
                    <button className="cat-btn" data-cat="experiences">
                      <span className="grid-marker"></span> Experiences
                    </button>
                    <button className="cat-btn" data-cat="events">
                      <span className="grid-marker"></span> Events
                    </button>
                  </div>

                  {/* Timeframe Selector */}
                  <div className="timeframe-selector mt-lg">
                    <button className="time-btn active">Today</button>
                    <button className="time-btn">This Week</button>
                    <button className="time-btn">Coming Soon</button>
                  </div>
                </div>

                {/* The List */}
                <div className="event-list mt-2xl">

                  {/* Row 1 */}
                  <div className="event-row" data-cat="wellness" data-date={events[0]?.date}>
                    <div className="event-number">
                      <span>01</span>
                      <div className="event-clock" data-cell="0" aria-hidden="true"></div>
                    </div>
                    <div className="event-details">
                      <h3 className="event-title">Morning Movement</h3>
                      <div className="event-meta">
                        <span className="editorial-label">Wellness</span>
                        <span className="editorial-label">{events[0]?.dateLabel}</span>
                        <span className="editorial-label">08:00</span>
                      </div>
                      <div className="event-expanded-content">
                        <p className="text-sm mt-sm">A quiet start to the day. Gentle flow followed by guided meditation.</p>
                        <a href="/booking" className="btn btn-secondary mt-md" style={{ padding: '0.5rem 1rem', fontSize: '0.7rem' }}>Book Experience</a>
                      </div>
                    </div>
                    <div className="event-badges">
                      <span className="editorial-label">Limited Seats</span>
                    </div>
                    <div className="event-image-container">
                      <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80" alt="Morning Movement" className="event-image" />
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="event-row" data-cat="experiences" data-date={events[1]?.date}>
                    <div className="event-number">
                      <span>02</span>
                      <div className="event-clock" data-cell="1" aria-hidden="true"></div>
                    </div>
                    <div className="event-details">
                      <h3 className="event-title">Open Studio</h3>
                      <div className="event-meta">
                        <span className="editorial-label">Experience</span>
                        <span className="editorial-label">{events[1]?.dateLabel}</span>
                        <span className="editorial-label">11:00</span>
                      </div>
                      <div className="event-expanded-content">
                        <p className="text-sm mt-sm">The space is open for independent work, quiet reading, and coffee.</p>
                        <a href="/booking" className="btn btn-secondary mt-md" style={{ padding: '0.5rem 1rem', fontSize: '0.7rem' }}>Reserve Spot</a>
                      </div>
                    </div>
                    <div className="event-badges"></div>
                    <div className="event-image-container">
                      <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80" alt="Open Studio" className="event-image" />
                    </div>
                  </div>

                  {/* Row 3 */}
                  <div className="event-row" data-cat="dance" data-date={events[2]?.date}>
                    <div className="event-number">
                      <span>03</span>
                      <div className="event-clock" data-cell="2" aria-hidden="true"></div>
                    </div>
                    <div className="event-details">
                      <h3 className="event-title">Dance / The Hour</h3>
                      <div className="event-meta">
                        <span className="editorial-label">Dance</span>
                        <span className="editorial-label">{events[2]?.dateLabel}</span>
                        <span className="editorial-label">17:00</span>
                      </div>
                      <div className="event-expanded-content">
                        <p className="text-sm mt-sm">Contemporary movement workshop exploring space and time.</p>
                        <a href="/booking" className="btn btn-secondary mt-md" style={{ padding: '0.5rem 1rem', fontSize: '0.7rem' }}>Book Experience</a>
                      </div>
                    </div>
                    <div className="event-badges"></div>
                    <div className="event-image-container">
                      <img src="https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=800&q=80" alt="Dance" className="event-image" />
                    </div>
                  </div>

                </div>

              </div>

              {/* Right: The Recommends */}
              <div className="col-span-3 col-start-10 recommends-col">

                <div className="recommends-block">
                  <div className="recommends-header">
                    <div className="the-grid the-grid--sm" style={{ display: 'inline-flex', verticalAlign: 'middle' }}>
                      <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                      <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                      <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                      <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                    </div>
                    <span className="editorial-label ml-sm">The Recommends</span>
                  </div>

                  <div className="recommends-image-wrapper mt-md">
                    <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80" alt="Recommended Experience" className="recommends-image" />
                  </div>

                  <h3 className="recommends-title mt-md">Morning Movement</h3>
                  <p className="text-sm mt-sm text-secondary">A quiet start to the day. Gentle flow followed by guided meditation.</p>

                  <a href="/booking" className="editorial-label mt-md" style={{ display: 'inline-block', borderBottom: '1px solid var(--text-primary)', color: 'var(--text-primary)' }}>Book Now</a>
                </div>

              </div>

            </div>

            <p className="contact-note mt-2xl">
              This is everything currently scheduled. The full monthly calendar is
              being built — join After Hours and new experiences reach you first.
            </p>

          </div>
        </section>

        <PageCta
          label="Don't just follow us"
          headline={<>Be first to know<br />what&apos;s coming.</>}
          href="/#after-hours"
          action="Join After Hours &rarr;"
        />

      </main>
    </>
  );
}
