/* What our small daily games share: what is kept on the phone, the day, sounds, sharing, and a count of plays. Nothing else leaves the phone. */
function KIT(KEY, T, PATH) {
  var K = { calm: matchMedia("(prefers-reduced-motion:reduce)").matches }, me = {}, ctx;
  var $ = K.$ = function (i) { return document.getElementById(i); };
  try { me = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  me.days = Array.isArray(me.days) ? me.days : []; me.today = me.today || {}; K.me = me;
  K.save = function () { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) {} };
  function pad(n) { return ("0" + n).slice(-2); }
  K.day = function () { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  K.dayNumber = function (s) { return Math.max(0, Math.round((Date.parse(s + "T12:00:00Z") - Date.parse("2027-01-02T12:00:00Z")) / 864e5)); };
  K.fill = function (s, n) { return s.replace("{n}", n); };
  K.one = function (l, n) { return l[((n % l.length) + l.length) % l.length]; };
  K.count = function (type) {
    var v = ""; try { v = localStorage.getItem("kea_growth_vid") || ""; } catch (e) {}
    try { fetch("https://app.kea.today/api/today/hit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type, src: KEY, visitor: v, lang: T.lang, days: me.days.length }), keepalive: true }).catch(function () {}); } catch (e) {}
  };
  // A soft plucked note.
  K.note = function (f, len, vol, type) {
    if (me.sound === 0) return; if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); } if (ctx.state === "suspended") ctx.resume();
    var t = ctx.currentTime + .01, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .14, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + (len || .7)); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + (len || .7) + .05);
  };
  var SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880]; K.step = function (i) { K.note(SCALE[i % SCALE.length], .9); };
  K.chord = function () { [262, 330, 392, 523].forEach(function (f, i) { setTimeout(function () { K.note(f, 1.8, .1); }, i * 120); }); };
  K.show = function (id) { ["home", "play", "res", "end"].forEach(function (x) { $(x).hidden = x !== id; }); window.scrollTo(0, 0); };
  K.played = function () { if (me.days.indexOf(K.day()) < 0) { me.days.push(K.day()); me.days = me.days.slice(-800); K.count("word"); } K.save(); };
  K.daysText = function () { return (me.days.length > 1 ? K.fill(T.days, me.days.length) : T.day1) + " · " + T.tom; };
  K.share = function (text) {
    var url = "https://www.kea.today" + PATH + (T.lang === "th" ? "-th" : "") + "?src=share"; K.count("share");
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    function ok() { $("share").textContent = T.copied; } try { navigator.clipboard.writeText(text + "\n" + url).then(ok, function () { window.prompt(T.share, text + " " + url); }); } catch (e) { window.prompt(T.share, text + " " + url); }
  };
  function snd() { $("snd").textContent = me.sound === 0 ? "🔇" : "🔊"; $("snd").setAttribute("aria-pressed", me.sound !== 0); } $("snd").onclick = function () { me.sound = me.sound === 0 ? 1 : 0; K.save(); snd(); }; snd();
  [].forEach.call(document.querySelectorAll("#end a"), function (a) { a.addEventListener("click", function () { K.count("shop"); }); });
  return K;
}

/* The rules of the knot game. Threads lie on a grid; each ends in an arrow. A thread slides out when nothing lies in front of its arrow.
   Taking one out never blocks another, and every knot is laid so that it comes undone: nobody can get stuck. */
