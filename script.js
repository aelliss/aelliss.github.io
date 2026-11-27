/* AliceSound Music Studio — 2026
   nav state · mobile menu · works filter · scroll reveals · folio */

(function () {
  "use strict";

  var doc = document;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- nav background on scroll ---------- */
  var nav = doc.getElementById("nav");
  var onScroll = function () {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 32);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  var toggle = doc.getElementById("navToggle");
  var menu = doc.getElementById("menu");
  var locked = false;

  function setMenu(open) {
    if (!menu || !toggle) return;
    menu.classList.toggle("is-open", open);
    doc.body.classList.toggle("is-locked", open);
    toggle.setAttribute("aria-expanded", String(open));
    var label = toggle.querySelector(".nav-toggle-label");
    if (label) label.textContent = open ? "Close" : "Menu";
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    locked = open;
    if (open) {
      var first = menu.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
    }
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(!locked);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && locked) setMenu(false);
    });
    window.addEventListener("resize", function () {
      if (locked && window.innerWidth > 980) setMenu(false);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- section tracking: nav links + folio ---------- */
  var sections = Array.prototype.slice.call(doc.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll(".nav-links a[data-nav]"));
  var folioCurrent = doc.querySelector(".folio-current");
  var folioTotal = doc.querySelector(".folio-total");

  if (folioTotal) {
    folioTotal.textContent = String(sections.length).padStart(2, "0");
  }

  function pad(n) { return String(n).padStart(2, "0"); }

  function setCurrent(id) {
    var index = sections.findIndex(function (s) { return s.id === id; });
    if (index < 0) return;
    navLinks.forEach(function (a) {
      a.classList.toggle("is-current", a.getAttribute("data-nav") === id);
      if (a.getAttribute("data-nav") === id) {
        a.setAttribute("aria-current", "true");
      } else {
        a.removeAttribute("aria-current");
      }
    });
    if (folioCurrent) folioCurrent.textContent = pad(index + 1);
  }

  var currentId = "";
  function updateCurrent() {
    if (!sections.length) return;
    var marker = window.scrollY + window.innerHeight * 0.34;
    var index = 0;
    sections.forEach(function (s, i) {
      if (s.offsetTop <= marker) index = i;
    });
    var id = sections[index].id;
    if (id === currentId) return;
    currentId = id;
    setCurrent(id);
  }

  var ticking = false;
  function onScrollTrack() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateCurrent();
      ticking = false;
    });
  }

  if (sections.length) {
    updateCurrent();
    window.addEventListener("scroll", onScrollTrack, { passive: true });
    window.addEventListener("resize", onScrollTrack);
  }

  /* ---------- works filter ---------- */
  var filters = Array.prototype.slice.call(doc.querySelectorAll(".filter"));
  var groups = Array.prototype.slice.call(doc.querySelectorAll(".work-group"));

  function applyFilter(key) {
    filters.forEach(function (btn) {
      var active = btn.getAttribute("data-filter") === key;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    groups.forEach(function (group) {
      var show = key === "all" || group.getAttribute("data-cat") === key;
      if (show) {
        group.classList.remove("is-hidden");
        // next frame: fade in
        if (reduceMotion) {
          group.classList.remove("is-out");
          return;
        }
        group.classList.add("is-out");
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { group.classList.remove("is-out"); });
        });
      } else {
        group.classList.add("is-out");
        window.setTimeout(function () {
          if (group.classList.contains("is-out")) group.classList.add("is-hidden");
        }, reduceMotion ? 0 : 200);
      }
    });
  }

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.getAttribute("data-filter") || "all");
    });
  });

  /* ---------- current year sanity for footer (static) ---------- */
  // Footer year is fixed at 2026 to match the portfolio edition.
})();
