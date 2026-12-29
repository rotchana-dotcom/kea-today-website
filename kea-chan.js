// A channel's own picture that talks: tap it, or point at it on a computer, and the kea says what the channel is about.
(function () {
  var b = document.querySelector(".kea-chan"); if (!b) return;
  var v = b.querySelector("video"), on = false, timer = 0;
  function rest() { on = false; b.classList.remove("on"); v.pause(); v.removeAttribute("src"); v.muted = false; v.load(); }
  function go() {
    on = true; b.classList.add("on"); v.muted = !!(navigator.userActivation && !navigator.userActivation.hasBeenActive); v.src = b.getAttribute("data-src");
    var p = v.play(); if (p) p.catch(function () { if (on && !v.muted) { v.muted = true; v.play().catch(rest); } });
  }
  b.querySelector("button").onclick = go;
  v.onclick = function () { if (on && !v.muted) rest(); else go(); };
  v.onended = rest;
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    b.addEventListener("mouseenter", function () { timer = setTimeout(function () { if (!on) go(); }, 200); });
    b.addEventListener("mouseleave", function () { clearTimeout(timer); });
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (on && !e[e.length - 1].isIntersecting) rest(); }).observe(b);
  document.addEventListener("visibilitychange", function () { if (document.hidden && on) rest(); });
})();
