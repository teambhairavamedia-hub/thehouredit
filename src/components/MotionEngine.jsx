'use client';

import { useEffect } from 'react';

/**
 * Mounts the original vanilla motion engine (js/animations.js).
 *
 * The module is pulled in dynamically so it only ever evaluates in the browser —
 * it reads `window` and `document` at load time, exactly as it did when it was a
 * plain <script> tag at the bottom of the page. Module caching means it boots
 * once per page load, which is the lifecycle it was written for.
 */
export default function MotionEngine() {
  useEffect(() => {
    import('@/lib/animations');
  }, []);

  return null;
}
