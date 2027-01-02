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

/* Which four boxes and which eight words: two words for each box, and no word that would fit two boxes on the table. */
var ENGINE = (function () {
  function rnd(s) { s = s >>> 0; return function () { s = (s + 0x6d2b79f5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function mix(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  /** words: [{b: [boxes]}]. Gives {boxes: [4 names], words: [[word number, box], …8]}, no two of the same box in a row more than needed. */
  function pick(words, names, seed, skip, most) {
    skip = skip || {};
    for (var t = 0; t < (most || 4000); t++) {
      var r = rnd(seed * 2654435 + t * 7919 + 11), b = mix(names, r).slice(0, 4), out = [], ok = true;
      for (var i = 0; i < 4 && ok; i++) { var fit = []; words.forEach(function (w, n) { if (w.b.indexOf(b[i]) >= 0 && (t > 2000 || !skip[n]) && b.filter(function (q) { return w.b.indexOf(q) >= 0; }).length === 1) fit.push(n); }); if (fit.length < 2) ok = false; else mix(fit, r).slice(0, 2).forEach(function (n) { out.push([n, b[i]]); }); }
      if (ok) return { boxes: b, words: mix(out, r) };
    }
    return null;
  }
  /** Going on and on: met = the words already seen, oldest first. Keeps as many of them away as it can. */
  function further(words, names, seed, met) { for (var keep = met.length; keep > 0; keep -= 4) { var skip = {}; met.slice(-keep).forEach(function (n) { skip[n] = 1; }); var q = pick(words, names, seed + keep, skip, 400); if (q) return q; } return pick(words, names, seed); }
  /** Worked out from the start of the month of 30, day by day, so the words of the last two days stay away. */
  function today(words, names, day) { var was = [], q; for (var d = day - day % 30; d <= day; d++) { var skip = {}; was.slice(-2).forEach(function (l) { l.words.forEach(function (w) { skip[w[0]] = 1; }); }); q = pick(words, names, d, skip); was.push(q); } return q; }
  return { rnd: rnd, mix: mix, pick: pick, further: further, today: today };
})();

/* What's Hiding in the Word? Spoken's daily game. Made by scripts/make-hidden-words.cjs. */
(function () {
  var D = window.GD, T = D.t, K = KIT("hidden-words", T, "/hidden-words"), $ = K.$, me = K.me, E = ENGINE, W = T.words, names = Object.keys(T.boxes), q, n, miss, hits, fun = false, done = false, met = [];
  function pop(e, c) { e.classList.remove("pop", "no"); void e.offsetWidth; e.classList.add(c); }
  function keep() { if (!fun) { me.today.n = hits.length; me.today.hits = hits; K.save(); } }
  function deal(seed) { q = fun ? E.further(W, names, seed, met) : E.today(W, names, seed); }
  function word() {
    var w = W[q.words[n][0]]; miss = 0; done = false; $("of").textContent = fun ? K.fill(T.so, me.opened || 0) : K.fill(T.of, n + 1); $("stop").hidden = true; $("word").textContent = w.w; $("gloss").textContent = w.th; $("gloss").hidden = !w.th; $("say").textContent = T.ask; $("story").textContent = ""; $("story").hidden = true; $("next").hidden = true; $("boxes").hidden = false; pop($("entry"), "pop");
    [].forEach.call($("boxes").children, function (b, i) { var x = T.boxes[q.boxes[i]]; b.className = ""; b.disabled = false; b.innerHTML = ""; var s = document.createElement("span"); s.textContent = x[0]; s.setAttribute("aria-hidden", "true"); b.appendChild(s); b.appendChild(document.createTextNode(x[1])); });
  }
  function guess(i) {
    if (done) return; var b = $("boxes").children[i], w = q.words[n]; if (b.disabled) return;
    if (q.boxes[i] !== w[1]) { miss++; b.disabled = true; b.className = "not"; pop($("entry"), "no"); K.note(165, .3, .1, "triangle"); $("say").textContent = K.one(T.wrong, n + miss); return; }
    done = true; me.shelf = me.shelf || {}; me.shelf[W[w[0]].w] = 1; K.save(); hits.push(miss ? 0 : 1); if (fun) { met = met.filter(function (x) { return x !== w[0]; }); met.push(w[0]); me.opened = (me.opened || 0) + 1; K.save(); $("of").textContent = K.fill(T.so, me.opened); $("stop").hidden = false; } keep(); b.className = "yes"; K.step(n + 2); setTimeout(function () { K.step(n + 4); }, 110); [].forEach.call($("boxes").children, function (x) { x.disabled = true; if (x !== b) x.className = "not"; });
    $("say").textContent = K.one(miss ? T.later : T.right, n) + " " + T.boxes[w[1]][0]; $("story").textContent = W[w[0]].s; $("story").hidden = false; $("next").textContent = n === 7 && !fun ? T.last : T.next; $("next").hidden = false; $("next").focus({ preventScroll: true }); $("next").scrollIntoView({ block: "nearest" });
  }
  function start(seed, had) { hits = had || []; n = hits.length; deal(seed); K.show("play"); word(); }
  function read(i) { var w = q.words[i], x = W[w[0]]; $("read").textContent = T.boxes[w[1]][0] + " " + x.w + (x.th ? " (" + x.th + ")" : "") + ": " + x.s; [].forEach.call($("list").children, function (b, k) { b.setAttribute("aria-pressed", k === i); }); }
  function finish() {
    var h = hits.reduce(function (a, b) { return a + b; }, 0); $("score").textContent = h ? K.fill(T.score, h) : ""; ALBUM(T.album, W.map(function (w) { return (me.shelf || {})[w.w] ? { i: w.w, t: (w.th ? w.th + "\n" : "") + w.s } : null; })); $("marks").innerHTML = hits.map(function (x) { return '<i class="' + (x ? "y" : "") + '"></i>'; }).join(""); $("list").innerHTML = "";
    q.words.forEach(function (w, i) { var b = document.createElement("button"); b.textContent = W[w[0]].w; b.onclick = function () { read(i); }; $("list").appendChild(b); }); read(0); if (!fun) K.chord(); $("days").textContent = K.daysText(); $("share").textContent = T.share; $("share").hidden = fun; K.show("end"); $("end").focus({ preventScroll: true });
  }
  function begin() { fun = false; var t = K.day(), s = K.dayNumber(t); if (me.today.d !== t || !Array.isArray(me.today.hits)) { me.today = { d: t, hits: [], n: 0 }; K.save(); K.count("open"); } if (me.today.hits.length >= 8) { hits = me.today.hits.slice(0, 8); deal(s); finish(); } else start(s, me.today.hits.slice()); }
  $("boxes").onclick = function (e) { var b = e.target.closest("button"); if (b) guess([].indexOf.call($("boxes").children, b)); };
  $("start").onclick = begin; $("next").onclick = function () { if (n === 7 && fun) { further(); window.scrollTo(0, 0); } else if (n === 7) { K.played(); finish(); } else { n++; word(); window.scrollTo(0, 0); } };
  function further() { fun = true; start(100000 + Math.floor(Math.random() * 900000)); }
  $("more").onclick = function () { met = q.words.map(function (w) { return w[0]; }); further(); }; $("stop").onclick = begin;
  $("share").onclick = function () { var h = hits.reduce(function (a, b) { return a + b; }, 0); K.share(T.title + " 📖\n" + K.fill(T.shareText, h) + "\n" + hits.map(function (x) { return x ? "🟩" : "🟨"; }).join("")); };
  if (me.today.d === K.day() && Array.isArray(me.today.hits)) $("start").textContent = me.today.hits.length >= 8 ? T.again : me.today.hits.length ? T.cont : T.start;
})();

/* A collection that only grows, the same in all five games. items: {i: picture or word, t: what it says} or null for not found yet. jar: take one out at a time. */
function ALBUM(title, items, jar) {
  var box = document.getElementById("album"), got = items.filter(Boolean); box.innerHTML = ""; box.hidden = !got.length; if (!got.length) return;
  if (!document.getElementById("albcss")) { var c = document.createElement("style"); c.id = "albcss"; c.textContent = "#album{margin:18px 0 8px;text-align:center}#album h3{margin:0 0 8px;font-size:1.05rem;line-height:1.4}#album div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#album div button,#album div i{min-width:48px;min-height:48px;border:2px solid;border-radius:14px;background:none;font:inherit;font-weight:600;line-height:1.2;padding:4px 9px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;color:inherit}#album div i{opacity:.35;border-style:dashed}#album div svg{width:58px;height:58px}#album .big{font-size:1.5rem}#album button[aria-pressed=true]{outline:3px solid;outline-offset:2px}#album p{flex:0 0 100%;margin:6px 0;min-height:1.5em;text-wrap:balance;white-space:pre-line}"; document.head.appendChild(c); }
  var h = document.createElement("h3"), d = document.createElement("div"), p = document.createElement("p"); h.textContent = title + " · " + got.length + "/" + items.length; p.setAttribute("role", "status"); box.appendChild(h); box.appendChild(d); box.appendChild(p);
  if (jar) { var b = document.createElement("button"), last = -1; b.textContent = jar; b.onclick = function () { var n = Math.floor(Math.random() * got.length); if (n === last) n = (n + 1) % got.length; last = n; p.textContent = got[n].t; }; d.appendChild(b); return; }
  items.forEach(function (x) { if (!x) { if (items.length <= 20) { var q = document.createElement("i"); q.textContent = "?"; d.appendChild(q); } return; } var b = document.createElement("button"); if (x.svg) b.innerHTML = x.svg; else b.textContent = x.i; if (x.big) b.className = "big"; b.setAttribute("aria-label", x.l || x.i); b.onclick = function () { [].forEach.call(d.children, function (e) { e.removeAttribute("aria-pressed"); }); b.setAttribute("aria-pressed", true); p.textContent = x.t; p.remove(); var e = b; while (e.nextElementSibling && Math.abs(e.nextElementSibling.offsetTop - b.offsetTop) < 14) e = e.nextElementSibling; e.after(p); }; d.appendChild(b); }); // it opens under the row you tapped
}
