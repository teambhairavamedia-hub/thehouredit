'use client';

import { useEffect, useState } from 'react';
import { todayInPune } from '@/lib/dates';

/**
 * Today's date in Pune, as the browser sees it.
 *
 * Starts at the date the server rendered with, so the first client render
 * matches the HTML exactly (no hydration mismatch), then corrects itself after
 * mount if that HTML was rendered on an earlier day — which a cached page can
 * be. Components filter past events and rebuild date rails from this value.
 */
export function usePuneToday(serverToday) {
  const [today, setToday] = useState(serverToday);

  useEffect(() => {
    const now = todayInPune();
    if (now !== serverToday) setToday(now);
  }, [serverToday]);

  return today;
}
