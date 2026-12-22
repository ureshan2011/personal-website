/* The homepage: role panels, and the motion around them.
   · Role panels: one open at a time. Without JS every role is shown in full.
   · Motion runs only while <html> has "anim", which is never set when the
     visitor prefers reduced motion. Scroll motion uses `translate`, so it
     doesn't fight the `transform` used by the entrances. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var anim = root.classList.contains("anim");
  var all = function (sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); };

  /* ---- role panels ---- */
  var roles = all("[data-role]");
  function open(target) {
    roles.forEach(function (role) {
      var on = role === target;
      role.classList.toggle("is-open", on);
      role.querySelector("button").setAttribute("aria-expanded", on ? "true" : "false");
      role.querySelector(".role-body").inert = !on;
    });
  }
  // links such as #role-lecturer open that role
  function fromHash() {
    var el = /^#role-/.test(location.hash) && doc.getElementById(location.hash.slice(1));
    var role = el && el.closest("[data-role]");
    if (role) open(role);
  }
  if (roles.length) {
    roles.forEach(function (role) {
      role.querySelector("button").addEventListener("click", function () {
        // closing a taller role above would move this one: hold it where it was tapped
        var top = role.getBoundingClientRect().top;
        open(role);
        window.scrollBy({ top: role.getBoundingClientRect().top - top, behavior: "instant" });
      });
    });
    open(roles[0]);
    fromHash();
    window.addEventListener("hashchange", fromHash);
  }

  /* ---- recent work: the photo follows the item you point at ---- */
  all("[data-recent]").forEach(function (list) {
    var items = all("li", list);
    items.forEach(function (li) {
      var pick = function () { items.forEach(function (x) { x.classList.toggle("is-on", x === li); }); };
      li.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") pick(); });
      li.addEventListener("focusin", pick);
    });
  });

  all(".year").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  if (!anim) return;

  /* ---- entrances ---- */
  function count(el) {
    var to = +el.getAttribute("data-count"), t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / 1300);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function show(el) {
    io.unobserve(el);
    el.classList.add("in");
    all("[data-count]", el).forEach(count);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      // shown on the way in, or already scrolled past (an anchor link, a fling)
      if (e.isIntersecting || e.boundingClientRect.top < 0) show(e.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.08 });
  all("[data-r]").forEach(function (el) { io.observe(el); });

  /* ---- scroll-linked: the research photo opens to full width, and the
     photos of me drift a little at different speeds ---- */
  var band = doc.querySelector("[data-band]");
  var drifters = all("[data-drift]").map(function (el) { return { el: el, k: +el.getAttribute("data-drift") }; });
  var raf = null;
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  function frame() {
    raf = null;
    var vh = window.innerHeight;
    if (band) {
      var b = band.getBoundingClientRect();
      if (b.bottom > -80 && b.top < vh + 80) {
        band.style.setProperty("--p", clamp((vh * 0.95 - b.top) / (vh * 0.7)).toFixed(3));
        band.style.setProperty("--y", (((b.top + b.height / 2) - vh / 2) / vh * -4).toFixed(2) + "%");
      }
    }
    drifters.forEach(function (d) {
      var p = d.el.parentNode.getBoundingClientRect();
      if (p.bottom < -200 || p.top > vh + 200) return;
      d.el.style.translate = "0 " + ((p.top + p.height / 2 - vh / 2) * d.k).toFixed(1) + "px";
    });
  }
  function queue() { if (raf === null) raf = requestAnimationFrame(frame); }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  frame();
})();
