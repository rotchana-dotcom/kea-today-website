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
  // A recorded voice, where a game has one (GD.voice, set by its builder). say: by itself, quiet when the sound is off. ask: somebody tapped for it, so the sound comes back on. speaker: the button for it.
  var V = window.GD && window.GD.voice, now, want = "";
  K.hush = function () { if (now) now.pause(); now = null; };
  K.say = function (f) { K.hush(); if (!V || !f || me.sound === 0) return; now = new Audio(); now.src = V + f + ".mp3"; var p = now.play(); if (p) p.catch(function (e) { if (e.name !== "AbortError") K.note(330, .3, .08); }); };
  K.ask = function (f) { if (me.sound === 0) { me.sound = 1; K.save(); snd(); } K.say(f); };
  K.speaker = function (f) { var b = $("speak"); want = f; if (!b) return; b.hidden = !V || !f; b.onclick = function () { K.ask(want); }; };
  function snd() { $("snd").textContent = me.sound === 0 ? "🔇" : "🔊"; $("snd").setAttribute("aria-pressed", me.sound !== 0); } $("snd").onclick = function () { me.sound = me.sound === 0 ? 1 : 0; if (!me.sound) K.hush(); K.save(); snd(); }; snd();
  [].forEach.call(document.querySelectorAll("#end a"), function (a) { a.addEventListener("click", function () { K.count("shop"); }); });
  return K;
}