var ENGINE = (function () {
  var D = [[0, -1], [1, 0], [0, 1], [-1, 0]], SIZES = [[6, 7, 5], [7, 8, 6], [8, 10, 7]]; // wide, high, longest thread
  function rnd(s) { s = s >>> 0; return function () { s = (s + 0x6d2b79f5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function ray(w, h, x, y, d) { var out = []; for (x += D[d][0], y += D[d][1]; x >= 0 && y >= 0 && x < w && y < h; x += D[d][0], y += D[d][1]) out.push(y * w + x); return out; }
  /** Which thread lies first in front of thread i: -1 = none, it can go. `on` = the threads still there. */
  function held(k, i, on) {
    var t = k.t[i], own = {}; k.t.forEach(function (u, j) { if (on[j]) u.c.forEach(function (c) { own[c] = j; }); });
    var r = ray(k.w, k.h, t.c[t.c.length - 1] % k.w, Math.floor(t.c[t.c.length - 1] / k.w), t.d); for (var n = 0; n < r.length; n++) if (own[r[n]] !== undefined && own[r[n]] !== i) return own[r[n]]; return -1;
  }
  /** Laid one after another; each new one has a free way out past those already there. So taken out in the other order, all come loose. */
  function lay(w, h, most, r) {
    var used = {}, t = [], miss = 0;
    while (miss < 260) {
      var x = Math.floor(r() * w), y = Math.floor(r() * h), d = Math.floor(r() * 4), at = y * w + x; if (used[at]) { miss++; continue; }
      var way = ray(w, h, x, y, d); if (way.some(function (c) { return used[c]; })) { miss++; continue; }
      var c = [at], mine = {}; mine[at] = 1; way.forEach(function (q) { mine[q] = 1; }); var px = x - D[d][0], py = y - D[d][1], len = 2 + Math.floor(r() * (most - 1)), dir = (d + 2) % 4;
      while (c.length < len && px >= 0 && py >= 0 && px < w && py < h && !used[py * w + px] && !mine[py * w + px]) {
        c.push(py * w + px); mine[py * w + px] = 1; var turn = r() < .45 ? (r() < .5 ? 1 : 3) : 0, ok = false;
        for (var k = 0; k < 4 && !ok; k++) { var e = (dir + turn + [0, 1, 3, 2][k]) % 4, nx = px + D[e][0], ny = py + D[e][1]; if (nx >= 0 && ny >= 0 && nx < w && ny < h && !used[ny * w + nx] && !mine[ny * w + nx]) { dir = e; ok = true; } }
        if (!ok) break; px += D[dir][0]; py += D[dir][1];
      }
      if (c.length < 2) { miss++; continue; } c.forEach(function (q) { used[q] = 1; }); t.push({ c: c.reverse(), d: d }); miss = 0;
    }
    return { w: w, h: h, t: t };
  }
  /** The same knot for everybody on the same day: of 60 tries, the one that fills best and starts with the fewest loose ends. */
  function deal(seed, round) {
    var S = SIZES[round], best = null, top = -9;
    for (var i = 0; i < 60; i++) { var k = lay(S[0], S[1], S[2], rnd(seed * 1013 + round * 97 + i * 7919 + 5)), on = k.t.map(function () { return 1; }), cells = k.t.reduce(function (a, u) { return a + u.c.length; }, 0), free = k.t.filter(function (_, j) { return held(k, j, on) < 0; }).length, v = cells / (S[0] * S[1]) - .8 * free / k.t.length; if (v > top) { top = v; best = k; } }
    var order = best.t.map(function (_, j) { return j; }), r = rnd(seed + round); order.sort(function () { return r() - .5; }); return { w: best.w, h: best.h, t: order.map(function (j) { return best.t[j]; }) };
  }
  return { D: D, SIZES: SIZES, rnd: rnd, held: held, deal: deal };
})();

/* One Thread at a Time: Mind's daily knot. Made by scripts/make-knots.cjs. */
(function () {
  var D = window.GD, T = D.t, K = KIT("knots", T, "/knots"), $ = K.$, me = K.me, E = ENGINE, g, fun = false, busy = 0, over = false, tries = 0, NS = "http://www.w3.org/2000/svg", U = 10;
  /** Which habit: three a day, the same for everybody, all 24 before one comes back. */
  function habit(seed, r) { return (seed * 3 + r) * 7 % 24; }
  function xy(c) { return [(c % g.k.w) * U + U / 2, Math.floor(c / g.k.w) * U + U / 2]; }
  function keep() { if (!fun) { me.today.g = { r: g.r, seed: g.seed, on: g.on }; K.save(); } }
  function left() { return g.on.reduce(function (a, b) { return a + b; }, 0); }
  function start(r, seed, on) { g = { r: r, seed: seed, k: E.deal(seed, r) }; g.on = on && on.length === g.k.t.length ? on : g.k.t.map(function () { return 1; }); g.h = T.habits[fun ? seed % 24 : habit(seed, r)]; over = false; keep(); K.show("play"); draw(); tell(T.how); if (!left()) win(); }
  function tell(s) { $("say").textContent = s; }
  function bar() { var n = left(), all = g.on.length, p = 1 - n / all; $("of").textContent = fun ? "" : K.fill(T.of, g.r + 1); $("left").textContent = K.fill(T.left, n); $("kind").style.opacity = .1 + .9 * p * p; $("kind").style.filter = "blur(" + (n ? 3 + 9 * (1 - p) : 0) + "px)"; }
  function make(tag, a, to) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); to.appendChild(e); return e; }
  function draw() {
    var b = $("board"); b.innerHTML = ""; b.setAttribute("viewBox", "0 0 " + g.k.w * U + " " + g.k.h * U); $("wrap").style.setProperty("--r", g.k.w / g.k.h); $("kind").textContent = g.h.kind;
    g.k.t.forEach(function (t, i) {
      if (!g.on[i]) return; var e = make("g", { "data-i": i, tabindex: 0, role: "button", "aria-label": K.fill(T.thread, i + 1) + " " + T.ways[t.d] }, b), p = t.c.map(xy), v = E.D[t.d], h = p[p.length - 1]; p[p.length - 1] = [h[0] + v[0], h[1] + v[1]];
      var d = "M" + p.map(function (q) { return q.join(" "); }).join("L"), x = h[0] + v[0] * 1.6, y = h[1] + v[1] * 1.6, c = D.colours[i % D.colours.length], head = "M" + [x + v[0] * 3, y + v[1] * 3] + "L" + [x - v[1] * 3.3 - v[0] * 1.6, y + v[0] * 3.3 - v[1] * 1.6] + "L" + [x + v[1] * 3.3 - v[0] * 1.6, y - v[0] * 3.3 - v[1] * 1.6] + "Z";
      make("path", { "class": "b", d: d }, e); make("path", { "class": "b", d: head, style: "stroke-width:2.4" }, e); make("path", { "class": "l", d: d, stroke: c }, e); make("path", { d: head, fill: c, stroke: c, "stroke-width": 1, "stroke-linejoin": "round", "class": "h" }, e);
    }); bar();
  }
  function el(i) { return $("board").querySelector('g[data-i="' + i + '"]'); }
  /** The thread follows its own arrow out of the knot, like a snake. */
  function slide(i, then) {
    var e = el(i), t = g.k.t[i], v = E.D[t.d], p = t.c.map(xy), len = (p.length - 1) * U, h = p[p.length - 1], far = Math.max(g.k.w, g.k.h) * U + len; e.removeAttribute("tabindex"); $("board").appendChild(e);
    if (K.calm) { e.remove(); then(); return; }
    var d = "M" + p.map(function (q) { return q.join(" "); }).join("L") + "L" + (h[0] + v[0] * far) + " " + (h[1] + v[1] * far), out = e.querySelectorAll("path"), t0 = performance.now(), time = 420 + len * 5, done = false;
    [0, 2].forEach(function (n) { out[n].setAttribute("d", d); out[n].setAttribute("stroke-dasharray", len + " " + far * 3); });
    function end() { if (!done) { done = true; e.remove(); then(); } } setTimeout(end, time + 400);
    (function step() { if (done) return; var q = Math.min(1, (performance.now() - t0) / time), go = q * q * (far - 2); [0, 2].forEach(function (n) { out[n].setAttribute("stroke-dashoffset", -go); }); [1, 3].forEach(function (n) { out[n].setAttribute("transform", "translate(" + v[0] * go + " " + v[1] * go + ")"); }); if (q < 1) requestAnimationFrame(step); else end(); })();
  }
  function pull(i) {
    if (over || !g.on[i]) return; [].forEach.call($("board").querySelectorAll(".see,.held"), function (e) { e.classList.remove("see", "held"); });
    var by = E.held(g.k, i, g.on), e = el(i);
    if (by >= 0) { e.classList.remove("no"); void e.getBoundingClientRect(); e.classList.add("no"); el(by).classList.add("held"); K.note(150, .25, .1, "triangle"); tell(K.one(T.held, tries++)); return; }
    g.on[i] = 0; keep(); var n = left(), all = g.on.length; K.step(all - n - 1); bar(); tell(n === all - 1 ? T.good[0] : n === Math.floor(all / 2) ? T.good[1] : n === 2 ? T.good[2] : ""); busy++; var mine = g; if (!n) over = true;
    slide(i, function () { busy--; if (g === mine && over && !busy) { K.chord(); setTimeout(function () { if (g === mine) win(); }, K.calm ? 300 : 1900); } });
  }
  function win() {
    over = true; if (!fun) { me.today.k[g.r] = habit(g.seed, g.r); me.today.g = null; if (g.r === 2) K.played(); K.save(); }
    $("q").textContent = g.h.q; $("line").textContent = g.h.kind; $("what").textContent = g.h.what; $("by").textContent = g.h.by; $("next").textContent = fun ? T.more : g.r === 2 ? T.last : T.next; $("back").hidden = !fun; K.show("res"); $("res").focus({ preventScroll: true });
  }
  function finish() { fun = false; $("lines").innerHTML = ""; me.today.k.forEach(function (k) { var b = document.createElement("blockquote"); b.textContent = T.habits[k].kind; $("lines").appendChild(b); }); $("days").textContent = K.daysText(); $("share").textContent = T.share; K.show("end"); }
  function begin() { fun = false; var t = K.day(); if (me.today.d !== t || !me.today.k) { me.today = { d: t, k: [], g: null }; K.save(); K.count("open"); } var s = K.dayNumber(t), o = me.today.g; if (me.today.k.length >= 3) finish(); else start(me.today.k.length, s, o && o.seed === s && o.r === me.today.k.length ? o.on : null); }
  function again() { fun = true; start(1, 100000 + Math.floor(Math.random() * 900000)); }
  // Anywhere on a thread counts as tapping it; a gap counts for the nearest one.
  $("board").addEventListener("click", function (e) {
    var b = $("board").getBoundingClientRect(), x = (e.clientX - b.left) / b.width * g.k.w * U, y = (e.clientY - b.top) / b.height * g.k.h * U, best = -1, near = U * 1.1;
    g.k.t.forEach(function (t, i) { if (g.on[i]) t.c.forEach(function (c) { var q = xy(c), d = Math.hypot(q[0] - x, q[1] - y); if (d < near) { near = d; best = i; } }); }); if (best >= 0) pull(best);
  });
  $("board").addEventListener("keydown", function (e) { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); var i = e.target.getAttribute("data-i"); if (i === null) return; pull(+i); if (!g.on[i]) { var n = $("board").querySelector("g[tabindex]"); if (n) n.focus({ preventScroll: true }); } });
  $("hint").onclick = function () { if (over) return; for (var i = 0; i < g.on.length; i++) if (g.on[i] && E.held(g.k, i, g.on) < 0) { [].forEach.call($("board").querySelectorAll(".see,.held"), function (e) { e.classList.remove("see", "held"); }); el(i).classList.add("see"); return; } };
  $("start").onclick = begin; $("next").onclick = function () { if (fun) again(); else if (me.today.k.length >= 3) finish(); else start(me.today.k.length, g.seed); }; $("back").onclick = finish; $("more").onclick = again;
  $("share").onclick = function () { K.share(T.title + " 🧵\n" + T.shareText + "\n" + me.today.k.map(function (k) { return "· " + T.habits[k].kind; }).join("\n")); };
  if (me.today.d === K.day() && me.today.k) { if (me.today.k.length >= 3) $("start").textContent = T.again; else if (me.today.k.length || me.today.g) $("start").textContent = T.cont; }
})();
