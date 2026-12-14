/**
 * Canonical space-booking purposes matching Step 1 of `/booking`
 * (`src/app/booking/page.jsx`) and `purposeContext` in `src/lib/booking-engine.js`.
 *
 * Legacy singular/alternative query values (previously emitted by SpaceExplorer
 * or shared links) are mapped cleanly to the matching Step 1 option so deep
 * links always select a real tile and update the contextual visual.
 */

export const CANONICAL_BOOKING_PURPOSES = [
  'Dance',
  'Wellness',
  'Events',
  'Workshops',
  'Photoshoots',
  'Exhibitions',
  'Corporate Meetings',
  'Other',
];

export const LEGACY_PURPOSE_ALIASES = {
  workshop: 'Workshops',
  workshops: 'Workshops',
  photoshoot: 'Photoshoots',
  photoshoots: 'Photoshoots',
  exhibition: 'Exhibitions',
  exhibitions: 'Exhibitions',
  corporate: 'Corporate Meetings',
  'corporate meeting': 'Corporate Meetings',
  'corporate meetings': 'Corporate Meetings',
  celebration: 'Events',
  dinner: 'Events',
  event: 'Events',
  events: 'Events',
  performance: 'Events',
  wedding: 'Events',
  dance: 'Dance',
  wellness: 'Wellness',
  podcast: 'Other',
  other: 'Other',
};

export function normalizeBookingPurpose(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (CANONICAL_BOOKING_PURPOSES.includes(trimmed)) return trimmed;
  return LEGACY_PURPOSE_ALIASES[trimmed.toLowerCase()] || '';
}
