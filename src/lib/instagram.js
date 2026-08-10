/**
 * Instagram Reels for the Stories From The Hour section.
 *
 * Server-only. Credentials come from the environment and are never inlined,
 * never sent to the browser, and never logged — the access token travels in the
 * query string because that is what the Graph API expects, which is exactly why
 * the request URL must not appear in any log line.
 *
 * Nothing here is required for the site to run. When the environment is not
 * configured this module returns null and the caller falls back to the
 * placeholder reels, the same shape the API produces — so wiring up the real
 * account later changes no markup, no CSS and no motion code.
 *
 * Setting it up (Meta / Instagram Graph API):
 *   1. The account (@thehour.edit) has to be a Business or Creator account
 *      linked to a Facebook Page.
 *   2. Create a Meta app, add the Instagram product, and generate a long-lived
 *      access token with `instagram_basic` (plus `pages_read_engagement` when
 *      going through the Facebook Graph host).
 *   3. Put the token and the Instagram user id in .env.local — see .env.example.
 *   4. Long-lived tokens expire after ~60 days, so the token needs refreshing
 *      on a schedule. Until that exists, an expired token simply degrades to
 *      the placeholders rather than breaking the page.
 */

const ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const USER_ID = process.env.INSTAGRAM_USER_ID;

/* graph.instagram.com is the Instagram-login host. Point this at
   https://graph.facebook.com instead when the token is a Page token for a
   linked Business account — the media edge and field names are identical. */
const GRAPH_HOST = process.env.INSTAGRAM_GRAPH_HOST || 'https://graph.instagram.com';
const GRAPH_VERSION = process.env.INSTAGRAM_GRAPH_VERSION || 'v21.0';

/* The public profile link in the section footer. Not a credential — it is on
   the page in plain sight either way. */
export const INSTAGRAM_PROFILE_URL =
  process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/thehour.edit/';

const FIELDS = [
  'id',
  'caption',
  'media_type',
  'media_product_type',
  'media_url',
  'permalink',
  'thumbnail_url',
  'timestamp',
].join(',');

/* Half an hour: the section is editorial, not a live feed, and every visitor
   should not cost an API call. */
const REVALIDATE_SECONDS = 1800;

const TIME_ZONE = 'Asia/Kolkata';

export const isInstagramConfigured = Boolean(ACCESS_TOKEN && USER_ID);

function formatDate(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  /* Formatted on the server in the venue's timezone so the markup is stable
     between render and hydration. */
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(date);
}

/* Reels are VIDEO media; media_product_type distinguishes them from plain feed
   videos, but is absent on some token types, so treat it as a refinement
   rather than a requirement. */
function isReel(item) {
  if (!item) return false;
  if (item.media_product_type) return item.media_product_type === 'REELS';
  return item.media_type === 'VIDEO';
}

/* Captions are long and hashtag-heavy. The section shows one editorial line,
   so take the first real line and drop trailing hashtag blocks. */
function toCaption(raw) {
  if (!raw) return '';
  const firstLine = raw
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line && !line.startsWith('#'));
  if (!firstLine) return '';
  return firstLine.replace(/\s+#[\w.]+(\s+#[\w.]+)*\s*$/u, '').trim();
}

function normalise(item) {
  return {
    id: item.id,
    /* kind is an editorial label the API has no equivalent for — placeholders
       set it, live reels leave it off and the date carries the line instead. */
    kind: '',
    caption: toCaption(item.caption),
    dateLabel: formatDate(item.timestamp),
    /* Reels always carry a poster; media_url is the mp4. */
    posterUrl: item.thumbnail_url || item.media_url || '',
    videoUrl: item.media_type === 'VIDEO' ? item.media_url || '' : '',
    permalink: item.permalink || INSTAGRAM_PROFILE_URL,
  };
}

/**
 * Returns up to `limit` reels, or null when the account is not configured or
 * the API could not be reached. Null means "use the placeholders" — it is not
 * an error state the visitor should ever see.
 */
export async function fetchInstagramReels(limit = 4) {
  if (!isInstagramConfigured) return null;

  const endpoint = new URL(`${GRAPH_HOST}/${GRAPH_VERSION}/${USER_ID}/media`);
  endpoint.searchParams.set('fields', FIELDS);
  /* Over-fetch: the media edge returns every post, and only some are reels. */
  endpoint.searchParams.set('limit', String(Math.min(50, limit * 6)));
  endpoint.searchParams.set('access_token', ACCESS_TOKEN);

  try {
    const response = await fetch(endpoint, {
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!response.ok) {
      /* Status only. The URL carries the access token. */
      console.error(`[instagram] media request failed with status ${response.status}`);
      return null;
    }

    const payload = await response.json();
    const items = Array.isArray(payload?.data) ? payload.data : [];
    const reels = items.filter(isReel).slice(0, limit).map(normalise);

    return reels.length > 0 ? reels : null;
  } catch (error) {
    console.error('[instagram] media request threw:', error?.message || 'unknown error');
    return null;
  }
}
