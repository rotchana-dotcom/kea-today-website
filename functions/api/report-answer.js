/**
 * POST /api/report-answer: "Report this answer" from the browser copies of the three apps (/tarot, /planner, /fitness, 2 Jan 2027).
 * Same address as the page, so the browser allows it; passed on to app.kea.today, which checks it again. "ok" only when it arrived.
 */
export async function onRequestPost({ request }) {
  const body = await request.text();
  let ok = body.length < 30000;
  try { const b = JSON.parse(body); ok = ok && !!b && ["tarot", "business", "workout"].includes(b.app); } catch (e) { ok = false; }
  if (!ok) return new Response(null, { status: 400 });
  try {
    const r = await fetch("https://app.kea.today/api/app/report", { method: "POST", headers: { "content-type": "application/json" }, body });
    return new Response(await r.text(), { status: r.status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  } catch (e) { return new Response(null, { status: 502 }); }
}
