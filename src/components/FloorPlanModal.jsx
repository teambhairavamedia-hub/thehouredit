'use client';
import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

/**
 * Floor Plan Modal — shows the SVG blueprint and room stats in a themed popup.
 * Triggered from a button in The Space section on the homepage.
 */
export default function FloorPlanModal() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const close = useCallback(() => setOpen(false), []);

  /* Portal target only exists after hydration */
  useEffect(() => setMounted(true), []);

  /* Close on Escape */
  useEffect(() => {
    if (!open) return;
    const handler = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [open, close]);

  return (
    <>
      {/* Trigger Button */}
      <button
        className="floor-plan-trigger"
        onClick={() => setOpen(true)}
        aria-label="View floor plan and capacity"
      >
        <span className="floor-plan-trigger__icon" aria-hidden="true">⊞</span>
        View Floor Plan
      </button>

      {/* Modal Overlay — portalled to <body> so ancestor transforms
          (GSAP leaves one on the [data-space-anim] wrapper) cannot turn
          position: fixed into a containing-block-relative box. */}
      {open && mounted && createPortal(
        <div className="floor-plan-overlay" onClick={close} role="dialog" aria-modal="true" aria-label="Floor Plan & Capacity">
          <div className="floor-plan-modal" onClick={(e) => e.stopPropagation()}>

            {/* Close Button */}
            <button className="floor-plan-modal__close" onClick={close} aria-label="Close floor plan">
              ✕
            </button>

            {/* Header */}
            <div className="floor-plan-modal__head">
              <span className="editorial-label">Plan &amp; Capacity</span>
              <h3 className="floor-plan-modal__title">The room itself</h3>
            </div>

            {/* Body: 2-column grid */}
            <div className="floor-plan-modal__body">

              {/* Left: SVG Floor Plan */}
              <div className="floor-plan-modal__plan">
                <svg className="room-plan__svg" viewBox="0 0 600 420" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="modalRoomGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="var(--border-light, #e0ddd8)" strokeWidth="0.5" opacity="0.5" />
                    </pattern>
                  </defs>
                  <rect width="600" height="420" fill="url(#modalRoomGrid)" />

                  {/* Main hall outline */}
                  <rect className="room-plan__wall room-plan__wall--main" x="60" y="40" width="340" height="260" rx="2" />
                  <rect className="room-plan__fill" x="61" y="41" width="338" height="258" rx="2" />

                  {/* Stage */}
                  <rect className="room-plan__wall" x="80" y="60" width="120" height="80" rx="1" />
                  <text className="room-plan__label" x="140" y="105">STAGE</text>

                  {/* Main Hall */}
                  <rect className="room-plan__wall room-plan__wall--dashed" x="80" y="160" width="200" height="120" rx="1" />
                  <text className="room-plan__label" x="180" y="225">MAIN HALL</text>

                  {/* Lounge */}
                  <rect className="room-plan__wall" x="300" y="60" width="80" height="100" rx="1" />
                  <text className="room-plan__label" x="340" y="115">LOUNGE</text>

                  {/* Kitchen */}
                  <rect className="room-plan__wall" x="420" y="40" width="140" height="140" rx="2" />
                  <text className="room-plan__label" x="490" y="115">KITCHEN</text>
                  <line className="room-plan__wall" x1="420" y1="130" x2="560" y2="130" />

                  {/* Corridor */}
                  <rect className="room-plan__wall room-plan__wall--dashed" x="420" y="190" width="140" height="40" rx="1" />
                  <text className="room-plan__label room-plan__label--sm" x="490" y="214">CORRIDOR</text>

                  {/* Restrooms */}
                  <rect className="room-plan__wall" x="420" y="240" width="65" height="60" rx="1" />
                  <text className="room-plan__label room-plan__label--sm" x="452" y="275">WC</text>
                  <rect className="room-plan__wall" x="495" y="240" width="65" height="60" rx="1" />
                  <text className="room-plan__label room-plan__label--sm" x="527" y="275">WC</text>

                  {/* Terrace */}
                  <rect className="room-plan__wall room-plan__wall--terrace" x="60" y="320" width="500" height="70" rx="2" />
                  <text className="room-plan__label" x="310" y="360">TERRACE</text>

                  {/* Entry */}
                  <line className="room-plan__entry" x1="395" y1="300" x2="425" y2="300" />
                  <text className="room-plan__label room-plan__label--sm room-plan__label--accent" x="410" y="315">ENTRY</text>

                  {/* Dimensions */}
                  <line className="room-plan__dim" x1="60" y1="405" x2="400" y2="405" />
                  <text className="room-plan__label room-plan__label--dim" x="230" y="418">~ 18 m</text>
                  <line className="room-plan__dim" x1="575" y1="40" x2="575" y2="390" />
                  <text className="room-plan__label room-plan__label--dim" x="585" y="215" transform="rotate(90,585,215)">~ 22 m</text>
                </svg>

                {/* Corner markers — brand grid signature (3 x 4, bottom-left lit) */}
                <div className="room-plan__grid-marker room-plan__grid-marker--tl">
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                </div>
                <div className="room-plan__grid-marker room-plan__grid-marker--br">
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell"></div><div className="cell"></div><div className="cell"></div>
                  <div className="cell active"></div><div className="cell"></div><div className="cell"></div>
                </div>
              </div>

              {/* Right: Stats */}
              <div className="floor-plan-modal__stats">
                <div className="room-stats">
                  <div className="room-stats__item">
                    <span className="room-stats__label">Total Area</span>
                    <span className="room-stats__value">2,400 sq ft</span>
                  </div>
                  <div className="room-stats__item">
                    <span className="room-stats__label">Configurations</span>
                    <span className="room-stats__value">Nine</span>
                  </div>
                  <div className="room-stats__item">
                    <span className="room-stats__label">Capacity</span>
                    <span className="room-stats__value room-stats__value--muted">To be confirmed</span>
                  </div>
                  <div className="room-stats__item">
                    <span className="room-stats__label">Floor</span>
                    <span className="room-stats__value">6th</span>
                  </div>
                  <div className="room-stats__item">
                    <span className="room-stats__label">Location</span>
                    <span className="room-stats__value">Erandwane</span>
                  </div>
                  <div className="room-stats__item room-stats__item--last">
                    <span className="room-stats__label">Ceiling Height</span>
                    <span className="room-stats__value">12 ft</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