/* Lantern, night sky and colours. Used while flying, for the sky, and for the saved picture. */
var DRAW = (function () {
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function hexOf(c) { return "#" + c.map(function (v) { return ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(""); }
  function lin(v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }
  function gam(v) { v = Math.max(0, v); return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055); }
  /** Lights laid over each other, the way lamps mix: brighter, never muddy. */
  function mix(l) { if (!l.length) return "#ffdf9a"; var s = [0, 0, 0]; l.forEach(function (h) { rgb(h).forEach(function (v, i) { s[i] += lin(v); }); }); var m = Math.max.apply(null, s); return hexOf(s.map(function (v) { return gam(.08 + .92 * v / m); })); }
  function rnd(i) { var v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }
  function rgba(h, a) { return "rgba(" + rgb(h).join(",") + "," + a + ")"; }
  // Everything that moves is painted once and used again: mixing new glows 60 times a second made the page grow by 2 MB a second (found 2 Jan 2027, memory.cjs).
  var kept = {}, count = 0;
  function once(key, w, h, paint) { if (kept[key]) return kept[key]; if (++count > 160) { kept = {}; count = 1; } var c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")); return kept[key] = c; }
  function glow(g, x, y, r, h, a) { var s = once("glow" + h, 128, 128, function (k) { var q = k.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, rgba(h, 1)); q.addColorStop(1, rgba(h, 0)); k.fillStyle = q; k.fillRect(0, 0, 128, 128); }), was = g.globalAlpha; g.globalAlpha = was * a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = was; }
  /** One falling light: round = yours, star = today, moon. */
  function light(g, x, y, k, h) {
    g.drawImage(once("light" + k + h, 104, 104, function (q) {
      q.scale(2, 2); q.translate(26, 26); glow(q, 0, 0, 25, h, .65); q.fillStyle = "#fff"; q.beginPath(); q.arc(0, 0, 3.6, 0, 7); q.fill(); q.fillStyle = rgba(h, .95); q.beginPath();
      if (k === 0) q.arc(0, 0, 9.5, 0, 7); else if (k === 1) { for (var i = 0; i < 10; i++) { var r = i % 2 ? 5.4 : 12, a = i * Math.PI / 5 - Math.PI / 2; q.lineTo(r * Math.cos(a), r * Math.sin(a)); } } else { q.arc(0, 0, 10, .6, 5.1); q.arc(5.5, -3, 8, 4.5, 1.1, true); } q.fill();
    }), x - 26, y - 26, 52, 52);
  }
  /** The strip where it is about to strike. */
  function strip(g, x, y, w, h, a) { var s = once("strip", 2, 128, function (k) { var q = k.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, "rgba(255,226,130,.34)"); q.addColorStop(1, "rgba(255,226,130,.1)"); k.fillStyle = q; k.fillRect(0, 0, 2, 128); }); g.globalAlpha = a; g.drawImage(s, x, y, w, h); g.globalAlpha = 1; }
  /** A paper sky lantern, s = its half width. */
  function lantern(g, x, y, s, h, tilt, lit) {
    glow(g, x, y, s * 3.4, h, lit ? .55 : .3); g.save(); g.translate(x, y); g.rotate(tilt || 0);
    if (s < 44) { var k = s / 60; g.drawImage(once("body" + h, 160, 200, function (q) { q.translate(80, 104); body(q, 60, h); }), -80 * k, -104 * k, 160 * k, 200 * k); } else body(g, s, h); g.restore();
  }
  function body(g, s, h) {
    var q = g.createLinearGradient(0, -s * 1.3, 0, s * 1.3); q.addColorStop(0, h); q.addColorStop(.62, h); q.addColorStop(1, "#fff6d8");
    g.fillStyle = q; g.beginPath(); g.moveTo(-s * .62, s * 1.2); g.bezierCurveTo(-s * .95, s * .3, -s * 1.15, -s * .7, -s * .8, -s * 1.05); g.quadraticCurveTo(0, -s * 1.62, s * .8, -s * 1.05); g.bezierCurveTo(s * 1.15, -s * .7, s * .95, s * .3, s * .62, s * 1.2); g.closePath(); g.fill();
    g.strokeStyle = "rgba(60,30,20,.28)"; g.lineWidth = Math.max(.6, s * .05); g.beginPath(); g.moveTo(-s * .3, s * 1.2); g.quadraticCurveTo(-s * .5, -s * .2, -s * .3, -s * 1.28); g.moveTo(s * .3, s * 1.2); g.quadraticCurveTo(s * .5, -s * .2, s * .3, -s * 1.28); g.stroke();
    g.fillStyle = "#5a3418"; g.fillRect(-s * .64, s * 1.14, s * 1.28, s * .14); g.fillStyle = "#fff3b0"; g.beginPath(); g.ellipse(0, s * .98, s * .17, s * .3, 0, 0, 7); g.fill();
  }
  function night(g, W, H, from) {
    g.drawImage(once("sky", 2, 256, function (k) { var q = k.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, "#070a1c"); q.addColorStop(.6, "#1a1c4a"); q.addColorStop(1, "#47336b"); k.fillStyle = q; k.fillRect(0, 0, 2, 256); }), 0, 0, W, H);
    for (var n = 0; n < 3; n++) { // three sheets of stars, each at its own pace
      var s = once("stars" + n + "," + Math.round(W) + "," + Math.round(H), Math.round(W * 2), Math.round(H * 2), function (k) { k.scale(2, 2); for (var i = n; i < 130; i += 3) { k.fillStyle = "rgba(255,255,255," + (.2 + .6 * rnd(i + 40)) + ")"; var z = (i % 9 ? 1.2 : 2.2) * Math.max(1, W / 500); k.fillRect(rnd(i) * W, rnd(i + 200) * H, z, z); } }), y = (from || 0) * (.2 + .13 * n) % H; g.drawImage(s, 0, y, W, H); if (y > 0) g.drawImage(s, 0, y - H, W, H); }
  }
  function hills(g, W, H, down) { [["#232450", .9, 3], ["#12142f", .955, 5]].forEach(function (k, n) { g.fillStyle = k[0]; g.beginPath(); g.moveTo(0, H + 2); for (var x = 0; x <= W + 8; x += 8) g.lineTo(x, H * k[1] + (down || 0) * (n + 1) * .6 - H * .035 * (Math.sin(x / W * k[2] + n * 2) + .5 * Math.sin(x / W * k[2] * 2.3 + 1))); g.lineTo(W + 8, H + 2); g.fill(); }); }
  /** Where the days hang: spread out evenly, smaller when there are many. */
  function places(n, W, H) {
    var room = Math.max(12, n), cols = Math.ceil(Math.sqrt(room * W / (H * .78))), rows = Math.ceil(room / cols), cw = W / cols, ch = H * .78 / rows, s = Math.min(cw, ch) * .3, all = [];
    for (var i = 0; i < cols * rows; i++) all.push([i % cols, Math.floor(i / cols), rnd(i * 7 + 3)]); all.sort(function (a, b) { return a[2] - b[2]; });
    return all.slice(0, n).map(function (p, i) { return { x: (p[0] + .5 + (rnd(i + 90) - .5) * .34) * cw, y: H * .05 + (p[1] + .5 + (rnd(i + 190) - .5) * .26) * ch, s: s * (.82 + .3 * rnd(i + 290)) }; });
  }
  function sky(g, W, H, l, on) { night(g, W, H); hills(g, W, H); places(l.length, W, H).forEach(function (p, i) { if (i === on) { g.strokeStyle = "#fff"; g.lineWidth = Math.max(2, W / 250); g.beginPath(); g.arc(p.x, p.y, p.s * 1.9, 0, 7); g.stroke(); } lantern(g, p.x, p.y, p.s, l[i].c, (rnd(i + 5) - .5) * .25, i === l.length - 1); }); }
  /** A dark cloud, anger 0 to 1: it lights up from inside just before it strikes. */
  function cloud(g, x, y, s, anger) {
    if (anger > 0) glow(g, x, y + s * .3, s * 2.6, "#ffe9a0", .5 * anger); g.fillStyle = anger > .75 ? "#8d93b8" : "#5d6389"; g.beginPath(); [[-1.05, .1, .55], [-.45, -.3, .68], [.3, -.38, .75], [1, .05, .58], [0, .2, .7]].forEach(function (c) { g.moveTo(x + (c[0] + c[2]) * s, y + c[1] * s); g.arc(x + c[0] * s, y + c[1] * s, c[2] * s, 0, 7); }); g.fill();
    g.fillStyle = "#1a1c3a"; [-.35, .35].forEach(function (k) { g.beginPath(); g.ellipse(x + k * s, y - .02 * s, s * .09, s * .13, 0, 0, 7); g.fill(); }); g.strokeStyle = "#1a1c3a"; g.lineWidth = Math.max(2, s * .09); g.lineCap = "round"; g.beginPath(); g.moveTo(x - .55 * s, y - .3 * s); g.lineTo(x - .22 * s, y - .18 * s); g.moveTo(x + .55 * s, y - .3 * s); g.lineTo(x + .22 * s, y - .18 * s); g.stroke();
  }
  function bolt(g, x, y, to, seed, a) { var l = [[x, y]], n = 9; for (var i = 1; i <= n; i++) l.push([x + (i === n ? 0 : (rnd(seed + i) - .5) * 34), y + (to - y) * i / n]); [[12, "rgba(255,226,120," + .35 * a + ")"], [4.5, "rgba(255,250,225," + a + ")"]].forEach(function (k) { g.lineWidth = k[0]; g.strokeStyle = k[1]; g.lineJoin = "round"; g.beginPath(); l.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.stroke(); }); }
  /** A lumpy space rock, with a tail of fire when it falls. */
  function rock(g, x, y, r, turn, fall) {
    if (fall) g.drawImage(once("tail" + r, Math.ceil(r * 5), Math.ceil(r * 21), function (g) { g.scale(2, 2); var x = r * 1.25, y = r * 9.1; [[1.15, 9, "255,120,50", .75], [.6, 6, "255,225,140", .9]].forEach(function (k) { var q = g.createLinearGradient(0, y, 0, y - r * k[1]); q.addColorStop(0, "rgba(" + k[2] + "," + k[3] + ")"); q.addColorStop(1, "rgba(" + k[2] + ",0)"); g.fillStyle = q; g.beginPath(); g.moveTo(x - r * k[0], y); g.quadraticCurveTo(x - r * k[0] * .7, y - r * 3, x, y - r * k[1]); g.quadraticCurveTo(x + r * k[0] * .7, y - r * 3, x + r * k[0], y); g.arc(x, y, r * k[0], 0, Math.PI); g.fill(); }); }), x - r * 1.25, y - r * 9.1, Math.ceil(r * 5) / 2, Math.ceil(r * 21) / 2);
    g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = "#8c7a78"; g.beginPath(); [1, .86, 1.08, .8, 1.02, .9, 1.1, .84].forEach(function (k, i) { g.lineTo(Math.cos(i * Math.PI / 4) * r * k, Math.sin(i * Math.PI / 4) * r * k); }); g.closePath(); g.fill(); g.fillStyle = "#5f5152"; [[-.35, -.25, .27], [.35, .2, .2], [-.1, .5, .15], [.3, -.45, .13]].forEach(function (c) { g.beginPath(); g.arc(c[0] * r, c[1] * r, c[2] * r, 0, 7); g.fill(); }); g.restore();
  }
  return { rock: rock, light: light, strip: strip, cloud: cloud, bolt: bolt, mix: mix, rnd: rnd, glow: glow, lantern: lantern, night: night, hills: hills, places: places, sky: sky, rgba: rgba };
})();

