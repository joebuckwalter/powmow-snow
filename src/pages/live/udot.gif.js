// /live/udot.gif: proxies the UDOT SR-158 road cam (same as worker.js).
const UDOT = "https://udottraffic.utah.gov/1_devices/sr-158-mp11.gif";

export async function GET() {
  const r = await fetch(UDOT, { signal: AbortSignal.timeout(8000) });
  return new Response(r.body, { status: r.status,
    headers: { "content-type": "image/gif", "cache-control": "public, max-age=60, s-maxage=60" } });
}
