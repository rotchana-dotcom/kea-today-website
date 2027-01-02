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

/* Pull the Word That Hurts: Mind's daily game. Made by scripts/make-pull-word.cjs. */
(function () {
  var T = window.GD.t, K = KIT("pull-word", T, "/pull-word"), $ = K.$, me = K.me, E = ENGINE, g, own = false, long = false, run = 0, busy = false, miss = 0, FALL = K.calm ? 0 : 560, F = FRIEND("pull-word", T.lang, me, K.save), pal = false;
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
  function result(was, now, note, i) { var v = i >= 0 ? String(i) : ""; K.speaker(v); setTimeout(function () { if (v && g.i === i && !$("res").hidden) K.say(v); }, 500); $("old").textContent = was; $("line").textContent = now; $("what").textContent = note; K.show("res"); $("res").focus({ preventScroll: true }); }
  function win() {
    me.total = (me.total || 0) + 1; me.met = me.met || {}; me.met[g.i] = (me.met[g.i] || 0) + 1;
    if (pal) { pal = long = false; K.save(); F.over(); F.count("word"); K.say(String(g.i)); F.page(F.t.score, "“" + E.say(g.t.w, g.out, T.lang) + "”\n\n" + g.t.n, [[F.t.reply, function () { choose(begin); }, true], [F.t.go, F.close(begin)]]); return; }
    if (long) { run++; K.save(); $("next").textContent = T.nextOne; $("back").textContent = T.stop; $("back").hidden = false; result(E.say(g.t.w, {}, T.lang), E.say(g.t.w, g.out, T.lang), g.t.n, g.i); return; }
    me.today.k[g.r] = g.i; me.today.g = null; if (g.r === 2) K.played(); K.save(); $("next").textContent = g.r === 2 ? T.last : T.next; $("back").hidden = true;
    result(E.say(g.t.w, {}, T.lang), E.say(g.t.w, g.out, T.lang), g.t.n, g.i);
  }
  function kind(i) { var t = T.thoughts[i], o = {}; t.x.forEach(function (x) { o[x] = 1; }); return E.say(t.w, o, T.lang); }
  function finish() { own = long = false; run = 0; ALBUM(T.album, T.thoughts.map(function (t, i) { var o = {}; t.x.forEach(function (k) { o[k] = 1; }); return (me.met || {})[i] ? { tap: function () { K.ask(String(i)); }, i: "", t: E.say(t.w, o, T.lang) + "\n" + t.n } : null; }), T.out); $("lines").innerHTML = ""; me.today.k.forEach(function (k) { var b = document.createElement("blockquote"); b.textContent = kind(k); $("lines").appendChild(b); }); $("days").textContent = K.daysText(); $("share").textContent = F.t.send; K.show("end"); $("end").focus({ preventScroll: true }); }
  // Only these can be given: what is left is warm, and the hard thought before it is no insult ("I made a mistake" is not a present).
  var GIFTS = [0, 3, 9, 12, 15, 17, 20, 21, 27, 30, 33, 39, 42, 51, 57, 63, 66, 69, 72, 75, 78, 81];
  /** Three kind sentences to choose from, today's first; only its number goes along in the link. */
  function choose(after, l) {
    l = l || (me.today.k || []).filter(function (i) { return GIFTS.indexOf(i) >= 0; }); while (l.length < 3) { var i = GIFTS[Math.floor(Math.random() * GIFTS.length)]; if (l.indexOf(i) < 0) l = l.concat(i); }
    F.page(F.t.which, "", l.map(function (i) { return [kind(i), function (b) { F.send(b, F.t.text, String(i)); }, true]; }).concat([[F.t.others, function () { choose(after, GIFTS.filter(function (i) { return l.indexOf(i) < 0; }).sort(function () { return Math.random() - .5; }).slice(0, 3)); }], [F.t.close, F.close(after)]]));
  }
  function friend() { var i = +F.data; if (GIFTS.indexOf(i) < 0) { F.over(); return false; } F.count("open"); own = false; long = pal = true; g = { i: i, t: T.thoughts[i], out: {} }; busy = false; $("of").textContent = F.t.of; screen(false); K.show("play"); hang(); ask(); return true; }
  function begin() { if (F.data && friend()) return; pal = false; var t = K.day(); if (me.today.d !== t || !Array.isArray(me.today.k)) { me.today = { d: t, k: [], g: null }; K.save(); K.count("open"); } var n = me.today.k.length, o = me.today.g; if (n >= 3) finish(); else start(n, o && o.r === n ? o.out : null); }
  function form() { own = true; long = false; $("of").textContent = T.own; $("text").value = ""; screen(true); K.show("play"); }
  $("hang").onclick = function () { var w = E.cut($("text").value.slice(0, 90)); if (w.length < 2) { $("text").focus(); return; } g = { t: { w: w, x: [], r: {} }, out: {}, order: [] }; busy = false; screen(false); hang(); ask(); $("undo").disabled = true; window.scrollTo(0, 0); };
  $("undo").onclick = function () { if (busy || !g.order.length) return; var i = g.order.pop(), b = $("rail").children[i]; g.out[i] = 0; b.className = "back"; $("undo").disabled = !g.order.length; };
  $("done").onclick = function () { if (busy) return; var l = /[\u0e01-\u0e59]/.test(g.t.w.join("")) ? "th" : "en"; K.chord(); $("next").textContent = T.another; $("back").textContent = T.again; $("back").hidden = false; result(E.say(g.t.w, {}, l), E.say(g.t.w, g.out, l), T.ownNote); };
  $("hint").onclick = function () { if (busy) return; for (var k = 0; k < g.t.x.length; k++) if (!g.out[g.t.x[k]]) { $("rail").children[g.t.x[k]].classList.add("see"); return; } };
  $("start").onclick = begin; $("next").onclick = function () { K.hush(); if (long) further(); else if (own) form(); else if (me.today.k.length >= 3) finish(); else start(me.today.k.length); }; $("back").onclick = finish; $("more").onclick = form; $("keep").onclick = function () { run = 0; further(); };
  $("share").onclick = function () { choose(finish); };
  if (me.today.d === K.day() && me.today.k) { if (me.today.k.length >= 3) $("start").textContent = T.again; else if (me.today.k.length || me.today.g) $("start").textContent = T.cont; } F.hello();
})();

