/* Role panels on the homepage: one open at a time.
   Without JS every role is shown in full (see home-roles.css). */
(function () {
  "use strict";
  var root = document.querySelector("[data-roles]");
  if (!root) return;
  var roles = Array.prototype.slice.call(root.querySelectorAll("[data-role]"));

  function open(target) {
    roles.forEach(function (role) {
      var on = role === target;
      role.classList.toggle("is-open", on);
      role.querySelector("button").setAttribute("aria-expanded", on ? "true" : "false");
      role.querySelector(".role-body").inert = !on;
    });
  }

  roles.forEach(function (role) {
    role.querySelector("button").addEventListener("click", function () {
      // closing a taller role above would move this one: hold it where it was tapped
      var top = role.getBoundingClientRect().top;
      open(role);
      window.scrollBy({ top: role.getBoundingClientRect().top - top, behavior: "instant" });
    });
  });

  // links such as #role-lecturer open that role
  function fromHash() {
    var el = /^#role-/.test(location.hash) && document.getElementById(location.hash.slice(1));
    var role = el && el.closest("[data-role]");
    if (role) open(role);
  }
  open(roles[0]);
  fromHash();
  window.addEventListener("hashchange", fromHash);
})();
