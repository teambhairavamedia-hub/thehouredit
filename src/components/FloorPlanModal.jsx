'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';

/**
 * Floor Plan Modal — shows the SVG blueprint and room stats in a themed popup.
 * Triggered from a button in The Space section on the homepage.
 */
export default function FloorPlanModal() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [idx, setIdx] = useState(0);
  const modalRef = useRef(null);

  const scrollModal = (dir) => {
    if (modalRef.current) modalRef.current.scrollBy({ top: dir * 300, behavior: 'smooth' });
  };

  const layouts = [
    { src: '/assets/photos/layout/studio.webp', name: 'Studio' },
    { src: '/assets/photos/layout/studio-dressing-unit-detail.webp', name: 'Dressing Unit Detail' },
    { src: '/assets/photos/layout/studio-reception-elev-a.webp', name: 'Reception Elevation A' },
    { src: '/assets/photos/layout/studio-reception-elev-b.webp', name: 'Reception Elevation B' },
  ];

  const close = useCallback(() => { setOpen(false); setIdx(0); }, []);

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
          <div className="floor-plan-modal" ref={modalRef} onClick={(e) => e.stopPropagation()}>

            {/* Close Button */}
            <button className="floor-plan-modal__close" onClick={close} aria-label="Close floor plan">
              ✕
            </button>

            {/* Header */}
            <div className="floor-plan-modal__head">
              <span className="editorial-label">Plan &amp; Capacity</span>
              <h3 className="floor-plan-modal__title">Floor Plan</h3>
            </div>

            {/* Body: single-image carousel */}
            <div className="floor-plan-modal__body" style={{ position: 'relative' }}>

              <img
                src={layouts[idx].src}
                alt={layouts[idx].name}
                style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '2px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>{layouts[idx].name}</p>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{idx + 1} / {layouts.length}</span>
              </div>

              {/* Arrows */}
              <button
                onClick={() => setIdx((idx - 1 + layouts.length) % layouts.length)}
                aria-label="Previous layout"
                style={{ position: 'absolute', left: '-1rem', top: '50%', transform: 'translateY(-50%)', background: 'var(--surface, #f0efeb)', border: '1px solid var(--border-light, #e0ddd8)', borderRadius: '50%', width: '2.5rem', height: '2.5rem', cursor: 'pointer', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >←</button>
              <button
                onClick={() => setIdx((idx + 1) % layouts.length)}
                aria-label="Next layout"
                style={{ position: 'absolute', right: '-1rem', top: '50%', transform: 'translateY(-50%)', background: 'var(--surface, #f0efeb)', border: '1px solid var(--border-light, #e0ddd8)', borderRadius: '50%', width: '2.5rem', height: '2.5rem', cursor: 'pointer', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >→</button>

            </div>

            {/* Scroll up/down */}
            <button
              onClick={() => scrollModal(-1)}
              aria-label="Scroll up"
              style={{ position: 'sticky', bottom: '4rem', left: '100%', marginRight: '-2rem', background: 'var(--surface, #f0efeb)', border: '1px solid var(--border-light, #e0ddd8)', borderRadius: '50%', width: '2.2rem', height: '2.2rem', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}
            >↑</button>
            <button
              onClick={() => scrollModal(1)}
              aria-label="Scroll down"
              style={{ position: 'sticky', bottom: '1rem', left: '100%', marginRight: '-2rem', background: 'var(--surface, #f0efeb)', border: '1px solid var(--border-light, #e0ddd8)', borderRadius: '50%', width: '2.2rem', height: '2.2rem', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}
            >↓</button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