/* A collection that only grows, the same in all five games. items: {i: picture or word, t: what it says} or null for not found yet. jar: take one out at a time. */
function ALBUM(title, items, jar) {
  var box = document.getElementById("album"), got = items.filter(Boolean); box.innerHTML = ""; box.hidden = !got.length; if (!got.length) return;
  if (!document.getElementById("albcss")) { var c = document.createElement("style"); c.id = "albcss"; c.textContent = "#album{margin:18px 0 8px;text-align:center}#album h3{margin:0 0 8px;font-size:1.05rem;line-height:1.4}#album div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}#album div button,#album div i{min-width:48px;min-height:48px;border:2px solid;border-radius:14px;background:none;font:inherit;font-weight:600;line-height:1.2;padding:4px 9px;display:inline-flex;align-items:center;justify-content:center;font-style:normal;color:inherit}#album div i{opacity:.35;border-style:dashed}#album div svg{width:58px;height:58px}#album .big{font-size:1.5rem}#album button[aria-pressed=true]{outline:3px solid;outline-offset:2px}#album p{flex:0 0 100%;margin:6px 0;min-height:1.5em;text-wrap:balance;white-space:pre-line}"; document.head.appendChild(c); }
  var h = document.createElement("h3"), d = document.createElement("div"), p = document.createElement("p"); h.textContent = title + " · " + got.length + "/" + items.length; p.setAttribute("role", "status"); box.appendChild(h); box.appendChild(d); box.appendChild(p);
  if (jar) { var b = document.createElement("button"), last = -1; b.textContent = jar; b.onclick = function () { var n = Math.floor(Math.random() * got.length); if (n === last) n = (n + 1) % got.length; last = n; p.textContent = got[n].t; if (got[n].tap) got[n].tap(); }; d.appendChild(b); return; }
  items.forEach(function (x) { if (!x) { if (items.length <= 20) { var q = document.createElement("i"); q.textContent = "?"; d.appendChild(q); } return; } var b = document.createElement("button"); if (x.svg) b.innerHTML = x.svg; else b.textContent = x.i; if (x.big) b.className = "big"; b.setAttribute("aria-label", x.l || x.i); b.onclick = function () { if (x.tap) x.tap(); [].forEach.call(d.children, function (e) { e.removeAttribute("aria-pressed"); }); b.setAttribute("aria-pressed", true); p.textContent = x.t; p.remove(); var e = b; while (e.nextElementSibling && Math.abs(e.nextElementSibling.offsetTop - b.offsetTop) < 14) e = e.nextElementSibling; e.after(p); }; d.appendChild(b); }); // it opens under the row you tapped
}
