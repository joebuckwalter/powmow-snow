// /live/<source>.json: one source computed on request (see live.js). If it fails, the last good copy
// from the build's data.json is served, marked carried_from, exactly as worker.js does.
import { SOURCES, TTL } from "../../../live.js";
import { json, cached } from "./_serve.js";

export async function GET({ params, request }) {
  const name = params.source;
  if (!Object.hasOwn(SOURCES, name)) return json({ error: "unknown source" }, 404);
  const ttl = TTL[name] ?? 300;
  try {
    const out = await cached(name, ttl, async () => ({ at: new Date().toISOString(), data: await SOURCES[name]() }));
    return json(out, 200, 30, ttl);
  } catch (e) {
    const reason = String(e.message || e);
    try {
      const prev = await (await fetch(new URL("/data.json", request.url))).json();
      const p = prev[name];
      if (p && !(typeof p === "object" && !Array.isArray(p) && p.error)) {
        const data = Array.isArray(p) ? p : { ...p, carried_from: p.carried_from || prev.generated, carry_reason: reason };
        return json({ at: prev.generated, carried: true, reason, data });
      }
    } catch { /* fall through */ }
    return json({ error: reason }, 502);
  }
}
