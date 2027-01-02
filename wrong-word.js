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
/* Wrong Word! Kiwi's daily five. No adverts, no timer. Made by scripts/make-wrong-word.cjs. Nothing leaves the phone but a count of plays. */
(function () {
  var D = window.WW, T = D.t, W = D.w, R = D.r, TH = T.lang === "th", KEY = "wrong-word", $ = function (i) { return document.getElementById(i); }, me = {};
  try { me = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  me.days = Array.isArray(me.days) ? me.days : []; me.today = me.today || {}; me.got = me.got || {}; me.miss = me.miss || {}; var F = FRIEND(KEY, T.lang, me, save), duo = null, pal = false;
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
  // A recorded voice says the word, once every word has been recorded (D.voice, set by the builder). If a file does not come, the kea hums it as before. "ask" (ไหม) is never recorded: it is written with one tone and usually said with another.
  var said = {}, now;
  function clip(k) { return said[k] = said[k] || (function (a) { a.preload = "auto"; a.src = D.voice + k + ".mp3"; return a; })(new Audio()); }
  function hear(k) { if (!on) return; if (now) now.pause(); now = null; function no() { note(TUNE[W[k][3]], .8, .16); } if (k === "ask") return no(); now = clip(k); if (now.error) return no(); try { now.currentTime = 0; } catch (e) {} var p = now.play(); if (p) p.catch(function (e) { if (e.name !== "AbortError") no(); }); }
  function tapped(k) { if (!on) { on = true; me.sound = 1; save(); snd(); } hear(k); } // asking for a word turns the sound back on; only the words that say themselves stay quiet
  function speaker(k) { return '<button class="hear" data-v="' + k + '" aria-label="' + esc(fill(T.hear, W[k][0])) + '"><span aria-hidden="true">🔊</span><b lang="th">' + W[k][0] + '</b><span class="tone">' + svg(W[k][3]) + "<small>" + esc(T.tone[W[k][3]]) + "</small></span></button>"; }
  function good() { note([12, 12, 12], .12, .09); setTimeout(function () { note([16, 16, 19], .22, .09); }, 110); }
  function oops() { note([2, 0, -9], .5, .09); }
  function svg(k) { return '<svg viewBox="0 0 48 25" aria-hidden="true"><path d="' + LINE[k] + '" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'; }

  // ---- the game
  var list, at, marks, fun, turn, row = 0;
  function show(id) { ["home", "play", "end"].forEach(function (x) { $(x).hidden = x !== id; }); window.scrollTo(0, 0); }
  function dots() { $("dots").hidden = fun; if (fun) { $("of").textContent = row < 3 ? T.album + ": " + Object.keys(me.got).length : fill(T.row, row) + " · " + fill(T.best, me.best || row); return; } $("dots").innerHTML = list.map(function (_, i) { return '<li class="' + (marks[i] === 1 ? "y" : marks[i] === 0 ? "n" : i === at ? "on" : "") + '"></li>'; }).join(""); $("of").textContent = fill(T.of, at + 1); }
  function begin() { fun = pal = false; if (F.data && !duo && friend()) return; var t = day(); if (me.today.d !== t) { me.today = { d: t, m: [] }; save(); count("open"); } list = five(t); marks = me.today.m.slice(); at = marks.length; var owed = me.today.w && at; if (owed) at--; if (at >= 5) return finish(); show("play"); ask(owed); }
  function forFun() { fun = true; pal = false; list = []; marks = []; at = 0; row = 0; further(); show("play"); ask(); }
  /** A story and a quick one in turn; every story comes by before one comes back, today's five last. */
  function further() {
    var t = five(day()), all = R.map(function (_, i) { return i; }), last = list.slice(-6), ring = mix(all, Math.random).sort(function (a, b) { return (t.indexOf(a) >= 0) - (t.indexOf(b) >= 0); }); if (last.length) ring = ring.filter(function (i) { return last.indexOf(i) < 0; }).concat(ring.filter(function (i) { return last.indexOf(i) >= 0; }));
    ring.forEach(function (i, n) { list.push(i); var r = R[ring[(n + 9) % ring.length]], k = [r.g, r.b, r.o].filter(function (x) { return x !== "ask"; }), want = k.filter(function (x) { return me.miss[x]; }), fresh = k.filter(function (x) { return !me.got[x]; }), from = want.length ? want : fresh.length ? fresh : k, g = from[Math.floor(Math.random() * from.length)], rest = [r.g, r.b, r.o].filter(function (x) { return x !== g; }); list.push({ g: g, b: rest[0], o: rest[1], quick: 1 }); });
  }
  /** again: the word you got wrong, back with its answers in another order, until it is right. The score keeps the first try. */
  function ask(again) {
    var r = list[at].quick ? list[at] : R[list[at]], hard = !TH && me.days.length >= 4, keys = mix([r.g, r.b, r.o], fun || again ? Math.random : rnd(dayNumber(day()) * 31 + at * 977 + 5)); if (again && turn && turn.keys) while (keys.join() === turn.keys) keys = mix(keys, Math.random); turn = { r: r, done: false, again: !!again, keys: keys.join() };
    dots(); $("play").className = r.quick ? "quick" : ""; $("res").hidden = true; $("tip").hidden = true; $("next").hidden = $("stop").hidden = true; $("hint").hidden = false; $("hint").disabled = false;
    $("face").src = D.pics.ask;
    if (r.quick) { $("small").textContent = T.quick; $("line").innerHTML = TH ? "<span lang=en>" + esc(W[r.g][2]) + "</span>" : '<span lang="th">' + W[r.g][0] + "</span><br><small>" + W[r.g][1] + "</small>"; $("pic").textContent = ""; $("q").textContent = ""; }
    else if (TH) { $("small").textContent = T.say; $("line").textContent = "“" + r.l + "”"; $("pic").textContent = ""; $("q").textContent = T.q; }
    else { $("small").textContent = T.say; $("line").textContent = r.w; $("pic").textContent = W[r.g][4]; $("q").textContent = ""; }
    if (again) $("small").textContent = T.back + " " + $("small").textContent;
    $("note").textContent = TH || r.quick ? "" : hard ? T.hard : D.voice ? T.hearOn : T.humOn; if (D.voice) keys.forEach(function (k) { if (k !== "ask") clip(k); });
    $("opts").innerHTML = keys.map(function (k) { var w = W[k]; return '<div class="row"><button class="opt" data-k="' + k + '">' + (r.quick && TH ? '<b lang="th">' + w[0] + "</b><em hidden>" + w[4] + "</em>" : TH || r.quick ? "<b>" + esc(w[2]) + "</b><em hidden>" + w[4] + "</em>" : '<b lang="th">' + w[0] + "</b><i" + (hard ? " hidden" : "") + ">" + w[1] + "</i><em hidden>" + w[4] + "</em>") + "</button>" + (TH || r.quick ? "" : '<button class="hum" data-h="' + w[3] + '" data-v="' + k + '" aria-label="' + esc(fill(D.voice ? T.hear : T.hum, w[1])) + '">' + (D.voice ? '<span aria-hidden="true">🔊</span>' : "") + svg(w[3]) + "</button>") + "</div>"; }).join("");
  }
  function pick(b) {
    if (turn.done) return; turn.done = true; var r = turn.r, k = b.getAttribute("data-k"), ok = k === r.g, w = W[k], g = W[r.g];
    var again = turn.again; turn.wrong = !ok; if (!again) marks.push(ok ? 1 : 0); if (ok) { me.got[r.g] = 1; if (!again) delete me.miss[r.g]; } else me.miss[r.g] = 1; save(); if (fun && !(again && ok)) { row = ok ? row + 1 : 0; if (row > (me.best || 0)) { me.best = row; save(); } } if (!fun && !pal) { me.today.m = marks.slice(); me.today.w = ok ? 0 : 1; if (marks.length === 5 && me.days.indexOf(day()) < 0) { me.days.push(day()); me.days = me.days.slice(-800); count("word"); } save(); }
    dots(); $("play").className = r.quick ? "quick done" : "done"; [].forEach.call($("opts").querySelectorAll(".opt"), function (o) { var q = o.getAttribute("data-k"); if (q === r.g) o.classList.add("good"); else if (o === b) o.classList.add("bad"); [].forEach.call(o.querySelectorAll("[hidden]"), function (e) { e.hidden = false; }); });
    $("hint").hidden = true; $("tip").hidden = true; $("note").textContent = ""; $("face").src = ok ? D.pics.yes : D.pics.no; $("face").className = "wob"; setTimeout(function () { $("face").className = ""; }, 700);
    ok ? good() : oops(); if (D.voice) { var here = turn; setTimeout(function () { if (turn === here && !$("play").hidden && !here.heard) hear(r.g); }, 1100); } // the right word says itself, unless you have already tapped one
    var h = '<div class="what"><span class="pop" aria-hidden="true">' + w[4] + "</span><div><h2>" + esc(ok ? T.yes[(at * 3 + (me.best || 0)) % T.yes.length] : TH && !r.quick ? (k === r.b ? T.lit : T.near) : T.near) + "</h2>" + (ok ? "" : r.quick ? '<p><b lang="th">' + w[0] + "</b> = " + esc(w[2]) + "</p>" : "<p>" + esc(T.got) + " <b>" + esc(TH ? r.m[k] : w[2]) + "</b></p>") + "</div></div>";
    h += '<div class="ans">' + (ok && (!TH || r.quick) ? "" : "<span>" + esc(r.quick ? T.answer : T.right) + "</span>") + '<b lang="th">' + g[0] + "</b><i>" + g[1] + "</i>" + svg(g[3]) + "<span>" + esc(g[2]) + "</span></div>"; if (D.voice) h += '<div class="both">' + speaker(r.g) + (ok || k === "ask" ? "" : speaker(k)) + "</div>";
    if (!r.quick) {
    h += "<h3>" + esc(T.story) + (r.real ? '<span class="real">' + esc(T.real) + "</span>" : "") + "</h3><p>" + esc(r.s) + "</p>";
    h += '<div class="kea"><img src="' + D.pics[ok ? "keaYes" : "keaNo"] + '" alt=""><p>' + esc(r.k) + "</p></div>";
    h += '<details class="deep"><summary>' + esc(T.use) + "</summary>" + (TH ? '<p><b lang="en">' + esc(r.u[0]) + "</b><br>" + esc(r.u[1]) + "<br>" + esc(r.u[2]) + "</p>" : "<p>" + esc(r.t) + '</p><p style="margin-top:8px"><b lang="th">' + esc(r.u[0]) + "</b> <i>" + esc(r.u[1]) + "</i><br>" + esc(r.u[2]) + "</p>") + "</details>"; }
    $("res").innerHTML = h; $("res").className = "up"; $("res").hidden = false; $("next").textContent = !ok ? T.retry : at === 4 && !fun ? T.last : T.next; $("next").hidden = false; $("stop").hidden = !fun; $("res").focus({ preventScroll: true }); if (!r.quick) window.scrollTo(0, 0); else $("res").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  function next() { if (turn.wrong) { window.scrollTo(0, 0); return ask(true); } at++; if (at >= 5 && !fun) finish(); else { if (at >= list.length) further(); window.scrollTo(0, 0); ask(); } }
  function squares() { return marks.map(function (m) { return m ? "🟩" : "🟨"; }).join(""); }
  function finish() {
    if (duo) return meet(marks.slice());
    var s = marks.filter(Boolean).length; show("end"); $("score").textContent = s + "/5"; $("score").hidden = s < 2; ALBUM(T.album, Object.keys(W).filter(function (k) { return k !== "ask"; }).map(function (k) { var w = W[k]; return me.got[k] ? { i: w[4], big: 1, l: w[2], t: w[0] + "  " + w[1] + "\n" + w[2], tap: D.voice && function () { tapped(k); } } : null; })); $("sq").textContent = squares(); $("sq").setAttribute("aria-label", s + "/5"); $("endpic").src = s >= 4 ? D.pics.party : s >= 2 ? D.pics.yes : D.pics.no; $("say").textContent = T.end[s < 2 ? 0 : s < 4 ? 1 : s < 5 ? 2 : 3];
    $("days").textContent = (me.days.length > 1 ? fill(T.days, me.days.length) : T.day1) + " · " + T.tom; $("share").textContent = F.t.send; if (s >= 4) { good(); }
  }
  /** The link carries five story numbers and, hidden, which went right; only what two friends did together is ever shown. */
  function send(b) { var l = five(day()); F.keep(l.join("."), me.today.m); F.send(b, F.t.text, l.join(".") + "_" + F.bits(me.today.m)); }
  function friend() {
    var d = F.data.split("_"), l = d[0].split(".").map(Number), m = F.marks(d[1] || "", 5), t = day(), same = l.join() === five(t).join(), had = same && me.today.d === t && me.today.m.length === 5 ? me.today.m : (me.rounds || {})[d[0]]; if (l.length !== 5 || !m || l.some(function (i) { return !R[i]; })) { F.over(); return false; }
    duo = { id: d[0], m: m }; if (had) { meet(had); return true; } F.count("open"); if (same) return false;
    pal = true; fun = false; list = l; marks = []; at = 0; show("play"); ask(); return true;
  }
  function meet(m) { var d = duo; duo = null; pal = false; F.keep(d.id, m); F.together(m, d.m, function (x) { return d.id + "_" + F.bits(x); }, begin); }
  function snd() { $("snd").textContent = on ? "🔊" : "🔇"; $("snd").setAttribute("aria-pressed", on); }
  $("start").onclick = begin; $("next").onclick = next; $("share").onclick = function () { send(this); }; $("more").onclick = forFun; $("stop").onclick = function () { fun = false; list = five(day()); marks = me.today.m.slice(); finish(); }; $("snd").onclick = function () { on = !on; me.sound = on ? 1 : 0; save(); snd(); };
  $("hint").onclick = function () { if (TH || turn.r.quick) { [].forEach.call($("opts").querySelectorAll("em"), function (e) { e.hidden = false; }); } else { $("tiptext").textContent = turn.r.t; $("tip").hidden = false; [].forEach.call($("opts").querySelectorAll("i"), function (e) { e.hidden = false; }); } $("hint").hidden = true; };
  $("opts").onclick = function (e) { var h = e.target.closest(".hum"), o = e.target.closest(".opt"); if (h) { if (D.voice) tapped(h.getAttribute("data-v")); else note(TUNE[h.getAttribute("data-h")], .8, .16); h.classList.add("on"); setTimeout(function () { h.classList.remove("on"); }, 800); } else if (o) pick(o); };
  $("res").addEventListener("click", function (e) { var b = e.target.closest(".hear"); if (b) { turn.heard = 1; tapped(b.getAttribute("data-v")); } });
  [].forEach.call(document.querySelectorAll("#end a"), function (a) { a.addEventListener("click", function () { count("shop"); }); });
  D.keep = Object.keys(D.pics).map(function (k) { var i = new Image(); i.src = D.pics[k]; return i; }); // fetched early, so no face is late on a slow phone
  snd(); if (me.today.d === day() && me.today.m && me.today.m.length === 5) { $("start").textContent = T.again; } F.hello();
  window.WWtest = { five: five };
})();
/* A collection that only grows, the same in all five games. items: {i: picture or word, t: what it says} or null for not found yet. jar: take one out at a time. */
function ALBUM(title, items, jar) {
  var box = document.getElementById("album"), got = items.filter(Boolean); box.innerHTML = ""; box.hidden = !got.length; if (!got.length) return;
  if (!document.getElementById("albcss")) { var c = document.createElement("style"); c.id = "albcss"; c.textContent = "#album{margin:18px 0 8px;text-align:center}#album h3{margin:0 0 8px;font-size:1.05rem;line-height:1.4}#album div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#album div button,#album div i{min-width:48px;min-height:48px;border:2px solid;border-radius:14px;background:none;font:inherit;font-weight:600;line-height:1.2;padding:4px 9px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;color:inherit}#album div i{opacity:.35;border-style:dashed}#album div svg{width:58px;height:58px}#album .big{font-size:1.5rem}#album button[aria-pressed=true]{outline:3px solid;outline-offset:2px}#album p{flex:0 0 100%;margin:6px 0;min-height:1.5em;text-wrap:balance;white-space:pre-line}"; document.head.appendChild(c); }
  var h = document.createElement("h3"), d = document.createElement("div"), p = document.createElement("p"); h.textContent = title + " · " + got.length + "/" + items.length; p.setAttribute("role", "status"); box.appendChild(h); box.appendChild(d); box.appendChild(p);
  if (jar) { var b = document.createElement("button"), last = -1; b.textContent = jar; b.onclick = function () { var n = Math.floor(Math.random() * got.length); if (n === last) n = (n + 1) % got.length; last = n; p.textContent = got[n].t; if (got[n].tap) got[n].tap(); }; d.appendChild(b); return; }
  items.forEach(function (x) { if (!x) { if (items.length <= 20) { var q = document.createElement("i"); q.textContent = "?"; d.appendChild(q); } return; } var b = document.createElement("button"); if (x.svg) b.innerHTML = x.svg; else b.textContent = x.i; if (x.big) b.className = "big"; b.setAttribute("aria-label", x.l || x.i); b.onclick = function () { if (x.tap) x.tap(); [].forEach.call(d.children, function (e) { e.removeAttribute("aria-pressed"); }); b.setAttribute("aria-pressed", true); p.textContent = x.t; p.remove(); var e = b; while (e.nextElementSibling && Math.abs(e.nextElementSibling.offsetTop - b.offsetTop) < 14) e = e.nextElementSibling; e.after(p); }; d.appendChild(b); }); // it opens under the row you tapped
}
