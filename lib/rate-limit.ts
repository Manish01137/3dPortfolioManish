/**
 * Basic fixed-window rate limiter, per key (IP). In-memory: each serverless instance keeps its own
 * counts, so it stops casual abuse rather than a determined attacker. Swap for a shared store
 * (e.g. Upstash Redis) if the contact form ever gets abused.
 */
type Hit = { count: number; reset: number };
const buckets = new Map<string, Map<string, Hit>>();

export function rateLimit(bucket: string, key: string, limit: number, windowMs: number) {
  let map = buckets.get(bucket);
  if (!map) buckets.set(bucket, (map = new Map()));
  const now = Date.now();
  if (map.size > 5000) for (const [k, v] of map) if (v.reset < now) map.delete(k); // keep memory bounded
  const hit = map.get(key);
  if (!hit || hit.reset < now) {
    map.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  hit.count++;
  return hit.count <= limit ? { ok: true, retryAfter: 0 } : { ok: false, retryAfter: Math.ceil((hit.reset - now) / 1000) };
}

/** Best-effort client IP behind Netlify / Vercel / generic proxies. */
export const clientIp = (req: Request) =>
  req.headers.get("x-nf-client-connection-ip") ??
  req.headers.get("x-real-ip") ??
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
  "unknown";
