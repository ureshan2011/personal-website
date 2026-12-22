/* Homepage motion: masthead load-in, count-up, photo reveals, gentle scroll
   parallax. Uses only `translate`/`scale` for scroll motion so it never
   fights the CSS `transform` used by the entrance animations.
   Respects prefers-reduced-motion: everything is shown, nothing moves. */
(function () {
  "use strict";
  var root = document.documentElement;
  var hero = document.querySelector("[data-cv]");
  if (!hero) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- split the masthead into letters for the staggered rise ----
  var word = hero.querySelector("[data-cv-letters]");
  if (word && !reduced) {
    var i = 0;
    var split = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split("").forEach(function (ch) {
            var s = document.createElement("span");
            s.className = "cv-l"; s.textContent = ch; s.style.setProperty("--i", i++);
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { split(n); }
      });
    };
    split(word);
  }

  if (reduced) { root.classList.remove("cv-js"); }

  // ---- load-in ----
  var start = function () {
    requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add("cv-in"); }); });
    // count-up on the big number
    var c = hero.querySelector("[data-cv-count]");
    if (c && !reduced) {
      var to = +c.getAttribute("data-cv-count"), t0 = null;
      c.textContent = "0";
      setTimeout(function () {
        var step = function (t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
          c.textContent = Math.round(to * e);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, 750);
    }
  };
  if (document.readyState === "complete") start(); else window.addEventListener("load", start);

  // ---- reveals ----
  var revs = document.querySelectorAll("[data-cv-reveal]");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    var show = function (el) { el.classList.add("cv-seen"); io.unobserve(el); };
    revs.forEach(function (el) { io.observe(el); });
    // Anything already scrolled past (a fling, an anchor link) is simply open.
    var passT = null;
    window.addEventListener("scroll", function () {
      if (passT !== null) return;
      passT = setTimeout(function () {
        passT = null;
        document.querySelectorAll("[data-cv-reveal]:not(.cv-seen)").forEach(function (el) {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.6) show(el);
        });
      }, 160);
    }, { passive: true });
  } else {
    revs.forEach(function (el) { el.classList.add("cv-seen"); });
  }

  if (reduced) return;

  // ---- scroll-driven motion: the masthead sinks behind the portrait, and
  // full-bleed photos drift inside their frames. Runs only on scroll. ----
  var mast = hero.querySelector("[data-cv-mast]");
  var face = hero.querySelector("[data-cv-face]");
  var inners = Array.prototype.slice.call(document.querySelectorAll("[data-cv-inner]"));
  var wide = window.matchMedia("(min-width: 901px)");
  var raf = null;
  function frame() {
    raf = null;
    var y = window.scrollY, vh = window.innerHeight, hh = hero.offsetHeight;
    if (y < hh + 50) {
      if (mast) mast.style.translate = wide.matches ? "0 " + (y * 0.3).toFixed(1) + "px" : "";
      if (face) face.style.scale = wide.matches ? (1 + Math.min(1, y / hh) * 0.06).toFixed(4) : "";
    }
    inners.forEach(function (im) {
      var b = im.closest("figure").getBoundingClientRect();
      if (b.bottom < -50 || b.top > vh + 50) return;
      var off = Math.max(-1, Math.min(1, (b.top + b.height / 2 - vh / 2) / vh));
      im.style.translate = "0 " + (off * -5).toFixed(2) + "%";
    });
  }
  function queue() { if (raf === null) raf = requestAnimationFrame(frame); }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  frame();
})();
