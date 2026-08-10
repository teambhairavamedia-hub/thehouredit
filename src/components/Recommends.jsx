'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The Recommends — a short set of picks that advance one at a time.
 *
 * Every pick is in the DOM at once, stacked in a single grid cell, so changing
 * one for the next is a cross-fade with no layout shift and no height jump as
 * captions of different lengths come and go.
 *
 * Rotation stops whenever the visitor is dealing with it — pointer over the
 * block, keyboard focus inside it, tab in the background — and never starts at
 * all under prefers-reduced-motion. Content that moves on its own has to be
 * stoppable, and the ticks double as manual controls.
 */

const INTERVAL_MS = 6000;

export default function Recommends({ items }) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  /* Resolved after mount: matchMedia is not available while rendering on the
     server, and reading it during render would risk a hydration mismatch. */
  const [autoplay, setAutoplay] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setAutoplay(!query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const count = items?.length || 0;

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

      <div className="recommends-stack mt-md">
        {items.map((item, i) => (
          <article
            className={i === index ? 'recommend is-active' : 'recommend'}
            key={item.id || item.slug || i}
            aria-hidden={i === index ? 'false' : 'true'}
          >
            <div className="recommends-image-wrapper">
              <img
                src={item.img}
                alt=""
                className="recommends-image"
                decoding="async"
                loading={i === 0 ? undefined : 'lazy'}
              />
            </div>

            <h3 className="recommends-title mt-md">{item.title}</h3>
            <p className="text-sm mt-sm text-secondary">{item.copy}</p>

            <a
              href={item.slug ? `/events/${item.slug}` : '/booking'}
              className="editorial-label recommends-action mt-md"
              /* Only the visible pick is in the tab order — the rest are
                 stacked underneath it. */
              tabIndex={i === index ? undefined : -1}
            >
              Book Now
            </a>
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
