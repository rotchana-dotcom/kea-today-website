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

/* The rules of "Who Did That?!": things in crates, four to a crate. Used by the page and by the tests. */
var ENGINE = (function () {
  var CAP = 4, ROUNDS = [{ k: 3, e: 2 }, { k: 4, e: 2 }, { k: 5, e: 2 }], KINDS = 7;
  function rnd(s) { s = s >>> 0; return function () { s = (s + 0x6d2b79f5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function mix(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function copy(c) { return c.map(function (x) { return x.slice(); }); }
  function same(x) { for (var i = 1; i < x.length; i++) if (x[i] !== x[0]) return false; return true; }
  function full(x) { return x.length === CAP && same(x); }
  function won(c) { return c.every(function (x) { return !x.length || full(x); }); }
  /** How many things go along: all the same ones on top, as far as there is room. 0 = not allowed. */
  function can(c, a, b) {
    var x = c[a], y = c[b]; if (a === b || !x.length || y.length >= CAP || (y.length && y[y.length - 1] !== x[x.length - 1])) return 0;
    var n = 1; while (n < x.length && x[x.length - 1 - n] === x[x.length - 1]) n++; return Math.min(n, CAP - y.length);
  }
  function move(c, a, b) { var n = can(c, a, b), d = copy(c); for (var i = 0; i < n; i++) d[b].push(d[a].pop()); return d; }
  /** Moves worth making: a finished crate stays, and one kind alone in a crate gains nothing from another empty one. */
  function moves(c) {
    var out = [], empty = -1; for (var b = 0; b < c.length; b++) if (!c[b].length) { empty = b; break; }
    for (var a = 0; a < c.length; a++) { if (!c[a].length || full(c[a])) continue; for (b = 0; b < c.length; b++) if (c[b].length && can(c, a, b)) out.push([a, b, same(c[a]) ? 0 : 1]); if (empty >= 0 && !same(c[a])) out.push([a, empty, 2]); }
    return out.sort(function (x, y) { return x[2] - y[2]; });
  }
  function key(c) { return c.map(function (x) { return x.join(""); }).sort().join("|"); }
  /** The way out as a list of moves; null = there is none; undefined = too long to look. */
  function solve(c, most) {
    var seen = {}, left = most || 40000, path = [];
    function go(s) { if (won(s)) return true; var k = key(s); if (seen[k]) return false; seen[k] = 1; if (left-- < 0) return undefined; var m = moves(s); for (var i = 0; i < m.length; i++) { path.push(m[i]); var r = go(move(s, m[i][0], m[i][1])); if (r !== false) return r; path.pop(); } return false; }
    var r = go(c); return r ? path.map(function (m) { return [m[0], m[1]]; }) : r === false ? null : undefined;
  }
  /** The same muddle for everybody on the same day. Always one that can be tidied, with no crate finished at the start. */
  function deal(seed, round) {
    var R = ROUNDS[round];
    for (var t = 0; ; t++) {
      var r = rnd(seed * 1009 + round * 101 + t * 7919 + 17), kinds = mix([0, 1, 2, 3, 4, 5, 6], r).slice(0, R.k), all = []; kinds.forEach(function (k) { for (var i = 0; i < CAP; i++) all.push(k); }); all = mix(all, r);
      var c = []; for (var i = 0; i < R.k; i++) c.push(all.slice(i * CAP, i * CAP + CAP));
      var twins = 0; c.forEach(function (x) { for (var j = 1; j < x.length; j++) if (x[j] === x[j - 1]) twins++; }); for (i = 0; i < R.e; i++) c.push([]);
      if (twins <= round && !c.some(full) && solve(c)) return c;
    }
  }
  /** The kea takes one thing out of a finished crate and drops it where it is a nuisance, but only where it can still be tidied. */
  function steal(c, from, r) {
    var it = c[from][0], to = []; c.forEach(function (x, i) { if (i !== from && x.length < CAP && !full(x)) to.push([i, x.length ? 0 : 1]); });
    to = mix(to, r).sort(function (x, y) { return x[1] - y[1]; });
    for (var i = 0; i < to.length; i++) { var d = copy(c); d[from].pop(); d[to[i][0]].push(it); if (!won(d) && solve(d)) return { from: from, to: to[i][0], it: it, c: d }; }
    return null;
  }
  return { CAP: CAP, ROUNDS: ROUNDS, KINDS: KINDS, rnd: rnd, mix: mix, full: full, won: won, can: can, move: move, moves: moves, solve: solve, deal: deal, steal: steal };
})();

/* Sort the Light: Echoes' colour game, an add-on to Walk to the Light. Made by scripts/make-pour-light.cjs; the rules are Kea's (scripts/who-did-that/engine.js). */
(function () {
  var D = window.GD, T = D.t, K = KIT("pour-light", T, "/pour-light"), $ = K.$, me = K.me, E = ENGINE, c, old = [], pick = null, fun = false, over = false;
  function weekday() { return new Date().getDay(); }
  /** Today's colour is always among them: it changes places with the first one. */
  function deal(seed, round) { var d = E.deal(seed, round), w = weekday(), a = d[0][0]; if (d.some(function (x) { return x.indexOf(w) >= 0; })) return d; return d.map(function (x) { return x.map(function (k) { return k === a ? w : k; }); }); }
  function keep() { if (!fun) { me.today.c = c; K.save(); } }
  function tell(s) { $("say").textContent = s; }
  function kinds() { return c.reduce(function (a, x) { return a + x.length; }, 0) / E.CAP; }
  function draw(to, n) {
    var left = kinds() - c.filter(E.full).length; $("of").textContent = fun ? T.extra : T.of; $("left").textContent = left === 1 ? T.left1 : K.fill(T.left, left); $("undo").disabled = !old.length; $("jars").className = c.length > 6 ? "seven" : "";
    while ($("jars").children.length > c.length) $("jars").lastChild.remove(); while ($("jars").children.length < c.length) $("jars").appendChild(document.createElement("button"));
    c.forEach(function (x, i) {
      var b = $("jars").children[i]; b.innerHTML = ""; b.className = (pick === i ? "on " : "") + (E.full(x) ? "ok" : ""); b.style.setProperty("--j", x.length ? D.hex[x[0]] : "#fff"); b.setAttribute("aria-label", K.fill(T.jar, i + 1) + ": " + (x.map(function (k) { return T.days7[k][1]; }).reverse().join(", ") || T.empty));
      x.forEach(function (k, j) { var e = document.createElement("i"); e.textContent = D.mark[k]; e.style.setProperty("--c", D.hex[k]); if (j === x.length - 1) e.className = "top"; if (i === to && j >= x.length - n) e.className += " new"; b.appendChild(e); });
    });
  }
  function start(first, isFun) { fun = isFun; over = false; c = first; old = []; pick = null; keep(); K.show("play"); tell(T.how); draw(); if (E.won(c)) win(); }
  function tap(i) {
    if (over) return; if (pick === null) { if (!c[i].length || E.full(c[i])) return; pick = i; K.note(330, .2, .07); draw(); return; }
    if (pick === i) { pick = null; draw(); return; } var n = E.can(c, pick, i);
    if (!n) { pick = null; draw(); $("jars").children[i].classList.add("no"); K.note(165, .25, .09, "triangle"); tell(T.no); return; }
    old.push(c); c = E.move(c, pick, i); pick = null; keep(); draw(i, n); var done = E.full(c[i]); if (done) { K.step(4); setTimeout(function () { K.step(6); }, 110); } else K.step(c[i].length); tell(done ? T.full : "");
    if (E.won(c)) { over = true; K.chord(); setTimeout(win, K.calm ? 200 : 1100); }
  }
  function win() { over = true; if (!fun && !me.today.won) { me.today.won = 1; K.played(); } finish(); }
  function finish() { var d = T.days7[weekday()]; $("ball").style.setProperty("--c", D.hex[weekday()]); $("colour").textContent = d[1]; $("line").textContent = d[2]; $("dayname").textContent = d[0]; $("days").textContent = K.daysText(); $("share").textContent = T.share; K.show("end"); $("end").focus({ preventScroll: true }); }
  function begin() {
    var t = K.day(); if (me.today.d !== t) { me.today = { d: t }; K.save(); K.count("open"); } if (me.today.won) { finish(); return; }
    start(Array.isArray(me.today.c) ? me.today.c : deal(K.dayNumber(t) + 5000, 1), false);
  }
  $("jars").onclick = function (e) { var b = e.target.closest("button"); if (b) tap([].indexOf.call($("jars").children, b)); };
  $("undo").onclick = function () { if (over || !old.length) return; c = old.pop(); pick = null; keep(); tell(""); draw(); };
  $("hint").onclick = function () {
    if (over) return; pick = null; var way = E.solve(c), back = false; while (!way && old.length) { c = old.pop(); way = E.solve(c); back = true; } if (!way) { c = deal(K.dayNumber(K.day()) + 5000, 1); way = E.solve(c); back = true; }
    keep(); draw(); tell(back ? T.back : T.how); if (way && way.length) way[0].forEach(function (i) { $("jars").children[i].classList.add("see"); });
  };
  $("start").onclick = begin; $("more").onclick = function () { start(deal(100000 + Math.floor(Math.random() * 900000), 2), true); };
  $("share").onclick = function () { var d = T.days7[weekday()]; K.share(T.title + " ✨\n" + K.fill(T.shareText, d[1]) + "\n" + d[2]); };
  if (me.today.d === K.day()) $("start").textContent = me.today.won ? T.again : me.today.c ? T.cont : T.start;
})();
