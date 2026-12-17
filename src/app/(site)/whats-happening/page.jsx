import SiteHeader from '@/components/SiteHeader';
import PageMasthead from '@/components/PageMasthead';
import PageCta from '@/components/PageCta';
import EventsExplorer from '@/components/EventsExplorer';
import Recommends from '@/components/Recommends';

export const metadata = {
  title: 'Our Calendar - The Hour Edit | Pune',
  description:
    'Experiences, workshops, gatherings and performances happening at The Hour Edit, Pune.',
};

import { getSupabaseServerClient } from '@/lib/supabase/server';
import { todayInPune, startOfTodayInPuneIso, getEventDateInPune, isEventExpired } from '@/lib/dates';
import { RAIL_DAYS, buildRail, describeDay } from '@/lib/calendar-days';
import { whatsappLink } from '@/lib/whatsapp';

/* Served from Vercel's cache and regenerated in the background at most once a
   minute, so no visitor waits on the database. It used to be rendered per
   request, which put every Book click behind a live Supabase round trip.
   Admin edits to events call revalidatePath('/whats-happening') so changes
   appear at once; EventsExplorer and Recommends re-anchor the date rail and drop
   past listings using the browser's own "today", so a page rendered yesterday
   never shows yesterday as today. */
export const revalidate = 60;

/* How many of the scheduled experiences the sidebar rotates through. */
const RECOMMEND_COUNT = 4;

/* A paused or unreachable database must never hang the page: after this the
   query is abandoned and the calendar renders empty, and the next background
   regeneration tries again. */
const QUERY_TIMEOUT_MS = 4000;

async function fetchLiveEvents(today) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  const todayStartIso = startOfTodayInPuneIso();

  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('status', 'published')
    .gte('starts_at', todayStartIso)
    .order('starts_at', { ascending: true })
    .abortSignal(AbortSignal.timeout(QUERY_TIMEOUT_MS));

  if (error) {
    console.error('[whats-happening] events query failed:', error.message);
    return null;
  }

  if (!data || data.length === 0) return null;

  const validEvents = data.filter((item) => !isEventExpired(item.starts_at));
  if (validEvents.length === 0) return null;

  return validEvents.map((item) => {
    const isoDate = getEventDateInPune(item.starts_at);
    return {
      id: item.id,
      slug: item.slug,
      cat: item.category,
      catLabel: item.category_label,
      /* 'regular' until 0012_event_format.sql is applied and an admin marks a
         workshop — the column's own default. */
      format: item.format === 'workshop' ? 'workshop' : 'regular',
      title: item.title,
      time: item.time_label || '10:00',
      copy: item.summary || item.description || '',
      badge: item.badge || '',
      img: item.image_url || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
      /* The Recommends rail is a narrow upright column. Falls back to the 16:9
         file when no upright crop has been uploaded, which is the old behaviour. */
      portrait: item.portrait_image_url || null,
      date: isoDate,
      dateLabel: describeDay(isoDate).label,
    };
  });
}

export default async function WhatsHappeningPage() {
  const today = todayInPune();
  const days = buildRail(today, RAIL_DAYS);
  /* Whatever is actually scheduled, and nothing else. This page used to merge
     three hand-written sample experiences in beneath the live ones, which meant
     the calendar always listed sessions nobody had scheduled and visitors could
     open and try to book. An empty calendar is the honest answer when the table
     is empty — EventsExplorer renders "Nothing scheduled" for it. */
  const events = (await fetchLiveEvents(today)) || [];

  return (
    <>
      <SiteHeader active="whats-happening" />

      <main className="page-main" id="happening">

        <PageMasthead
          label="Our Calendar"
          headline={<>What will you<br /><span className="text-accent">make</span> time for?</>}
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
                <Recommends items={events} limit={RECOMMEND_COUNT} />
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
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          action="Join After Hours &rarr;"
        />

      </main>
    </>
  );
}

