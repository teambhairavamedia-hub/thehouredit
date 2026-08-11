/**
 * Stories From The Hour — one Instagram reel at a time, advanced by scroll.
 *
 * A server component: the reels arrive already resolved (live or placeholder)
 * and the markup ships in the HTML. Motion is added by storyReelSequence() in
 * lib/animations.js, which binds to the data-reel* attributes below — the same
 * arrangement the rest of the homepage uses, so there is no second GSAP
 * instance and nothing to hydrate.
 *
 * Every reel renders both its copy and its media inside one <article>. That is
 * what lets the section degrade to a plain vertical list on mobile and under
 * prefers-reduced-motion: the two-column split is internal to the article, so
 * losing the stacking behaviour loses nothing but the stacking.
 */

function Reel({ reel, index }) {
  const label = String(index + 1).padStart(2, '0');

  return (
    <article className="reel" data-reel aria-label={`Reel ${label}`}>
      {/* Architectural Corner Crop Marks */}
      <span className="reel__corner top-left" aria-hidden="true">+</span>
      <span className="reel__corner top-right" aria-hidden="true">+</span>
      <span className="reel__corner bottom-left" aria-hidden="true">+</span>
      <span className="reel__corner bottom-right" aria-hidden="true">+</span>

      {/* Blueprint Coordinates & Document Tag */}
      <div className="reel__meta-coordinates" aria-hidden="true">
        <span>18.5204° N / 73.8567° E</span>
        <span>SH_0{index + 1}</span>
      </div>

      {/* The copy column is anchored at both ends — label at the top of the
          frame, caption at its foot — so the space between them reads as
          composed rather than as a gap where something failed to load. */}
      <div className="reel__copy">
        <div className="reel__head">
          {reel.kind ? <span className="editorial-label reel__kind">{reel.kind}</span> : null}
          <span className="reel__rule" aria-hidden="true" />
        </div>

        <div className="reel__foot">
          {reel.caption ? <p className="reel__caption">{reel.caption}</p> : null}
          {reel.dateLabel ? <span className="reel__date">{reel.dateLabel}</span> : null}
        </div>
      </div>

      <div className="reel__media">
        <div className="reel__frame">
          {reel.videoUrl ? (
            /* Muted, looping and inline — a reel in an editorial section is
               moving imagery, not something a visitor should have to operate.
               preload="none" keeps four of them off the critical path. */
            <video
              className="reel__asset"
              src={reel.videoUrl}
              poster={reel.posterUrl || undefined}
              preload="none"
              autoPlay
              loop
              muted
              playsInline
            />
          ) : (
            <img
              className="reel__asset"
              src={reel.posterUrl}
              alt=""
              decoding="async"
              loading="lazy"
            />
          )}
        </div>
      </div>
    </article>
  );
}

export default function StoriesReels({ reels, profileUrl }) {
  if (!reels || reels.length === 0) return null;

  const total = String(reels.length).padStart(2, '0');

  return (
    <div className="reels-track" data-reels-track data-story-anim="fade">
      <div className="reels-viewport">

        <div className="reels-stack">
          {reels.map((reel, i) => (
            <Reel reel={reel} index={i} key={reel.id} />
          ))}
        </div>

        <div className="reels-nav">
          {/* Position within the set. Decorative — the reels themselves are
              in the DOM in order and readable without it. */}
          <div className="reels-progress" aria-hidden="true">
            {reels.map((reel) => (
              <span className="reels-progress__tick" data-reel-tick key={reel.id} />
            ))}
          </div>

          <span className="reels-counter" aria-hidden="true">
            <span className="reels-counter__current" data-reel-current>01</span>
            <span className="reels-counter__sep"> / </span>
            <span>{total}</span>
          </span>

          <a
            className="reels-link"
            href={profileUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            View on Instagram &rarr;
          </a>
        </div>

      </div>
    </div>
  );
}
