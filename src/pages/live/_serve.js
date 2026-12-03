// Shared by the /live/* endpoints: the Amplify counterpart of worker.js.
// Cloudflare cached each upstream at its edge (the `cf` fetch option, ignored on Node). Here a
// per-instance memo keyed on source holds each result for its TTL, and the response's s-maxage lets
// Amplify's CDN do the same across instances.
const memo = new Map();

export const json = (body, status = 200, maxAge = 30, sMaxAge = 0) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json",
    "cache-control": status === 200 ? `public, max-age=${maxAge}, s-maxage=${sMaxAge || maxAge}` : "no-store" } });

export async function cached(key, ttlSec, fn) {
  const hit = memo.get(key);
  if (hit && hit.until > Date.now()) return hit.value;
  const value = await fn();
  memo.set(key, { value, until: Date.now() + ttlSec * 1000 });
  return value;
}
