/**
 * Minimal fixed-window rate limiter kept in memory.
 * On serverless platforms each instance keeps its own window, which is fine as a
 * first line of defence; swap for Upstash/Redis if you need a global limit.
 */
type Bucket = { count: number; resetAt: number };

const store = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (store.size > 5000) {
    for (const [k, v] of store) if (v.resetAt <= now) store.delete(k);
  }
  const bucket = store.get(key);
  if (!bucket || bucket.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }
  bucket.count += 1;
  const ok = bucket.count <= limit;
  return {
    ok,
    remaining: Math.max(0, limit - bucket.count),
    retryAfter: ok ? 0 : Math.ceil((bucket.resetAt - now) / 1000),
  };
}

/** True when `key` has already used up its allowance; does not count as an attempt. */
export function isLimited(key: string, limit: number) {
  const bucket = store.get(key);
  return !!bucket && bucket.resetAt > Date.now() && bucket.count >= limit;
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "unknown";
}
