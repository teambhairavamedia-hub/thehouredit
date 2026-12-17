'use client';

import { useMemo, useRef, useState } from 'react';
import { buildRail } from '@/lib/calendar-days';
import { usePuneToday } from '@/lib/use-pune-today';
import { eventPath } from '@/lib/routes';

/**
 * The Our Calendar index: a fortnight of dates plus category filters.
 *
 * Filtering lives in React rather than in the vanilla initEventFilters() used on
 * the homepage — two systems writing to the same rows would fight over inline
 * display styles. The category buttons therefore carry .filter-chip rather than
 * .cat-btn, so the vanilla engine finds nothing to bind on this page.
 *
 * `days` is computed on the server in the venue's timezone. The page is served
 * from cache, so that render may be from an earlier day: once mounted, the rail
 * is rebuilt from the browser's own Pune "today" and anything before it is
 * dropped. The first render uses the server's values, so hydration matches.
 */

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'dance', label: 'Dance' },
  { value: 'events', label: 'Events' },
  { value: 'wellness', label: 'Wellness' },
  { value: 'experiences', label: 'Experiences' },
];

/* Dance and Wellness split into the weekly class and the one-off workshop
   (events.format, 0012_event_format.sql). The row only appears once one of
   them is chosen — progressive disclosure rather than a third row of chips
   that means nothing for the other categories. */
const FORMAT_CATEGORIES = ['dance', 'wellness'];
const FORMATS = [
  { value: 'regular', label: 'Regular' },
  { value: 'workshop', label: 'Workshop' },
];

/* The 12-cell brand mark, one cell lit per row index */
function EventClock({ cell }) {
  return (
    <div className="event-clock" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className={i === cell ? 'is-on' : undefined} />
      ))}
    </div>
  );
}

