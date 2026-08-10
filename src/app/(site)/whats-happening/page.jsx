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

import { getSupabaseServerClient } from '@/lib/supabase/server';

function buildEvents(today) {
  return [
    {
      id: 'morning-movement',
      slug: 'morning-movement',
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
      slug: 'open-studio',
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
      slug: 'dance-the-hour',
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

async function fetchLiveEvents(today) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from('events')
    .select('*')
    .eq('status', 'published')
    .order('starts_at', { ascending: true });

  if (!data || data.length === 0) return null;

  return data.map((item) => {
    const isoDate = item.starts_at ? new Date(item.starts_at).toISOString().slice(0, 10) : today;
    return {
      id: item.id,
      slug: item.slug,
      cat: item.category,
      catLabel: item.category_label,
      title: item.title,
      time: item.time_label || '10:00',
      copy: item.summary || item.description || '',
      badge: item.badge || '',
      img: item.image_url || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
      date: isoDate,
      dateLabel: describe(isoDate).label,
    };
  });
}

export default async function WhatsHappeningPage() {
  const today = todayInPune();
  const days = Array.from({ length: RAIL_DAYS }, (_, i) => describe(addDays(today, i)));
  const liveEvents = await fetchLiveEvents(today);
  const fallbackEvents = buildEvents(today);
  const events = liveEvents
    ? [...liveEvents, ...fallbackEvents.filter((b) => !liveEvents.some((l) => l.slug === b.slug))]
    : fallbackEvents;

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

              {/* Left: The Index & Filters (Interactive React Component) */}
              <div className="col-span-8 event-list-col">
                <EventsExplorer days={days} events={events} />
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
                    <img src={events[0]?.img || "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80"} alt="Recommended Experience" className="recommends-image" decoding="async" loading="lazy" />
                  </div>

                  <h3 className="recommends-title mt-md">{events[0]?.title || 'Morning Movement'}</h3>
                  <p className="text-sm mt-sm text-secondary">{events[0]?.copy || 'A quiet start to the day. Gentle flow followed by guided meditation.'}</p>

                  <a href={`/events/${events[0]?.slug || 'morning-movement'}`} className="editorial-label mt-md" style={{ display: 'inline-block', borderBottom: '1px solid var(--text-primary)', color: 'var(--text-primary)' }}>Book Now</a>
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
