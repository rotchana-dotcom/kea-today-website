/* The daily page. Everything a person does here stays in their own browser; we only count that it happened. */
(function () {
  var T = window.KT, $ = function (id) { return document.getElementById(id); }, th = T.lang === "th", KEY = "kea-today";
  var me = {}; try { me = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) {} }
  me.lit = me.lit || []; me.seen = me.seen || []; me.done = me.done || {};
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  var now = new Date(), today = ymd(now), yest = /[?&]day=yesterday/.test(location.search), shown = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (yest ? 1 : 0), 12);
  function dayNo(d) { return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2027, 0, 1)) / 864e5); }
  function of(list, n) { return list[((n % list.length) + list.length) % list.length]; }
  function fill(s, k, v) { return s.replace("{" + k + "}", v); }
  if (me.seen.indexOf(today) < 0) { me.seen.push(today); me.seen = me.seen.slice(-400); save(); }
  if (me.doneDay !== today) { me.doneDay = today; me.done = {}; save(); }

  // Which channel sent them? The page opens with that channel's promise, and remembers it.
  var from = ""; try { from = (new URLSearchParams(location.search).get("src") || sessionStorage.getItem("kea_src") || "").toLowerCase(); } catch (e) {}
  var ch = (from.match(/^(kea|kiwi|echoes|mind|spoken)-/) || [])[1]; if (ch) { me.door = ch; save(); }
  var D0 = ch && T.doors[ch];
  if (D0) { $("h1").textContent = D0[1]; $("sub").textContent = D0[2]; $("dots").after(document.querySelector("." + D0[0])); }

  function count(type) {
    var src = "website", v = ""; try { src = sessionStorage.getItem("kea_src") || "website"; v = localStorage.getItem("kea_growth_vid") || ""; } catch (e) {}
    try { fetch("https://app.kea.today/api/today/hit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type, src: src, visitor: v, lang: T.lang, door: me.door || "", days: me.seen.length, lit: me.lit.length }), keepalive: true }).catch(function () {}); } catch (e) {}
  }
  // Count a person only once they touch or scroll: robots that just load the page are left out.
  var counted = false; function real() { if (!counted) { counted = true; count("open"); } }
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach(function (e) { addEventListener(e, real, { once: true, passive: true }); });

  function dots() { ["laugh", "word", "light"].forEach(function (k, i) { $("dots").children[i].className = me.done[k] ? "on" : ""; }); $("all").hidden = !(me.done.laugh && me.done.word && me.done.light); }
  function did(k) { if (yest || me.done[k]) return; me.done[k] = 1; save(); dots(); count(k); }

  $("date").textContent = new Intl.DateTimeFormat(th ? "th-TH" : "en-NZ", { weekday: "long", day: "numeric", month: "long" }).format(shown);
  $("yest").href = yest ? location.pathname : "?day=yesterday"; $("yest").textContent = yest ? T.back : T.missed;
  dots();

  fetch("data/today.json?v=1").then(function (r) { return r.json(); }).then(function (D) {
    var n = dayNo(shown), L = of(D.laugh, n), tl = of(D.laugh, n + 1), line = function (x) { return "“" + (th ? x[2] : x[1]) + "”"; };
    $("pic").src = "images/today/" + L[0] + ".jpg"; $("line").textContent = line(L);
    $("shot").onclick = function () {
      var f = document.createElement("iframe"); f.className = "vid"; f.allow = "autoplay; encrypted-media; picture-in-picture"; f.allowFullscreen = true; f.title = L[1];
      f.src = "https://www.youtube-nocookie.com/embed/" + L[0] + "?autoplay=1&playsinline=1&rel=0"; $("shot").replaceWith(f); did("laugh");
    };
    $("share").onclick = function () {
      var u = "https://www.kea.today/" + T.file + "?src=friend", b = this; count("share");
      if (navigator.share) navigator.share({ title: "Kea Today", text: line(L), url: u }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(line(L) + " " + u).then(function () { b.textContent = T.shared; });
    };
    var w = of(th ? D.say : D.word, n), tw = of(th ? D.say : D.word, n + 1);
    $("word").textContent = th ? w[2] : w[0]; $("ans").textContent = th ? w[0] : w[1]; $("ans2").textContent = th ? w[1] : "";
    $("show").onclick = function () { $("answer").hidden = false; this.hidden = true; did("word"); };
    if (th) $("hear").onclick = function () { new Audio("audio/today/en-" + w[3] + ".mp3").play().catch(function () {}); };
    $("tom").hidden = yest; $("tomk").textContent = line(tl); $("tomw").textContent = th ? tw[2] : tw[0];
  });

  // ---- the walk: seven lanterns at a time, and the sky gets lighter the further you walk
  var steps = []; fetch("data/the-600-steps" + (th ? "-th" : "") + ".json").then(function (r) { return r.json(); }).then(function (d) { steps = d.steps; draw(); });
  var P = [[70, 232, 1], [165, 214, .9], [250, 196, .8], [318, 176, .7], [292, 154, .6], [226, 140, .5], [204, 124, .42]];
  function mix(a, b, t) { return "rgb(" + a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); }).join(",") + ")"; }
  function litToday() { return me.lit.indexOf(today) >= 0; }
  function draw() {
    var all = me.lit.length, start = Math.floor((litToday() && all ? all - 1 : all) / 7) * 7, t = Math.min(1, Math.sqrt(all / 600)), s = "";
    for (var i = 0; i < 26; i++) s += '<circle cx="' + (i * 149 % 400) + '" cy="' + (i * 61 % 92 + 4) + '" r="' + (i % 3 ? .8 : 1.3) + '" fill="#fff" opacity="' + (.75 - t * .6) + '"/>';
    var l = P.map(function (p, i) {
      var on = start + i < all, next = !litToday() && start + i === all, k = p[2];
      return '<g class="' + (on ? "on" : next ? "next" : "") + '" transform="translate(' + p[0] + " " + p[1] + ") scale(" + k + ')"><circle class="glow" r="46" cy="-30" fill="url(#g)"/><path d="M0 0V-16" stroke="#6b5a45" stroke-width="3"/><rect x="-9" y="-42" width="18" height="26" rx="5" fill="' + (on ? "#ffd677" : "#2b3152") + '" stroke="' + (on ? "#fff0c4" : "#59638c") + '" stroke-width="2"/><path d="M-6-42a6 6 0 0 1 12 0" fill="none" stroke="' + (on ? "#fff0c4" : "#59638c") + '" stroke-width="2"/>' + (next ? '<circle class="ring" r="28" cy="-29" fill="none" stroke="#ffc857" stroke-width="2.5"/>' : "") + "</g>";
    });
    $("scene").innerHTML = '<svg viewBox="0 0 400 250" role="img" aria-label="' + fill(T.count, "n", all) + '"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + mix([9, 13, 32], [92, 140, 200], t) + '"/><stop offset="1" stop-color="' + mix([44, 40, 88], [255, 205, 150], t) + '"/></linearGradient><radialGradient id="g"><stop offset="0" stop-color="#ffd677" stop-opacity=".85"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs><rect width="400" height="250" fill="url(#sky)"/>' + s +
      '<circle class="glow" style="opacity:' + (.25 + .75 * t) + '" cx="206" cy="104" r="70" fill="url(#g)"/><path d="M0 122Q70 84 140 112T290 104T400 118V250H0Z" fill="' + mix([24, 28, 62], [96, 120, 130], t) + '"/><path d="M0 160Q110 118 230 138T400 142V250H0Z" fill="' + mix([17, 22, 48], [66, 98, 92], t) + '"/>' +
      '<path d="M20 250C110 226 330 206 334 176C336 152 226 150 203 122L209 122C250 146 372 146 366 180C360 214 190 232 120 250Z" fill="' + mix([58, 56, 92], [214, 190, 150], t) + '"/>' + l.slice().reverse().join("") + "</svg>";
    $("count").textContent = all ? (litToday() ? T.done + " " : "") + fill(T.count, "n", all) : T.first;
    $("light").textContent = litToday() ? T.again : T.light;
    var st = steps[((litToday() ? all : all + 1) - 1) % 600];
    $("step").hidden = !(litToday() && st); if (st) { $("step").textContent = st.text; var m = document.createElement("small"); m.textContent = fill(T.step, "n", st.n) + " · " + st.room; $("step").prepend(m); }
    return st;
  }
  draw();

  var timers = [], wake = null;
  function end(finished) {
    timers.forEach(clearTimeout); timers = []; $("calm").hidden = true; document.body.style.overflow = ""; if (wake) { wake.release().catch(function () {}); wake = null; }
    if (finished && !litToday()) { me.lit.push(ymd(new Date())); save(); draw(); did("light"); }
    $("light").focus({ preventScroll: true }); $("scene").scrollIntoView({ block: "center" });
  }
  $("light").onclick = function () {
    var st = draw(), orb = document.querySelector(".orb"), bar = $("cbar"); $("cstep").textContent = st ? st.text : ""; $("calm").hidden = false; document.body.style.overflow = "hidden"; $("cstop").focus();
    orb.className = "orb"; bar.style.transition = "none"; bar.style.width = "0"; $("cword").textContent = T.ready;
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { if ($("calm").hidden) w.release(); else wake = w; }).catch(function () {});
    timers.push(setTimeout(function () { bar.style.transition = "width 60s linear"; bar.style.width = "100%"; }, 3000));
    for (var i = 0; i < 6; i++) (function (i) {
      timers.push(setTimeout(function () { orb.className = "orb in"; $("cword").textContent = T.inn; }, 3000 + i * 1e4));
      timers.push(setTimeout(function () { orb.className = "orb out"; $("cword").textContent = T.out; }, 7000 + i * 1e4));
    })(i);
    timers.push(setTimeout(function () { end(true); }, 63000));
  };
  $("cstop").onclick = function () { end(false); };
  addEventListener("keydown", function (e) { if ($("calm").hidden) return; if (e.key === "Escape") end(false); if (e.key === "Tab") { e.preventDefault(); $("cstop").focus(); } });

  // ---- tonight's moon (counted from the new moon of 6 Jan 2000)
  (function () {
    var night = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21), a = (((night - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530588853) / 29.530588853, p = Math.round((1 - Math.cos(2 * Math.PI * a)) * 50), up = a < .5, r = 50, k = Math.cos(2 * Math.PI * a) * r;
    var d = "M0-50A50 50 0 0 " + (up ? 1 : 0) + " 0 50A" + Math.abs(k).toFixed(1) + " 50 0 0 " + ((up ? k > 0 : k < 0) ? 0 : 1) + " 0-50Z";
    $("moon").innerHTML = '<circle r="50" fill="#2b3357"/><path d="' + d + '" fill="#fff3cf"/>';
    $("moont").textContent = (p >= 98 ? T.full : p <= 2 ? T.new : up ? T.grow : T.shrink) + ", " + fill(T.lit, "p", p);
  })();

  var own = me.door && me.seen.length % 2 ? T.match[me.door] : -1, pk = own >= 0 ? T.picks[own] : of(T.picks, dayNo(now)), a = $("pick"); a.onclick = function () { count("shop"); }; a.href = pk[2] + "?src=" + (from && /^[\w.-]+$/.test(from) ? from : "today") + "&c=today"; a.innerHTML = '<img src="' + pk[3] + '" alt="" loading="lazy"><span><b>' + pk[0] + "</b><small>" + pk[1] + "</small></span>";

  // ---- come back tomorrow: email, or an icon on the phone
  if (me.mail) $("keep").hidden = true;
  $("form").onsubmit = function (e) {
    e.preventDefault(); var m = $("email").value.trim(), msg = $("msg"), b = this.querySelector("button");
    if (!/^\S+@\S+\.\S+$/.test(m)) { msg.textContent = T.bad; return; }
    var src = "website"; try { src = sessionStorage.getItem("kea_src") || src; } catch (x) {}
    b.disabled = true;
    fetch("https://app.kea.today/api/today/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: m, lang: T.lang, src: src, door: me.door || "", tz: new Date().getTimezoneOffset() }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw 0; me.mail = 1; save(); $("form").hidden = true; msg.textContent = T.ok; }).catch(function () { b.disabled = false; msg.textContent = T.fail; });
  };
  var ask = null, app = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); ask = e; $("add").hidden = false; });
  $("add").onclick = function () { if (ask) { ask.prompt(); ask.userChoice.then(function (c) { if (c.outcome === "accepted") { count("phone"); $("add").hidden = true; } }); } };
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent) && !app) $("ios").hidden = false;
})();
