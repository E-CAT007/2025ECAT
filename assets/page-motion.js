(() => {
  "use strict";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;
  const selectors = [".hero .hero-inner","main > .section","main > .notice","main > .games-section","main > .quiz-panel","main > .games-note","main > .games-next-step",".games-hero-inner",".games-section-heading",".game-category-grid",".privacy-main > *"];
  const targets = [...new Set(selectors.flatMap((selector) => [...document.querySelectorAll(selector)]))];
  if (!targets.length) return;
  document.documentElement.classList.add("page-motion-ready");
  targets.forEach((target,index)=>target.classList.add("page-motion-target","page-motion-delay-"+(index%4)));
  const observer=new IntersectionObserver((entries)=>{
    entries.forEach((entry)=>{if(!entry.isIntersecting)return;entry.target.classList.add("is-visible");observer.unobserve(entry.target);});
  },{threshold:0.08,rootMargin:"0px 0px -28px 0px"});
  targets.forEach((target)=>observer.observe(target));
})();