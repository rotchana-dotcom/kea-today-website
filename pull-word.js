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

/* Sentences that lose words. Used by the page and by the test. */
var ENGINE = (function () {
  /** The words still hanging, read as one sentence. Thai is written without spaces. */
  function say(words, out, lang) {
    var l = words.filter(function (_, i) { return !out[i]; }); if (!l.length) return ""; if (lang === "th") return l.join("").replace(/_/g, " ").trim();
    var s = l.join(" ").replace(/[\s,.]+$/, ""); return s.charAt(0).toUpperCase() + s.slice(1) + (/[?!]$/.test(s) ? "" : ".");
  }
  /** A typed thought in words. "can't" becomes "can" + "not", so the "not" can be pulled; the same for ไม่ in Thai. */
  function cut(text) {
    text = text.replace(/\s+/g, " ").trim(); if (!text) return []; var th = /[\u0e01-\u0e59]/.test(text), out = [];
    if (!th) return text.replace(/\bcan['’]t\b/gi, "can not").replace(/\bcannot\b/gi, "can not").replace(/\bwon['’]t\b/gi, "will not").replace(/\bshan['’]t\b/gi, "shall not").replace(/\b([a-z]+)n['’]t\b/gi, "$1 not").split(" ");
    if (window.Intl && Intl.Segmenter) { var it = new Intl.Segmenter("th", { granularity: "word" }).segment(text)[Symbol.iterator](), x; while (!(x = it.next()).done) if (x.value.segment.trim()) out.push(x.value.segment); } else out = text.split(" ");
    return out.reduce(function (a, w) { return a.concat(w.indexOf("ไม่") === 0 && w.length > 3 ? ["ไม่", w.slice(3)] : [w]); }, []);
  }
  return { say: say, cut: cut };
})();

