/* হাফিজ হোমিও হল — main.js */
(function () {
  "use strict";

  /* Lucide icons */
  if (window.lucide) window.lucide.createIcons();

  /* Mobile nav */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Sticky nav shadow + back-to-top */
  var navbar = document.getElementById("navbar");
  var toTop = document.getElementById("toTop");
  function onScroll() {
    var y = window.scrollY;
    if (navbar) navbar.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* Active nav link on scroll */
  var sections = ["home", "services", "doctor", "gallery", "reviews", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var links = document.querySelectorAll(".nav__link");
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          links.forEach(function (l) {
            l.classList.toggle("is-active", l.getAttribute("href") === "#" + id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* Lightbox */
  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lbImg = document.getElementById("lbImg");
    var lbCaption = document.getElementById("lbCaption");
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
    var current = 0;

    function openLb(index) {
      current = (index + items.length) % items.length;
      var img = items[current].querySelector("img");
      var cap = items[current].querySelector("figcaption");
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCaption.textContent = cap ? cap.textContent.trim() : "";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function closeLb() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    items.forEach(function (item, i) {
      item.addEventListener("click", function () { openLb(i); });
    });
    document.getElementById("lbClose").addEventListener("click", closeLb);
    document.getElementById("lbPrev").addEventListener("click", function (e) {
      e.stopPropagation(); openLb(current - 1);
    });
    document.getElementById("lbNext").addEventListener("click", function (e) {
      e.stopPropagation(); openLb(current + 1);
    });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") openLb(current - 1);
      if (e.key === "ArrowRight") openLb(current + 1);
    });
  }
  /* Reviews carousel */
  var revTrack = document.getElementById("reviewsTrack");
  var revPrev = document.getElementById("revPrev");
  var revNext = document.getElementById("revNext");
  var revDots = document.getElementById("reviewsDots");
  if (revTrack && revPrev && revNext && revDots) {
    var smoothBehavior = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

    function revStep() {
      var cards = revTrack.querySelectorAll(".r-card");
      return cards.length > 1
        ? cards[1].offsetLeft - cards[0].offsetLeft
        : revTrack.clientWidth;
    }
    function revPages() {
      var max = revTrack.scrollWidth - revTrack.clientWidth;
      return max <= 0 ? 1 : Math.ceil(max / revStep()) + 1;
    }
    function revCurrent() {
      return Math.round(revTrack.scrollLeft / revStep());
    }
    function renderDots() {
      var count = revPages();
      var active = Math.min(revCurrent(), count - 1);
      revDots.innerHTML = "";
      for (var i = 0; i < count; i++) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = i === active ? "is-active" : "";
        dot.setAttribute("aria-label", "রিভিউ পেজ " + (i + 1));
        (function (idx) {
          dot.addEventListener("click", function () {
            revTrack.scrollTo({ left: idx * revStep(), behavior: smoothBehavior });
          });
        })(i);
        revDots.appendChild(dot);
      }
      var maxScroll = revTrack.scrollWidth - revTrack.clientWidth;
      revPrev.disabled = revTrack.scrollLeft <= 2;
      revNext.disabled = revTrack.scrollLeft >= maxScroll - 2;
    }

    revPrev.addEventListener("click", function () {
      revTrack.scrollBy({ left: -revStep(), behavior: smoothBehavior });
    });
    revNext.addEventListener("click", function () {
      revTrack.scrollBy({ left: revStep(), behavior: smoothBehavior });
    });

    var revTimer;
    revTrack.addEventListener("scroll", function () {
      clearTimeout(revTimer);
      revTimer = setTimeout(renderDots, 90);
    }, { passive: true });
    window.addEventListener("resize", renderDots);
    renderDots();
  }
})();
