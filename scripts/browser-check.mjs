import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.ECAT_PREVIEW_URL || "http://127.0.0.1:4173/";
const pages = [
  "index.html",
  "about-ecat.html",
  "boards-and-classes.html",
  "coaching-danrpur-hooghly.html",
  "learning-games.html",
  "games.html",
  "privacy-policy.html"
];
const failures = [];
const passed = [];
const artifacts = "browser-artifacts";
await fs.mkdir(artifacts, { recursive: true });
const record = (ok, message) => (ok ? passed : failures).push(message);
const browser = await chromium.launch({ headless: true });

async function openPage(path, viewport, name) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: "no-preference" });
  const runtimeErrors = [];
  const assetErrors = [];
  page.on("requestfailed", request => { if (request.url().includes("ecat-sound")) assetErrors.push("request failed: " + request.url() + " · " + request.failure()?.errorText); });
  page.on("pageerror", error => {
    // The production Turnstile widget only authorises e-cat007.github.io.
    // GitHub Actions serves the preview from localhost, so 110200 is expected only there.
    const isLocalPreview = ["127.0.0.1", "localhost"].includes(new URL(base).hostname);
    if (isLocalPreview && error.message.includes("[Cloudflare Turnstile] Error: 110200")) return;
    runtimeErrors.push(error.message);
  });
  page.on("response", response => {
    if (response.url().startsWith(base) && response.status() >= 400) {
      assetErrors.push(response.status() + " " + response.url());
    }
  });
  const response = await page.goto(new URL(path, base).href, { waitUntil: "domcontentloaded" });
  record(Boolean(response && response.status() === 200), name + ": HTTP 200");
  await page.waitForTimeout(350);
  const title = await page.title();
  record(title.length > 10, name + ": document title exists");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  record(!overflow, name + ": no horizontal overflow at " + viewport.width + "px");
  const shortButtons = await page.locator("button:visible").evaluateAll(items =>
    items.filter(item => item.getBoundingClientRect().height < 43.5)
      .map(item => (item.id || item.className || item.textContent || "button").toString().trim().slice(0, 70))
  );
  record(shortButtons.length === 0, name + ": visible buttons are at least 44px high" +
    (shortButtons.length ? " (" + shortButtons.join(", ") + ")" : ""));
  if (path !== "index.html") {
    const homeLink = page.locator('a[aria-label="Return to ECAT homepage"]').first();
    record(await homeLink.count() > 0 && await homeLink.isVisible().catch(() => false), name + ": visible return-to-home link");
    if (viewport.width <= 760) {
      if (path === "privacy-policy.html") {
        const privacyHeaderHeight = await page.locator(".privacy-header").evaluate(el => el.getBoundingClientRect().height);
        record(privacyHeaderHeight <= 180, name + ": privacy header remains compact on mobile");
      } else {
        const navHeight = await page.locator(".site-nav").evaluate(el => el.getBoundingClientRect().height);
        record(navHeight <= 60, name + ": standalone navigation stays on one compact horizontal row");
        if (path === "learning-games.html") {
          record(await page.locator(".site-nav a[aria-label='Return to ECAT homepage']").isVisible(), name + ": visible home action remains in the horizontal menu");
        }
      }
    }
  }
  const mobileCtaPages = ["about-ecat.html","boards-and-classes.html","coaching-danrpur-hooghly.html","games.html","learning-games.html"];
  if (mobileCtaPages.includes(path) && viewport.width <= 768) {
    const cta = page.locator(".ecat-mobile-cta");
    record(await cta.isVisible(), name + ": mobile Call / WhatsApp bar is visible");
    record(await cta.locator(".cta-call").getAttribute("href") === "tel:+917003818850", name + ": mobile Call action uses the main call line");
    record(await cta.locator(".cta-wa").getAttribute("href") === "https://wa.me/918101375578?text=Hello%20ECAT%2C%20please%20share%20batch%20and%20demo%20details", name + ": mobile WhatsApp action uses the coaching enquiry message");
    const bottomPadding = await page.locator("body").evaluate(el => parseFloat(getComputedStyle(el).paddingBottom));
    record(bottomPadding >= 76, name + ": page reserves space below content for the fixed mobile contact bar");
  }
  if (path === "index.html") {
    record(await page.locator("#contactEmail").isVisible() && await page.locator("#contactEmail").getAttribute("type") === "email", name + ": admission form exposes the parent/guardian email field");
    record(await page.locator("#f button[type='submit']").count() === 1 && await page.locator(".cf-turnstile").count() === 1, name + ": one secure submit action and one Turnstile widget are present");
    const arcadeCards = page.locator(".ecat-arcade-card");
    record(await arcadeCards.count() === 4, name + ": all four featured game experiences are present");
    record(await page.locator(".ecat-arcade-quick-grid a").count() === 5, name + ": five quick subject quiz links are present");
    const cardVisibility = await arcadeCards.evaluateAll(items => items.every(item => {
      const box = item.getBoundingClientRect();
      const style = getComputedStyle(item);
      return box.width > 0 && box.height > 0 && style.opacity !== "0" && style.visibility === "visible";
    }));
    record(cardVisibility, name + ": featured game cards are visibly rendered");
    const arcadeTop = await page.locator("#games").evaluate(el => el.getBoundingClientRect().top + window.scrollY);
    const showcaseTop = await page.locator("#showcase").evaluate(el => el.getBoundingClientRect().top + window.scrollY);
    const classesTop = await page.locator("#classes").evaluate(el => el.getBoundingClientRect().top + window.scrollY);
    record(showcaseTop < arcadeTop && arcadeTop < classesTop, name + ": Learning Arcade appears after showcase and before class pathways");
  }
  if (path === "games.html") {
    const cards = page.locator(".game-hub-card");
    record(await cards.count() === 4, name + ": all four game choices are rendered");
    record(await cards.first().getAttribute("href") === "ecat-subha-games.html", name + ": class-wise Subha Games is the featured first experience");
    const cardsOpacity = await page.locator(".game-hub-grid").evaluate(el => Number(getComputedStyle(el).opacity));
    record(cardsOpacity >= 0.99, name + ": game choices remain visible without an unobserved reveal animation");
  }
  const soundDock = page.locator("#ecatSoundDock");
  const soundToggle = page.locator("#ecatSoundToggle");
  const soundControls = page.locator("#ecatSoundControls");
  const calmThemeButton = page.locator("#ecatThemeToggle");
  record(await soundDock.isVisible().catch(() => false), name + ": compact sound dock is visible");
  record(await soundToggle.isVisible().catch(() => false), name + ": sound settings toggle is available on every published page");
  record(await soundControls.isHidden().catch(() => false), name + ": sound settings start collapsed");
  const initialSound = await page.evaluate(() => ({
    enabled: window.ECATSound?.enabled ?? null,
    themeOn: window.ECATSound?.themeOn ?? null,
    musicOn: window.ECATSound?.musicOn ?? null
  }));
  record(initialSound.enabled === false && initialSound.themeOn === false && initialSound.musicOn === false,
    name + ": no sound or background music starts automatically");
  const soundBoot = await page.evaluate(() => ({
    apiType: typeof window.ECATSound,
    dockExists: Boolean(document.getElementById("ecatSoundDock")),
    toggleExists: Boolean(document.getElementById("ecatSoundToggle")),
    controlsHidden: document.getElementById("ecatSoundControls")?.hidden ?? null,
    themeExists: Boolean(document.getElementById("ecatThemeToggle")),
    soundScripts: [...document.scripts].map(script => script.src).filter(src => src.includes("ecat-sound"))
  }));
  if (await soundToggle.isVisible().catch(() => false)) {
    await soundToggle.click();
    record(await soundControls.isVisible().catch(() => false), name + ": sound settings expand on request");
    record(await calmThemeButton.isVisible().catch(() => false), name + ": calm theme control is available inside expanded settings");
    if (await calmThemeButton.count() > 0 && await calmThemeButton.isVisible().catch(() => false)) {
      await calmThemeButton.click();
      await page.waitForTimeout(80);
      const themeStarted = await page.evaluate(() => ({
        enabled: window.ECATSound?.enabled ?? false,
        themeOn: window.ECATSound?.themeOn ?? false,
        pressed: document.getElementById("ecatThemeToggle")?.getAttribute("aria-pressed")
      }));
      record(themeStarted.enabled && themeStarted.themeOn && themeStarted.pressed === "true",
        name + ": calm theme starts only after an explicit click");
      await page.locator("#snd").click();
      const themeMuted = await page.evaluate(() => ({
        enabled: window.ECATSound?.enabled ?? true,
        themeOn: window.ECATSound?.themeOn ?? true,
        pressed: document.getElementById("ecatThemeToggle")?.getAttribute("aria-pressed")
      }));
      record(!themeMuted.enabled && !themeMuted.themeOn && themeMuted.pressed === "false",
        name + ": master mute stops the calm theme");
    } else {
      record(false, name + ": sound engine boot diagnostic " + JSON.stringify(soundBoot));
    }
    await soundToggle.click();
    record(await soundControls.isHidden().catch(() => false), name + ": sound settings collapse after use");
  } else {
    record(false, name + ": sound engine boot diagnostic " + JSON.stringify(soundBoot));
  }
  if (path === "index.html" && viewport.width <= 760) {
    const soundPosition = await soundDock.evaluate(el => getComputedStyle(el).position);
    const dockRect = await soundDock.evaluate(el => el.getBoundingClientRect().toJSON());
    const quickBarRect = await page.locator(".bar").evaluate(el => el.getBoundingClientRect().toJSON());
    const overlaps = dockRect.left < quickBarRect.right && dockRect.right > quickBarRect.left &&
      dockRect.top < quickBarRect.bottom && dockRect.bottom > quickBarRect.top;
    record(soundPosition !== "fixed" && !overlaps,
      name + ": in-flow sound dock does not overlap the fixed mobile quick-contact bar");
  }
  const hasArcadeMusic = await page.locator("#ecatMusicToggle").count() > 0;
  record(hasArcadeMusic === ["learning-games.html", "games.html"].includes(path),
    name + ": separate arcade soundtrack is limited to game-hub pages");
  await page.screenshot({ path: artifacts + "/" + name + ".png", animations: "disabled" });
  if (path === "index.html") {
    await page.locator("#games").scrollIntoViewIfNeeded();
    await page.waitForTimeout(260);
    await page.screenshot({ path: artifacts + "/" + name + "-arcade.png", animations: "disabled" });
  }
  if (path === "games.html") {
    await page.locator("#game-options").scrollIntoViewIfNeeded();
    await page.waitForTimeout(220);
    await page.screenshot({ path: artifacts + "/" + name + "-game-cards.png", animations: "disabled" });
    await page.locator(".game-hub-grid").screenshot({ path: artifacts + "/" + name + "-game-cards-full.png", animations: "disabled" });
  }
  if (path === "index.html") {
    await page.locator("#games").screenshot({ path: artifacts + "/" + name + "-arcade-full.png", animations: "disabled" });
  }
  record(runtimeErrors.length === 0, name + ": no uncaught JavaScript errors" + (runtimeErrors.length ? " (" + runtimeErrors.join("; ") + ")" : ""));
  record(assetErrors.length === 0, name + ": no missing same-origin assets" + (assetErrors.length ? " (" + assetErrors.join("; ") + ")" : ""));
  if (path !== "index.html") {
    const motionTargets = await page.locator(".page-motion-target").count();
    record(motionTargets > 0, name + ": real page sections and card grids receive the shared motion layer");
  }
  return page;
}