/* Pull the Word That Hurts: Mind's daily game. Made by scripts/make-pull-word.cjs. */
(function () {
  var T = window.GD.t, K = KIT("pull-word", T, "/pull-word"), $ = K.$, me = K.me, E = ENGINE, g, own = false, long = false, run = 0, busy = false, miss = 0, FALL = K.calm ? 0 : 560;
  /** Three a day, the same for everybody; all of them before one comes back. */
  function which(seed, r) { return (seed * 3 + r) % T.thoughts.length; }
  /** Keep playing: one word out at first, then two, three and four; always the one you have met least. */
  function further() {
    var need = run < 3 ? 1 : run < 7 ? 2 : run < 11 ? 3 : run % 4 === 3 ? 2 : run % 2 ? 3 : 4, met = me.met = me.met || {}, l = T.thoughts.map(function (t, i) { return i; }).filter(function (i) { return me.today.k.indexOf(i) < 0 && i !== (g && g.i); }), best = 1e9, pool = [];
    function cost(i) { return (met[i] || 0) * 10 + Math.abs(T.thoughts[i].x.length - need); } l.forEach(function (i) { best = Math.min(best, cost(i)); }); pool = l.filter(function (i) { return cost(i) === best; }); var i = pool[Math.floor(Math.random() * pool.length)];
    own = false; long = true; g = { i: i, t: T.thoughts[i], out: {} }; busy = false; total(); screen(false); K.show("play"); hang(); ask();
  }
  function total() { var n = me.total || 0; $("of").textContent = n === 1 ? T.total1 : K.fill(T.total, n); }
  function keep() { if (!own && !long) { me.today.g = { r: g.r, out: g.out }; K.save(); } }
  function tell(s, oops) { $("say").textContent = s; $("say").className = oops ? "oops" : ""; }
  function left() { return g.t.x.filter(function (i) { return !g.out[i]; }).length; }
  function ask() { var n = left(); tell(own ? T.ownHow : n < g.t.x.length ? T.one : n === 1 ? T.how : n === 2 ? T.how2 : n === 3 ? T.how3 : T.how4); }
  function hang() { $("rail").innerHTML = ""; $("rail").className = ""; g.t.w.forEach(function (w, i) { var b = document.createElement("button"); b.textContent = w.replace("_", ""); if (g.out[i]) b.className = "gone"; b.onclick = function () { pull(i); }; $("rail").appendChild(b); }); }
  function screen(form) { $("own").hidden = !form; ["say", "rail"].forEach(function (i) { $(i).hidden = form; }); $("tools").hidden = form || !own; $("hint").hidden = own; }
  function start(r, out) { own = long = false; var i = which(K.dayNumber(K.day()), r); g = { r: r, i: i, t: T.thoughts[i], out: out || {} }; busy = false; $("of").textContent = K.fill(T.of, r + 1); screen(false); K.show("play"); hang(); ask(); keep(); if (!left()) win(); }
  function off(i, then) { var b = $("rail").children[i]; b.classList.remove("see", "back"); b.classList.add("fall"); K.note(own || g.t.x.indexOf(i) >= 0 ? 392 : 196, .3, .1, "triangle"); setTimeout(function () { b.classList.add("gone"); b.classList.remove("fall"); then(b); }, FALL); }
  function pull(i) {
    if (busy || g.out[i]) return; var mine = g;
    if (own) { if (g.t.w.length - g.order.length < 2) return; busy = true; g.out[i] = 1; g.order.push(i); off(i, function () { busy = false; $("undo").disabled = false; }); return; }
    [].forEach.call($("rail").children, function (b) { b.classList.remove("see"); });
    if (g.t.x.indexOf(i) >= 0) { g.out[i] = 1; keep(); off(i, function () { if (g !== mine || g.won) return; if (left()) { K.step(4); ask(); return; } g.won = busy = true; $("rail").className = "won"; tell(""); K.chord(); setTimeout(function () { if (g === mine) win(); }, K.calm ? 300 : 1300); }); return; }
    // A wrong word: read what is left, have a laugh, and hang it back.
    busy = true; off(i, function (b) { if (g !== mine) return; var gap = {}; for (var k in g.out) gap[k] = g.out[k]; gap[i] = 1; tell(g.t.r[i] || K.one(T.odd, miss++ + g.i).replace("{s}", E.say(g.t.w, gap, T.lang)), true); setTimeout(function () { if (g !== mine) return; b.classList.remove("gone"); b.classList.add("back"); busy = false; }, K.calm ? 1200 : 1900); });
  }
  function result(was, now, note) { $("old").textContent = was; $("line").textContent = now; $("what").textContent = note; K.show("res"); $("res").focus({ preventScroll: true }); }
  function win() {
    me.total = (me.total || 0) + 1; me.met = me.met || {}; me.met[g.i] = (me.met[g.i] || 0) + 1;
    if (long) { run++; K.save(); $("next").textContent = T.nextOne; $("back").textContent = T.stop; $("back").hidden = false; result(E.say(g.t.w, {}, T.lang), E.say(g.t.w, g.out, T.lang), g.t.n); return; }
    me.today.k[g.r] = g.i; me.today.g = null; if (g.r === 2) K.played(); K.save(); $("next").textContent = g.r === 2 ? T.last : T.next; $("back").hidden = true;
    result(E.say(g.t.w, {}, T.lang), E.say(g.t.w, g.out, T.lang), g.t.n);
  }
  function kind(i) { var t = T.thoughts[i], o = {}; t.x.forEach(function (x) { o[x] = 1; }); return E.say(t.w, o, T.lang); }
  function finish() { own = long = false; run = 0; ALBUM(T.album, T.thoughts.map(function (t, i) { var o = {}; t.x.forEach(function (k) { o[k] = 1; }); return (me.met || {})[i] ? { i: "", t: E.say(t.w, o, T.lang) + "\n" + t.n } : null; }), T.out); $("lines").innerHTML = ""; me.today.k.forEach(function (k) { var b = document.createElement("blockquote"); b.textContent = kind(k); $("lines").appendChild(b); }); $("days").textContent = K.daysText(); $("share").textContent = T.share; K.show("end"); $("end").focus({ preventScroll: true }); }
  function begin() { var t = K.day(); if (me.today.d !== t || !Array.isArray(me.today.k)) { me.today = { d: t, k: [], g: null }; K.save(); K.count("open"); } var n = me.today.k.length, o = me.today.g; if (n >= 3) finish(); else start(n, o && o.r === n ? o.out : null); }
  function form() { own = true; long = false; $("of").textContent = T.own; $("text").value = ""; screen(true); K.show("play"); }
  $("hang").onclick = function () { var w = E.cut($("text").value.slice(0, 90)); if (w.length < 2) { $("text").focus(); return; } g = { t: { w: w, x: [], r: {} }, out: {}, order: [] }; busy = false; screen(false); hang(); ask(); $("undo").disabled = true; window.scrollTo(0, 0); };
  $("undo").onclick = function () { if (busy || !g.order.length) return; var i = g.order.pop(), b = $("rail").children[i]; g.out[i] = 0; b.className = "back"; $("undo").disabled = !g.order.length; };
  $("done").onclick = function () { if (busy) return; var l = /[\u0e01-\u0e59]/.test(g.t.w.join("")) ? "th" : "en"; K.chord(); $("next").textContent = T.another; $("back").textContent = T.again; $("back").hidden = false; result(E.say(g.t.w, {}, l), E.say(g.t.w, g.out, l), T.ownNote); };
  $("hint").onclick = function () { if (busy) return; for (var k = 0; k < g.t.x.length; k++) if (!g.out[g.t.x[k]]) { $("rail").children[g.t.x[k]].classList.add("see"); return; } };
  $("start").onclick = begin; $("next").onclick = function () { if (long) further(); else if (own) form(); else if (me.today.k.length >= 3) finish(); else start(me.today.k.length); }; $("back").onclick = finish; $("more").onclick = form; $("keep").onclick = function () { run = 0; further(); };
  $("share").onclick = function () { K.share(T.title + " 🧵\n" + T.shareText + "\n" + me.today.k.map(function (k) { return "· " + kind(k); }).join("\n")); };
  if (me.today.d === K.day() && me.today.k) { if (me.today.k.length >= 3) $("start").textContent = T.again; else if (me.today.k.length || me.today.g) $("start").textContent = T.cont; }
})();

