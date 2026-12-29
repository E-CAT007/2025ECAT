(() => {
  "use strict";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  // Select real structures used by the standalone page templates.
  const selectors = [
    ".site-top",
    ".hero",
    ".hero .hero-inner",
    ".main > .breadcrumb",
    ".main > .section",
    ".main > .notice",
    ".main > .grid",
    ".main > .actions",
    ".main > .section .panel",
    ".main > .grid .panel",
    ".main > .section .notice",
    ".games-hero-inner",
    ".games-main > .breadcrumb",
    ".games-section",
    ".games-section-heading",
    ".quiz-language",
    ".game-category-grid",
    ".quiz-panel",
    ".games-note",
    ".games-next-step",
    ".privacy-main > *"
  ];
  const targets = [...new Set(selectors.flatMap((selector) => [...document.querySelectorAll(selector)]))];
  if (!targets.length) return;

  document.documentElement.classList.add("page-motion-ready");
  targets.forEach((target, index) => {
    target.classList.add("page-motion-target", "page-motion-delay-" + (index % 4));
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.06, rootMargin: "0px 0px -22px 0px" });

  targets.forEach((target) => observer.observe(target));
})();