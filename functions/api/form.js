/**
 * POST /api/form?to=count | lead: from the reading and paid pages (30 Dec 2026). Same address as the page, so old
 * phone browsers do not drop it while the page is changing. Answers at once, then passes it on to app.kea.today.
 */
const TO = { count: "https://app.kea.today/api/funnel", lead: "https://app.kea.today/api/funnel/lead" };
export async function onRequestPost({ request, waitUntil }) {
  const url = TO[new URL(request.url).searchParams.get("to")];
  const body = await request.text();
  let ok = Boolean(url) && body.length < 4000;
  try { const b = JSON.parse(body); ok = ok && b && typeof b === "object"; } catch (e) { ok = false; }
  if (!ok) return new Response(null, { status: 400 });
  const send = () => fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": request.headers.get("user-agent") || "" },
    body
  }).then((r) => { if (r.status >= 500) throw new Error(String(r.status)); });
  waitUntil(send().catch(() => new Promise((done) => setTimeout(done, 3000)).then(send)).catch(() => {}));
  return new Response(null, { status: 204 });
}
