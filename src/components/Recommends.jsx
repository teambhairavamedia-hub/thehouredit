'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { usePuneToday } from '@/lib/use-pune-today';
import { eventPath } from '@/lib/routes';

/**
 * The Recommends — a short set of picks that advance one at a time.
 *
 * Every pick is in the DOM at once, stacked in a single grid cell, so changing
 * one for the next is a cross-fade rather than a swap.
 *
 * Images keep whatever shape they were uploaded in — event art is usually a
 * poster, and both cropping it and boxing it inside a fixed frame were wrong.
 * That makes the picks different heights, so the stack is measured against the
 * one on show and eased to it instead of standing at the tallest and leaving
 * the shorter ones sitting above a gap.
 *
 * Rotation stops whenever the visitor is dealing with it — pointer over the
 * block, keyboard focus inside it, tab in the background — and never starts at
 * all under prefers-reduced-motion. Content that moves on its own has to be
 * stoppable, and the ticks double as manual controls.
 */

const INTERVAL_MS = 6000;

export default function Recommends({ items: allItems, limit }) {
  /* The calendar page is served from cache, so drop anything that has passed
     by the browser's own date before taking the first few. Server and first
     client render agree (both use the server's date), so hydration matches. */
  const today = usePuneToday(null);
  const items = useMemo(() => {
    const upcoming = today ? (allItems || []).filter((item) => !item.date || item.date >= today) : allItems || [];
    return limit ? upcoming.slice(0, limit) : upcoming;
  }, [allItems, limit, today]);

  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  /* Resolved after mount: matchMedia is not available while rendering on the
     server, and reading it during render would risk a hydration mismatch. */
  const [autoplay, setAutoplay] = useState(false);
  const timer = useRef(null);
  const stackRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setAutoplay(!query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const count = items.length;

  /* The set can shrink after mount if a pick has passed. */
  if (index >= count && count > 0) setIndex(0);

  useEffect(() => {
    if (!autoplay || held || count < 2) return undefined;

    /* A tab in the background should not burn through the whole set while
       nobody is looking at it. */
    const onVisibility = () => setHeld(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    timer.current = setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, INTERVAL_MS);

    return () => {
      clearInterval(timer.current);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [autoplay, held, count]);

  /* offsetHeight of the visible card, re-read whenever it changes size — which
     covers the image arriving late and the column being resized, both of which
     land after this runs. `align-items: start` on the stack keeps the card
     sized by its content, otherwise it would stretch to the height being set
     here and measure itself in a loop. */
  useEffect(() => {
    const stack = stackRef.current;
    const card = cardRefs.current[index];
    if (!stack || !card) return undefined;

    const sync = () => {
      stack.style.height = `${card.offsetHeight}px`;
    };
    sync();

    const observer = new ResizeObserver(sync);
    observer.observe(card);
    return () => observer.disconnect();
  }, [index, count]);

  if (count === 0) return null;

  return (
    <div
      className="recommends-block"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={() => setHeld(false)}
    >
      <div className="recommends-header">
        <div className="the-grid the-grid--sm" style={{ display: 'inline-flex', verticalAlign: 'middle' }}>
          <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
          <div className="cell"></div><div className="cell"></div><div className="cell"></div>
          <div className="cell"></div><div className="cell"></div><div className="cell"></div>
          <div className="cell"></div><div className="cell"></div><div className="cell"></div>
        </div>
        <span className="editorial-label ml-sm">The Recommends</span>
      </div>

      <div className="recommends-stack mt-md" ref={stackRef}>
        {items.map((item, i) => (
          <article
            className={i === index ? 'recommend is-active' : 'recommend'}
            key={item.id || item.slug || i}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            /* inert takes the whole subtree out of hit-testing, focus and
               find-in-page. The picks are stacked in one grid cell and the last
               one in the DOM paints over the rest, so an inactive card sits on
               top of the visible one — pointer-events alone leaves its links
               reachable by keyboard and by assistive tech. */
            inert={i !== index}
            aria-hidden={i === index ? undefined : 'true'}
          >
            <div className="recommends-image-wrapper">
              <img
                src={item.portrait || item.img}
                alt=""
                className="recommends-image"
                decoding="async"
                loading={i === 0 ? undefined : 'lazy'}
              />
            </div>

            {/* One wrapper so the card can turn into image-beside-text once the
                rail stops being a narrow column and goes full width. */}
            <div className="recommend-body">
              <h3 className="recommends-title">{item.title}</h3>
              {item.copy ? <p className="recommends-copy text-sm mt-sm text-secondary">{item.copy}</p> : null}

              <a
                href={eventPath(item.slug)}
                className="editorial-label recommends-action mt-md"
              >
                Book Now
              </a>
            </div>
          </article>
        ))}
      </div>

      {count > 1 ? (
        <div className="recommends-ticks" role="group" aria-label="Choose a recommendation">
          {items.map((item, i) => (
            <button
              type="button"
              key={item.id || item.slug || i}
              className={i === index ? 'recommends-tick is-active' : 'recommends-tick'}
              aria-label={item.title}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
