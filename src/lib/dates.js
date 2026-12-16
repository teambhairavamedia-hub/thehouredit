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

/**
 * Formats a timestamp as the 'YYYY-MM-DDTHH:MM' string a datetime-local input
 * expects, expressed in Pune wall-clock time.
 *
 * The admin form has to be able to load an existing event back into the picker.
 * Going through the browser's own timezone would show a Pune 1:00 PM session as
 * 7:30 AM to anyone editing from London, and saving would then write that back
 * as the real start.
 */
export function toPuneInputValue(isoString) {
  if (!isoString) return '';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date(isoString));

    const get = (type) => parts.find((p) => p.type === type)?.value;
    return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
  } catch {
    return '';
  }
}

/**
 * Reads a datetime-local value as Pune wall-clock time and returns the ISO
 * instant it names.
 *
 * A datetime-local input yields 'YYYY-MM-DDTHH:MM' with no offset, and `new
 * Date()` resolves that against whatever timezone the process happens to run
 * in. Locally that is IST and looks correct; deployed on a UTC host the same
 * string lands 5.5 hours late, so a 7:00 PM session is stored as half past
 * midnight the next day and drops off the calendar a day early. IST has no DST,
 * so pinning +05:30 is exact rather than an approximation.
 */
export function puneInputToIso(value) {
  if (!value) return null;

  const local = String(value).trim();
  /* Chrome omits seconds, Firefox includes them once the field has been stepped. */
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(:\d{2})?$/.exec(local);
  const stamp = match ? `${match[1]}T${match[2]}${match[3] || ':00'}+05:30` : local;

  const parsed = new Date(stamp);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

/**
 * Formats a timestamp (or YYYY-MM-DD date string) explicitly in Pune IST
 * (`Asia/Kolkata`) so Server Components on UTC hosts and browsers in other
 * timezones always display the exact venue calendar date.
 */
export function formatDateIST(value, options, fallback = '—') {
  if (!value) return fallback;
  const raw = String(value).trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T12:00:00+05:30` : raw;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString('en-GB', {
    ...options,
    timeZone: TIME_ZONE,
  });
}

/** e.g. "Saturday, 10 August 2026" */
export function formatEventLongDateIST(value, fallback = '—') {
  return formatDateIST(
    value,
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
    fallback,
  );
}

/** e.g. "Sat, 10 Aug 2026" */
export function formatEventFullDateIST(value, fallback = 'Scheduled') {
  return formatDateIST(
    value,
    { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
    fallback,
  );
}

/** e.g. "10 Aug" */
export function formatEventShortDateIST(value, fallback = 'Upcoming') {
  return formatDateIST(value, { day: 'numeric', month: 'short' }, fallback);
}

/** e.g. "10 Aug 2026" */
export function formatShortDateWithYearIST(value, fallback = '—') {
  return formatDateIST(
    value,
    { day: 'numeric', month: 'short', year: 'numeric' },
    fallback,
  );
}
