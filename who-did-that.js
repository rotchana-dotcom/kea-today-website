/* The rules of "Who Did That?!": things in crates, four to a crate. Used by the page and by the tests. */
var ENGINE = (function () {
  var CAP = 4, ROUNDS = [{ k: 3, e: 2 }, { k: 4, e: 2 }, { k: 5, e: 2 }, { k: 6, e: 2 }], KINDS = 7;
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
/* Who Did That?! The kea's daily mess. No adverts, no timer. Made by scripts/make-who-did-that.cjs. Nothing leaves the phone but a count of plays. */
(function () {
  var E = ENGINE, D = window.WD, T = D.t, TH = T.lang === "th", KEY = "who-did-that", $ = function (i) { return document.getElementById(i); }, me = {}, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  try { me = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  me.days = Array.isArray(me.days) ? me.days : []; me.today = me.today || {}; var F = FRIEND(KEY, T.lang, me, save), pal = 0;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) {} }
  function pad(n) { return ("0" + n).slice(-2); }
  function day() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dayNumber(s) { return Math.max(0, Math.round((Date.parse(s + "T12:00:00Z") - Date.parse("2027-01-02T12:00:00Z")) / 864e5)); }
  function fill(s, n) { return s.replace("{n}", n); }
  function one(l, n) { return l[n % l.length]; }
  function count(type) {
    var v = ""; try { v = localStorage.getItem("kea_growth_vid") || ""; } catch (e) {}
    try { fetch("https://app.kea.today/api/today/hit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type, src: KEY, visitor: v, lang: T.lang, days: me.days.length }), keepalive: true }).catch(function () {}); } catch (e) {}
  }
  // ---- small sounds, made here
  var ctx, on = me.sound !== 0;
  function beep(a, b, len, vol, type) { if (!on) return; if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C(); } if (ctx.state === "suspended") ctx.resume(); var t = ctx.currentTime + .01, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + len); }
  function tock() { beep(190, 90, .1, .16); } function lift() { beep(330, 470, .07, .07); } function done() { [523, 659, 784].forEach(function (f, i) { setTimeout(function () { beep(f, f, .2, .09); }, i * 90); }); }
  function screech() { beep(900, 1900, .16, .05, "sawtooth"); setTimeout(function () { beep(1900, 700, .3, .05, "sawtooth"); }, 150); }

  function laugh(el) { [0, 1, 2, 3, 4, 5].forEach(function (i) { setTimeout(function () { beep(1250 - i * 70, 820 - i * 60, .1, .07, "sawtooth"); }, i * 125); }); if (el) { el.classList.remove("ha"); void el.offsetWidth; el.classList.add("ha"); } }

  // ---- the game. g = the round being played; it is kept after every move, so closing the page loses nothing.
  var g, pick = -1, past = [], busy = false, fun = false, plan = [], tips = 0, pokes = 0, said = 0, nopes = 0, deep = 0;
  function show(id) { ["home", "play", "res", "end"].forEach(function (x) { $(x).hidden = x !== id; }); window.scrollTo(0, 0); }
  function keep() { if (!fun) { me.today.g = g; save(); } }
  function kea(el, how) { el.innerHTML = D.kea[how]; }
  function say(s, how) { $("said").textContent = s; kea($("bird"), how || "innocent"); $("bird").classList.remove("hop"); void $("bird").offsetWidth; $("bird").classList.add("hop"); }
  function start(r, seed) { g = { r: r, seed: seed, c: E.deal(seed, r), n: 0, took: null }; past = []; pick = -1; plan = []; busy = false; keep(); open(); }
  function open() { show("play"); past = []; pick = -1; busy = false; $("crates").className = g.c.length === 6 ? "three" : ""; draw(); say(g.n ? one(T.look, g.seed + g.r) : g.r === 0 && !me.days.length ? T.how : one(T.look, g.seed + g.r), "innocent"); }
  function name(x, i) { return fill(T.crate, i + 1) + ": " + (x.length ? x.slice().reverse().map(function (k) { return T.things[k]; }).join(", ") + (E.full(x) ? ", " + T.done : "") : T.empty); }
  function draw() {
    var top = pick < 0 ? 0 : run(g.c[pick]);
    var el = $("crates"); // the crates stay where they are and only what is in them changes, so a tap is never lost halfway
    while (el.children.length > g.c.length) el.lastChild.remove();
    while (el.children.length < g.c.length) { var b = document.createElement("button"); b.setAttribute("data-i", el.children.length); el.appendChild(b); }
    g.c.forEach(function (x, i) {
      var b = el.children[i]; b.className = "crate" + (E.full(x) ? " full" : "") + (i === pick ? " on" : pick >= 0 && E.can(g.c, pick, i) ? " can" : ""); b.setAttribute("aria-pressed", i === pick); b.setAttribute("aria-label", name(x, i));
      b.innerHTML = x.map(function (k, j) { return D.things[k].replace('class="it"', 'class="it' + (i === pick && j >= x.length - top ? " up" : "") + '"'); }).join("");
    });
    $("of").textContent = pal ? F.t.of : fun ? fill(T.mess, (me.mess || 0) + 1) : fill(T.of, g.r + 1); $("moves").textContent = fill(T.moves, g.n); $("undo").disabled = !past.length; $("redo").disabled = !g.n;
  }
  function run(x) { var n = x.length ? 1 : 0; while (n < x.length && x[x.length - 1 - n] === x[x.length - 1]) n++; return n; }
  function box(i, j) { var c = $("crates").children[i]; return (c.querySelectorAll(".it")[j] || c).getBoundingClientRect(); }
  function tap(i) {
    if (busy) return; var x = g.c[i];
    if (pick < 0) { if (!x.length || E.full(x)) return; pick = i; lift(); draw(); focus(i); return; }
    if (pick === i) { pick = -1; draw(); focus(i); return; }
    var n = E.can(g.c, pick, i); if (!n) { var other = x.length && !E.full(x); if (x.length === E.CAP || E.full(x)) { pick = other ? i : -1; if (other) lift(); draw(); } else { pick = i; draw(); } nope(i); focus(i); return; }
    var a = pick, from = []; for (var k = 0; k < n; k++) from.push(box(a, g.c[a].length - 1 - k));
    past.push(JSON.stringify(g.c)); g.c = E.move(g.c, a, i); g.n++; pick = -1; if (plan.length && plan[0][0] === a && plan[0][1] === i) plan.shift(); else plan = [];
    draw(); focus(i); tock();
    if (!calm) for (k = 0; k < n; k++) { var el = $("crates").children[i].querySelectorAll(".it")[g.c[i].length - n + k], r = el.getBoundingClientRect(); if (el.animate) el.animate([{ transform: "translate(" + (from[k].left - r.left) + "px," + (from[k].top - r.top) + "px)" }, { transform: "translate(" + (from[k].left - r.left) * .4 + "px," + (Math.min(from[k].top, r.top) - r.top - 26) + "px)", offset: .55 }, { transform: "none" }], { duration: 230, easing: "ease-out" }); }
    if (E.full(g.c[i])) { done(); if (g.took === null) { var s = E.steal(g.c, i, E.rnd(g.seed * 31 + g.r * 7 + 3)); if (s) { busy = true; keep(); setTimeout(function () { theft(s); }, calm ? 200 : 520); return; } } }
    keep(); if (E.won(g.c)) { busy = true; setTimeout(win, 650); } else if (!E.moves(g.c).length) say(T.stuck, "laugh");
  }
  // Not there: the crate shakes its head, and now and then the kea has something to say about it.
  function nope(i) { $("crates").children[i].classList.add("no"); beep(160, 70, .2, .12, "square"); if (++nopes % 3 === 1) say(one(T.nope, Math.floor(nopes / 3)), "sly"); }
  function focus(i) { var c = $("crates").children[i]; if (c) c.focus({ preventScroll: true }); }
  // The kea flies in, takes one out of the crate you just finished, drops it somewhere silly, and leaves.
  function theft(s) {
    var mine = g, t = $("thief"), W = innerWidth, look = pal ? 0 : fun ? g.seed % 3 : g.r, cry = pal ? F.t.cry : look ? one(T.fake[look - 1], g.seed) : one(T.took, g.seed), el = $("crates").children[s.from]; el.scrollIntoView({ block: "nearest" }); var a = box(s.from, 3), b = $("crates").children[s.to].getBoundingClientRect();
    function land() { if (g !== mine) return; g.c = s.c; g.took = s.it; past = []; plan = []; draw(); keep(); tock(); say(cry, "laugh"); }
    function free() { if (g === mine) busy = false; t.hidden = true; }
    if (calm || !t.animate) { land(); free(); return; }
    t.innerHTML = D.thieves[look] + '<div id="cry">' + cry + "</div>"; t.hidden = false; $("cry").hidden = true; screech(); kea($("bird"), "sly"); $("bird").innerHTML = "";
    var at = function (r, up) { return "translate(" + Math.max(6, Math.min(W - 156, r.left + r.width / 2 - 14)) + "px," + (r.top - 96 - (up || 0)) + "px)"; }, out = { duration: 620, easing: "ease-in-out", fill: "forwards" };
    t.animate([{ transform: "translate(" + (W + 40) + "px,-60px)" }, { transform: at(a) }], out).onfinish = function () {
      var gone = $("crates").children[s.from].querySelectorAll(".it")[3]; if (gone) gone.style.visibility = "hidden"; $("crates").children[s.from].classList.remove("full"); t.insertAdjacentHTML("beforeend", D.things[s.it]); $("cry").hidden = false; beep(1200, 1500, .09, .05, "square");
      t.animate([{ transform: at(a) }, { transform: at(a, 50), offset: .35 }, { transform: at(b, 20) }], { duration: 1150, easing: "ease-in-out", fill: "forwards" }).onfinish = function () {
        var i = t.querySelector(".it"); if (i) i.remove(); land();
        t.animate([{ transform: at(b, 20) }, { transform: "translate(-190px,-130px)" }], { duration: 560, easing: "ease-in", fill: "forwards" }).onfinish = free;
      };
    };
  }
  function win() {
    busy = false; var it = g.took === null ? g.c.filter(function (x) { return x.length; })[0][0] : g.took; if (!fun) { me.today.m[g.r] = g.n; me.today.k[g.r] = it; me.today.g = null; if (g.r === 2 && me.days.indexOf(day()) < 0) { me.days.push(day()); me.days = me.days.slice(-800); count("word"); } save(); }
    done(); show("res"); said = g.seed + g.r; var v = me.today.v = me.today.v || [];
    if (!fun) { while (me.today.k.slice(0, g.r).some(function (k, i) { return k === it && v[i] % 2 === said % 2; }) && said < g.seed + g.r + 1) said++; v[g.r] = said; save(); } // the same thing twice in a day: the other picture
    me.loot = me.loot || {}; me.loot[it + "-" + said % 2] = 1; save(); $("gag").innerHTML = D.gags[it][said % 2]; $("gag").setAttribute("data-k", it); $("why").textContent = one(T.why[it], said); $("gag").firstChild.classList.add("pop"); setTimeout(function () { laugh(); }, 420); if (fun) { me.mess = (me.mess || 0) + 1; save(); } $("next").textContent = pal ? F.t.next : fun ? T.another : g.r === 2 ? T.last : T.next; $("back").hidden = !fun || !!pal; $("res").focus({ preventScroll: true });
  }
  function next() { if (pal) return sentBack(); if (fun) return again(); var r = me.today.m.length; if (r >= 3) finish(); else start(r, dayNumber(me.today.d)); }
  function sum() { return me.today.m.reduce(function (a, b) { return a + b; }, 0); }
  function finish() {
    fun = false; show("end"); var loot = me.loot || {}, all = []; T.things.forEach(function (n, k) { [0, 1].forEach(function (v) { all.push(loot[k + "-" + v] ? { svg: D.gags[k][v], l: n, t: T.why[k][v] } : null); }); }); ALBUM(T.album, all); $("gone").innerHTML = me.today.k.map(function (k, i) { return '<button data-k="' + k + '" aria-label="' + T.things[k] + '">' + D.gags[k][(me.today.v || [])[i] % 2 || 0] + "</button>"; }).join(""); $("total").textContent = fill(T.total, sum()); $("days").textContent = (me.days.length > 1 ? fill(T.days, me.days.length) : T.day1) + " · " + T.tom;
    var t = T.true[dayNumber(me.today.d) % T.true.length]; $("label").textContent = t[0] ? T.real : T.fact; $("story").textContent = t[1]; $("share").textContent = F.t.send;
  }
  function begin() { if (F.data && friend()) return; fun = false; pal = deep = 0; var t = day(); if (me.today.d !== t) { me.today = { d: t, m: [], k: [], g: null }; save(); count("open"); } if (me.today.m.length >= 3) return finish(); if (me.today.g) { g = me.today.g; open(); } else start(me.today.m.length, dayNumber(t)); }
  /** 4 kinds, 5, then 6, with an easier one now and then. */
  function again() { fun = true; deep++; start(deep < 3 ? deep : deep % 4 === 0 ? 2 : 3, 100000 + Math.floor(Math.random() * 900000)); }
  function hint() {
    if (busy) return; if (!plan.length) plan = E.solve(g.c, 20000) || []; if (!plan.length) { say(T.knot, "laugh"); return; }
    pick = -1; draw(); plan[0].forEach(function (i) { $("crates").children[i].classList.add("see"); }); say(one(T.tip, tips++), "help");
  }
  // Sending the kea: the link carries a muddle and how many times the kea has gone to and fro; each time it is a bigger one.
  function send(b, hop) { F.send(b, hop > 1 ? F.t.replyText : F.t.text, hop + "." + (100000 + Math.floor(Math.random() * 900000))); }
  function friend() { var d = F.data.split("."), hop = +d[0], seed = +d[1]; if (d.length !== 2 || !(hop >= 1 && hop < 1000) || !(seed >= 1e5 && seed < 1e6)) { F.over(); return false; } F.count("open"); pal = hop; fun = true; start(Math.min(3, hop - 1), seed); return true; }
  function sentBack() { var hop = pal; pal = 0; F.over(); F.count("word"); F.page(hop > 1 ? fill(F.t.many, hop) : F.t.score, hop > 1 ? F.t.score + "\n" + F.t.some : F.t.some, [[F.t.reply, function (b) { send(b, hop + 1); }, true], [F.t.go, F.close(begin)]]); }
  function snd() { $("snd").textContent = on ? "🔊" : "🔇"; $("snd").setAttribute("aria-pressed", on); }
  $("start").onclick = begin; $("next").onclick = next; $("back").onclick = finish; $("more").onclick = function () { deep = 0; again(); }; $("share").onclick = function () { send(this, 1); }; $("hint").onclick = hint;
  $("crates").onclick = function (e) { var b = e.target.closest(".crate"); if (b) tap(+b.getAttribute("data-i")); };
  // Poke the kea: it laughs, and says something else.
  $("bird").onclick = function () { if (busy) return; say(one(T.poke, pokes++), "laugh"); laugh($("bird").firstChild); };
  $("gag").onclick = function () { said++; var k = $("gag").getAttribute("data-k"); $("why").textContent = one(T.why[k], said); $("gag").innerHTML = D.gags[k][said % 2]; laugh($("gag").firstChild); };
  $("gone").onclick = function (e) { var b = e.target.closest("button"); if (b) laugh(b.firstChild); };
  $("undo").onclick = function () { if (busy || !past.length) return; g.c = JSON.parse(past.pop()); g.n--; pick = -1; plan = []; draw(); keep(); lift(); };
  $("redo").onclick = function () { if (!busy) start(g.r, g.seed); };
  $("snd").onclick = function () { on = !on; me.sound = on ? 1 : 0; save(); snd(); };
  [].forEach.call(document.querySelectorAll("#end a"), function (a) { a.addEventListener("click", function () { count("shop"); }); });
  snd(); if (me.today.d === day()) { if (me.today.m.length >= 3) $("start").textContent = T.again; else if (me.today.m.length || me.today.g) $("start").textContent = T.cont; } F.hello();
})();
/* A collection that only grows, the same in all five games. items: {i: picture or word, t: what it says} or null for not found yet. jar: take one out at a time. */
function ALBUM(title, items, jar) {
  var box = document.getElementById("album"), got = items.filter(Boolean); box.innerHTML = ""; box.hidden = !got.length; if (!got.length) return;
  if (!document.getElementById("albcss")) { var c = document.createElement("style"); c.id = "albcss"; c.textContent = "#album{margin:18px 0 8px;text-align:center}#album h3{margin:0 0 8px;font-size:1.05rem;line-height:1.4}#album div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#album div button,#album div i{min-width:48px;min-height:48px;border:2px solid;border-radius:14px;background:none;font:inherit;font-weight:600;line-height:1.2;padding:4px 9px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;color:inherit}#album div i{opacity:.35;border-style:dashed}#album div svg{width:58px;height:58px}#album .big{font-size:1.5rem}#album button[aria-pressed=true]{outline:3px solid;outline-offset:2px}#album p{flex:0 0 100%;margin:6px 0;min-height:1.5em;text-wrap:balance;white-space:pre-line}"; document.head.appendChild(c); }
  var h = document.createElement("h3"), d = document.createElement("div"), p = document.createElement("p"); h.textContent = title + " · " + got.length + "/" + items.length; p.setAttribute("role", "status"); box.appendChild(h); box.appendChild(d); box.appendChild(p);
  if (jar) { var b = document.createElement("button"), last = -1; b.textContent = jar; b.onclick = function () { var n = Math.floor(Math.random() * got.length); if (n === last) n = (n + 1) % got.length; last = n; p.textContent = got[n].t; if (got[n].tap) got[n].tap(); }; d.appendChild(b); return; }
  items.forEach(function (x) { if (!x) { if (items.length <= 20) { var q = document.createElement("i"); q.textContent = "?"; d.appendChild(q); } return; } var b = document.createElement("button"); if (x.svg) b.innerHTML = x.svg; else b.textContent = x.i; if (x.big) b.className = "big"; b.setAttribute("aria-label", x.l || x.i); b.onclick = function () { if (x.tap) x.tap(); [].forEach.call(d.children, function (e) { e.removeAttribute("aria-pressed"); }); b.setAttribute("aria-pressed", true); p.textContent = x.t; p.remove(); var e = b; while (e.nextElementSibling && Math.abs(e.nextElementSibling.offsetTop - b.offsetTop) < 14) e = e.nextElementSibling; e.after(p); }; d.appendChild(b); }); // it opens under the row you tapped
}
