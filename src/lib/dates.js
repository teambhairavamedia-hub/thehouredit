export const TIME_ZONE = 'Asia/Kolkata';

/**
 * Returns today's date in Pune timezone (Asia/Kolkata) as 'YYYY-MM-DD'.
 */
export function todayInPune() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const get = (type) => parts.find((p) => p.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * Returns the ISO string of the beginning of today in Pune timezone (00:00:00 IST).
 */
export function startOfTodayInPuneIso() {
  const today = todayInPune();
  // +05:30 offset for IST
  return new Date(`${today}T00:00:00+05:30`).toISOString();
}

/**
 * Returns the 'YYYY-MM-DD' date string for a given timestamp in Pune timezone.
 */
export function getEventDateInPune(isoString) {
  if (!isoString) return todayInPune();
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(isoString));

    const get = (type) => parts.find((p) => p.type === type)?.value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  } catch {
    return String(isoString).slice(0, 10);
  }
}

/**
 * Checks if an event is expired (i.e. its entire event day in Pune has passed).
 * Events scheduled for today remain active until the end of the day.
 */
export function isEventExpired(startsAt) {
  if (!startsAt) return false;
  const today = todayInPune();
  const eventDate = getEventDateInPune(startsAt);
  return eventDate < today;
}
