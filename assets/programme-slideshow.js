(() => {
  "use strict";

  const root = document.querySelector("[data-programme-slideshow]");
  if (!root) return;

  const viewport = root.querySelector(".program-visuals");
  const slides = Array.from(root.querySelectorAll("[data-program-slide]"));
  const dotsRoot = root.querySelector("#programmePhotoDots");
  const previousButton = root.querySelector("#programmePhotoPrev");
  const nextButton = root.querySelector("#programmePhotoNext");
  const pauseButton = root.querySelector("#programmePhotoPause");

  if (!viewport || slides.length < 2 || !dotsRoot) return;

  const intervalMs = 2600;
  const motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  let current = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
  let timer = null;
  let inView = false;
  let hovered = false;
  let focusWithin = false;
  let userPaused = Boolean(motionQuery.matches);
  let touchStartX = null;

  function stopTimer() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function prepareImage(index) {
    const slide = slides[(index + slides.length) % slides.length];
    const image = slide.querySelector("img");
    if (!image || image.dataset.prepared === "true") return;

    image.loading = "eager";
    image.setAttribute("fetchpriority", index === current ? "high" : "auto");
    image.dataset.prepared = "true";
  }

  function updatePauseButton() {
    if (!pauseButton) return;
    const reducedMotion = Boolean(motionQuery.matches);
    pauseButton.disabled = reducedMotion;
    pauseButton.setAttribute("aria-pressed", String(userPaused || reducedMotion));
    pauseButton.setAttribute(
      "aria-label",
      reducedMotion
        ? "Automatic slideshow disabled by reduced-motion preference"
        : (userPaused ? "Play educational photo slideshow" : "Pause educational photo slideshow")
    );
    pauseButton.textContent = reducedMotion || userPaused ? "▶ Play" : "Ⅱ Pause";
    if (reducedMotion) {
      pauseButton.title = "Automatic playback is disabled by your reduced-motion setting";
    } else {
      pauseButton.removeAttribute("title");
    }
  }

  function canAutoplay() {
    return inView && !document.hidden && !hovered && !focusWithin &&
      !userPaused && !motionQuery.matches;
  }

  function syncPlayback() {
    updatePauseButton();

    if (inView) {
      prepareImage(current);
      prepareImage(current + 1);
    }

    if (canAutoplay()) {
      if (timer === null) {
        timer = window.setInterval(() => showSlide(current + 1, false), intervalMs);
      }
    } else {
      stopTimer();
    }
  }

  function showSlide(nextIndex, manualInteraction) {
    current = (nextIndex + slides.length) % slides.length;

    slides.forEach((slide, index) => {
      const active = index === current;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.setAttribute("aria-label", (index + 1) + " of " + slides.length + ": " +
        (slide.dataset.slideLabel || "ECAT programme photo"));
      slide.tabIndex = active ? 0 : -1;
    });

    Array.from(dotsRoot.children).forEach((dot, index) => {
      dot.setAttribute("aria-current", String(index === current));
    });

    if (manualInteraction) userPaused = true;
    syncPlayback();
  }

  function createDots() {
    dotsRoot.replaceChildren();

    slides.forEach((slide, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "programme-dot";
      dot.setAttribute("aria-label", "Show photo " + (index + 1) + ": " +
        (slide.dataset.slideLabel || "ECAT programme photo"));
      dot.addEventListener("click", () => showSlide(index, true));
      dotsRoot.append(dot);
    });
  }

  function refreshVisibility() {
    const rect = root.getBoundingClientRect();
    inView = rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
    syncPlayback();
  }

  slides.forEach((slide) => {
    const image = slide.querySelector("img");
    if (!image) return;

    image.addEventListener("error", () => {
      slide.classList.add("is-unavailable");
      image.hidden = true;
    });

    image.addEventListener("load", () => {
      slide.classList.remove("is-unavailable");
      image.hidden = false;
    });
  });

  previousButton?.addEventListener("click", () => showSlide(current - 1, true));
  nextButton?.addEventListener("click", () => showSlide(current + 1, true));

  pauseButton?.addEventListener("click", () => {
    if (motionQuery.matches) return;
    userPaused = !userPaused;
    if (!userPaused) focusWithin = false;
    syncPlayback();
  });

  root.addEventListener("mouseenter", () => {
    hovered = true;
    syncPlayback();
  });
  root.addEventListener("mouseleave", () => {
    hovered = false;
    syncPlayback();
  });
  root.addEventListener("focusin", () => {
    focusWithin = true;
    syncPlayback();
  });
  root.addEventListener("focusout", (event) => {
    focusWithin = root.contains(event.relatedTarget);
    syncPlayback();
  });

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      showSlide(current + (event.key === "ArrowRight" ? 1 : -1), true);
    }
  });

  viewport.addEventListener("touchstart", (event) => {
    event.stopPropagation();
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  viewport.addEventListener("touchend", (event) => {
    event.stopPropagation();
    if (touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) > 45) {
      event.preventDefault();
      showSlide(current + (delta < 0 ? 1 : -1), true);
    }
  }, { passive: false });

  document.addEventListener("visibilitychange", syncPlayback);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      inView = Boolean(entry && entry.isIntersecting && entry.intersectionRatio >= 0.2);
      syncPlayback();
    }, { threshold: [0, 0.2, 0.5] });
    observer.observe(root);
  } else {
    window.addEventListener("scroll", refreshVisibility, { passive: true });
    window.addEventListener("resize", refreshVisibility, { passive: true });
  }

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", () => {
      if (motionQuery.matches) userPaused = true;
      syncPlayback();
    });
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(() => {
      if (motionQuery.matches) userPaused = true;
      syncPlayback();
    });
  }

  createDots();
  showSlide(current, false);
  refreshVisibility();
})();