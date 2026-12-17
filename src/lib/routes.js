/**
 * Where the booking buttons lead, in one place.
 *
 * Header "Book" opens the calendar, where each listing is booked on its own
 * page. Hiring the whole space goes through the booking flow. These are plain
 * paths for plain <a> links — page navigation is a full document load on
 * purpose (see README, "Motion engine").
 */

export const ROUTES = {
  calendar: '/whats-happening',
  spaceBooking: '/booking',
  host: '/host',
};

/** A listing's own page, or the booking flow when it has no slug. */
export function eventPath(slug) {
  return slug ? `/events/${slug}` : ROUTES.spaceBooking;
}
