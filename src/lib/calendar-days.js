/**
 * The Our Calendar date rail, built the same way on the server and in the
 * browser.
 *
 * The calendar page is served from cache and regenerated in the background
 * (see app/(site)/whats-happening/page.jsx), so the HTML a visitor receives can
 * have been rendered on an earlier day. The browser rebuilds the rail from its
 * own "today" with these same functions, which keeps the dates current without
 * making every visitor wait for a fresh server render.
 *
 * Plain date arithmetic on 'YYYY-MM-DD' strings at noon UTC — no time zone can
 * move a noon timestamp onto another calendar day.
 */

export const RAIL_DAYS = 14;

export function addDays(iso, days) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function describeDay(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });
  const month = d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
  const day = d.getUTCDate();

  return {
    date: iso,
    num: String(day).padStart(2, '0'),
    weekday,
    full: d.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }),
    /* Matches the homepage's meta format: "Sat / 10 Aug" */
    label: `${weekday} / ${day} ${month}`,
  };
}

export function buildRail(today, length = RAIL_DAYS) {
  return Array.from({ length }, (_, i) => describeDay(addDays(today, i)));
}
