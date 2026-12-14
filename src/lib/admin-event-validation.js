import { puneInputToIso } from './dates.js';

export const EVENT_CATEGORIES = ['wellness', 'dance', 'experiences', 'events'];
export const EVENT_STATUSES = ['draft', 'published', 'cancelled'];
export const EVENT_FORMATS = ['regular', 'workshop'];
export const FORMAT_CATEGORIES = ['dance', 'wellness'];

export const DEFAULT_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80';

export const WRITABLE_EVENT_COLUMNS = [
  'title',
  'slug',
  'category',
  'category_label',
  'format',
  'starts_at',
  'time_label',
  'duration_minutes',
  'summary',
  'description',
  'image_url',
  'portrait_image_url',
  'badge',
  'seats_total',
  'price',
  'price_note',
  'currency',
  'status',
];

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateEventEnums({ category, status, format }) {
  if (category !== undefined && !EVENT_CATEGORIES.includes(category)) {
    return `Category must be one of: ${EVENT_CATEGORIES.join(', ')}.`;
  }
  if (format !== undefined && !EVENT_FORMATS.includes(format)) {
    return `Format must be one of: ${EVENT_FORMATS.join(', ')}.`;
  }
  if (status !== undefined && !EVENT_STATUSES.includes(status)) {
    return `Status must be one of: ${EVENT_STATUSES.join(', ')}.`;
  }
  return null;
}

/**
 * Normalises `seats_total`:
 * - empty string or null -> null (unlimited capacity)
 * - positive whole integer -> integer
 * - anything else (0, negative, decimal, non-numeric) -> validation error
 */
export function parseSeatsTotal(raw) {
  if (raw === null || raw === '') {
    return { ok: true, value: null };
  }
  if (typeof raw === 'string' && raw.trim() === '') {
    return { ok: true, value: null };
  }

  const num = Number(raw);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 1) {
    return {
      ok: false,
      error: 'Total seats must be a positive whole number, or left blank for unlimited seating.',
    };
  }
  return { ok: true, value: num };
}

export function parsePrice(raw) {
  if (raw === null || raw === '') {
    return { ok: true, value: 0 };
  }
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) {
    return { ok: false, error: 'Price must be zero or a positive number.' };
  }
  return { ok: true, value: Math.round(num * 100) / 100 };
}

export function parseDurationMinutes(raw) {
  if (raw === null || raw === '') {
    return { ok: true, value: 60 };
  }
  const num = Number(raw);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 1 || num > 24 * 60) {
    return { ok: false, error: 'Duration must be a whole number between 1 and 1440 minutes.' };
  }
  return { ok: true, value: num };
}

/**
 * Validates and normalises a PUT update payload for `/api/admin/events`.
 * Returns `{ ok: true, updates }` or `{ ok: false, status, error }`.
 */
export function buildAdminEventUpdate(body) {
  const updates = {};
  for (const column of WRITABLE_EVENT_COLUMNS) {
    if (body[column] !== undefined) updates[column] = body[column];
  }

  if (Object.keys(updates).length === 0) {
    return { ok: false, status: 422, error: 'No writable fields supplied.' };
  }

  const invalidEnum = validateEventEnums(updates);
  if (invalidEnum) {
    return { ok: false, status: 422, error: invalidEnum };
  }

  if (updates.title !== undefined) {
    const cleanTitle = String(updates.title || '').trim();
    if (!cleanTitle) {
      return { ok: false, status: 422, error: 'Event title cannot be empty.' };
    }
    updates.title = cleanTitle;
  }

  if (updates.slug !== undefined) {
    const cleanSlug = String(updates.slug || '').trim().toLowerCase();
    if (!cleanSlug || !SLUG_REGEX.test(cleanSlug)) {
      return {
        ok: false,
        status: 422,
        error: 'URL slug must contain only lowercase letters, numbers, and hyphens.',
      };
    }
    updates.slug = cleanSlug;
  }

  if (updates.category !== undefined && !FORMAT_CATEGORIES.includes(updates.category)) {
    updates.format = 'regular';
  }

  if (updates.seats_total !== undefined) {
    const seats = parseSeatsTotal(updates.seats_total);
    if (!seats.ok) {
      return { ok: false, status: 422, error: seats.error };
    }
    updates.seats_total = seats.value;
  }

  if (updates.price !== undefined) {
    const parsedPrice = parsePrice(updates.price);
    if (!parsedPrice.ok) {
      return { ok: false, status: 422, error: parsedPrice.error };
    }
    updates.price = parsedPrice.value;
  }

  if (updates.duration_minutes !== undefined) {
    const parsedDuration = parseDurationMinutes(updates.duration_minutes);
    if (!parsedDuration.ok) {
      return { ok: false, status: 422, error: parsedDuration.error };
    }
    updates.duration_minutes = parsedDuration.value;
  }

  if (updates.image_url !== undefined && !String(updates.image_url || '').trim()) {
    updates.image_url = DEFAULT_EVENT_IMAGE;
  }

  if (updates.portrait_image_url !== undefined && !String(updates.portrait_image_url || '').trim()) {
    updates.portrait_image_url = null;
  }

  if (updates.starts_at !== undefined) {
    const startsAtIso = puneInputToIso(updates.starts_at);
    if (!startsAtIso) {
      return { ok: false, status: 422, error: 'Date is not a valid date.' };
    }
    updates.starts_at = startsAtIso;
  }

  return { ok: true, updates };
}