try {
  // Every public page is checked at both desktop and mobile widths.
  for (const [label, viewport] of [
    ["desktop", { width: 1440, height: 960 }],
    ["small-mobile", { width: 360, height: 800 }],
    ["mobile", { width: 390, height: 844 }]
  ]) {
    for (const path of pages) {
      const name = path.replace(".html", "") + "-" + label;
      const page = await openPage(path, viewport, name);
      if (path === "index.html") {
        record(await page.locator("#method .method-step").count() === 5, label + ": teaching approach has exactly five steps");
        record(await page.locator("#method .method-next-panel").isVisible(), label + ": teaching approach next-step panel is visible");
        const headlineLines = await page.locator("#heroTitleText").evaluate(el => {
          const style = getComputedStyle(el);
          const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.15;
          return Math.ceil(el.getBoundingClientRect().height / lineHeight);
        });
        record(headlineLines <= 2, label + ": homepage headline stays compact");
        if (viewport.width <= 760) {
          const mobileNavHeight = await page.locator("nav.top.desk").evaluate(el => el.getBoundingClientRect().height);
          const navColor = await page.locator("nav.top.desk a").first().evaluate(el => getComputedStyle(el).color);
          record(mobileNavHeight <= 60, "mobile: homepage navigation stays on one compact row");
          record(navColor === "rgb(245, 247, 255)" || navColor === "rgb(255, 255, 255)", "mobile: homepage navigation labels have high contrast");
        }
        record(await page.locator(".ecat-vector-card .gallery-card-action").count() === 3, label + ": all learning illustrations have a useful action link");
        record(await page.locator("#showcaseAutoLabel").innerText() === "AUTO · 5 SEC", label + ": Explore ECAT advertises the five-second interval");
        record(await page.locator("#programmeAutoLabel").innerText() === "AUTO · 5 SEC", label + ": Learning at Every Stage advertises the five-second interval");
        const columns = await page.locator("#method .method-step").evaluateAll(items => [...new Set(items.slice(0, 3).map(el => Math.round(el.getBoundingClientRect().left)))].length);
        record(columns === (viewport.width <= 760 ? 1 : 3), label + ": teaching cards use the intended responsive grid");
        await page.evaluate(() => {
          const section = document.querySelector("#method");
          const top = section.getBoundingClientRect().top + window.scrollY;
          document.documentElement.style.scrollBehavior = "auto";
          window.scrollTo({ top: top - (window.innerWidth <= 760 ? 66 : 70), behavior: "instant" });
        });
        await page.waitForTimeout(1000);
        const methodHeadingTop = await page.locator("#method .method-platform-heading").evaluate(el => el.getBoundingClientRect().top);
        const stickyNavHeight = await page.locator("nav.top.desk").evaluate(el => el.getBoundingClientRect().height);
        const headingOpacity = await page.locator("#method .method-platform-heading").evaluate(el => Number(getComputedStyle(el).opacity));
        record(methodHeadingTop >= stickyNavHeight + 6 && methodHeadingTop <= 220, label + ": teaching approach heading is positioned clearly below the sticky navigation");
        record(headingOpacity > 0.9, label + ": teaching approach reveal animation completes visibly");
        record(methodHeadingTop < viewport.height - 20, label + ": teaching approach heading remains within the visible reading area");
        await page.screenshot({ path: artifacts + "/method-" + label + ".png", animations: "disabled" });

        const language = page.locator("#siteLanguage");
        await language.selectOption("en");
        const heroEnglishState = await page.locator("header.hero").evaluate(hero => {
          const bounds = hero.getBoundingClientRect();
          const overflowing = [...hero.querySelectorAll("*")].map(el => {
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return {
              element: el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") +
                (typeof el.className === "string" && el.className ? "." + el.className.trim().replace(/\\s+/g, ".") : ""),
              left: Math.round(rect.left * 10) / 10,
              right: Math.round(rect.right * 10) / 10,
              width: Math.round(rect.width * 10) / 10,
              minWidth: style.minWidth
            };
          }).filter(item => item.right > bounds.right + 1 || item.left < bounds.left - 1).slice(0, 12);
          return {
            scrollLeft: hero.scrollLeft,
            scrollWidth: hero.scrollWidth,
            clientWidth: hero.clientWidth,
            overflowing,
            beforeRight: getComputedStyle(hero, "::before").right,
            beforeWidth: getComputedStyle(hero, "::before").width
          };
        });
        record(
          heroEnglishState.scrollLeft === 0 && heroEnglishState.scrollWidth <= heroEnglishState.clientWidth + 1,
          label + ": English language keeps the hero at horizontal position 0 without overflowing (" +
            heroEnglishState.scrollWidth + "/" + heroEnglishState.clientWidth + "; offenders " + JSON.stringify(heroEnglishState.overflowing) + ")"
        );
        const enTitle = await page.locator("#method-title").innerText();
        record(enTitle.includes("Understand first"), label + ": English teaching copy switches correctly");
        await language.selectOption("hi");
        const heroHindiState = await page.locator("header.hero").evaluate(hero => {
          const bounds = hero.getBoundingClientRect();
          const overflowing = [...hero.querySelectorAll("*")].map(el => {
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return {
              element: el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") +
                (typeof el.className === "string" && el.className ? "." + el.className.trim().replace(/\\s+/g, ".") : ""),
              left: Math.round(rect.left * 10) / 10,
              right: Math.round(rect.right * 10) / 10,
              width: Math.round(rect.width * 10) / 10,
              minWidth: style.minWidth
            };
          }).filter(item => item.right > bounds.right + 1 || item.left < bounds.left - 1).slice(0, 12);
          return {
            scrollLeft: hero.scrollLeft,
            scrollWidth: hero.scrollWidth,
            clientWidth: hero.clientWidth,
            overflowing,
            beforeRight: getComputedStyle(hero, "::before").right,
            beforeWidth: getComputedStyle(hero, "::before").width
          };
        });
        record(
          heroHindiState.scrollLeft === 0 && heroHindiState.scrollWidth <= heroHindiState.clientWidth + 1,
          label + ": Hindi language keeps the hero at horizontal position 0 without overflowing (" +
            heroHindiState.scrollWidth + "/" + heroHindiState.clientWidth + "; offenders " + JSON.stringify(heroHindiState.overflowing) + ")"
        );
        const hiTitle = await page.locator("#method-title").innerText();
        record(hiTitle.includes("समझकर"), label + ": Hindi teaching copy switches correctly");
        await language.selectOption("bi");
        const heroDefaultState = await page.locator("header.hero").evaluate(hero => {
          const bounds = hero.getBoundingClientRect();
          const overflowing = [...hero.querySelectorAll("*")].map(el => {
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return {
              element: el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") +
                (typeof el.className === "string" && el.className ? "." + el.className.trim().replace(/\\s+/g, ".") : ""),
              left: Math.round(rect.left * 10) / 10,
              right: Math.round(rect.right * 10) / 10,
              width: Math.round(rect.width * 10) / 10,
              minWidth: style.minWidth
            };
          }).filter(item => item.right > bounds.right + 1 || item.left < bounds.left - 1).slice(0, 12);
          return {
            scrollLeft: hero.scrollLeft,
            scrollWidth: hero.scrollWidth,
            clientWidth: hero.clientWidth,
            overflowing,
            beforeRight: getComputedStyle(hero, "::before").right,
            beforeWidth: getComputedStyle(hero, "::before").width
          };
        });
        record(
          heroDefaultState.scrollLeft === 0 && heroDefaultState.scrollWidth <= heroDefaultState.clientWidth + 1,
          label + ": default bilingual language restores the hero to horizontal position 0 without overflowing (" +
            heroDefaultState.scrollWidth + "/" + heroDefaultState.clientWidth + "; offenders " + JSON.stringify(heroDefaultState.overflowing) + ")"
        );
        const bnTitle = await page.locator("#method-title").innerText();
        record(bnTitle.includes("বুঝে শেখা"), label + ": Bengali default copy restores correctly");

        if (viewport.width <= 760) {
          record(await page.locator("#barMitraOpen").isVisible(), label + ": Mitra is available in the fixed quick-access bar");
          await page.locator("#barMitraOpen").click();
          await page.locator("#chat").waitFor({ state: "visible" });
          const barExpanded = await page.locator("#barMitraOpen").getAttribute("aria-expanded");
          record(barExpanded === "true", label + ": quick-access bar opens Mitra");
          await page.locator("#helpClose").click();
          await page.locator("#chat").waitFor({ state: "hidden" });
        }
        const mitraTurnstileApiRequests = [];
        const mitraWorkerRequests = [];
        if (label === "desktop") {
          page.on("request", request => {
            const url = request.url();
            if (/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/.test(url)) {
              mitraTurnstileApiRequests.push(url);
            }
            if (/ecat-mitra(?:-api)?\.ecat007\.workers\.dev/.test(url)) {
              mitraWorkerRequests.push(url);
            }
          });
        }
        await page.locator("#methodMitraOpen").click();
        const expanded = await page.locator("#ab").getAttribute("aria-expanded");
        record(expanded === "true", label + ": teaching section opens the existing Mitra panel");

        if (label === "desktop") {
          await page.waitForTimeout(250);
          record(mitraTurnstileApiRequests.length === 0, "opening Mitra alone does not load Turnstile");
          record(await page.locator("#mitra-advanced-toggle").isVisible(), "Mitra shows the Advanced AI on/off toggle");
          record(await page.locator("#mitra-advanced-toggle").getAttribute("aria-pressed") === "false", "Mitra defaults to Advanced AI off");
          record((await page.locator("#helpStatus").innerText()).includes("Instant ECAT guide active"), "default mode clearly identifies the instant ECAT guide");
          record((await page.locator("#mitra-note").innerText()).includes("8101375578"), "Advanced AI off directs subject doubts to teachers on Coaching WhatsApp");
          record(await page.locator("#mitra-turnstile-row").isHidden(), "Mitra verification row remains hidden before Advanced AI is enabled");

          const logFont = await page.locator("#log p").first().evaluate(el => getComputedStyle(el).fontSize);
          const logSizing = await page.locator("#log").evaluate(el => {
            const style = getComputedStyle(el);
            return {
              minHeight: style.minHeight,
              maxHeight: style.maxHeight,
              overflowY: style.overflowY,
              flexGrow: style.flexGrow,
              flexBasis: style.flexBasis
            };
          });
          record(logSizing.minHeight === "0px" && logSizing.maxHeight === "none" &&
            logSizing.overflowY === "auto" && logSizing.flexGrow === "1" && logSizing.flexBasis === "0px",
            "Mitra transcript can shrink inside the panel and scroll independently");
          const topicsSizing = await page.locator("#q").evaluate(el => {
            const style = getComputedStyle(el);
            return { maxHeight: style.maxHeight, overflowY: style.overflowY };
          });
          record(topicsSizing.maxHeight === "92px" && topicsSizing.overflowY === "auto",
            "Mitra suggested topics have a bounded, independently scrollable area");
          record(Number.parseFloat(logFont) >= 15, "Mitra replies use comfortable reading text");

          await page.locator("#ci").fill("What classes does ECAT offer?");
          await page.locator("#ci").press("Enter");
          await page.locator("#log p.bot-message").filter({ hasText: /Play Group.*Class XII/i }).last().waitFor({ timeout: 4000 });
          record(await page.locator("#log .mitra-ai-answer").count() === 0, "standard ECAT questions use the instant local answer, not the AI message style");
          record(mitraWorkerRequests.length === 0, "standard ECAT questions stay local and do not contact either AI Worker");
          record(await page.locator("#mitra-turnstile-row").isHidden(), "local ECAT questions do not render a Turnstile challenge");
          record(await page.locator("#q").isHidden() && await page.locator("#mitra-topics-toggle").isVisible(),
            "quick topics collapse after the first message and reveal a Show topics control");
          await page.locator("#mitra-topics-toggle").click();
          record(await page.locator("#q").isVisible() && await page.locator("#mitra-topics-toggle").getAttribute("aria-expanded") === "true",
            "Show topics expands the quick-action chips");
          await page.locator("#mitra-topics-toggle").click();

          const sentMessagesBeforeShiftEnter = await page.locator("#log p.me").count();
          await page.locator("#ci").fill("Explain Ohm's law simply for Class 10.");
          await page.locator("#ci").press("Shift+Enter");
          record(await page.locator("#log p.me").count() === sentMessagesBeforeShiftEnter && await page.locator("#ci").inputValue() === "Explain Ohm's law simply for Class 10.",
            "Shift+Enter does not submit Mitra's single-line question input");

          const preloadRequestPromise = page.waitForRequest(
            request => /challenges\.cloudflare\.com\/turnstile\/v0\/api\.js/.test(request.url()),
            { timeout: 4000 }
          ).catch(() => null);
          await page.locator("#mitra-advanced-toggle").click();
          record(await page.locator("#mitra-advanced-toggle").getAttribute("aria-pressed") === "true", "Advanced AI switches on only after an explicit click");
          record(Boolean(await preloadRequestPromise), "enabling Advanced AI starts preloading Cloudflare's API");
          record(mitraTurnstileApiRequests.some(url => url.includes("?render=explicit")), "Mitra preloads the explicit-rendering Turnstile API");
          record(await page.locator("#mitra-turnstile-row").isHidden(), "API preloading alone does not render a Turnstile challenge");
          record((await page.locator("#mitra-note").innerText()).includes("quick study guidance"),
            "Advanced AI on disclaimer describes quick study guidance alongside the teaching team");

          await page.locator("#mitra-advanced-toggle").click();
          record(await page.locator("#mitra-advanced-toggle").getAttribute("aria-pressed") === "false", "Advanced AI can be switched off again");
          record((await page.locator("#mitra-note").innerText()).includes("8101375578"),
            "switching Advanced AI off restores the instant-guide WhatsApp disclaimer");

          const unmatchedIsLocal = await page.evaluate(() => window.ECAT_MITRA_LOCAL_ANSWER("Explain photosynthesis step by step."));
          record(unmatchedIsLocal === false, "Photosynthesis is correctly classified as an Advanced AI question");
          await page.locator("#ci").fill("Explain photosynthesis step by step.");
          await page.locator("#cf button[type='submit']").click();
          await page.waitForTimeout(500);
          const offModeStatus = await page.locator("#helpStatus").innerText();
          const offModeLog = await page.locator("#log").innerText();
          const offModeWhatsAppCount = await page.locator('#log .mitra-handoff a[href^="https://wa.me/918101375578"]').count();
          record(offModeStatus.includes("Advanced AI is off") && offModeStatus.includes("No AI or verification service was contacted"), "Advanced AI off confirms the question was kept local and no verification or Worker was contacted: " + offModeStatus);
          record(offModeWhatsAppCount > 0, "Advanced AI off shows the direct coaching WhatsApp handoff: " + offModeLog.slice(-350));
          record(mitraWorkerRequests.length === 0, "Advanced AI off uses a local WhatsApp handoff without contacting an AI Worker");
          await page.locator("#helpClose").click();
        }
        if (label === "desktop") {
          await page.locator("#campus-gallery").scrollIntoViewIfNeeded();
          const photoBefore = await page.locator(".program-photo.is-active").getAttribute("data-slide-label");
          await page.waitForTimeout(5200);
          const photoAfter = await page.locator(".program-photo.is-active").getAttribute("data-slide-label");
          record(Boolean(photoBefore && photoAfter && photoBefore !== photoAfter), "Learning at Every Stage: photo carousel advances after five seconds");

          await page.locator("#showcase").scrollIntoViewIfNeeded();
          const showcaseBefore = await page.locator("#ecatCarousel .ad-slide.active").getAttribute("data-slide");
          await page.waitForTimeout(5200);
          const showcaseAfter = await page.locator("#ecatCarousel .ad-slide.active").getAttribute("data-slide");
          record(showcaseBefore !== showcaseAfter, "Explore ECAT: showcase advances after five seconds");
        }
      }
      await page.close();
    }
  }


  // Measure the complete Mitra panel at desktop, tablet and narrow mobile sizes.
  for (const [width, height] of [
    [320, 700], [360, 800], [375, 812], [390, 844], [430, 932],
    [768, 1024], [1280, 720], [1280, 937], [1366, 768], [1920, 1080]
  ]) {
    const label = width + "x" + height;
    const panelPage = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: "reduce"
    });
    await panelPage.route("https://challenges.cloudflare.com/turnstile/v0/api.js*", route => route.abort());
    const response = await panelPage.goto(new URL("index.html", base).href, { waitUntil: "domcontentloaded" });
    record(Boolean(response && response.status() === 200), "Mitra layout " + label + ": homepage loads");
    const opener = width <= 760 ? panelPage.locator("#barMitraOpen") : panelPage.locator("#ab");
    await opener.click();
    await panelPage.locator("#chat").waitFor({ state: "visible" });

    const panelState = await panelPage.evaluate(() => {
      const panel = document.querySelector("#chat");
      const panelRect = panel.getBoundingClientRect();
      const selectors = [
        ".mitra-header", "#helpStatus", "#mitra-context-row", "#mitra-advanced-row",
        "#log", "#q", "#cf", ".mitra-voice-controls", "#mitra-note"
      ];
      const elements = selectors.map(selector => {
        const el = panel.querySelector(selector);
        if (!el) return { selector, missing: true };
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return {
          selector,
          hidden: el.hidden || style.display === "none" || style.visibility === "hidden",
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          right: rect.right,
          height: rect.height
        };
      });
      const logStyle = getComputedStyle(document.querySelector("#log"));
      const topicsStyle = getComputedStyle(document.querySelector("#q"));
      return {
        viewport: { width: innerWidth, height: innerHeight },
        panel: {
          top: panelRect.top, bottom: panelRect.bottom,
          left: panelRect.left, right: panelRect.right,
          height: panelRect.height, scrollHeight: panel.scrollHeight,
          clientHeight: panel.clientHeight,
          pageNavBottom: document.querySelector("nav.top.desk")?.getBoundingClientRect().bottom ?? 0
        },
        elements,
        log: {
          minHeight: logStyle.minHeight, maxHeight: logStyle.maxHeight,
          overflowY: logStyle.overflowY, flexGrow: logStyle.flexGrow,
          height: document.querySelector("#log").getBoundingClientRect().height,
          messageVisible: (() => {
            const log = document.querySelector("#log");
            const box = log.getBoundingClientRect();
            return [...log.querySelectorAll("p")].some(message => {
              const rect = message.getBoundingClientRect();
              return Math.min(rect.bottom, box.bottom) - Math.max(rect.top, box.top) >= 12;
            });
          })()
        },
        topics: {
          maxHeight: topicsStyle.maxHeight, overflowY: topicsStyle.overflowY,
          height: document.querySelector("#q").getBoundingClientRect().height
        }
      };
    });
    const withinViewport = panelState.panel.top >= -1 &&
      panelState.panel.bottom <= height + 1 &&
      panelState.panel.left >= -1 &&
      panelState.panel.right <= width + 1;
    record(withinViewport, "Mitra layout " + label + ": complete panel remains inside viewport");
    record(panelState.panel.top >= panelState.panel.pageNavBottom + 2,
      "Mitra layout " + label + ": panel clears the sticky page navigation");
    record(panelState.panel.scrollHeight <= panelState.panel.clientHeight + 1,
      "Mitra layout " + label + ": panel content does not extend beyond its scroll viewport");
    const clipped = panelState.elements.filter(item =>
      !item.missing && !item.hidden &&
      (item.top < panelState.panel.top - 1 || item.bottom > panelState.panel.bottom + 1 ||
       item.left < panelState.panel.left - 1 || item.right > panelState.panel.right + 1)
    );
    record(clipped.length === 0,
      "Mitra layout " + label + ": header, status, context, AI toggle, chat, topics, input, voice and disclaimer are not clipped" +
        (clipped.length ? " (" + clipped.map(item => item.selector).join(", ") + ")" : ""));
    const expectedTopicsCap = width <= 430 ? "68px" : "92px";
    const expectedLogMinHeight = width <= 430 ? "96px" : "0px";
    record(panelState.log.minHeight === expectedLogMinHeight && panelState.log.maxHeight === "none" &&
      panelState.log.overflowY === "auto" && panelState.log.flexGrow === "1",
      "Mitra layout " + label + ": transcript can shrink and scroll independently");
    record(panelState.log.height >= (width <= 430 ? 96 : 80) && panelState.log.messageVisible,
      "Mitra layout " + label + ": conversation message has a usable, visible reading area");
    const orderedRows = panelState.elements
      .filter(item => !item.missing && !item.hidden && item.height > 0)
      .sort((a,b) => a.top - b.top);
    const overlappingRows = orderedRows.filter((item,index) =>
      index > 0 && item.top < orderedRows[index - 1].bottom - 1
    );
    record(overlappingRows.length === 0,
      "Mitra layout " + label + ": visible chat rows do not overlap");
    record(panelState.topics.maxHeight === expectedTopicsCap && panelState.topics.overflowY === "auto" &&
      panelState.topics.height <= (width <= 430 ? 70 : 94),
      "Mitra layout " + label + ": expanded suggested topics stay within their scroll cap");

    await panelPage.locator("#mitra-advanced-toggle").click();
    record(await panelPage.locator("#mitra-advanced-toggle").getAttribute("aria-pressed") === "true",
      "Mitra layout " + label + ": Advanced AI toggle responds on the first click");
    await panelPage.locator("#mitra-advanced-toggle").click();
    record(await panelPage.locator("#mitra-advanced-toggle").getAttribute("aria-pressed") === "false",
      "Mitra layout " + label + ": Advanced AI can be switched off again");

    if (width === 390) {
      await panelPage.evaluate(() => {
        const log = document.querySelector("#log");
        for (let index = 0; index < 24; index += 1) {
          const message = document.createElement("p");
          message.className = "bot-message";
          message.textContent = "Long Mitra response line " + index + ". " +
            "This sample checks that a lengthy conversation scrolls inside the transcript instead of pushing controls out of the panel.";
          log.append(message);
        }
        log.scrollTop = log.scrollHeight;
      });
      const longChat = await panelPage.evaluate(() => {
        const log = document.querySelector("#log");
        const panel = document.querySelector("#chat");
        return {
          logOverflows: log.scrollHeight > log.clientHeight,
          scrolledToBottom: Math.abs(log.scrollHeight - log.clientHeight - log.scrollTop) <= 3,
          panelFits: panel.scrollHeight <= panel.clientHeight + 1,
          sendVisible: (() => {
            const rect = document.querySelector("#cf").getBoundingClientRect();
            const p = panel.getBoundingClientRect();
            return rect.top >= p.top && rect.bottom <= p.bottom;
          })()
        };
      });
      record(longChat.logOverflows && longChat.scrolledToBottom,
        "Mitra 390x844: long conversation scrolls within the transcript");
      record(longChat.panelFits && longChat.sendVisible,
        "Mitra 390x844: long conversation does not push Send outside the panel");
    }

    await panelPage.screenshot({
      path: artifacts + "/mitra-panel-" + label + ".png",
      animations: "disabled"
    });
    await panelPage.close();
  }

  // Exercise the admission form's human-check waiting -> ready -> second-tap flow.
  const admissionFormPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const admissionPayloads = [];
  let failNextAdmissionPost = false;
  await admissionFormPage.addInitScript(() => {
    window.__ecatTurnstileOptions = null;
    window.turnstile = {
      render(_container, options) {
        window.__ecatTurnstileOptions = options;
        return "ecat-browser-test-widget";
      },
      reset() {},
      getResponse() { return ""; }
    };
  });
  await admissionFormPage.route(/https:\/\/turnstile-verify\.ecat007\.workers\.dev\/?/, async route => {
    const request = route.request();
    const corsHeaders = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type",
      "access-control-max-age": "60"
    };
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: corsHeaders, body: "" });
      return;
    }
    admissionPayloads.push(JSON.parse(request.postData() || "{}"));
    if (failNextAdmissionPost) {
      await route.fulfill({
        status: 503,
        headers: { ...corsHeaders, "content-type": "application/json" },
        body: JSON.stringify({ success: false, error: "Test submission service unavailable." })
      });
      return;
    }
    await route.fulfill({
      status: 200,
      headers: { ...corsHeaders, "content-type": "application/json" },
      body: JSON.stringify({ success: true })
    });
  });
  const admissionResponse = await admissionFormPage.goto(new URL("index.html", base).href, { waitUntil: "domcontentloaded" });
  record(Boolean(admissionResponse && admissionResponse.status() === 200), "admission form mock: homepage loads");
  record(await admissionFormPage.locator("#s a.admission-whatsapp-fallback").count() === 0,
    "admission form does not show a WhatsApp failure link before verification starts");
  await admissionFormPage.locator("#n").focus();
  await admissionFormPage.waitForFunction(() => Boolean(window.__ecatTurnstileOptions));
  record((await admissionFormPage.locator("#s").innerText()).includes("Please complete the quick security check above, then tap Send again."),
    "admission form shows calm security-check wording while Turnstile loads");
  await admissionFormPage.evaluate(() => window.__ecatTurnstileOptions["before-interactive-callback"]());
  record(await admissionFormPage.locator("#s a.admission-whatsapp-fallback").count() === 0,
    "normal human-check waiting does not display the WhatsApp failure fallback");

  await admissionFormPage.locator("#n").fill("ECAT Browser Test");
  await admissionFormPage.locator("#contactEmail").fill("parent@example.com");
  await admissionFormPage.locator("#c").selectOption({ label: "Classes IX and X" });
  await admissionFormPage.locator("#m").fill("Please share admission details.");
  await admissionFormPage.locator("#f button[type='submit']").click();
  await admissionFormPage.waitForTimeout(100);
  await admissionFormPage.evaluate(() => window.__ecatTurnstileOptions.callback("ecat-browser-test-token"));
  await admissionFormPage.locator("#s").filter({ hasText: "Security check completed ✓ — tap Send to submit." }).waitFor();
  record((await admissionFormPage.locator("#s").innerText()).includes("Security check completed ✓ — tap Send to submit."),
    "admission form confirms token readiness and asks for the second tap");
  record(admissionPayloads.length === 0,
    "admission form does not submit automatically when the security check completes after the first tap");
  record(await admissionFormPage.locator("#s a.admission-whatsapp-fallback").count() === 0,
    "successful verification does not show a WhatsApp failure fallback");

  await admissionFormPage.locator("#f button[type='submit']").click();
  await admissionFormPage.locator("#s").filter({ hasText: "Thank you. Your enquiry has been received by ECAT." }).waitFor();
  record(admissionPayloads.length === 1 && admissionPayloads[0]["cf-turnstile-response"] === "ecat-browser-test-token",
    "the second tap submits the enquiry with the verified Turnstile token");

  // A normal submission-service error is not a Turnstile failure and must not offer the fallback.
  failNextAdmissionPost = true;
  await admissionFormPage.locator("#n").fill("ECAT Browser Test");
  await admissionFormPage.locator("#contactEmail").fill("parent@example.com");
  await admissionFormPage.locator("#c").selectOption({ label: "Classes IX and X" });
  await admissionFormPage.locator("#m").fill("Please share admission details.");
  await admissionFormPage.evaluate(() => window.__ecatTurnstileOptions.callback("ecat-browser-test-token-2"));
  await admissionFormPage.locator("#f button[type='submit']").click();
  await admissionFormPage.locator("#s").filter({ hasText: "Test submission service unavailable." }).waitFor();
  record(await admissionFormPage.locator("#s a.admission-whatsapp-fallback").count() === 0,
    "a normal enquiry submission error does not display the Turnstile WhatsApp fallback");
  await admissionFormPage.close();

  // A real Turnstile script load failure does show the direct WhatsApp recovery link.
  const failedTurnstilePage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await failedTurnstilePage.route("https://challenges.cloudflare.com/turnstile/v0/api.js*", route => route.abort());
  const failedTurnstileResponse = await failedTurnstilePage.goto(new URL("index.html", base).href, { waitUntil: "domcontentloaded" });
  record(Boolean(failedTurnstileResponse && failedTurnstileResponse.status() === 200), "Turnstile failure mock: homepage loads");
  await failedTurnstilePage.locator("#n").focus();
  await failedTurnstilePage.locator("#s a.admission-whatsapp-fallback").waitFor({ timeout: 4000 });
  record((await failedTurnstilePage.locator("#s a.admission-whatsapp-fallback").getAttribute("href")).startsWith("https://wa.me/918101375578"),
    "a genuine Turnstile API load failure shows the ECAT Coaching WhatsApp recovery link");
  await failedTurnstilePage.close();

  // Verify the phone link stays fully visible in the shared standalone navigation
  // on desktop and tablet widths across all three academic landing pages.
  for (const width of [800, 1280]) {
    for (const path of ["about-ecat.html","boards-and-classes.html","coaching-danrpur-hooghly.html"]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      const response = await page.goto(new URL(path, base).href, { waitUntil: "domcontentloaded" });
      record(Boolean(response && response.status() === 200), path + " " + width + "px: page loads");
      const navState = await page.locator(".site-nav").evaluate(el => {
        const rect = el.getBoundingClientRect();
        const call = el.querySelector(".site-call-link").getBoundingClientRect();
        const style = getComputedStyle(el);
        return {
          navLeft: rect.left, navRight: rect.right,
          callLeft: call.left, callRight: call.right,
          callWidth: call.width, callHeight: call.height,
          overflowX: style.overflowX, overflowY: style.overflowY,
          flexWrap: style.flexWrap,
          callTop: call.top,
          firstLinkTop: el.querySelector("a").getBoundingClientRect().top
        };
      });
      const expectedWrap = width >= 1100 ? "nowrap" : "wrap";
      const sameRow = width < 1100 || Math.abs(navState.callTop - navState.firstLinkTop) <= 3;
      record(
        navState.callWidth > 0 && navState.callHeight > 0 &&
        navState.callLeft >= navState.navLeft - 1 &&
        navState.callRight <= navState.navRight + 1 &&
        navState.overflowX === "visible" && navState.overflowY === "visible" &&
        navState.flexWrap === expectedWrap && sameRow,
        path + " " + width + "px: Call 7003818850 is fully visible using the intended " +
          (width >= 1100 ? "single-row" : "wrapping") + " navigation"
      );
      await page.close();
    }
  }

  // Smoke-test the three newly published standalone game experiences.
  for (const path of ["ecat-subha-games.html","ecat-subha-activities.html","ecat-prep-arcade.html"]) {
    const gamePage = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const errors = [];
    const missingAssets = [];
    gamePage.on("pageerror", error => errors.push(error.message));
    gamePage.on("response", response => {
      if (response.url().startsWith(base) && response.status() >= 400) missingAssets.push(response.status() + " " + response.url());
    });
    const response = await gamePage.goto(new URL(path, base).href, { waitUntil: "domcontentloaded" });
    record(Boolean(response && response.status() === 200), path + ": HTTP 200");
    await gamePage.waitForTimeout(900);
    const homeLink = gamePage.locator('a[aria-label="Return to ECAT homepage"]').first();
    const hubLink = gamePage.locator('a[href="games.html"]').first();
    record(await homeLink.count() > 0 && await homeLink.isVisible().catch(() => false), path + ": visible return-to-home route");
    record(await hubLink.count() > 0 && await hubLink.isVisible().catch(() => false), path + ": visible All Games route");
    record((await gamePage.title()).length > 10, path + ": descriptive page title");
    record(await gamePage.locator("button:visible").count() > 0, path + ": interactive game controls render");
    if (path === "ecat-subha-activities.html") {
      const heading = await gamePage.locator("#kineticTitle").innerText();
      record(
        /Welcome\s+to\s+ECAT\s+Subha\s+Activities\./.test(heading),
        path + ": generated H1 matches the Activities page title"
      );
      for (const width of [320, 360, 390, 430]) {
        await gamePage.setViewportSize({ width, height: 844 });
        const mobileState = await gamePage.evaluate(() => {
          const title = document.querySelector("#kineticTitle");
          const titleBox = title.getBoundingClientRect();
          const words = [...title.querySelectorAll(".kinetic-word")];
          const wordBoxesFit = words.length === 5 && words.every(word => {
            const rect = word.getBoundingClientRect();
            return getComputedStyle(word).whiteSpace === "nowrap" &&
              rect.left >= titleBox.left - 1 && rect.right <= titleBox.right + 1;
          });
          const footer = document.querySelector("footer.activities-footer");
          const footerStyle = footer ? getComputedStyle(footer) : null;
          const footerAlpha = footerStyle
            ? Number(footerStyle.backgroundColor.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)/)?.[1] ?? 0)
            : 0;
          const particleProbe = document.createElement("div");
          particleProbe.className = "float-pts";
          document.body.appendChild(particleProbe);
          const particleZ = Number.parseInt(getComputedStyle(particleProbe).zIndex, 10);
          particleProbe.remove();
          return {
            wordLabels: words.map(word => word.textContent).join("|"),
            wordBoxesFit,
            noHorizontalOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
            footerAboveEffects: Boolean(footerStyle && Number.parseInt(footerStyle.zIndex, 10) > particleZ),
            footerOpaque: footerAlpha >= 0.9,
            copyrightInsideFooter: Boolean(footer && footer.textContent.includes("© 2026–2027 ECAT Subha Activities. All rights reserved."))
          };
        });
        record(mobileState.wordLabels === "Welcome|to|ECAT|Subha|Activities." && mobileState.wordBoxesFit,
          path + " " + width + "px: title words stay intact and within the heading");
        record(mobileState.noHorizontalOverflow,
          path + " " + width + "px: no horizontal page overflow");
        record(mobileState.footerAboveEffects && mobileState.footerOpaque && mobileState.copyrightInsideFooter,
          path + " " + width + "px: opaque footer contains decorative effects and copyright");
      }
      await gamePage.setViewportSize({ width: 390, height: 844 });
    }
    const gameSoundToggle = gamePage.locator("#ecatSoundToggle");
    const gameSoundControls = gamePage.locator("#ecatSoundControls");
    await gameSoundToggle.click();
    record(await gamePage.locator("#ecatThemeToggle").isVisible().catch(() => false), path + ": calm theme control is present inside expandable settings");
    record(await gamePage.locator("#ecatMusicToggle").isVisible().catch(() => false), path + ": separate arcade music control is present inside expandable settings");
    const gameAudioDefault = await gamePage.evaluate(() => !window.ECATSound?.themeOn && !window.ECATSound?.musicOn);
    record(gameAudioDefault, path + ": background tracks do not autoplay");
    await gameSoundToggle.click();
    record(await gameSoundControls.isHidden().catch(() => false), path + ": sound settings remain collapsible on game pages");

    const overflow = await gamePage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    record(!overflow, path + ": no horizontal overflow at 390px");
    record(errors.length === 0, path + ": no uncaught JavaScript errors" + (errors.length ? " (" + errors.join("; ") + ")" : ""));
    record(missingAssets.length === 0, path + ": no missing same-origin assets" + (missingAssets.length ? " (" + missingAssets.join("; ") + ")" : ""));
    if (path === "ecat-subha-games.html") record(await gamePage.locator("#v button").count() > 0, path + ": class-wise game selector is populated");
    await gamePage.screenshot({ path: artifacts + "/" + path.replace(".html","") + "-mobile.png", animations: "disabled" });
    await gamePage.close();
  }

  const reducedMotion = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await reducedMotion.goto(new URL("about-ecat.html", base).href, { waitUntil: "domcontentloaded" });
  const reducedMode = await reducedMotion.evaluate(() => ({
    readyClass: document.documentElement.classList.contains("page-motion-ready"),
    heroOpacity: Number(getComputedStyle(document.querySelector(".hero")).opacity)
  }));
  record(!reducedMode.readyClass && reducedMode.heroOpacity === 1, "standalone pages keep all content visible when reduced motion is preferred");
  await reducedMotion.close();

  // Exercise the complete quiz result path, local history and explicit WhatsApp hand-off.
  const quiz = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await quiz.addInitScript(() => {
    window.__ecatSharedUrls = [];
    window.open = (url) => {
      window.__ecatSharedUrls.push(String(url));
      return { opener: null };
    };
  });
  const quizResponse = await quiz.goto(new URL("learning-games.html?topic=mathematics", base).href, { waitUntil: "domcontentloaded" });
  record(Boolean(quizResponse && quizResponse.status() === 200), "Prep Arcade: maths challenge opens");
  await quiz.locator("#quizPanel").waitFor({ state: "visible" });
  for (let index = 0; index < 5; index += 1) {
    await quiz.locator("#quizOptions .quiz-option").first().click();
    await quiz.locator("#nextQuestionButton").click();
  }
  await quiz.locator("#quizResult").waitFor({ state: "visible" });
  record(await quiz.locator("#resultScore").innerText().then(value => /\d+\s*\/\s*5/.test(value)), "Prep Arcade: result shows marks out of five");
  await quiz.locator("#studentResultName").fill("ECAT Browser Test");
  await quiz.locator("#studentResultClass").fill("Class VII");
  await quiz.locator("#shareResultButton").click();
  const shared = await quiz.evaluate(() => window.__ecatSharedUrls[0] || "");
  let sharedText = "";
  try { sharedText = new URL(shared).searchParams.get("text") || ""; } catch {}
  record(shared.startsWith("https://wa.me/918101375578?"), "Prep Arcade: result hand-off is addressed to the coaching WhatsApp number");
  record(sharedText.includes("ECAT Browser Test") && sharedText.includes("Class: Class VII") && sharedText.includes("Score:"), "Prep Arcade: WhatsApp message contains student, class and marks");
  const history = await quiz.evaluate(() => JSON.parse(localStorage.getItem("ecatQuizHistory") || "[]"));
  record(Array.isArray(history) && history.length === 1 && history[0].studentName === "ECAT Browser Test", "Prep Arcade: result and entered student details are saved locally");
  const quizOverflow = await quiz.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  record(!quizOverflow, "Prep Arcade mobile quiz: no horizontal overflow");
  await quiz.screenshot({ path: artifacts + "/quiz-result-mobile.png", animations: "disabled" });
  await quiz.close();


  // PR B responsive sweep: homepage at phone, tablet and desktop widths.
  const responsiveWidths = [320, 360, 375, 390, 430, 560, 760, 820, 1024, 1280, 1366, 1440, 1600, 1920];
  for (const width of responsiveWidths) {
    const responsive = await browser.newPage({ viewport: { width, height: 920 }, reducedMotion: "reduce" });
    const errors = [];
    responsive.on("pageerror", error => {
      const isLocalPreview = ["127.0.0.1", "localhost"].includes(new URL(base).hostname);
      if (isLocalPreview && error.message.includes("[Cloudflare Turnstile] Error: 110200")) return;
      errors.push(error.message);
    });
    const response = await responsive.goto(new URL("index.html", base).href, { waitUntil: "domcontentloaded" });
    record(Boolean(response && response.status() === 200), "PR B responsive " + width + "px: homepage HTTP 200");
    await responsive.waitForTimeout(100);
    const metrics = await responsive.evaluate(() => {
      const nav = document.querySelector("nav.top.desk");
      const links = [...(nav?.querySelectorAll("a") || [])];
      const tops = links.map(link => Math.round(link.getBoundingClientRect().top));
      const heroSubtitle = document.getElementById("heroSubtitleText");
      const input = document.getElementById("ci");
      const language = document.getElementById("helpLang");
      const note = document.getElementById("mitra-note");
      const advanced = document.getElementById("mitra-advanced-toggle");
      return {
        width: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        navFont: links.length ? parseFloat(getComputedStyle(links[0]).fontSize) : 0,
        navScrollWidth: nav?.scrollWidth || 0,
        navClientWidth: nav?.clientWidth || 0,
        linksShareRow: tops.length > 0 && tops.every(top => top === tops[0]),
        heroLetterSpacing: heroSubtitle ? getComputedStyle(heroSubtitle).letterSpacing : "",
        ciFont: input ? parseFloat(getComputedStyle(input).fontSize) : 0,
        languageWidth: language ? parseFloat(getComputedStyle(language).width) : 0,
        noteFont: note ? parseFloat(getComputedStyle(note).fontSize) : 0,
        advancedFont: advanced ? parseFloat(getComputedStyle(advanced).fontSize) : 0,
        voiceOptIn: document.getElementById("speakReplies")?.checked ?? null
      };
    });
    record(metrics.scrollWidth <= width + 1, "PR B responsive " + width + "px: no horizontal page overflow");
    record(metrics.navFont >= 13.3, "PR B responsive " + width + "px: navigation text exceeds 13px");
    record(metrics.ciFont >= 16, "PR B responsive " + width + "px: Mitra input is at least 16px");
    record(metrics.heroLetterSpacing === "normal", "PR B responsive " + width + "px: hero subtitle tracking is normal");
    record(metrics.voiceOptIn === false, "PR B responsive " + width + "px: speech starts unchecked");
    if (width >= 1280) {
      record(metrics.linksShareRow, "PR B responsive " + width + "px: desktop navigation remains one row");
      record(metrics.navScrollWidth <= metrics.navClientWidth + 1, "PR B responsive " + width + "px: all desktop nav links fit without horizontal scrolling");
    }
    if (width <= 430) {
      record(metrics.languageWidth >= 110, "PR B responsive " + width + "px: Mitra language selector is not squeezed to 100px");
      record(metrics.noteFont >= 13.3 && metrics.advancedFont >= 13.3,
        "PR B responsive " + width + "px: Mitra note and Advanced AI control are readable");
    }
    record(errors.length === 0, "PR B responsive " + width + "px: no uncaught JavaScript errors" + (errors.length ? " (" + errors.join("; ") + ")" : ""));
    await responsive.screenshot({ path: artifacts + "/responsive-index-" + width + ".png", animations: "disabled" });
    await responsive.close();
  }

  // Stub browser speech APIs so mixed-script queueing and cleanup can be tested deterministically.
  const ttsPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await ttsPage.addInitScript(() => {
    window.__ecatSpoken = [];
    class TestUtterance {
      constructor(text) { this.text = text; this.lang = ""; this.rate = 0; this.pitch = 0; this.volume = 0; this.voice = null; }
    }
    window.SpeechSynthesisUtterance = TestUtterance;
    const voices = [
      { name: "Google Bengali", lang: "bn-IN" },
      { name: "Natural English", lang: "en-IN" },
      { name: "Neural Hindi", lang: "hi-IN" }
    ];
    const engine = {
      onvoiceschanged: null,
      getVoices: () => voices,
      cancel: () => {},
      speak: utterance => {
        window.__ecatSpoken.push({
          text: utterance.text, lang: utterance.lang, rate: utterance.rate,
          pitch: utterance.pitch, volume: utterance.volume, voice: utterance.voice?.name || ""
        });
        setTimeout(() => utterance.onend?.(), 4);
      }
    };
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: engine });
  });
  const ttsResponse = await ttsPage.goto(new URL("index.html", base).href, { waitUntil: "domcontentloaded" });
  record(Boolean(ttsResponse && ttsResponse.status() === 200), "PR B TTS: test homepage loads");
  await ttsPage.locator("#ab").evaluate(element => element.click());
  await ttsPage.locator("#log").waitFor({ state: "visible" });
  record(!(await ttsPage.locator("#speakReplies").isChecked()), "PR B TTS: read-aloud is opt-in by default");
  await ttsPage.evaluate(() => {
    const p = document.createElement("p");
    p.className = "bot-message";
    p.textContent = "বাংলা Hello हिन्दी";
    document.getElementById("log").append(p);
  });
  const listenButton = ttsPage.locator("#log .mitra-message-actions .mitra-listen-button").last();
  await listenButton.waitFor({ state: "visible" });
  const speechCleanup = await ttsPage.evaluate(() => window.ECAT_MITRA_TTS.toSpeechText("**বাংলা** #Hello_ \x60world\x60 ↗ 😄 https://example.com/path"));
  record(!/[*#_\x60↗😄]|https?:\/\//u.test(speechCleanup) && speechCleanup.includes("বাংলা") && speechCleanup.includes("Hello") && speechCleanup.includes("world"),
    "PR B TTS: formatting markers, icons, emoji and raw URLs are removed before speech");
  await listenButton.click();
  await ttsPage.waitForFunction(() => window.__ecatSpoken.length >= 3);
  const speechQueue = await ttsPage.evaluate(() => window.__ecatSpoken);
  record(speechQueue.slice(0, 3).map(item => item.lang).join(",") === "bn-IN,en-IN,hi-IN",
    "PR B TTS: Bengali, Latin and Devanagari text are queued with matching language voices");
  record(speechQueue.slice(0, 3).every(item => item.rate === 0.92 && item.pitch === 0.98 && item.volume === 1),
    "PR B TTS: calm teacher pace and volume are applied");
  record(speechQueue.slice(0, 3).map(item => item.voice).join(",") === "Google Bengali,Natural English,Neural Hindi",
    "PR B TTS: preferred natural/Google/Neural voices are selected when present");
  await ttsPage.close();

  console.log("\nBROWSER CHECKS");
  for (const item of passed) console.log("PASS  " + item);
  for (const item of failures) console.error("FAIL  " + item);
  console.log("\n" + passed.length + " passed; " + failures.length + " failed.");
  assert.equal(failures.length, 0, "Rendered browser checks failed");
} finally {
  await browser.close();
}