/* Challenge a friend, the same in all five games. The link carries the round, never a name and never who got what wrong: two friends only see what they did together. */
var FRIEND_WORDS = {
  "wrong-word": {
    en: { send: "Challenge a friend", text: "Kiwi got all five of these wrong. I had a go. Can the two of us sort it out?", hello: "A friend needs a hand with Kiwi. Same five words, the two of you together.", start: "Help my friend", back: "Your friend had a go too. See what you caught together.", see: "See it", score: "Together: {n} of 5", all: "All five, between you. Kiwi has nothing to say. That is new.", some: "Two heads are better than one Kiwi.", few: "Kiwi is not alone any more", fewP: "Those were hard ones. Kiwi is just happy to have company.", reply: "Tell my friend", replyText: "We caught {n} of Kiwi’s 5 words together. Kiwi says thank you, in the wrong tone.", replyFew: "I had a go at helping Kiwi too. Have a look.", go: "On to today’s five" },
    th: { send: "ชวนเพื่อนมาช่วย Kiwi", text: "Kiwi พูดผิดหมดเลยทั้ง 5 ข้อ ฉันลองช่วยแล้ว มาช่วยกันอีกแรงไหม", hello: "เพื่อนชวนคุณมาช่วย Kiwi ห้าข้อเดียวกัน ช่วยกันสองคน", start: "ไปช่วยเพื่อน", back: "เพื่อนของคุณลองช่วยแล้วเหมือนกัน มาดูว่าสองคนช่วยกันได้กี่ข้อ", see: "ดูเลย", score: "ช่วยกันได้ {n} จาก 5 ข้อ", all: "ครบห้าข้อเลย Kiwi พูดไม่ออก ซึ่งไม่เคยเกิดขึ้นมาก่อน", some: "สองหัวดีกว่าหัวเดียว โดยเฉพาะหัวของ Kiwi", few: "Kiwi มีเพื่อนแล้ว", fewP: "ชุดนี้ยากจริง แต่ Kiwi ดีใจที่มีคนมาอยู่เป็นเพื่อน", reply: "บอกเพื่อน", replyText: "เราช่วย Kiwi ได้ {n} จาก 5 ข้อ Kiwi ฝากขอบคุณ แต่ออกเสียงผิดอีกแล้ว", replyFew: "ฉันลองช่วย Kiwi แล้วเหมือนกัน มาดูสิ", go: "ไปเล่น 5 ข้อของวันนี้" } },
  "hidden-words": {
    en: { send: "Challenge a friend", text: "Eight everyday words, and each one is hiding something old. I have opened them. What do you think is inside?", hello: "A friend left eight words for you. Open them, and see how many you two get together.", start: "Open my friend’s words", back: "Your friend has opened them too. See what you found together.", see: "See it", score: "Together: {n} of 8 at the first try", all: "Every single one. The dictionary is a little nervous.", some: "Two people, one old book, and quite a lot of secrets.", few: "These words hide well", fewP: "They have had a few hundred years to practise.", reply: "Tell my friend", replyText: "Together we guessed {n} of the 8 words at the first try. The dictionary is a little nervous.", replyFew: "I have opened your words too. They hide well. Have a look.", go: "On to today’s words" },
    th: { send: "ชวนเพื่อนมาทายคำ", text: "คำอังกฤษแปดคำที่เราได้ยินทุกวัน แต่ละคำมีความหมายเก่าซ่อนอยู่ ฉันเปิดดูแล้ว คุณว่าข้างในมีอะไร", hello: "เพื่อนฝากแปดคำไว้ให้คุณ ลองเปิดดู แล้วมาดูว่าสองคนช่วยกันทายได้กี่คำ", start: "เปิดคำที่เพื่อนฝากไว้", back: "เพื่อนของคุณเปิดครบแล้วเหมือนกัน มาดูว่าสองคนทายได้กี่คำ", see: "ดูเลย", score: "ช่วยกันทายถูกครั้งแรก {n} จาก 8 คำ", all: "ครบทุกคำเลย พจนานุกรมเริ่มกลัวแล้ว", some: "คนสองคน หนังสือเก่าหนึ่งเล่ม กับความลับอีกเยอะ", few: "คำพวกนี้ซ่อนเก่งจริงๆ", fewP: "ก็มันฝึกซ่อนมาหลายร้อยปีแล้ว", reply: "บอกเพื่อน", replyText: "เราช่วยกันทายถูกตั้งแต่ครั้งแรก {n} จาก 8 คำ พจนานุกรมเริ่มกลัวแล้ว", replyFew: "ฉันเปิดคำที่คุณฝากไว้แล้วนะ ซ่อนเก่งจริงๆ มาดูสิ", go: "ไปเปิดคำของวันนี้" } },
  "who-did-that": {
    en: { send: "Send the kea to a friend", text: "I have sent a kea to your camp. Sorry. (Not very.)", hello: "A friend has sent this kea to your camp. It started without you.", start: "Save my camp", cry: "Your friend sent me!", of: "Friend’s kea", next: "Now what?", score: "All tidy. The kea is bored again.", many: "Mess number {n} between you two", some: "It is looking in the direction of your friend’s camp.", reply: "Send the kea back", replyText: "Your kea is on its way home. It has had new ideas.", go: "On to today’s camp" },
    th: { send: "ส่งนกเคียไปแกล้งเพื่อน", text: "ฉันส่งนกเคียไปที่แคมป์ของคุณแล้ว ขอโทษนะ (แต่ขำอยู่)", hello: "เพื่อนส่งนกเคียตัวนี้มาที่แคมป์ของคุณ มันเริ่มรื้อไปแล้วด้วย", start: "ไปช่วยแคมป์ของฉัน", cry: "เพื่อนคุณส่งฉันมา!", of: "เพื่อนส่งมา", next: "แล้วยังไงต่อ", score: "เรียบร้อยแล้ว นกเคียเริ่มเบื่ออีกแล้ว", many: "เละรอบที่ {n} ระหว่างคุณกับเพื่อน", some: "ตอนนี้มันกำลังมองไปทางแคมป์ของเพื่อนคุณ", reply: "ส่งนกเคียกลับไป", replyText: "นกเคียของคุณกำลังบินกลับบ้าน มันมีแผนใหม่แล้วด้วย", go: "ไปแคมป์ของวันนี้" } },
  "pull-word": {
    en: { send: "Hide a kind sentence for a friend", which: "Which one would your friend like?", others: "Show me others", close: "Not now", text: "I hid a kind sentence in here for you. Take out what hurts, and there it is.", hello: "A friend hid a kind sentence in here for you. Take out what hurts, and there it is.", start: "Find it", of: "From your friend", score: "Your friend picked this for you", some: "", reply: "Hide one for my friend", go: "On to today’s thoughts" },
    th: { send: "ซ่อนประโยคดีๆ ให้เพื่อน", which: "เพื่อนน่าจะชอบประโยคไหน", others: "ขอดูประโยคอื่น", close: "ไว้ก่อน", text: "ฉันซ่อนประโยคดีๆ ไว้ในนี้ให้คุณ ดึงคำที่เจ็บออก แล้วจะเห็นเอง", hello: "เพื่อนซ่อนประโยคดีๆ ไว้ในนี้ให้คุณ ดึงคำที่เจ็บออก แล้วจะเห็นเอง", start: "ไปหาดู", of: "จากเพื่อนของคุณ", score: "เพื่อนเลือกประโยคนี้ให้คุณ", some: "", reply: "ซ่อนให้เพื่อนบ้าง", go: "ไปดูความคิดของวันนี้" } },
  "your-sky": {
    en: { send: "Send my lantern to a friend", text: "My lantern is up in the sky. Come and fly yours beside it.", hello: "A friend’s lantern is up there, waiting for yours.", start: "Fly beside it", back: "Your friend has flown up beside you.", see: "Look up", pal: "your friend", score: "Two lanterns, one sky", some: "Your friend’s, and yours beside it.", reply: "Send mine to my friend", replyText: "My lantern is up there beside yours now. Look up.", go: "To my own sky" },
    th: { send: "ส่งโคมของฉันไปหาเพื่อน", text: "โคมของฉันลอยอยู่บนฟ้าแล้ว มาลอยของคุณข้างๆ กันไหม", hello: "โคมของเพื่อนลอยอยู่บนฟ้า กำลังรอโคมของคุณ", start: "ลอยไปข้างๆ กัน", back: "เพื่อนของคุณลอยขึ้นมาอยู่ข้างๆ แล้ว", see: "มองขึ้นไป", pal: "เพื่อน", score: "โคมสองดวง ฟ้าเดียวกัน", some: "ดวงหนึ่งของเพื่อน อีกดวงของคุณ อยู่ข้างกัน", reply: "ส่งโคมของฉันไปให้เพื่อน", replyText: "โคมของฉันลอยอยู่ข้างๆ โคมของคุณแล้ว มองขึ้นไปสิ", go: "ไปดูท้องฟ้าของฉัน" } }
};
function FRIEND(key, lang, me, save) {
  var t = FRIEND_WORDS[key][lang], F = { t: t, data: null, reply: false }, $ = function (i) { return document.getElementById(i); }, COPIED = lang === "th" ? "คัดลอกแล้ว ไปวางส่งให้เพื่อนได้เลย" : "Copied. Now paste it to your friend.";
  function sum(s) { for (var n = 7, i = 0; i < s.length; i++) n = (n * 33 + s.charCodeAt(i)) % 1291; return n.toString(36); }
  // f = [r]data-two odd letters and a check: r is an answer coming back. A link that was cut or changed is left alone, and the normal page opens.
  try { var m = /^(r?)([0-9a-z._]{1,90})-([0-9a-z]{2})([0-9a-z]{1,3})$/.exec(new URLSearchParams(location.search).get("f") || ""); if (m && m[4] === sum(m[1] + m[2] + m[3]) && (me.sent || []).indexOf(m[1] + m[2] + m[3]) < 0) { F.data = m[2]; F.reply = !!m[1]; } } catch (e) {}
  F.count = function (type) { var v = ""; try { v = localStorage.getItem("kea_growth_vid") || ""; } catch (e) {} try { fetch("https://app.kea.today/api/today/hit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type, src: type === "share" ? key : key + "-friend", visitor: v, lang: lang, days: (me.days || []).length }), keepalive: true }).catch(function () {}); } catch (e) {} };
  F.send = function (button, text, data, reply) {
    var odd = Math.floor(36 + Math.random() * 1259).toString(36), f = (reply ? "r" : "") + data, url = "https://www.kea.today/" + key + (lang === "th" ? "-th" : "") + "?src=share&f=" + f + "-" + odd + sum(f + odd); f += odd; me.sent = (me.sent || []).filter(function (x) { return x !== f; }).concat(f).slice(-40); save(); F.count("share");
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    function ok() { button.textContent = COPIED; } function ask() { window.prompt(t.send, text + " " + url); } try { navigator.clipboard.writeText(text + "\n" + url).then(ok, ask); } catch (e) { ask(); }
  };
  /** Said on the first page, before the start button. */
  F.hello = function () {
    if (!F.data) return; var c = document.createElement("style"); c.textContent = "#hello{border:2px dashed;border-radius:18px;padding:12px 16px;margin:14px 0 2px;text-align:center;font-weight:600;text-wrap:balance}"; document.head.appendChild(c); var p = document.createElement("p"); p.id = "hello"; p.textContent = F.reply && t.back ? t.back : t.hello; $("start").parentNode.insertBefore(p, $("start")); [].forEach.call(document.querySelectorAll("#home .sub"), function (e) { e.hidden = true; }); $("start").textContent = F.reply && t.see ? t.see : t.start;
    [].forEach.call(document.querySelectorAll("header a[lang]"), function (a) { a.href = a.getAttribute("href") + location.search; });
  };
  /** The round is over: the link has done its work, so loading the page again opens the normal game. */
  F.over = function () { F.data = null; var h = $("hello"); if (h) h.remove(); try { history.replaceState(null, "", location.pathname); } catch (e) {} };
  /** One page of its own: a heading, a line, maybe a picture, and buttons [words, what it does, main one]. */
  F.page = function (h, line, buttons, pic) {
    var s = $("duo"); if (!s) { s = document.createElement("section"); s.id = "duo"; s.tabIndex = -1; document.querySelector("main").appendChild(s); var c = document.createElement("style"); c.textContent = "#duo{text-align:center;flex:1;display:flex;flex-direction:column;justify-content:center;outline:0}#duo h2{font-size:1.5rem;margin:0}#duo .line{margin-top:10px;text-wrap:balance;white-space:pre-line}#duo canvas{width:100%;height:190px;display:block;margin:0 0 12px;border-radius:16px}"; document.head.appendChild(c); }
    s.innerHTML = ""; var box = document.createElement("div"), a = document.createElement("h2"), p = document.createElement("p"); box.className = "card"; a.textContent = h; p.textContent = line; p.className = "line"; if (pic) box.appendChild(pic); box.appendChild(a); if (line) box.appendChild(p); s.appendChild(box);
    buttons.filter(Boolean).forEach(function (x) { var b = document.createElement("button"); b.className = x[2] ? "go" : "soft"; b.textContent = x[0]; b.onclick = function () { x[1](b); }; s.appendChild(b); });
    [].forEach.call(document.querySelectorAll("main>section"), function (e) { e.hidden = e !== s; }); window.scrollTo(0, 0); s.focus({ preventScroll: true });
  };
  F.close = function (then) { return function () { $("duo").hidden = true; then(); }; };
  /** Two people, the same questions: what at least one of them had right. Who had what is never shown. */
  F.together = function (mine, yours, data, go) {
    var n = mine.filter(function (x, i) { return x || yours[i]; }).length, few = n < 2, back = F.reply; F.over(); F.count("word");
    F.page(few ? t.few : t.score.replace("{n}", n), few ? t.fewP : n === mine.length ? t.all : t.some, [back ? null : [t.reply, function (b) { F.send(b, few ? t.replyFew : t.replyText.replace("{n}", n), data(mine), true); }, true], [t.go, F.close(go), back]]);
  };
  F.bits = function (m) { return parseInt("1" + m.map(function (x) { return x ? 1 : 0; }).join(""), 2).toString(36); }; F.marks = function (s, n) { var b = parseInt(s, 36).toString(2).slice(1).split("").map(Number); return b.length === n ? b : null; };
  /** What you answered in rounds you sent, so an answer that comes back tomorrow still opens. */
  F.keep = function (id, m) { me.rounds = me.rounds || {}; me.rounds[id] = m; var k = Object.keys(me.rounds); while (k.length > 20) delete me.rounds[k.shift()]; save(); };
  if ($("share")) $("share").textContent = t.send; return F;
}

/* Your Own Sky: Echoes' daily lantern. Made by scripts/make-your-sky.cjs. Nobody can lose: every light you catch is a good one. */
(function () {
  var D = window.GD, T = D.t, K = KIT("your-sky", T, "/your-sky"), $ = K.$, me = K.me, NEED = 12, MOON = "#dfe8ff", GOLD = "#ffe08a", f = null, long = false, feel = 0, got = [], seen = -1, F = FRIEND("your-sky", T.lang, me, K.save), pal = null;
  me.sky = Array.isArray(me.sky) ? me.sky : [];
  function weekday() { return new Date().getDay(); }
  function mine() { return D.hex[me.born]; } function today() { return me.born === weekday() ? GOLD : D.hex[weekday()]; }
  function part(id) { ["born", "feel", "fly"].forEach(function (x) { $(x).hidden = x !== id; }); K.show("play"); }
  function fit(c) { var d = Math.min(2, window.devicePixelRatio || 1), b = c.getBoundingClientRect(); c.width = Math.round(b.width * d); c.height = Math.round(b.height * d); var g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); return { g: g, W: b.width, H: b.height }; }
  function line(k, n) { return T.feel[k][2 + n % (T.feel[k].length - 2)]; }
  function when(d) { try { return new Date(d + "T12:00:00").toLocaleDateString(T.lang === "th" ? "th-TH" : "en-NZ", { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return d; } }

  // ---- before the flight
  T.days7.forEach(function (n, i) { var b = document.createElement("button"); b.innerHTML = "<i></i>"; b.firstChild.style.setProperty("--c", D.hex[i]); b.appendChild(document.createTextNode(n)); b.onclick = function () { born(i); }; $("week").appendChild(b); });
  T.feel.forEach(function (w, i) { var b = document.createElement("button"); b.innerHTML = "<span aria-hidden=true>" + w[0] + "</span>"; b.appendChild(document.createTextNode(w[1])); b.onclick = function () { feel = i; fly(false); }; $("moods").appendChild(b); });
  function born(i) { me.born = i; K.save(); K.step(3); if (me.today.done) fly(true); else part("feel"); }
  $("date").onchange = function () { var p = this.value.split("-").map(Number); if (p.length === 3 && p[0] > 1900) born(new Date(p[0], p[1] - 1, p[2]).getDay()); };

  // ---- the flight
  function tell(s) { $("say").textContent = s; }
  // The long flight: a new place every eight lights, and after the last one star after star. It ends when you come down.
  function spot(n) { var l = T.places; return n < 1 ? ["", T.ground, ""] : n <= l.length ? l[n - 1] : ["✨", K.fill(T.star, n - l.length + 1), line(Math.floor(Math.random() * 8), Math.floor(Math.random() * 8))]; }
  function rise() { f.at++; var s = spot(f.at); f.big.push({ e: s[0], x: f.W * (f.at % 2 ? .24 : .76), y: -50 }); $("left").textContent = s[1]; tell(s[2]); f.hush = f.t + 3; K.chord(); if (f.at > (me.high || 0)) { me.high = f.at; K.save(); } }
  function fly(more) {
    long = more; part("fly"); got = []; var z = fit($("air")), bag = [];
    [["k1", mine()], ["k2", today()], ["k3", MOON]].forEach(function (k) { $(k[0]).style.setProperty("--c", k[1]); });
    f = { g: z.g, W: z.W, H: z.H, x: z.W / 2, to: z.W / 2, y: z.H * .7, ty: z.H * .7, up: 0, l: [], next: .2, t: 0, last: performance.now(), s: Math.max(19, Math.min(30, z.W * .066)), auto: false, spark: [], end: 0, past: me.sky.slice(-10), bag: bag, at: window.GD.from || 0, big: [], n: 0, storms: [], wait: window.GD.storm || 5.5, seen: 0, hurt: 0, hush: 0, zaps: 0, fall: [], flash: 0, minus: null };
    $("left").textContent = long ? spot(f.at)[1] : K.fill(T.lights, NEED); $("down").hidden = !long; tell(me.born === weekday() ? T.same : T.how); $("drift").hidden = false; var mineF = f; requestAnimationFrame(function go(ms) { if (f !== mineF) return; frame(ms); requestAnimationFrame(go); });
  }
  function kind() { if (!f.bag.length) { f.bag = [0, 0, 1, 1, 2]; for (var i = 4; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = f.bag[i]; f.bag[i] = f.bag[j]; f.bag[j] = x; } } return f.bag.pop(); }
  function hue(k) { return k === 0 ? mine() : k === 1 ? today() : MOON; }
  // Storms: a cloud slides in, the place under it lights up, then it strikes there. Out in space it is a rock. A hit knocks lights out; the lantern always flies on.
  function gather() { var space = long && f.at >= 7, x = Math.random() < .65 ? f.x : 40 + Math.random() * (f.W - 80); f.storms.push({ x: Math.max(40, Math.min(f.W - 40, x)), from: Math.random() < .5 ? -80 : f.W + 80, t: 0, space: space, r: Math.random() * 99, hit: false }); if (!f.seen++ || (space && !f.rocks)) { if (space) f.rocks = 1; tell(space ? T.rock : T.storm); f.hush = f.t + 2.6; } K.note(68, .7, .07, "sawtooth"); }
  var SLIDE = .9, WARN = 2.2, GONE = 2.55;
  function strike(p) { if (window.GD.aim) p.x = f.x; var far = Math.abs(f.x - p.x); thunder(far < f.s * 1.45); p.struck = 1;
    if (far < f.s * 1.45) { f.zaps++; window.GD.zaps = f.zaps; f.hurt = 1.7; f.flash = 1; var had = long ? f.n : got.length, lost = Math.min(had, long ? 3 : 2), out = lost ? got.slice(-lost) : []; if (long) f.n -= lost; else { got.splice(-lost, lost); $("left").textContent = K.fill(T.lights, NEED - got.length); }
      // What fell out is seen falling, with how many; the lantern is knocked down and sideways, smokes, and rights itself.
      out.forEach(function (k, i) { f.fall.push({ x: f.x, y: f.y, vx: (i - (lost - 1) / 2) * 90 + (Math.random() - .5) * 50, vy: -150 - Math.random() * 70, k: k, c: hue(k) }); }); f.minus = { s: lost ? "−" + lost : "⚡", x: f.x, y: f.y - f.s * 1.8, t: 0 }; f.y = Math.min(f.H - f.s * 1.7, f.y + 46); f.x = Math.max(f.s, Math.min(f.W - f.s, f.x + (f.x < p.x ? -26 : 26))); for (var i = 0; i < 16; i++) f.spark.push({ x: f.x, y: f.y, a: .4 + Math.random() * 2.3, l: 1.5, c: i % 2 ? GOLD : mine() }); tell(lost ? K.one(T.hit, f.zaps - 1) : T.bare); f.hush = f.t + 2.6; }
    else if (far < f.s * 3.4 && f.t > f.hush) tell(K.one(T.miss, f.seen)); }
  // Drifting by itself: the nearest place to where it wants to go that no cloud or rock is about to strike.
  function clear(to) { var L = f.storms.filter(function (p) { return p.t < GONE; }), gap = f.s * 2.5, best = to, far = 1e9; if (!L.length) return to; for (var x = f.s; x <= f.W - f.s; x += 6) { var safe = L.every(function (p) { return Math.abs(x - p.x) >= gap; }), d = Math.abs(x - to) + Math.abs(x - f.x) * .5; if (safe && d < far) { far = d; best = x; } } return best; }
  // High enough for a phone's small speaker: a crack, then a rumble.
  function thunder(hit) { [[1500, .07, .07, "square"], [620, .12, hit ? .12 : .05, "sawtooth"], [240, .5, hit ? .2 : .08, "sawtooth"], [165, .9, hit ? .2 : .07, "sawtooth"]].forEach(function (n, i) { setTimeout(function () { K.note(n[0], n[1], n[2], n[3]); }, i * 55); }); }
  function struck(dt, g) {
    f.fall = f.fall.filter(function (p) { p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; DRAW.light(g, p.x, p.y, p.k, p.c); return p.y < f.H + 30; });
    if (f.hurt > .2) for (var i = 0; i < 4; i++) { var k = (f.t * .9 + i / 4) % 1; g.fillStyle = "rgba(190,190,205," + .4 * (1 - k) * Math.min(1, f.hurt) + ")"; g.beginPath(); g.arc(f.x + Math.sin(k * 7 + i * 2) * 9, f.y - f.s * 1.2 - k * 46, 5 + k * 11, 0, 7); g.fill(); }
    if (f.minus) { var m = f.minus; m.t += dt; g.globalAlpha = Math.max(0, Math.min(1, 2.4 - m.t * 1.6)); g.font = "800 40px system-ui,sans-serif"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = "#1a1530"; var mx = Math.max(40, Math.min(f.W - 40, m.x)), my = Math.max(112, m.y - m.t * 30); g.strokeText(m.s, mx, my); g.fillStyle = "#ffd76e"; g.fillText(m.s, mx, my); g.globalAlpha = 1; if (m.t > 1.5) f.minus = null; }
    if (f.flash > 0) { g.fillStyle = "rgba(255,246,205," + (K.calm ? .2 : .6) * f.flash + ")"; g.fillRect(0, 0, f.W, f.H); f.flash -= dt * 3; }
  }
  function weather(dt, g) {
    if ((f.wait -= dt) < 0) { gather(); if (long && f.at >= 4 && f.at % 2 === 0) { gather(); } f.wait = (long ? Math.max(3.4, 6.5 - f.at * .25) : 6) + Math.random() * 1.5; }
    f.storms = f.storms.filter(function (p) {
      p.t += dt; var k = Math.min(1, p.t / SLIDE), x = p.from + (p.x - p.from) * (1 - Math.pow(1 - k, 3)), y = 44, anger = Math.max(0, Math.min(1, (p.t - SLIDE) / (WARN - SLIDE)));
      if (anger > 0 && p.t < WARN) DRAW.strip(g, p.x - f.s, y, f.s * 2, f.H - y, anger);
      if (p.t >= WARN) { if (!p.struck && (!p.space || 24 + (f.H + 60) * (p.t - WARN) / (GONE - WARN) > f.y - 30)) strike(p); if (p.space) { DRAW.rock(g, p.x, 24 + (f.H + 60) * (p.t - WARN) / (GONE - WARN), 19, p.r + p.t * 3, true); } else DRAW.bolt(g, p.x, y + 16, f.H, p.r, 1 - .6 * (p.t - WARN) / (GONE - WARN)); }
      if (!p.space) DRAW.cloud(g, p.t > GONE ? x + (x > f.W / 2 ? 1 : -1) * (p.t - GONE) * 260 : x, y, 30, p.t > GONE ? 0 : anger); else if (p.t < WARN) { DRAW.glow(g, x, 24, 34, "#ffb26b", .4 + .5 * anger); DRAW.rock(g, x, 24, 19, p.r + p.t, false); }
      return p.t < GONE + .9;
    });
  }
  function frame(ms) {
    var dt = Math.min(.05, Math.max(0, (ms - f.last) / 1000)), g = f.g, W = f.W, H = f.H, y = f.y, done = !long && got.length >= NEED; f.last = ms; f.t += dt; f.up += dt * 46;
    if (!done && (f.next -= dt) < 0) { f.next = .62 + Math.random() * .3; f.l.push({ x: 26 + Math.random() * (W - 52), y: -20, k: kind(), v: 78 + Math.random() * 34, a: Math.random() * 7 }); }
    if (f.auto && !done) { f.ty = H * .7; var near = null; f.l.forEach(function (p) { if (p.y < y + 10 && (!near || p.y > near.y)) near = p; }); if (near) f.to = near.x; f.to = clear(f.to); }
    var old = f.x; f.x += (f.to - f.x) * Math.min(1, dt * 5.5); f.x = Math.max(f.s, Math.min(W - f.s, f.x)); f.y += (Math.max(H * .26, Math.min(H - f.s * 1.7, f.ty)) - f.y) * Math.min(1, dt * 5.5); var tilt = Math.max(-.35, Math.min(.35, (f.x - old) * .05));
    DRAW.night(g, W, H, f.up); if (f.up < 260) DRAW.hills(g, W, H, f.up * 1.2);
    // the days that are already up there go past
    f.past.forEach(function (d, i) { var py = f.up * .55 - 60 - i * 92; if (py > -60 && py < H + 60) { var px = W * (i % 2 ? .82 : .18); DRAW.lantern(g, px, py, 11, d.c, 0); g.globalAlpha = .8; g.fillStyle = "#dfe5ff"; g.font = "13px system-ui,'Leelawadee UI',sans-serif"; g.textAlign = "center"; g.fillText((T.feel[d.f] || [0, ""])[1], Math.max(50, Math.min(W - 50, px)), py + 32); g.globalAlpha = 1; } });
    if (pal) { if (!f.side || f.x + f.side * 100 < 36 || f.x + f.side * 100 > W - 36) f.side = f.x < W / 2 ? 1 : -1; f.px = f.px === undefined ? W * .2 : f.px + (f.x + f.side * 100 - f.px) * Math.min(1, dt * 1.6); var qy = y + 26 + Math.sin(f.t * 1.3) * 6 - (done ? f.end * f.end * H * .3 : 0); DRAW.lantern(g, f.px, qy, f.s * .8, pal, Math.sin(f.t) * .05, true); g.globalAlpha = .9; g.fillStyle = "#dfe5ff"; g.font = "13px system-ui,'Leelawadee UI',sans-serif"; g.textAlign = "center"; g.fillText(F.t.pal, Math.max(40, Math.min(W - 40, f.px)), qy + f.s * 1.5 + 6); g.globalAlpha = 1; }
    f.big = f.big.filter(function (p) { p.y += 64 * dt; g.fillStyle = "#fff"; g.font = "58px system-ui,sans-serif"; g.textAlign = "center"; g.fillText(p.e, p.x, p.y + 20); return p.y < H + 60; });
    f.l = f.l.filter(function (p) {
      p.y += p.v * dt; var dx = f.x - p.x, dy = y - p.y, r = Math.hypot(dx, dy); if (!done && r < f.s * 3) { p.x += dx * dt * 4.5; p.y += dy * dt * 4.5; }
      var c = hue(p.k); if (!done && r < f.s * 1.35) { take(p.k); for (var i = 0; i < 9; i++) f.spark.push({ x: p.x, y: p.y, a: Math.random() * 7, l: 1, c: c }); return false; }
      DRAW.light(g, p.x, p.y, p.k, c);
      return p.y < H + 30;
    });
    if (!done) weather(dt, g); struck(dt, g); f.hurt = Math.max(0, f.hurt - dt * .8);
    f.spark = f.spark.filter(function (p) { p.l -= dt * 1.7; if (p.l <= 0) return false; p.x += Math.cos(p.a) * 70 * dt; p.y += Math.sin(p.a) * 70 * dt; g.fillStyle = DRAW.rgba(p.c, p.l); g.beginPath(); g.arc(p.x, p.y, 2.4, 0, 7); g.fill(); return true; });
    if (done) { f.end += dt; y -= f.end * f.end * H * .3; } DRAW.lantern(g, f.x, y + (K.calm ? 0 : Math.sin(f.t * 1.6) * 4), f.s * (1 + .18 * Math.min(1, got.length / NEED)), f.hurt > .35 ? "#8f8aa0" : DRAW.mix(got.slice(-NEED).map(hue)), tilt + (K.calm ? 0 : Math.sin(f.t * 22) * .32 * Math.min(1, f.hurt)), f.hurt < .35);
    window.GD.at = f.x + "," + f.y; if (done && f.end > 1.75) { f = null; land(); }
  }
  function take(k) { got.push(k); K.step(k * 2 + got.length % 4); if (long) { if (++f.n >= 8) { f.n = 0; rise(); } return; } var n = NEED - got.length; $("left").textContent = K.fill(T.lights, n); if (f.t > f.hush) { if (got.length === 3) tell(f.past.length ? T.past : T.first); if (got.length === 6) tell(T.half); if (got.length === 10) tell(T.top); } if (!n) { tell(""); $("drift").hidden = true; K.chord(); } }
  function steer(e) { if (!f) return; f.auto = false; var b = $("air").getBoundingClientRect(); f.to = e.clientX - b.left; f.ty = e.clientY - b.top - (e.pointerType === "touch" ? 52 : 0); }
  $("air").addEventListener("pointerdown", function (e) { try { this.setPointerCapture(e.pointerId); } catch (x) {} steer(e); }); $("air").addEventListener("pointermove", steer);
  addEventListener("keydown", function (e) { var go = { ArrowLeft: [-50, 0], ArrowRight: [50, 0], ArrowUp: [0, -50], ArrowDown: [0, 50] }[e.key]; if (!f || !go) return; e.preventDefault(); f.auto = false; f.to = Math.max(0, Math.min(f.W, f.to + go[0])); f.ty = Math.max(f.H * .26, Math.min(f.H, f.ty + go[1])); });
  $("drift").onclick = function () { if (f) f.auto = true; $("drift").hidden = true; };

  // ---- what it became
  function land() {
    var n = [0, 0, 0]; got.forEach(function (k) { n[k]++; }); var c = DRAW.mix(got.map(hue)), m = n[2] >= 5 ? "moon" : n[0] - n[1] >= 2 ? "mine" : n[1] - n[0] >= 2 ? "today" : "even", turn = me.sky.filter(function (d) { return d.f === feel; }).length;
    { me.today.done = 1; me.sky.push({ d: K.day(), f: feel, c: c, n: turn }); me.sky = me.sky.slice(-800); K.played(); }
    K.show("res"); var z = fit($("big")); DRAW.lantern(z.g, z.W / 2, z.H / 2, 42, c, 0, true); $("mood").textContent = T.feel[feel][0] + " " + T.feel[feel][1]; $("line").textContent = line(feel, turn); $("mix").textContent = T.mix[m]; $("up").textContent = T.up; $("res").focus({ preventScroll: true });
  }
  function remember(i) { seen = i; var z = fit($("stars")); DRAW.sky(z.g, z.W, z.H, me.sky, i); var d = me.sky[i]; $("mem").textContent = d ? when(d.d) + ": " + (T.feel[d.f] || ["", ""])[1] + ". " + line(d.f, d.n || 0) : ""; }
  function finish() { f = null; $("many").textContent = me.sky.length === 1 ? T.n1 : K.fill(T.n, me.sky.length); $("days").textContent = K.daysText(); $("share").textContent = F.t.send; $("high").textContent = me.high ? K.fill(T.high, spot(me.high)[1]) : ""; ALBUM(T.album, T.places.map(function (p, i) { return i < (me.high || 0) ? { i: p[0], big: 1, l: p[1], t: p[1] + "\n" + p[2] } : null; })); K.show("end"); remember(me.sky.length - 1); $("end").focus({ preventScroll: true }); }
  // A friend's lantern: only its colour comes along in the link, never the feeling or the birthday.
  function beside() { var mineC = me.sky[me.sky.length - 1].c, back = F.reply, c = document.createElement("canvas"); F.over(); F.count("word"); F.page(F.t.score, F.t.some, [back ? null : [F.t.reply, function (b) { F.send(b, F.t.replyText, mineC.slice(1), true); }, true], [F.t.go, F.close(finish), back]], c); var z = fit(c); DRAW.night(z.g, z.W, z.H); DRAW.lantern(z.g, z.W / 2 - 52, z.H / 2, 38, pal, -.05, true); DRAW.lantern(z.g, z.W / 2 + 52, z.H / 2 - 6, 38, mineC, .05, true); K.chord(); }
  function begin() { var t = K.day(); if (F.data && !pal) { if (/^[0-9a-f]{6}$/.test(F.data)) { pal = "#" + F.data; F.count("open"); } else F.over(); } if (pal && F.data && me.today.d === t && me.today.done && me.sky.length) { beside(); return; } if (me.today.d !== t) { me.today = { d: t }; K.save(); K.count("open"); } if (me.today.done && me.sky.length) { finish(); return; } part(me.born === undefined ? "born" : "feel"); }
  $("stars").onclick = function (e) { var b = this.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, best = -1, r = 60; DRAW.places(me.sky.length, b.width, b.height).forEach(function (p, i) { var d = Math.hypot(p.x - x, p.y - y); if (d < r) { r = d; best = i; } }); if (best >= 0) { K.step(best % 9); remember(best); } };
  addEventListener("resize", function () { if (!$("end").hidden) remember(seen); });
  $("start").onclick = begin; $("up").onclick = function () { if (pal && F.data) beside(); else finish(); }; $("more").onclick = function () { fly(true); }; $("down").onclick = finish; $("other").onclick = function () { part("born"); };
  $("save").onclick = function () {
    var c = document.createElement("canvas"), g; c.width = 1080; c.height = 1350; g = c.getContext("2d"); DRAW.sky(g, 1080, 1350, me.sky, -1); g.fillStyle = "#dfe5ff"; g.textAlign = "center"; g.font = "600 34px system-ui,'Leelawadee UI',sans-serif"; g.fillText(T.sky + " · kea.today/your-sky", 540, 1322);
    c.toBlob(function (b) { var file = null; try { file = new File([b], "my-sky.png", { type: "image/png" }); } catch (e) {} if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; } var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-sky.png"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 9000); }, "image/png"); K.count("share");
  };
  $("share").onclick = function () { F.send(this, F.t.text, me.sky[me.sky.length - 1].c.slice(1)); };
  if (me.today.d === K.day() && me.today.done) $("start").textContent = T.again; F.hello();
})();

/* A collection that only grows, the same in all five games. items: {i: picture or word, t: what it says} or null for not found yet. jar: take one out at a time. */
function ALBUM(title, items, jar) {
  var box = document.getElementById("album"), got = items.filter(Boolean); box.innerHTML = ""; box.hidden = !got.length; if (!got.length) return;
  if (!document.getElementById("albcss")) { var c = document.createElement("style"); c.id = "albcss"; c.textContent = "#album{margin:18px 0 8px;text-align:center}#album h3{margin:0 0 8px;font-size:1.05rem;line-height:1.4}#album div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#album div button,#album div i{min-width:48px;min-height:48px;border:2px solid;border-radius:14px;background:none;font:inherit;font-weight:600;line-height:1.2;padding:4px 9px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;color:inherit}#album div i{opacity:.35;border-style:dashed}#album div svg{width:58px;height:58px}#album .big{font-size:1.5rem}#album button[aria-pressed=true]{outline:3px solid;outline-offset:2px}#album p{flex:0 0 100%;margin:6px 0;min-height:1.5em;text-wrap:balance;white-space:pre-line}"; document.head.appendChild(c); }
  var h = document.createElement("h3"), d = document.createElement("div"), p = document.createElement("p"); h.textContent = title + " · " + got.length + "/" + items.length; p.setAttribute("role", "status"); box.appendChild(h); box.appendChild(d); box.appendChild(p);
  if (jar) { var b = document.createElement("button"), last = -1; b.textContent = jar; b.onclick = function () { var n = Math.floor(Math.random() * got.length); if (n === last) n = (n + 1) % got.length; last = n; p.textContent = got[n].t; if (got[n].tap) got[n].tap(); }; d.appendChild(b); return; }
  items.forEach(function (x) { if (!x) { if (items.length <= 20) { var q = document.createElement("i"); q.textContent = "?"; d.appendChild(q); } return; } var b = document.createElement("button"); if (x.svg) b.innerHTML = x.svg; else b.textContent = x.i; if (x.big) b.className = "big"; b.setAttribute("aria-label", x.l || x.i); b.onclick = function () { if (x.tap) x.tap(); [].forEach.call(d.children, function (e) { e.removeAttribute("aria-pressed"); }); b.setAttribute("aria-pressed", true); p.textContent = x.t; p.remove(); var e = b; while (e.nextElementSibling && Math.abs(e.nextElementSibling.offsetTop - b.offsetTop) < 14) e = e.nextElementSibling; e.after(p); }; d.appendChild(b); }); // it opens under the row you tapped
}
