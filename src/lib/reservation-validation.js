import { isEventExpired } from './dates.js';
import { isUuid } from './invoice.js';

/**
 * Resolves a single authoritative event row from either `slug` or `eventId`
 * (never falling back to an unverified client-supplied `eventId` when `slug`
 * lookup misses).
 *
 * When both `slug` and `eventId` are supplied, they must refer to the exact
 * same row; otherwise the request is rejected as not found.
 */
export async function resolveEventRow(supabase, { eventId, slug }, columns = 'id, title, slug, starts_at, time_label, price, status') {
  const cleanSlug = typeof slug === 'string' ? slug.trim() : '';
  const cleanEventId = typeof eventId === 'string' ? eventId.trim() : '';

  if (!cleanSlug && !cleanEventId) {
    return { event: null, error: 'Event identifier is required.', status: 400 };
  }

  if (cleanEventId && !isUuid(cleanEventId)) {
    return { event: null, error: 'Invalid event identifier.', status: 400 };
  }

  let query = supabase.from('events').select(columns);
  if (cleanSlug) {
    query = query.eq('slug', cleanSlug);
  } else {
    query = query.eq('id', cleanEventId);
  }

  const { data: ev, error } = await query.maybeSingle();
  if (error) {
    console.error('[events] lookup failed:', error.message);
    return { event: null, error: 'Could not verify the event right now.', status: 503 };
  }

  if (!ev) {
    return { event: null, error: 'Event not found.', status: 404 };
  }

  if (cleanSlug && cleanEventId && ev.id !== cleanEventId) {
    return { event: null, error: 'Event not found.', status: 404 };
  }

  return { event: ev, error: null, status: 200 };
}

/**
 * Pure policy check for whether a resolved event row is eligible for a free RSVP.
 * Enforces published status, non-expired date (Pune IST), and zero price.
 */
export function evaluateFreeReservationEligibility(event) {
  if (!event || !event.id) {
    return { ok: false, status: 404, error: 'Event not found.' };
  }

  if (event.status === 'cancelled') {
    return {
      ok: false,
      status: 410,
      error: 'This experience has been cancelled and is no longer accepting reservations.',
    };
  }

  if (event.status !== 'published') {
    return { ok: false, status: 404, error: 'Event not found.' };
  }

  if (event.starts_at && isEventExpired(event.starts_at)) {
    return {
      ok: false,
      status: 410,
      error: 'This experience has concluded and is no longer accepting reservations.',
    };
  }

  const price = Number(event.price);
  if (!Number.isFinite(price) || price > 0) {
    return {
      ok: false,
      status: 402,
      error: 'This experience is ticketed. Please complete payment to reserve a seat.',
    };
  }

  return { ok: true, status: 200, error: null };
}

/**
 * Pure policy check for whether a resolved event row is open for booking/orders.
 */
export function evaluateEventBookability(event) {
  if (!event || !event.id) {
    return { ok: false, status: 404, error: 'Experience not found.' };
  }

  if (event.status === 'cancelled') {
    return {
      ok: false,
      status: 410,
      error: 'This experience has been cancelled and is no longer accepting bookings.',
    };
  }

  if (event.status !== 'published') {
    return { ok: false, status: 404, error: 'Experience not found.' };
  }

  if (event.starts_at && isEventExpired(event.starts_at)) {
    return {
      ok: false,
      status: 410,
      error: 'This experience has concluded and is no longer accepting bookings.',
    };
  }

  return { ok: true, status: 200, error: null };
}

/**
 * Computes the maximum selectable seats for EventRsvpPanel (capped at 10 and
 * bounded by remaining capacity when capacity is finite).
 */
export function getMaxSelectableSeats(seatsLeft, cap = 10) {
  if (seatsLeft === null || seatsLeft === undefined) return cap;
  const remaining = parseInt(seatsLeft, 10);
  if (Number.isNaN(remaining) || remaining <= 0) return 0;
  return Math.min(cap, remaining);
}
