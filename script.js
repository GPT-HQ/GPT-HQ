// GPT-HQ site scripts
(function () {
  "use strict";

  // Footer year (guarded: not every page is guaranteed to have the element)
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // --- Mobile menu ---
  var menu = document.getElementById("sideMenu");
  var hamburger = document.getElementById("hamburger");

  function setMenu(open) {
    if (!menu || !hamburger) return;
    menu.classList.toggle("active", open);
    hamburger.classList.toggle("active", open);
    hamburger.setAttribute("aria-expanded", open ? "true" : "false");
    hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  function isMenuOpen() {
    return !!(menu && menu.classList.contains("active"));
  }

  if (menu && hamburger) {
    hamburger.addEventListener("click", function () {
      setMenu(!isMenuOpen());
    });

    // Close when clicking outside the menu and the button
    document.addEventListener("click", function (event) {
      if (!isMenuOpen()) return;
      if (!menu.contains(event.target) && !hamburger.contains(event.target)) {
        setMenu(false);
      }
    });

    // Close with Escape and return focus to the button
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isMenuOpen()) {
        setMenu(false);
        hamburger.focus();
      }
    });

    // Close after choosing a link
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });
  }

  // --- Active navigation link ---
  // Compare the current path with each link's path. Hash links (e.g. /#sites)
  // only count as active on the homepage itself without a subpage.
  var currentPath = window.location.pathname;
  if (currentPath.length > 1 && !currentPath.endsWith("/")) {
    currentPath += "/";
  }

  document.querySelectorAll(".side-menu a, .desktop-nav a").forEach(function (link) {
    var href = link.getAttribute("href") || "";
    var linkPath = href.split("#")[0] || "/";
    if (linkPath.length > 1 && !linkPath.endsWith("/")) {
      linkPath += "/";
    }
    var isHashLink = href.indexOf("#") !== -1;
    // Exact match, or a section link (e.g. /reviews/) matching its subpages
    var isSection = linkPath !== "/" && currentPath.indexOf(linkPath) === 0;
    if ((linkPath === currentPath || isSection) && !isHashLink) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  // --- FAQ / guide <details> accordion: only one open at a time ---
  var detailBlocks = document.querySelectorAll("details.guide-block");
  detailBlocks.forEach(function (block) {
    block.addEventListener("toggle", function () {
      if (!block.open) return;
      detailBlocks.forEach(function (other) {
        if (other !== block) other.open = false;
      });
    });
  });

  // --- Tracking guide accordion buttons ---
  document.querySelectorAll(".accordion-header").forEach(function (header) {
    var item = header.parentElement;
    var content = item ? item.querySelector(".accordion-content") : null;
    header.setAttribute("aria-expanded", "false");
    header.addEventListener("click", function () {
      var willOpen = !item.classList.contains("active");
      // Close siblings within the same accordion group behaviour: one at a time overall
      document.querySelectorAll(".accordion-item.active").forEach(function (openItem) {
        openItem.classList.remove("active");
        var openHeader = openItem.querySelector(".accordion-header");
        if (openHeader) openHeader.setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("active");
        header.setAttribute("aria-expanded", "true");
      }
      if (content) {
        content.setAttribute("aria-hidden", willOpen ? "false" : "true");
      }
    });
  });

  // --- Scroll reveal (respects prefers-reduced-motion) ---
  var revealEls = document.querySelectorAll(".reveal");
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced && "IntersectionObserver" in window && revealEls.length) {
    document.documentElement.classList.add("js-reveal");
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("revealed");
    });
  }
})();
