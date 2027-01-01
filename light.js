/* Walk to the Light. One control: hold to breathe in, let go to breathe out. No timer, no points, no losing.
   Shares the lanterns with the daily page (localStorage "kea-today"), so a day lit here is lit there. */
(function () {
  var T = window.KL, $ = function (i) { return document.getElementById(i); }, KEY = "kea-today", N = 6, GAP = 360, me = {};
  try { me = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  me.lit = me.lit || []; me.seen = me.seen || []; me.done = me.done || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) {} }
  function day() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function fresh() { var t = day(); if (me.seen.indexOf(t) < 0) { me.seen.push(t); me.seen = me.seen.slice(-400); } if (me.doneDay !== t) { me.doneDay = t; me.done = {}; } save(); return t; }
  fresh();
  function litToday() { return me.lit.indexOf(day()) >= 0; }
  function fill(s, n) { return s.replace("{n}", n); }
  function count(type) {
    var v = ""; try { v = localStorage.getItem("kea_growth_vid") || ""; } catch (e) {}
    try { fetch("https://app.kea.today/api/today/hit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type, src: "light-game", visitor: v, lang: T.lang, door: me.door || "", days: me.seen.length, lit: me.lit.length }), keepalive: true }).catch(function () {}); } catch (e) {}
  }
  var steps = []; fetch("data/the-600-steps" + (T.lang === "th" ? "-th" : "") + ".json").then(function (r) { return r.json(); }).then(function (d) { steps = d.steps; }).catch(function () {});

  // ---- the walk itself
  var goal, x, tx, breaths, level, holding = false, held = 0, state, thought = null, sparks = [], burst = 0, tIdx = Math.floor(Math.random() * T.thoughts.length), opened = false;
  function reset() {
    var n = me.lit.length; goal = (litToday() ? n - 1 : n) * GAP; x = tx = goal - GAP * 2 + 60; breaths = 0; level = 0; burst = 0; thought = null; state = "ready";
    $("dots").innerHTML = new Array(N + 1).join("<li></li>"); $("end").hidden = true; $("hold").hidden = false; $("dots").hidden = false; $("say").textContent = ""; $("top").classList.remove("off"); label(T.hold);
  }
  function label(s) { $("btn").textContent = s; }
  function down() {
    if (holding || state === "arrive" || state === "end") return; if (!opened) { opened = true; count("open"); }
    sound(); holding = true; held = 0; state = "walk"; $("hold").classList.add("in"); $("top").classList.add("off"); $("say").textContent = T.inn;
    if (breaths && breaths < N) { thought = { t: T.thoughts[tIdx++ % T.thoughts.length], a: 0, x: .86, y: .4, go: 0 }; }
    tone(true);
  }
  function up() {
    if (!holding) return; holding = false; $("hold").classList.remove("in"); tone(false);
    if (held < 1.5) { $("say").textContent = T.longer; label(T.hold); return; }
    breaths++; $("dots").children[breaths - 1].className = "on"; tx = goal - 34 - (GAP * 2 - 94) * (1 - breaths / N);
    $("say").textContent = T.out; label(T.hold); if (thought) thought.go = 1;
    for (var i = 0; i < 16; i++) sparks.push({ x: x + 18 + Math.random() * 20, y: -40 - Math.random() * 30, vx: 20 + Math.random() * 60, vy: -14 - Math.random() * 22, l: 1 });
    if (breaths === N) { state = "arrive"; $("hold").hidden = true; }
  }
  function arrive() {
    state = "end"; burst = 1; chime(); var first = !litToday(); if (first) { fresh(); me.lit.push(day()); me.done.light = 1; save(); count("light"); }
    $("say").textContent = ""; $("dots").hidden = true;
    setTimeout(function () {
      var n = me.lit.length, s = steps[(n - 1) % 600];
      $("esmall").textContent = s ? fill(T.step, s.n) + " · " + s.room : fill(T.step, n); $("etext").textContent = s ? s.text : ""; $("ecount").textContent = (n === 1 ? T.one : fill(T.count, n)) + " " + T.stay;
      $("ekea").textContent = T.kea + " “" + T.lines[n % T.lines.length] + "”"; $("end").hidden = false; $("again").focus({ preventScroll: true });
    }, 2600);
  }
  var H = $("hold");
  H.addEventListener("pointerdown", function (e) { e.preventDefault(); H.focus({ preventScroll: true }); try { H.setPointerCapture(e.pointerId); } catch (x) {} down(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (k) { H.addEventListener(k, up); }); H.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  H.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) down(); } });
  H.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); up(); } });
  addEventListener("blur", up); document.addEventListener("visibilitychange", function () { if (document.hidden) { up(); if (ac) ac.suspend(); } else if (ac && !me.mute) ac.resume(); });
  $("again").onclick = function () { reset(); H.focus({ preventScroll: true }); };

  // ---- sound: one soft chord that opens and closes with the breath
  var ac = null, pad = null, filt = null;
  function sound() {
    if (me.mute) return; if (ac) { ac.resume(); return; }
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { ac = new A(); pad = ac.createGain(); pad.gain.value = 0; filt = ac.createBiquadFilter(); filt.type = "lowpass"; filt.frequency.value = 300; filt.connect(pad); pad.connect(ac.destination);
      [110, 164.8, 220.6, 277.2].forEach(function (f) { var o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.value = .2; o.connect(g); g.connect(filt); o.start(); }); } catch (e) { ac = null; }
  }
  function tone(inn) { if (!ac || me.mute) return; var t = ac.currentTime; pad.gain.cancelScheduledValues(t); pad.gain.setTargetAtTime(inn ? .16 : .035, t, inn ? 1.5 : 2); filt.frequency.cancelScheduledValues(t); filt.frequency.setTargetAtTime(inn ? 900 : 280, t, inn ? 1.8 : 2); }
  function chime() { if (!ac || me.mute) return; [554.4, 659.3, 880, 1108.7].forEach(function (f, i) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .03); g.gain.exponentialRampToValueAtTime(.0005, t + 2.4); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 2.5); }); pad.gain.setTargetAtTime(0, ac.currentTime + 1, 2); }
  function mute() { $("snd").textContent = me.mute ? T.off : T.on; $("snd").setAttribute("aria-pressed", String(!me.mute)); }
  $("snd").onclick = function () { me.mute = me.mute ? 0 : 1; save(); mute(); if (ac) { if (me.mute) ac.suspend(); else ac.resume(); } }; mute();

  // ---- the whole path: 600 lanterns
  $("path").onclick = function () {
    var h = "", room = "", n = me.lit.length; steps.forEach(function (s) { if (s.room !== room) { h += (room ? "</div>" : "") + "<h3></h3><div>"; room = s.room; } h += '<i class="' + (s.n <= n ? "on" : s.n === n + 1 ? "next" : "") + '"></i>'; });
    $("rooms").innerHTML = h + "</div>"; var k = 0, last = ""; steps.forEach(function (s) { if (s.room !== last) { last = s.room; $("rooms").querySelectorAll("h3")[k++].textContent = s.room; } });
    $("mcount").textContent = n ? (n === 1 ? T.one : fill(T.count, n)) : T.none; $("end").hidden = true; $("map").hidden = false; $("map").scrollTop = 0; $("close").focus({ preventScroll: true });
  };
  $("close").onclick = function () { $("map").hidden = true; $("end").hidden = false; $("path").focus({ preventScroll: true }); }; addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("map").hidden) $("close").onclick(); });

  // ---- drawing
  var cv = $("c"), g = cv.getContext("2d"), W, Hh, S, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  function size() { var d = Math.min(2, devicePixelRatio || 1); W = innerWidth; Hh = innerHeight; cv.width = W * d; cv.height = Hh * d; g.setTransform(d, 0, 0, d, 0, 0); S = Math.max(.8, Math.min(1.5, Hh / 760)); }
  addEventListener("resize", size); size();
  function mix(a, b, t) { return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(",") + ")"; }
  function glow(cx, cy, r, a, c) { if (r <= 0 || a <= 0) return; var q = g.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, "rgba(" + (c || "255,206,110") + "," + a + ")"); q.addColorStop(1, "rgba(255,180,80,0)"); g.fillStyle = q; g.fillRect(cx - r, cy - r, r * 2, r * 2); }
  function hill(base, amp, f, px, col) { g.fillStyle = col; g.beginPath(); g.moveTo(0, Hh); for (var i = 0; i <= W + 12; i += 12) { var u = (i + px) * f; g.lineTo(i, base - amp * (Math.sin(u) * .6 + Math.sin(u * 2.3 + 1) * .3 + Math.sin(u * .41 + 2) * .5)); } g.lineTo(W + 12, Hh); g.fill(); }
  function rnd(i) { var v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); }
  function post(px, gy, on, next, tm) {
    var s = S, h = 92 * s; if (on) { glow(px + 15 * s, gy - h + 16 * s, 120 * s, .5); glow(px + 15 * s, gy, 90 * s, .14); }
    g.strokeStyle = on ? "#8a6f4b" : "#3a3f63"; g.lineWidth = 5 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(px, gy + 4); g.lineTo(px, gy - h); g.lineTo(px + 15 * s, gy - h); g.stroke();
    g.fillStyle = on ? "#ffdf8f" : "#272e52"; g.strokeStyle = on ? "#fff3cf" : "#59638c"; g.lineWidth = 2 * s; g.beginPath(); g.roundRect ? g.roundRect(px + 6 * s, gy - h + 5 * s, 18 * s, 25 * s, 5 * s) : g.rect(px + 6 * s, gy - h + 5 * s, 18 * s, 25 * s); g.fill(); g.stroke();
    if (next) { g.strokeStyle = "rgba(255,200,87," + (.45 + .35 * Math.sin(tm * 2)) + ")"; g.beginPath(); g.arc(px + 15 * s, gy - h + 17 * s, 25 * s, 0, 7); g.stroke(); }
  }
  function walker(cx, gy, moving, tm) {
    var s = S, sw = moving ? Math.sin(tm * 5) : 0, b = moving ? Math.abs(Math.sin(tm * 5)) * 1.5 : Math.sin(tm * 1.2) * .8; g.save(); g.translate(cx, gy - b * s); g.scale(s, s); g.strokeStyle = "#0d1126"; g.lineWidth = 6; g.lineCap = "round";
    g.beginPath(); g.moveTo(-2, -20); g.lineTo(-2 + sw * 8, 0); g.moveTo(2, -20); g.lineTo(2 - sw * 8, 0); g.stroke();
    g.fillStyle = "#151a38"; g.beginPath(); g.moveTo(-5, -56); g.quadraticCurveTo(-18, -28, -15, -12); g.lineTo(13, -12); g.quadraticCurveTo(14, -34, 6, -56); g.fill();
    g.beginPath(); g.arc(1, -63, 9, 0, 7); g.fill(); g.beginPath(); g.ellipse(1, -68, 17, 3.6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(1, -71, 9, 6, 0, Math.PI, 0); g.fill();
    g.lineWidth = 5; g.strokeStyle = "#151a38"; g.beginPath(); g.moveTo(5, -46); g.lineTo(23, -42); g.stroke(); g.strokeStyle = "rgba(255,220,150,.8)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5 + 11, -56); g.quadraticCurveTo(14, -36, 13, -14); g.stroke();
    g.fillStyle = "#ffe6a6"; g.strokeStyle = "#fff6dc"; g.beginPath(); g.rect(19, -40, 10, 14); g.fill(); g.stroke(); g.restore();
  }
  var last = 0;
  function frame(ms) {
    var tm = ms / 1000, dt = Math.min(.05, tm - last || 0); last = tm;
    if (holding) { held += dt; if (held > 4.2) { $("say").textContent = T.out; label(T.let); } }
    level += ((holding ? 1 : .28) - level) * dt * (holding ? .75 : .5); var ox = x; x += (tx - x) * Math.min(1, dt * .75); var moving = tx - x > 2.5;
    if (state === "walk" && !holding && breaths && !moving && $("say").textContent === T.out) { $("say").textContent = T.ready; label(T.hold); }
    if (state === "arrive" && !moving) arrive(); if (burst > 0) burst = Math.max(.0001, burst - dt * .22);
    var all = me.lit.length, t = Math.min(1, Math.sqrt(all / 600) + .05 * breaths / N), gy = Hh * .68, fx = W * .36, sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, mix([8, 12, 30], [92, 140, 200], t)); sky.addColorStop(.65, mix([30, 32, 76], [180, 190, 220], t)); sky.addColorStop(1, mix([82, 60, 110], [255, 214, 160], t)); g.fillStyle = sky; g.fillRect(0, 0, W, Hh);
    for (var i = 0; i < 90; i++) { var q = (rnd(i) * W * 1.3 - x * .02) % W; if (q < 0) q += W; g.fillStyle = "rgba(255,255,255," + (.75 - .6 * t) * (calm ? .8 : .55 + .45 * Math.sin(tm * (.5 + rnd(i + 9)) + i)) + ")"; g.fillRect(q, rnd(i + 300) * gy * .72, i % 7 ? 1.5 : 2.4, i % 7 ? 1.5 : 2.4); }
    glow(W * .82, gy - 40 * S, W * .25 + 240 * S, .3 + .35 * t + burst * .35); // the light at the end of the path
    hill(gy - 86 * S, 46 * S, .006, x * .12, mix([35, 37, 82], [140, 158, 180], t)); hill(gy - 36 * S, 30 * S, .009, x * .3, mix([24, 29, 64], [96, 128, 130], t));
    for (i = Math.floor((x * .6 - 80) / 78); i < (x * .6 + W) / 78 + 1; i++) { var px = i * 78 + rnd(i) * 50 - x * .6, th = (34 + rnd(i + 50) * 62) * S; if (rnd(i + 7) < .3) continue; g.fillStyle = mix([17, 22, 50], [66, 98, 92], t); for (var j = 0; j < 3; j++) { g.beginPath(); g.moveTo(px - th * (.3 - j * .07), gy + 4 - j * th * .28); g.lineTo(px, gy - th * (.5 + j * .28)); g.lineTo(px + th * (.3 - j * .07), gy + 4 - j * th * .28); g.fill(); } }
    var gr = g.createLinearGradient(0, gy, 0, Hh); gr.addColorStop(0, mix([26, 29, 62], [120, 140, 110], t)); gr.addColorStop(1, mix([10, 13, 30], [60, 84, 72], t)); g.fillStyle = gr; g.fillRect(0, gy, W, Hh - gy); g.fillStyle = mix([66, 62, 104], [214, 190, 150], t); g.fillRect(0, gy, W, 11 * S);
    for (i = Math.max(0, Math.floor((x - fx - 60) / GAP)); i * GAP - x + fx < W + 60; i++) post(i * GAP - x + fx, gy + 3, i < all, i === all && !litToday(), tm);
    if (burst > .001) glow(goal - x + fx + 15 * S, gy - 76 * S, (1.15 - burst) * Math.max(W, 500), burst * .75);
    var lx = fx + 24 * S, ly = gy - 33 * S; glow(lx, ly, (60 + 150 * level) * S, .25 + .5 * level); glow(lx, gy + 6 * S, (50 + 80 * level) * S, .1 + .2 * level); walker(fx, gy + 4 * S, moving, tm);
    sparks = sparks.filter(function (p) { p.l -= dt * .32; p.x += p.vx * dt; p.y += p.vy * dt + Math.sin(tm * 3 + p.vx) * .2; if (p.l > 0) { g.fillStyle = "rgba(255,222,140," + p.l + ")"; g.beginPath(); g.arc(p.x - x + fx, gy + p.y * S, 2.2 * S, 0, 7); g.fill(); } return p.l > 0; });
    if (thought) {
      if (thought.go) { thought.x += dt * .16; thought.y -= dt * .05; thought.a -= dt * .36; } else { thought.a = Math.min(.95, thought.a + dt * .5); thought.x += (.6 - thought.x) * dt * .35; }
      if (thought.a <= 0 && thought.go) thought = null; else { g.globalAlpha = Math.max(0, thought.a); g.font = "500 " + 17 * S + "px system-ui,'Segoe UI','Noto Sans Thai',sans-serif"; var tw = g.measureText(thought.t).width, cx = Math.min(W - tw / 2 - 26, thought.go ? 1e9 : W * thought.x); if (thought.go) cx = Math.min(W * .6, W - tw / 2 - 26) + (thought.x - .6) * W * .8; var cy = Hh * thought.y + Math.sin(tm) * 4; g.fillStyle = "rgba(214,220,246,.9)"; [[-.42, 4, 17], [-.2, -7, 23], [.08, -9, 25], [.32, -3, 21], [.46, 5, 15]].forEach(function (b, k) { if (!k) g.beginPath(); g.moveTo(cx + b[0] * tw + b[2] * S, cy + b[1] * S); g.arc(cx + b[0] * tw, cy + b[1] * S, b[2] * S, 0, 2 * Math.PI); }); g.moveTo(cx + tw / 2 + 22 * S, cy + 4 * S); g.ellipse(cx, cy + 4 * S, tw / 2 + 22 * S, 21 * S, 0, 0, 2 * Math.PI); g.fill(); g.fillStyle = "#232a4f"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(thought.t, cx, cy + 2 * S); g.globalAlpha = 1; }
    }
    requestAnimationFrame(frame);
  }
  reset(); requestAnimationFrame(frame);
})();