export default function EventsExplorer({ days: serverDays, events: serverEvents }) {
  const today = usePuneToday(serverDays[0]?.date);
  const days = useMemo(
    () => (serverDays.length > 0 && today !== serverDays[0].date ? buildRail(today, serverDays.length) : serverDays),
    [serverDays, today],
  );
  const events = useMemo(
    () => (today ? serverEvents.filter((event) => event.date >= today) : serverEvents),
    [serverEvents, today],
  );

  const [activeDate, setActiveDate] = useState('all');
  const [activeCat, setActiveCat] = useState('all');
  const [activeFormat, setActiveFormat] = useState('all');
  const [activeTimeframe, setActiveTimeframe] = useState('all');
  const railRef = useRef(null);

  /* All 14 days already sit in the DOM — the rail just doesn't fit them on
     screen at once. The arrows are a second way to move it (a click instead of
     a horizontal swipe/drag), not a way to load more dates. */
  function scrollRail(direction) {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: 'smooth' });
  }

  /* Which days have anything on — drives the accent mark under the date */
  const busyDates = useMemo(
    () => new Set(events.map((event) => event.date)),
    [events],
  );

  const visible = useMemo(
    () =>
      events.filter((event) => {
        const matchesDate = activeDate === 'all' || event.date === activeDate;
        const matchesCat = activeCat === 'all' || event.cat === activeCat;
        const matchesFormat =
          activeFormat === 'all' || !FORMAT_CATEGORIES.includes(activeCat) || event.format === activeFormat;

        let matchesTimeframe = true;
        if (activeTimeframe !== 'all' && days.length > 0) {
          const railStart = days[0].date;
          const endOfWeek = days[6]?.date || railStart;
          
          if (activeTimeframe === 'today') {
            matchesTimeframe = event.date === railStart;
          } else if (activeTimeframe === 'this-week') {
            matchesTimeframe = event.date >= railStart && event.date <= endOfWeek;
          } else if (activeTimeframe === 'coming-soon') {
            matchesTimeframe = event.date > endOfWeek;
          }
        }

        return matchesDate && matchesCat && matchesFormat && matchesTimeframe;
      }),
    [events, activeDate, activeCat, activeFormat, activeTimeframe, days],
  );

  return (
    <>
      {/* ================================================================
           Date rail
           ================================================================ */}
      <div className="date-rail-wrap">
        <button
          type="button"
          className="date-rail__prev"
          aria-label="See earlier dates"
          onClick={() => scrollRail(-1)}
        >
          &larr;
        </button>

        <div className="date-rail" role="group" aria-label="Filter by date" ref={railRef}>
          <button
            type="button"
            className="date-chip"
            aria-pressed={activeDate === 'all'}
            onClick={() => setActiveDate('all')}
          >
            <span className="date-chip__num">All</span>
            <span className="date-chip__day">Dates</span>
          </button>

          {days.map((day) => {
            const isBusy = busyDates.has(day.date);
            return (
              <button
                type="button"
                key={day.date}
                className={isBusy ? 'date-chip' : 'date-chip date-chip--empty'}
                aria-pressed={activeDate === day.date}
                aria-label={`${day.full}${isBusy ? '' : ' - nothing scheduled'}`}
                onClick={() => setActiveDate(day.date)}
              >
                <span className="date-chip__num">{day.num}</span>
                <span className="date-chip__day">{day.weekday}</span>
                {isBusy ? <span className="date-chip__mark" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="date-rail__next"
          aria-label="See later dates"
          onClick={() => scrollRail(1)}
        >
          &rarr;
        </button>
      </div>

      {/* ================================================================
           Category filters
           ================================================================ */}
      <div className="filter-chip-row mt-xl" role="group" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat.value}
            className="filter-chip"
            aria-pressed={activeCat === cat.value}
            onClick={() => {
              setActiveCat(cat.value);
              /* A format picked under Dance means nothing under Wellness. */
              setActiveFormat('all');
            }}
          >
            <span className="filter-chip__marker" aria-hidden="true" />
            {cat.label}
          </button>
        ))}
      </div>

      {/* ================================================================
           Format filters — Dance and Wellness only
           ================================================================ */}
      {FORMAT_CATEGORIES.includes(activeCat) ? (
        <div
          className="filter-chip-row filter-chip-row--sub mt-md"
          role="group"
          aria-label={`Filter ${activeCat} by format`}
        >
          {[{ value: 'all', label: `All ${CATEGORIES.find((c) => c.value === activeCat)?.label}` }, ...FORMATS].map((fmt) => (
            <button
              type="button"
              key={fmt.value}
              className="filter-chip filter-chip--sm"
              aria-pressed={activeFormat === fmt.value}
              onClick={() => setActiveFormat(fmt.value)}
            >
              <span className="filter-chip__marker" aria-hidden="true" />
              {fmt.label}
            </button>
          ))}
        </div>
      ) : null}

      {/* ================================================================
           Timeframe filters
           ================================================================ */}
      <div className="filter-chip-row mt-md" role="group" aria-label="Filter by timeframe">
        {[
          { value: 'all', label: 'All Dates' },
          { value: 'today', label: 'Today' },
          { value: 'this-week', label: 'This Week' },
          { value: 'coming-soon', label: 'Coming Soon' }
        ].map((time) => (
          <button
            type="button"
            key={time.value}
            className="filter-chip filter-chip--sm"
            aria-pressed={activeTimeframe === time.value}
            onClick={() => setActiveTimeframe(time.value)}
          >
            <span className="filter-chip__marker" aria-hidden="true" />
            {time.label}
          </button>
        ))}
      </div>

      {/* ================================================================
           The list
           ================================================================ */}
      <div className="event-list mt-2xl" aria-live="polite">
        {visible.map((event, i) => (
          <div className="event-row" data-cat={event.cat} key={event.id}>
            <div className="event-number">
              <span>{String(i + 1).padStart(2, '0')}</span>
              <EventClock cell={i % 12} />
            </div>
            <div className="event-details">
              <h3 className="event-title">{event.title}</h3>
              <div className="event-meta">
                <span className="editorial-label">
                  {event.catLabel}
                  {FORMAT_CATEGORIES.includes(event.cat) && event.format === 'workshop' ? ' Workshop' : ''}
                </span>
                <span className="editorial-label">{event.dateLabel}</span>
                <span className="editorial-label">{event.time}</span>
              </div>
              <div className="event-expanded-content">
                <p className="mt-sm">{event.copy}</p>
                <a
                  href={eventPath(event.slug)}
                  className="btn btn-secondary mt-md"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.7rem' }}
                >
                  Book Experience
                </a>
              </div>
            </div>
            <div className="event-badges">
              {event.badge ? <span className="editorial-label">{event.badge}</span> : null}
            </div>
            <div className="event-image-container">
              <img src={event.img} alt={event.title} className="event-image" decoding="async" loading="lazy" />
            </div>
          </div>
        ))}

        {visible.length === 0 ? (
          <div className="events-empty">
            <span className="editorial-label">Nothing scheduled</span>
            <p className="mt-sm">
              Nothing on for that combination yet. Try another date, or join After
              Hours and new experiences reach you first.
            </p>
          </div>
        ) : null}
      </div>
    </>
  );
}
