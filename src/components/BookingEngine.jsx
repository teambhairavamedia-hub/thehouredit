'use client';

import { useEffect } from 'react';

/**
 * Mounts the motion engine and then the booking engine, in that order — the
 * booking flow reads `window.TheHourEditMotion` for the shared grid-dissolve
 * language, so the motion module has to be evaluated first.
 */
export default function BookingEngine() {
  useEffect(() => {
    let cancelled = false;

    import('@/lib/animations').then(() => {
      if (cancelled) return;
      import('@/lib/booking-engine');
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
