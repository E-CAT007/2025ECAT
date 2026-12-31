import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.ECAT_PREVIEW_URL || "http://127.0.0.1:4173/";
const artifacts = "browser-artifacts";
await fs.mkdir(artifacts, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];
const passed = [];
const record = (ok, label, detail = "") => (ok ? passed : failures).push(label + (detail ? " · " + detail : ""));

try {
  for (const viewport of [
    { width: 320, height: 700 },
    { width: 360, height: 800 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1280, height: 720 },
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 }
  ]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", error => {
      const isLocalPreview = ["127.0.0.1", "localhost"].includes(new URL(base).hostname);
      if (isLocalPreview && error.message.includes("[Cloudflare Turnstile] Error: 110200")) return;
      errors.push(error.message);
    });
    const response = await page.goto(new URL("index.html", base).href, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(250);
    record(Boolean(response && response.status() === 200), viewport.width + "px homepage loads");
    const beforeChat = await page.evaluate(() => {
      const subtitle = document.querySelector("#heroSubtitleText");
      const subtitleStyle = subtitle ? getComputedStyle(subtitle) : null;
      const nav = document.querySelector("nav.top.desk");
      const navLinks = nav ? [...nav.querySelectorAll("a")] : [];
      const navTops = navLinks.map(link => link.getBoundingClientRect().top);
      const footer = document.querySelector("footer");
      return {
        noOverflow: document.documentElement.scrollWidth <= innerWidth + 1,
        subtitleLetterSpacing: subtitleStyle?.letterSpacing || "",
        inputFontSize: Number.parseFloat(getComputedStyle(document.querySelector("#ci")).fontSize),
        navFontSize: navLinks.length ? Math.min(...navLinks.map(link => Number.parseFloat(getComputedStyle(link).fontSize))) : 0,
        navSingleRow: navTops.length > 0 && Math.max(...navTops) - Math.min(...navTops) <= 3,
        navNoHorizontalClip: nav ? nav.scrollWidth <= nav.clientWidth + 1 : false,
        footerInsideViewportWidth: (() => {
          if (!footer) return false;
          const bounds = footer.getBoundingClientRect();
          if (bounds.left < -1 || bounds.right > innerWidth + 1) return false;
          return [...footer.querySelectorAll("*")].every(element => {
            const style = getComputedStyle(element);
            if (style.display === "none" || style.visibility === "hidden") return true;
            const rect = element.getBoundingClientRect();
            if (!rect.width || !rect.height) return true;
            return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
          });
        })()
      };
    });
    record(beforeChat.noOverflow, viewport.width + "px zero horizontal overflow");
    record(beforeChat.subtitleLetterSpacing === "normal" || Number.parseFloat(beforeChat.subtitleLetterSpacing) >= -0.25,
      viewport.width + "px hero subtitle avoids tight negative letter spacing", beforeChat.subtitleLetterSpacing);
    record(beforeChat.inputFontSize >= 16, viewport.width + "px Mitra input is at least 16px", String(beforeChat.inputFontSize));
    record(beforeChat.footerInsideViewportWidth, viewport.width + "px footer stays within page width");
    if (viewport.width >= 1280) {
      record(beforeChat.navSingleRow, viewport.width + "px desktop navigation is a single row");
      record(beforeChat.navNoHorizontalClip, viewport.width + "px desktop navigation is not horizontally clipped");
      record(beforeChat.navFontSize >= 13.44, viewport.width + "px navigation font is at least 13.44px", String(beforeChat.navFontSize));
    }

    const opener = viewport.width <= 760 ? page.locator("#barMitraOpen") : page.locator("#ab");
    await opener.click();
    await page.locator("#chat").waitFor({ state: "visible" });
    await page.locator("#log .mitra-listen-toggle").first().waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
    const panelState = await page.evaluate(() => {
      const panel = document.querySelector("#chat");
      const nav = document.querySelector("nav.top.desk");
      const log = document.querySelector("#log");
      const box = panel.getBoundingClientRect();
      const controls = ["#helpLang","#helpClose","#mitra-advanced-toggle","#ci",
        "#cf button[type='submit']","#voiceAsk","#voiceStop","#speakReplies","#mitra-note"].map(selector => {
        const el = document.querySelector(selector);
        if (!el || el.offsetParent === null) return { selector, visible: false, inside: false };
        const rect = el.getBoundingClientRect();
        return { selector, visible: true, inside: rect.left >= box.left - 1 && rect.right <= box.right + 1 &&
          rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1 };
      });
      const navBox = nav?.getBoundingClientRect();
      const footer = document.querySelector("footer");
      return {
        panelInsideViewport: box.left >= -1 && box.right <= innerWidth + 1 && box.top >= -1 && box.bottom <= innerHeight + 1,
        panelClearsNav: !navBox || box.top >= navBox.bottom - 1,
        controls,
        logOverflowY: getComputedStyle(log).overflowY,
        logHeight: log.clientHeight,
        footerWidth: Boolean(footer && (() => {
          const bounds = footer.getBoundingClientRect();
          return bounds.left >= -1 && bounds.right <= innerWidth + 1 &&
            [...footer.querySelectorAll("*")].every(element => {
              const style = getComputedStyle(element);
              if (style.display === "none" || style.visibility === "hidden") return true;
              const rect = element.getBoundingClientRect();
              return !rect.width || !rect.height ||
                (rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1);
            });
        })())
      };
    });
    record(panelState.panelInsideViewport, viewport.width + "px Mitra panel is inside viewport");
    const chatOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    record(!chatOverflow, viewport.width + "px no horizontal overflow after opening Mitra");
    record(panelState.panelClearsNav, viewport.width + "px Mitra panel clears sticky navigation");
    record(panelState.controls.filter(item => item.visible).every(item => item.inside),
      viewport.width + "px visible Mitra controls stay inside panel",
      panelState.controls.filter(item => !item.inside).map(item => item.selector).join(", "));
    record(panelState.logOverflowY === "auto" && panelState.logHeight > 0,
      viewport.width + "px Mitra transcript has independent scrolling");
    record(panelState.footerWidth, viewport.width + "px footer remains unclipped after opening Mitra");
    record(await page.locator("#log .mitra-listen-toggle").count() > 0,
      viewport.width + "px bot replies have per-message Listen controls");
    record(await page.locator("#voiceStop").isVisible(),
      viewport.width + "px global Stop voice control is visible");
    record(await page.locator("#helpLang").evaluate(el => el.getBoundingClientRect().width >= 140),
      viewport.width + "px bilingual language selector has enough width");
    if (viewport.width <= 430) {
      record(await page.locator("#chat .mitra-title-mobile").isVisible() &&
        !(await page.locator("#chat .mitra-title-full").isVisible()),
        viewport.width + "px Mitra header uses the compact mobile title");
    } else {
      record(await page.locator("#chat .mitra-title-full").isVisible() &&
        !(await page.locator("#chat .mitra-title-mobile").isVisible()),
        viewport.width + "px Mitra header keeps its full desktop title");
    }
    await page.screenshot({ path: artifacts + "/mitra-responsive-" + viewport.width + ".png", animations: "disabled" });
    record(errors.length === 0, viewport.width + "px no uncaught browser errors", errors.join("; "));
    await page.close();
  }

  const voicePage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await voicePage.goto(new URL("index.html", base).href, { waitUntil: "domcontentloaded" });
  const helperResults = await voicePage.evaluate(async () => {
    const api = window.ECATMitraVoice;
    const sample = "**Course**\n* bullet\n* * *\n# Heading\n_name_\ncode ↗ https://example.com 😃";
    const message = document.createElement("p");
    api.formatMitraMessage(message, sample + "\n\x60unsafe\x60 <script>window.__mitraXss = true</script>");
    const cleanText = message.textContent || "";
    const liveReply = document.createElement("p");
    liveReply.className = "bot-message";
    api.formatMitraMessage(liveReply, "**Course**\n* bullet\n* * *");
    document.querySelector("#log").append(liveReply);
    const logText = liveReply.textContent || "";
    const logHasLiteralStars = /\*/.test(logText);
    const speechText = api.toSpeechText(sample + " \x60inline\x60 ~tilde |pipe > quote [brackets] Bengali/English. Call 8101375578. <script>alert(1)</script>");
    const speechForbidden = ["*", "#", "_", "\x60", "~", "|", ">", "[", "]", "↗", "😃", "https://", "example.com", "plain-domain.example", "<script>"];
    const speechClean = speechForbidden.every(token => !speechText.includes(token));
    const runs = api.splitSpeechRuns("নমস্কার, welcome to ECAT, आपका स्वागत है!", "bi");
    const starsRemain = /[*#_\x60]/.test(cleanText);
    const hasScriptNode = Boolean(message.querySelector("script"));
    liveReply.remove();
    message.remove();
    let originalGetVoices = null;
    let mockedEmptyVoices = false;
    if (window.speechSynthesis && typeof window.speechSynthesis.getVoices === "function") {
      originalGetVoices = window.speechSynthesis.getVoices;
      try {
        Object.defineProperty(window.speechSynthesis, "getVoices", { configurable: true, value: () => [] });
        mockedEmptyVoices = true;
      } catch (_) {}
    }
    const noVoiceResult = await api.speak("এই উত্তরটি শুনুন. Listen to this reply.", "bi");
    const voiceStatus = document.querySelector("#mitra-voice-status")?.textContent || "";
    if (mockedEmptyVoices) Object.defineProperty(window.speechSynthesis, "getVoices", { configurable: true, value: originalGetVoices });
    return { starsRemain, hasScriptNode, cleanText, speechText, speechClean, logHasLiteralStars,
      runs: runs.map(run => ({ text: run.text, lang: run.lang })), noVoiceResult, voiceStatus };
  });
  record(!helperResults.starsRemain, "display sanitizer removes Markdown markers", helperResults.cleanText);
  record(!helperResults.hasScriptNode, "display sanitizer does not create HTML from AI text");
  record(!helperResults.logHasLiteralStars,
    "a Course / bullet / separator reply renders with zero literal asterisks in #log");
  record(helperResults.speechClean, "speech sanitizer strips Markdown, brackets, pipes, arrows, emoji, HTML tags and URLs");
  record(/Bengali or English/.test(helperResults.speechText), "speech sanitizer makes slash-separated terms natural");
  record(helperResults.runs.map(run => run.lang).join(",") === "bn-IN,en-IN,hi-IN",
    "mixed Bengali, English and Hindi speech is segmented by language", helperResults.runs.map(run => run.lang).join(","));
  record(helperResults.noVoiceResult === false && helperResults.voiceStatus.length > 0,
    "empty getVoices fails silently with a subtle status note", helperResults.voiceStatus);
  record(await voicePage.locator("#speakReplies").isChecked() === false, "automatic reply speech is opt-in by default");
  await voicePage.screenshot({ path: artifacts + "/mitra-voice-desktop.png", animations: "disabled" });
  await voicePage.close();

  console.log("\nMITRA VOICE / RESPONSIVE CHECKS");
  for (const item of passed) console.log("PASS  " + item);
  for (const item of failures) console.error("FAIL  " + item);
  console.log("\n" + passed.length + " passed; " + failures.length + " failed.");
  assert.equal(failures.length, 0, "Mitra voice / responsive regression checks failed");
} finally {
  await browser.close();
}
