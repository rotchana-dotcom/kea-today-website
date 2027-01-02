/* Wrong Word! Kiwi's daily five. No adverts, no timer. Made by scripts/make-wrong-word.cjs. Nothing leaves the phone but a count of plays. */
(function () {
  var D = window.WW, T = D.t, W = D.w, R = D.r, TH = T.lang === "th", KEY = "wrong-word", $ = function (i) { return document.getElementById(i); }, me = {};
  try { me = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  me.days = Array.isArray(me.days) ? me.days : []; me.today = me.today || {}; me.got = me.got || {}; me.miss = me.miss || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) {} }
  function pad(n) { return ("0" + n).slice(-2); }
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fill(s, n) { return s.replace("{n}", n).replace("{w}", n); }
  function rnd(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function mix(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  // Everybody gets the same five on the same day. The words go round like one long ring, mixed afresh each time round, so none comes back soon.
  function dayNumber(s) { return Math.round((Date.parse(s + "T12:00:00Z") - Date.parse("2027-01-02T12:00:00Z")) / 864e5); }
  function five(s) {
    var n = Math.max(0, dayNumber(s)), all = R.map(function (_, i) { return i; }), out = [];
    for (var k = 0; k < 5; k++) { var at = n * 5 + k, lap = Math.floor(at / R.length), ring = lap ? mix(all, rnd(lap * 7919)) : all, x = ring[at % R.length]; for (var g = 1; out.indexOf(x) >= 0; g++) x = ring[(at + g * 5) % R.length]; out.push(x); }
    return out;
  }
  function count(type) {
    var v = ""; try { v = localStorage.getItem("kea_growth_vid") || ""; } catch (e) {}
    try { fetch("https://app.kea.today/api/today/hit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type, src: "wrong-word", visitor: v, lang: T.lang, days: me.days.length }), keepalive: true }).catch(function () {}); } catch (e) {}
  }

  // ---- the kea hums how the voice moves: flat, low, drop, high, rise. Only the tune, never a made-up voice.
  var ctx, LINE = { flat: "M3 12H45", low: "M3 18C18 18 30 20 45 21", high: "M3 7C18 7 30 5 45 3", fall: "M3 6C18 1 27 5 45 22", rise: "M3 15C15 25 26 21 45 2" }, TUNE = { flat: [0, 0, -.5], low: [-3, -4.5, -5.5], fall: [5, 6, -5], high: [3, 4, 6], rise: [-3, -5.5, 5] }, on = me.sound !== 0;
  function audio() { if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); } if (ctx.state === "suspended") ctx.resume(); return ctx; }
  function note(pts, len, vol, type) {
    var c = on && audio(); if (!c) return; var t = c.currentTime + .02, o = c.createOscillator(), g = c.createGain(); o.type = type || "triangle";
    var curve = new Float32Array(40); for (var i = 0; i < 40; i++) { var u = i / 39, p = u < .5 ? pts[0] + (pts[1] - pts[0]) * (1 - Math.cos(Math.PI * u * 2)) / 2 : pts[1] + (pts[2] - pts[1]) * (1 - Math.cos(Math.PI * (u * 2 - 1))) / 2; curve[i] = 235 * Math.pow(2, p / 12); }
    o.frequency.setValueCurveAtTime(curve, t, len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.setValueAtTime(vol, t + len * .7); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + .05);
  }
  function good() { note([12, 12, 12], .12, .09); setTimeout(function () { note([16, 16, 19], .22, .09); }, 110); }
  function oops() { note([2, 0, -9], .5, .09); }
  function svg(k) { return '<svg viewBox="0 0 48 25" aria-hidden="true"><path d="' + LINE[k] + '" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'; }

  // ---- the game
  var list, at, marks, fun, turn, row = 0;
  function show(id) { ["home", "play", "end"].forEach(function (x) { $(x).hidden = x !== id; }); window.scrollTo(0, 0); }
  function dots() { $("dots").hidden = fun; if (fun) { $("of").textContent = row < 3 ? T.album + ": " + Object.keys(me.got).length : fill(T.row, row) + " · " + fill(T.best, me.best || row); return; } $("dots").innerHTML = list.map(function (_, i) { return '<li class="' + (marks[i] === 1 ? "y" : marks[i] === 0 ? "n" : i === at ? "on" : "") + '"></li>'; }).join(""); $("of").textContent = fill(T.of, at + 1); }
  function begin() { fun = false; var t = day(); if (me.today.d !== t) { me.today = { d: t, m: [] }; save(); count("open"); } list = five(t); marks = me.today.m.slice(); at = marks.length; if (at >= 5) return finish(); show("play"); ask(); }
  function forFun() { fun = true; list = []; marks = []; at = 0; row = 0; further(); show("play"); ask(); }
  /** A story and a quick one in turn; every story comes by before one comes back, today's five last. */
  function further() {
    var t = five(day()), all = R.map(function (_, i) { return i; }), last = list.slice(-6), ring = mix(all, Math.random).sort(function (a, b) { return (t.indexOf(a) >= 0) - (t.indexOf(b) >= 0); }); if (last.length) ring = ring.filter(function (i) { return last.indexOf(i) < 0; }).concat(ring.filter(function (i) { return last.indexOf(i) >= 0; }));
    ring.forEach(function (i, n) { list.push(i); var r = R[ring[(n + 9) % ring.length]], k = [r.g, r.b, r.o].filter(function (x) { return x !== "ask"; }), want = k.filter(function (x) { return me.miss[x]; }), fresh = k.filter(function (x) { return !me.got[x]; }), from = want.length ? want : fresh.length ? fresh : k, g = from[Math.floor(Math.random() * from.length)], rest = [r.g, r.b, r.o].filter(function (x) { return x !== g; }); list.push({ g: g, b: rest[0], o: rest[1], quick: 1 }); });
  }
  function ask() {
    var r = list[at].quick ? list[at] : R[list[at]], hard = !TH && me.days.length >= 4, keys = mix([r.g, r.b, r.o], fun ? Math.random : rnd(dayNumber(day()) * 31 + at * 977 + 5)); turn = { r: r, done: false };
    dots(); $("play").className = r.quick ? "quick" : ""; $("res").hidden = true; $("tip").hidden = true; $("next").hidden = $("stop").hidden = true; $("hint").hidden = false; $("hint").disabled = false;
    $("face").src = D.pics.ask;
    if (r.quick) { $("small").textContent = T.quick; $("line").innerHTML = TH ? "<span lang=en>" + esc(W[r.g][2]) + "</span>" : '<span lang="th">' + W[r.g][0] + "</span><br><small>" + W[r.g][1] + "</small>"; $("pic").textContent = ""; $("q").textContent = ""; }
    else if (TH) { $("small").textContent = T.say; $("line").textContent = "“" + r.l + "”"; $("pic").textContent = ""; $("q").textContent = T.q; }
    else { $("small").textContent = T.say; $("line").textContent = r.w; $("pic").textContent = W[r.g][4]; $("q").textContent = ""; }
    $("note").textContent = TH || r.quick ? "" : hard ? T.hard : T.humOn;
    $("opts").innerHTML = keys.map(function (k) { var w = W[k]; return '<div class="row"><button class="opt" data-k="' + k + '">' + (r.quick && TH ? '<b lang="th">' + w[0] + "</b><em hidden>" + w[4] + "</em>" : TH || r.quick ? "<b>" + esc(w[2]) + "</b><em hidden>" + w[4] + "</em>" : '<b lang="th">' + w[0] + "</b><i" + (hard ? " hidden" : "") + ">" + w[1] + "</i><em hidden>" + w[4] + "</em>") + "</button>" + (TH || r.quick ? "" : '<button class="hum" data-h="' + w[3] + '" aria-label="' + esc(fill(T.hum, w[1])) + '">' + svg(w[3]) + "</button>") + "</div>"; }).join("");
  }
  function pick(b) {
    if (turn.done) return; turn.done = true; var r = turn.r, k = b.getAttribute("data-k"), ok = k === r.g, w = W[k], g = W[r.g];
    marks.push(ok ? 1 : 0); if (ok) { me.got[r.g] = 1; delete me.miss[r.g]; } else me.miss[r.g] = 1; save(); if (fun) { row = ok ? row + 1 : 0; if (row > (me.best || 0)) { me.best = row; save(); } } if (!fun) { me.today.m = marks.slice(); if (marks.length === 5 && me.days.indexOf(day()) < 0) { me.days.push(day()); me.days = me.days.slice(-800); count("word"); } save(); }
    dots(); $("play").className = r.quick ? "quick done" : "done"; [].forEach.call($("opts").querySelectorAll(".opt"), function (o) { var q = o.getAttribute("data-k"); if (q === r.g) o.classList.add("good"); else if (o === b) o.classList.add("bad"); [].forEach.call(o.querySelectorAll("[hidden]"), function (e) { e.hidden = false; }); });
    $("hint").hidden = true; $("tip").hidden = true; $("note").textContent = ""; $("face").src = ok ? D.pics.yes : D.pics.no; $("face").className = "wob"; setTimeout(function () { $("face").className = ""; }, 700);
    ok ? good() : oops();
    var h = '<div class="what"><span class="pop" aria-hidden="true">' + w[4] + "</span><div><h2>" + esc(ok ? T.yes[(at * 3 + (me.best || 0)) % T.yes.length] : TH && !r.quick ? (k === r.b ? T.lit : T.near) : T.near) + "</h2>" + (ok ? "" : r.quick ? '<p><b lang="th">' + w[0] + "</b> = " + esc(w[2]) + "</p>" : "<p>" + esc(T.got) + " <b>" + esc(TH ? r.m[k] : w[2]) + "</b></p>") + "</div></div>";
    h += '<div class="ans">' + (ok && (!TH || r.quick) ? "" : "<span>" + esc(r.quick ? T.answer : T.right) + "</span>") + '<b lang="th">' + g[0] + "</b><i>" + g[1] + "</i>" + svg(g[3]) + "<span>" + esc(g[2]) + "</span></div>";
    if (!r.quick) {
    h += "<h3>" + esc(T.story) + (r.real ? '<span class="real">' + esc(T.real) + "</span>" : "") + "</h3><p>" + esc(r.s) + "</p>";
    h += '<div class="kea"><img src="' + D.pics[ok ? "keaYes" : "keaNo"] + '" alt=""><p>' + esc(r.k) + "</p></div>";
    h += TH ? "<h3>" + esc(T.use) + '</h3><p><b lang="en">' + esc(r.u[0]) + "</b><br>" + esc(r.u[1]) + "<br>" + esc(r.u[2]) + "</p>" : '<p style="margin-top:12px">' + esc(r.t) + '</p><p style="margin-top:8px"><b lang="th">' + esc(r.u[0]) + "</b> <i>" + esc(r.u[1]) + "</i><br>" + esc(r.u[2]) + "</p>"; }
    $("res").innerHTML = h; $("res").className = "up"; $("res").hidden = false; $("next").textContent = at === 4 && !fun ? T.last : T.next; $("next").hidden = false; $("stop").hidden = !fun; $("res").focus({ preventScroll: true }); $("res").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  function next() { at++; if (at >= 5 && !fun) finish(); else { if (at >= list.length) further(); window.scrollTo(0, 0); ask(); } }
  function squares() { return marks.map(function (m) { return m ? "🟩" : "🟨"; }).join(""); }
  function finish() {
    var s = marks.filter(Boolean).length; show("end"); $("score").textContent = s + "/5"; $("score").hidden = s < 2; ALBUM(T.album, Object.keys(W).filter(function (k) { return k !== "ask"; }).map(function (k) { var w = W[k]; return me.got[k] ? { i: w[4], big: 1, l: w[2], t: w[0] + "  " + w[1] + "\n" + w[2] } : null; })); $("sq").textContent = squares(); $("sq").setAttribute("aria-label", s + "/5"); $("endpic").src = s >= 4 ? D.pics.party : s >= 2 ? D.pics.yes : D.pics.no; $("say").textContent = T.end[s < 2 ? 0 : s < 4 ? 1 : s < 5 ? 2 : 3];
    $("days").textContent = (me.days.length > 1 ? fill(T.days, me.days.length) : T.day1) + " · " + T.tom; $("share").textContent = T.share; if (s >= 4) { good(); }
  }
  function share() {
    var text = T.title + " 🥝 " + marks.filter(Boolean).length + "/5\n" + squares(), url = "https://www.kea.today/wrong-word" + (TH ? "-th" : "") + "?src=share"; count("share");
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    function ok() { $("share").textContent = T.copied; } try { navigator.clipboard.writeText(text + "\n" + url).then(ok, function () { window.prompt(T.share, text + " " + url); }); } catch (e) { window.prompt(T.share, text + " " + url); }
  }
  function snd() { $("snd").textContent = on ? "🔊" : "🔇"; $("snd").setAttribute("aria-pressed", on); }
  $("start").onclick = begin; $("next").onclick = next; $("share").onclick = share; $("more").onclick = forFun; $("stop").onclick = function () { fun = false; list = five(day()); marks = me.today.m.slice(); finish(); }; $("snd").onclick = function () { on = !on; me.sound = on ? 1 : 0; save(); snd(); };
  $("hint").onclick = function () { if (TH || turn.r.quick) { [].forEach.call($("opts").querySelectorAll("em"), function (e) { e.hidden = false; }); } else { $("tiptext").textContent = turn.r.t; $("tip").hidden = false; [].forEach.call($("opts").querySelectorAll("i"), function (e) { e.hidden = false; }); } $("hint").hidden = true; };
  $("opts").onclick = function (e) { var h = e.target.closest(".hum"), o = e.target.closest(".opt"); if (h) { note(TUNE[h.getAttribute("data-h")], .8, .16); h.classList.add("on"); setTimeout(function () { h.classList.remove("on"); }, 800); } else if (o) pick(o); };
  [].forEach.call(document.querySelectorAll("#end a"), function (a) { a.addEventListener("click", function () { count("shop"); }); });
  D.keep = Object.keys(D.pics).map(function (k) { var i = new Image(); i.src = D.pics[k]; return i; }); // fetched early, so no face is late on a slow phone
  snd(); if (me.today.d === day() && me.today.m && me.today.m.length === 5) { $("start").textContent = T.again; }
  window.WWtest = { five: five };
})();
/* A collection that only grows, the same in all five games. items: {i: picture or word, t: what it says} or null for not found yet. jar: take one out at a time. */
function ALBUM(title, items, jar) {
  var box = document.getElementById("album"), got = items.filter(Boolean); box.innerHTML = ""; box.hidden = !got.length; if (!got.length) return;
  if (!document.getElementById("albcss")) { var c = document.createElement("style"); c.id = "albcss"; c.textContent = "#album{margin:18px 0 8px;text-align:center}#album h3{margin:0 0 8px;font-size:1.05rem;line-height:1.4}#album div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#album div button,#album div i{min-width:48px;min-height:48px;border:2px solid;border-radius:14px;background:none;font:inherit;font-weight:600;line-height:1.2;padding:4px 9px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;color:inherit}#album div i{opacity:.35;border-style:dashed}#album div svg{width:58px;height:58px}#album .big{font-size:1.5rem}#album button[aria-pressed=true]{outline:3px solid;outline-offset:2px}#album p{flex:0 0 100%;margin:6px 0;min-height:1.5em;text-wrap:balance;white-space:pre-line}"; document.head.appendChild(c); }
  var h = document.createElement("h3"), d = document.createElement("div"), p = document.createElement("p"); h.textContent = title + " · " + got.length + "/" + items.length; p.setAttribute("role", "status"); box.appendChild(h); box.appendChild(d); box.appendChild(p);
  if (jar) { var b = document.createElement("button"), last = -1; b.textContent = jar; b.onclick = function () { var n = Math.floor(Math.random() * got.length); if (n === last) n = (n + 1) % got.length; last = n; p.textContent = got[n].t; }; d.appendChild(b); return; }
  items.forEach(function (x) { if (!x) { if (items.length <= 20) { var q = document.createElement("i"); q.textContent = "?"; d.appendChild(q); } return; } var b = document.createElement("button"); if (x.svg) b.innerHTML = x.svg; else b.textContent = x.i; if (x.big) b.className = "big"; b.setAttribute("aria-label", x.l || x.i); b.onclick = function () { [].forEach.call(d.children, function (e) { e.removeAttribute("aria-pressed"); }); b.setAttribute("aria-pressed", true); p.textContent = x.t; p.remove(); var e = b; while (e.nextElementSibling && Math.abs(e.nextElementSibling.offsetTop - b.offsetTop) < 14) e = e.nextElementSibling; e.after(p); }; d.appendChild(b); }); // it opens under the row you tapped
}
