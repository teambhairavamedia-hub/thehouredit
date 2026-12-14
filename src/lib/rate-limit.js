/**
 * Lightweight, zero-dependency in-memory sliding-window rate limiter.
 *
 * Chosen because this project has no external Redis/KV store configured.
 * Protects single-instance and warm serverless deployments against basic spam
 * and inventory-exhaustion bursts without introducing an unconfigured external
 * dependency. For multi-region / multi-instance horizontal scale, back this
 * interface with a shared store (e.g. Upstash Redis or edge WAF rules).
 */

const MAX_STORE_KEYS = 5000;
const stores = new Map();

function getBucketStore(namespace) {
  let store = stores.get(namespace);
  if (!store) {
    store = new Map();
    stores.set(namespace, store);
  }
  return store;
}

function pruneStore(store, now, windowMs) {
  for (const [key, timestamps] of store.entries()) {
    const fresh = timestamps.filter((t) => now - t < windowMs);
    if (fresh.length === 0) {
      store.delete(key);
    } else {
      store.set(key, fresh);
    }
  }
}

/**
 * Extracts a best-effort client IP from standard proxy headers.
 */
export function getClientIp(request) {
  if (!request?.headers) return 'unknown';

  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first.slice(0, 64);
  }

  const realIp =
    request.headers.get('x-real-ip') ||
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-vercel-forwarded-for');
  if (realIp) {
    const trimmed = realIp.split(',')[0]?.trim();
    if (trimmed) return trimmed.slice(0, 64);
  }

  return 'unknown';
}

/**
 * Checks and records a single hit against a sliding-window bucket.
 *
 * @param {object} opts
 * @param {string} opts.namespace  Logical endpoint name (e.g. 'events:reserve')
 * @param {string} opts.key        Identifier (e.g. IP or email)
 * @param {number} opts.limit      Max requests allowed inside windowMs
 * @param {number} opts.windowMs   Window duration in milliseconds
 * @param {number} [opts.now]      Injectable timestamp for deterministic tests
 */
export function checkRateLimit({ namespace, key, limit, windowMs, now = Date.now() }) {
  const store = getBucketStore(namespace);
  const safeKey = String(key || 'unknown').slice(0, 200);

  if (store.size >= MAX_STORE_KEYS && !store.has(safeKey)) {
    pruneStore(store, now, windowMs);
    // If still at capacity after pruning expired entries, evict the oldest key.
    if (store.size >= MAX_STORE_KEYS) {
      const oldestKey = store.keys().next().value;
      if (oldestKey !== undefined) store.delete(oldestKey);
    }
  }

  const existing = store.get(safeKey) || [];
  const recent = existing.filter((ts) => now - ts < windowMs);

  if (recent.length >= limit) {
    const oldestInWindow = recent[0];
    const retryAfterMs = Math.max(1000, windowMs - (now - oldestInWindow));
    const retryAfterSeconds = Math.ceil(retryAfterMs / 1000);
    store.set(safeKey, recent);
    return {
      ok: false,
      limit,
      remaining: 0,
      retryAfterSeconds,
      resetAt: Math.ceil((oldestInWindow + windowMs) / 1000),
    };
  }

  recent.push(now);
  store.set(safeKey, recent);

  return {
    ok: true,
    limit,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSeconds: 0,
    resetAt: Math.ceil((recent[0] + windowMs) / 1000),
  };
}

/**
 * Evaluates one or more rate-limit buckets and returns a 429 JSON Response if
 * any bucket is exceeded, or null when allowed.
 */
export function enforceRateLimits(checks) {
  for (const check of checks) {
    const result = checkRateLimit(check);
    if (!result.ok) {
      return Response.json(
        {
          error: 'Too many requests. Please wait a moment and try again.',
        },
        {
          status: 429,
          headers: {
            'Retry-After': String(result.retryAfterSeconds),
            'X-RateLimit-Limit': String(result.limit),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': String(result.resetAt),
          },
        },
      );
    }
  }
  return null;
}

/**
 * Clears in-memory buckets (intended for unit tests).
 */
export function resetRateLimitStore(namespace) {
  if (namespace) {
    stores.delete(namespace);
  } else {
    stores.clear();
  }
}
