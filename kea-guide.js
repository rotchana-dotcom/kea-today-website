// The logo kea on the home pages. Computer: point at a button and the kea says what is there.
// Phone: tap the kea; after the welcome it goes through the buttons one by one. A tap on a button always goes straight there.
(function () {
  var b = document.getElementById("kea-hello"), box = document.getElementById("kea-guide-box");
  if (!b || !box) return;
  var v = b.querySelector("video"), start = b.querySelector("button"), lang = box.getAttribute("data-lang");
  var links = [].slice.call(box.querySelectorAll("a[data-k]")), hello = v.getAttribute("src");
  var mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches, tour = -1, now = "", timer = 0;
  function light(k) { links.forEach(function (a) { a.classList.toggle("lit", a.getAttribute("data-k") === k); }); }
  function rest() { tour = -1; now = ""; light(""); b.classList.remove("on"); v.pause(); v.muted = false; v.src = hello; }
  function play(src, k) {
    now = k; light(k); b.classList.add("on"); box.hidden = false;
    // Browsers only allow sound after a click or tap; until then the words on the picture do the talking.
    v.muted = !!(navigator.userActivation && !navigator.userActivation.hasBeenActive);
    v.src = src;
    var p = v.play();
    if (p) p.catch(function () { if (now === k && !v.muted) { v.muted = true; v.play().catch(function () {}); } });
  }
  function say(k) { play("video/kea-guide-" + lang + "-" + k + ".mp4", k); }
  start.onclick = function () { tour = mouse ? -1 : 0; play(hello, "hello"); };
  v.onclick = function () { if (now) rest(); else start.onclick(); };
  v.onended = function () {
    if (tour >= 0 && tour < links.length) say(links[tour++].getAttribute("data-k")); else rest();
  };
  if (mouse) {
    b.classList.add("mouse"); box.hidden = false;
    links.forEach(function (a) {
      var k = a.getAttribute("data-k");
      function go() { clearTimeout(timer); timer = setTimeout(function () { if (now !== k) { tour = -1; say(k); } }, 150); }
      a.addEventListener("mouseenter", go); a.addEventListener("focus", go);
      a.addEventListener("mouseleave", function () { clearTimeout(timer); });
    });
  }
  // Scrolled away or left the page: stop talking.
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (now && !e[e.length - 1].isIntersecting) rest(); }).observe(b);
  document.addEventListener("visibilitychange", function () { if (document.hidden && now) rest(); });
  window.addEventListener("pagehide", function () { if (now) rest(); });
})();
