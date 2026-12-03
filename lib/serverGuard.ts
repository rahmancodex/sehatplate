/** Tiny in-memory rate limiter (per server instance). Good enough to stop casual abuse. */
const hits = new Map<string, number[]>();
export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now(), arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { hits.set(key, arr); return true; }
  arr.push(now); hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return false;
}
export const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") || "anon").split(",")[0].trim();