/* A collection that only grows, the same in all five games. items: {i: picture or word, t: what it says} or null for not found yet. jar: take one out at a time. */
function ALBUM(title, items, jar) {
  var box = document.getElementById("album"), got = items.filter(Boolean); box.innerHTML = ""; box.hidden = !got.length; if (!got.length) return;
  if (!document.getElementById("albcss")) { var c = document.createElement("style"); c.id = "albcss"; c.textContent = "#album{margin:18px 0 8px;text-align:center}#album h3{margin:0 0 8px;font-size:1.05rem;line-height:1.4}#album div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#album div button,#album div i{min-width:48px;min-height:48px;border:2px solid;border-radius:14px;background:none;font:inherit;font-weight:600;line-height:1.2;padding:4px 9px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;color:inherit}#album div i{opacity:.35;border-style:dashed}#album div svg{width:58px;height:58px}#album .big{font-size:1.5rem}#album button[aria-pressed=true]{outline:3px solid;outline-offset:2px}#album p{flex:0 0 100%;margin:6px 0;min-height:1.5em;text-wrap:balance;white-space:pre-line}"; document.head.appendChild(c); }
  var h = document.createElement("h3"), d = document.createElement("div"), p = document.createElement("p"); h.textContent = title + " · " + got.length + "/" + items.length; p.setAttribute("role", "status"); box.appendChild(h); box.appendChild(d); box.appendChild(p);
  if (jar) { var b = document.createElement("button"), last = -1; b.textContent = jar; b.onclick = function () { var n = Math.floor(Math.random() * got.length); if (n === last) n = (n + 1) % got.length; last = n; p.textContent = got[n].t; }; d.appendChild(b); return; }
  items.forEach(function (x) { if (!x) { if (items.length <= 20) { var q = document.createElement("i"); q.textContent = "?"; d.appendChild(q); } return; } var b = document.createElement("button"); if (x.svg) b.innerHTML = x.svg; else b.textContent = x.i; if (x.big) b.className = "big"; b.setAttribute("aria-label", x.l || x.i); b.onclick = function () { [].forEach.call(d.children, function (e) { e.removeAttribute("aria-pressed"); }); b.setAttribute("aria-pressed", true); p.textContent = x.t; p.remove(); var e = b; while (e.nextElementSibling && Math.abs(e.nextElementSibling.offsetTop - b.offsetTop) < 14) e = e.nextElementSibling; e.after(p); }; d.appendChild(b); }); // it opens under the row you tapped
}
