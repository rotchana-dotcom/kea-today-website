/**
 * POST /api/tap: counts from the link page (/go). Answers at once, then passes the count on to app.kea.today,
 * so a count is not lost while the phone is already jumping to Google Play (30 Dec 2026).
 */
const TYPES = ["play_tap", "play_visitor", "play_open", "play_button", "ios_to_reading", "human"];
export async function onRequestPost({ request, waitUntil }) {
  let b = {};
  try { b = JSON.parse((await request.text()).slice(0, 1000)); } catch (e) {}
  if (!b || !TYPES.includes(b.type) || !/^[a-z0-9_-]{1,40}$/.test(b.src || "")) return new Response(null, { status: 400 });
  const body = JSON.stringify({ type: b.type, src: b.src, visitor: String(b.visitor || "").slice(0, 40) });
  const send = () => fetch("https://app.kea.today/api/funnel", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": request.headers.get("user-agent") || "" },
    body
  }).then((r) => { if (!r.ok) throw new Error(String(r.status)); });
  waitUntil(send().catch(() => new Promise((ok) => setTimeout(ok, 3000)).then(send)).catch(() => {}));
  return new Response(null, { status: 204 });
}
