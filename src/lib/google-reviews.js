/**
 * Google reviews for the homepage Reviews section.
 *
 * Server-only. Reads the venue's live Google Business Profile through the
 * Places API (New): overall rating, total review count, and the reviews Google
 * chooses to return (at most five, "most relevant" order — the API offers no
 * way to page through the rest, so the section links out to Google for those).
 *
 * There is no fallback content. When the key or place id is missing, or the
 * API cannot be reached, this returns null and the section is not rendered at
 * all — a stand-in review would be a fabricated testimonial.
 *
 * Setting it up:
 *   1. In Google Cloud, enable "Places API (New)" and create an API key.
 *      Restrict it to that API; it is only ever used from the server.
 *   2. Find the place id for The Hour Edit with Google's Place ID Finder:
 *      https://developers.google.com/maps/documentation/places/web-service/place-id
 *   3. Put both in .env.local — see .env.example.
 */

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const PLACE_ID = process.env.GOOGLE_PLACE_ID;

/* Overridable only so the section can be exercised against a local stub. */
const API_HOST = process.env.GOOGLE_PLACES_API_HOST || 'https://places.googleapis.com';

/* Field mask: Google bills by the fields requested, so ask for nothing else. */
const FIELD_MASK = ['rating', 'userRatingCount', 'reviews', 'googleMapsUri'].join(',');

/* Six hours. Reviews change slowly, and every visitor should not cost a
   billed API call. */
const REVALIDATE_SECONDS = 21600;

export const isGoogleReviewsConfigured = Boolean(API_KEY && PLACE_ID);

function normaliseReview(review, index) {
  const text = (review?.text?.text || review?.originalText?.text || '').trim();
  const author = review?.authorAttribution || {};
  return {
    id: review?.name || `review-${index}`,
    rating: Math.max(0, Math.min(5, Number(review?.rating) || 0)),
    text,
    timeLabel: review?.relativePublishTimeDescription || '',
    authorName: author.displayName || 'Google user',
    authorUrl: author.uri || '',
    authorPhoto: author.photoUri || '',
    reviewUrl: review?.googleMapsUri || '',
  };
}

/**
 * Returns { rating, count, reviews, placeUrl, writeReviewUrl } or null.
 * Null means "do not render the section" — never an error the visitor sees.
 */
export async function fetchGoogleReviews() {
  if (!isGoogleReviewsConfigured) return null;

  const endpoint = new URL(`${API_HOST}/v1/places/${encodeURIComponent(PLACE_ID)}`);
  endpoint.searchParams.set('languageCode', 'en');

  try {
    const response = await fetch(endpoint, {
      headers: {
        /* In a header, not the URL, so the key cannot leak into a log line. */
        'X-Goog-Api-Key': API_KEY,
        'X-Goog-FieldMask': FIELD_MASK,
      },
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!response.ok) {
      console.error(`[google-reviews] place request failed with status ${response.status}`);
      return null;
    }

    const place = await response.json();
    const rating = Number(place?.rating);
    const count = Number(place?.userRatingCount);
    if (!Number.isFinite(rating) || !Number.isFinite(count) || count < 1) return null;

    /* Star-only reviews carry no words to show; the overall rating already
       counts them. */
    const reviews = (Array.isArray(place?.reviews) ? place.reviews : [])
      .map(normaliseReview)
      .filter((review) => review.text);

    return {
      rating,
      count,
      reviews,
      placeUrl: place?.googleMapsUri || `https://www.google.com/maps/place/?q=place_id:${PLACE_ID}`,
      writeReviewUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(PLACE_ID)}`,
    };
  } catch (error) {
    console.error('[google-reviews] place request threw:', error?.message || 'unknown error');
    return null;
  }
}
