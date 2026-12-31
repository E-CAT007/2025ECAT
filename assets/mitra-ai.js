/* ECAT MITRA — AI Website Information Assistant front-end bridge.
   The Worker endpoint is public; all provider API keys stay in Cloudflare Secrets. */
(() => {
  "use strict";

  // The Worker endpoint is filled automatically by the deployment workflow.
  // Turnstile site keys are public by design; never put the secret key here.
  const MITRA_API_ENDPOINT = "https://ecat-mitra-api.ecat007.workers.dev/chat";
  const TURNSTILE_SITE_KEY = "0x4AAAAAAHJy_-0XXud3UH73";

  const byId = (id) => document.getElementById(id);
  const form = byId("cf");
  const input = byId("ci");
  const log = byId("log");
  const status = byId("helpStatus");
  if (!form || !input || !log) return;

  const MITRA_READY = Boolean(MITRA_API_ENDPOINT && TURNSTILE_SITE_KEY);
  window.ECAT_MITRA_AI_ENABLED = MITRA_READY;
  const mitraTitle = MITRA_READY ? "Mitra · ECAT Information Assistant" : "Mitra · Student Learning Assistant";
  const launchTitle = document.querySelector("#ab .mitra-launch-copy strong");
  const panelTitle = document.querySelector("#chat .mitra-heading strong");
  if (launchTitle) launchTitle.textContent = mitraTitle;
  if (panelTitle) panelTitle.textContent = mitraTitle;

  const contextRow = byId("mitra-context-row");
  if (contextRow) contextRow.hidden = !MITRA_READY;

  const localHelpStatus = {
    bi: "আমি ECAT-এর ক্লাস, ভর্তি, ফি, ব্যাচ, কেন্দ্র ও guidance সম্পর্কে সাহায্য করতে পারি। স্কুলের বিষয় বুঝতে বা প্রশ্ন সমাধান করতে Coaching WhatsApp-এ আমাদের teaching team-এর সঙ্গে যোগাযোগ করুন।",
    bn: "আমি ECAT-এর ক্লাস, ভর্তি, ফি, ব্যাচ, কেন্দ্র ও guidance সম্পর্কে সাহায্য করতে পারি। স্কুলের বিষয় বুঝতে বা প্রশ্ন সমাধান করতে Coaching WhatsApp-এ আমাদের teaching team-এর সঙ্গে যোগাযোগ করুন।",
    en: "I can help with ECAT classes, admission, fees, batches, centres and guidance. For a school subject explanation or question solution, contact our teaching team on Coaching WhatsApp.",
    hi: "मैं ECAT की कक्षाओं, प्रवेश, फीस, बैच, केंद्र और मार्गदर्शन में मदद कर सकता/सकती हूँ। किसी school subject को समझने या प्रश्न हल कराने के लिए हमारी teaching team से Coaching WhatsApp पर संपर्क करें।"
  };
  function updateLocalHelpStatus() {
    if (status) status.textContent = localHelpStatus[byId("helpLang")?.value || "bi"] || localHelpStatus.en;
  }

  if (!MITRA_READY) {
    updateLocalHelpStatus();
    byId("helpLang")?.addEventListener("change", updateLocalHelpStatus);
    return; // Keep the honest website-help FAQ available until the secure AI Worker and Turnstile are configured.
  }

  let busy = false;
  let warningCount = 0;
  let disabledForMisuse = false;

  const warnings = {
    bi: "OFFICIAL WARNING: এটি একটি শিক্ষামূলক প্ল্যাটফর্ম। অশালীন, অপমানজনক, হুমকিমূলক বা বৈষম্যমূলক ভাষা গ্রহণযোগ্য নয়। এই বার্তার উত্তর দেওয়া হবে না। অনুগ্রহ করে ভদ্রভাবে কথা বলুন এবং পড়াশোনা-সংক্রান্ত প্রশ্ন করুন। বারবার অপব্যবহার করলে এই চ্যাট বন্ধ করা হতে পারে।",
    bn: "OFFICIAL WARNING: এটি একটি শিক্ষামূলক প্ল্যাটফর্ম। অশালীন, অপমানজনক, হুমকিমূলক বা বৈষম্যমূলক ভাষা গ্রহণযোগ্য নয়। এই বার্তার উত্তর দেওয়া হবে না। অনুগ্রহ করে ভদ্রভাবে কথা বলুন এবং পড়াশোনা-সংক্রান্ত প্রশ্ন করুন। বারবার অপব্যবহার করলে এই চ্যাট বন্ধ করা হতে পারে।",
    en: "OFFICIAL WARNING: This is an educational learning platform. Abusive, obscene, threatening or discriminatory language is not acceptable. This message will not be answered. Please communicate respectfully and ask an academic or learning-related question. Repeated misuse may result in this chat being disabled.",
    hi: "आधिकारिक चेतावनी: यह एक शैक्षणिक मंच है। अपमानजनक, अश्लील, धमकी भरी या भेदभावपूर्ण भाषा स्वीकार्य नहीं है। इस संदेश का उत्तर नहीं दिया जाएगा। कृपया सम्मानपूर्वक बात करें और पढ़ाई से जुड़ा प्रश्न पूछें। बार-बार दुरुपयोग करने पर यह चैट बंद की जा सकती है।"
  };

  const abusivePattern = /\b(?:fuck|fucking|motherfucker|bitch|bastard|asshole|cunt|dickhead|slut|whore|nigger|faggot|madarchod|bhenchod|behenchod|chutiya|gaand|gandu|harami|randi|bhosd)\b|(?:চোদা|চুদ|খানকি|মাগি|বোকাচোদা|হারামজাদা)/i;

  function addTextMessage(text, className) {
    const p = document.createElement("p");
    p.className = className;
    p.textContent = text;
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  function currentLanguage() {
    return byId("helpLang")?.value || "bi";
  }

  function addBrandFooter() {
    const footer = document.createElement("div");
    footer.className = "mitra-brand-footer";
    const strong = document.createElement("strong");
    strong.textContent = "ECAT · Student-first, not-for-profit learning mission";
    const line1 = document.createElement("span");
    line1.textContent = "Our aim is to be the best local coaching and guidance destination in Danrpur and Puinan.";
    const line2 = document.createElement("span");
    line2.textContent = "Fees are discussed after counselling. Students with genuine financial need, including those from financially weaker backgrounds, may receive free support after assessment.";
    footer.append(strong, line1, line2);
    log.append(footer);
    log.scrollTop = log.scrollHeight;
  }

  function addSources(sources, question) {
    const wrap = document.createElement("div");
    wrap.className = "mitra-sources";
    const heading = document.createElement("strong");
    heading.textContent = "Sources checked";
    wrap.append(heading);
    const valid = Array.isArray(sources) ? sources.filter(s => /^https:\/\//i.test(s.url || "")) : [];
    if (valid.length) {
      const list = document.createElement("ol");
      valid.slice(0, 5).forEach((source) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = source.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = source.title || "Open source";
        li.append(a);
        list.append(li);
      });
      wrap.append(list);
    } else {
      const note = document.createElement("span");
      note.textContent = "No live web sources were returned for this answer.";
      wrap.append(note);
    }
    const google = document.createElement("a");
    const safeSearchText = String(question || "").replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]").replace(/(?<![\d.])(?:\+?91[\s.-]?)?[6-9]\d{4}[\s.-]?\d{5}(?!\d|\.\d)/g, "[phone number]").slice(0, 1200);
    google.href = "https://www.google.com/search?q=" + encodeURIComponent(safeSearchText);
    google.target = "_blank";
    google.rel = "noopener noreferrer";
    google.className = "mitra-google-search";
    google.textContent = "Search this topic on Google ↗";
    wrap.append(google);
    log.append(wrap);
    log.scrollTop = log.scrollHeight;
  }

  let turnstileLoadPromise = null;
  let turnstileWidgetId = null;
  let turnstileToken = "";

  function loadTurnstileApi() {
    if (window.turnstile?.render) return Promise.resolve(window.turnstile);
    if (turnstileLoadPromise) return turnstileLoadPromise;

    turnstileLoadPromise = new Promise((resolve, reject) => {
      const apiPrefix = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      let script = [...document.scripts].find((item) => item.src.startsWith(apiPrefix));

      const ready = () => {
        if (window.turnstile?.ready) {
          window.turnstile.ready(() => resolve(window.turnstile));
        } else if (window.turnstile?.render) {
          resolve(window.turnstile);
        } else {
          turnstileLoadPromise = null;
          reject(new Error("Cloudflare security verification did not finish loading. Please refresh and try again."));
        }
      };
      const failed = () => {
        turnstileLoadPromise = null;
        reject(new Error("Security verification could not load. Check your connection and refresh the page."));
      };

      if (script) {
        script.addEventListener("load", ready, { once: true });
        script.addEventListener("error", failed, { once: true });
        if (window.turnstile?.render) ready();
      } else {
        script = document.createElement("script");
        script.src = apiPrefix + "?render=explicit";
        script.defer = true;
        script.async = true;
        script.onload = ready;
        script.onerror = failed;
        document.head.append(script);
      }
    });
    return turnstileLoadPromise;
  }

  async function ensureTurnstileWidget() {
    if (!TURNSTILE_SITE_KEY) {
      throw new Error("Mitra security verification is not configured yet. Please contact the ECAT administrator.");
    }
    const container = byId("mitra-turnstile");
    if (!container) throw new Error("Security verification container is missing.");
    if (turnstileWidgetId !== null) return;

    const api = await loadTurnstileApi();
    await new Promise((resolve, reject) => {
      const renderWidget = () => {
        if (turnstileWidgetId !== null) {
          resolve();
          return;
        }
        try {
          turnstileWidgetId = api.render(container, {
            sitekey: TURNSTILE_SITE_KEY,
            action: "mitra-chat",
            appearance: "always",
            size: "flexible",
            retry: "auto",
            "retry-interval": 8000,
            callback: (token) => {
              turnstileToken = token;
              if (status) status.textContent = "Security verification complete. Press Send again to submit your question.";
            },
            "error-callback": (errorCode) => {
              turnstileToken = "";
              const code = errorCode ? " (Cloudflare code " + String(errorCode).slice(0, 32) + ")" : "";
              if (status) status.textContent = "Cloudflare could not complete the security check" + code + ". It will retry automatically; check your connection or try a normal browser.";
              console.warn("ECAT Mitra Turnstile error:", errorCode || "unknown");
              return false;
            },
            "expired-callback": () => {
              turnstileToken = "";
              if (status) status.textContent = "Security verification expired. Please complete the check again.";
            },
            "timeout-callback": () => {
              turnstileToken = "";
              if (status) status.textContent = "The security check timed out. Please try the checkbox again.";
            }
          });
          if (turnstileWidgetId === undefined || turnstileWidgetId === null) {
            throw new Error("Cloudflare did not create the security widget.");
          }
          resolve();
        } catch (error) {
          reject(error?.message ? error : new Error("Security verification could not start. Please refresh and try again."));
        }
      };
      if (typeof api.ready === "function") api.ready(renderWidget);
      else renderWidget();
    });
  }

  async function getTurnstileToken() {
    await ensureTurnstileWidget();
    if (!turnstileToken && window.turnstile && turnstileWidgetId !== null) {
      try {
        turnstileToken = window.turnstile.getResponse(turnstileWidgetId) || "";
      } catch (_) {
        // The success callback remains the fallback source for the completed token.
      }
    }
    return turnstileToken;
  }

  function warmTurnstileOnOpen() {
    if (byId("chat")?.hidden) return;
    ensureTurnstileWidget().catch((error) => {
      if (status) status.textContent = error?.message || "Security verification is unavailable. Please refresh and try again.";
    });
  }
  ["ab", "barMitraOpen", "methodMitraOpen"].forEach((id) => {
    byId(id)?.addEventListener("click", warmTurnstileOnOpen);
  });

  function resetTurnstileToken() {
    turnstileToken = "";
    if (window.turnstile && turnstileWidgetId !== null) {
      try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
    }
  }
  function contextValue(id, fallback) {
    return byId(id)?.value || fallback;
  }

  function getHistory() {
    return [...log.querySelectorAll("p.me, p.bot-message")]
      .slice(-8)
      .map((p) => ({
        role: p.classList.contains("me") ? "user" : "assistant",
        content: (p.textContent || "").slice(0, 900)
      }));
  }

  let lastAskAt = 0;
  async function ask(question) {
    const value = String(question || "").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
    if (!value || busy || disabledForMisuse) return;
    if (value.length < 2 || value.length > 300) {
      addTextMessage("Please keep each question under 300 characters. You can send a follow-up question separately.", "bot-message");
      return;
    }

    const now = Date.now();
    if (now - lastAskAt < 1500) {
      if (status) status.textContent = "Please wait a moment before sending another question.";
      return;
    }

    if (abusivePattern.test(value)) {
      lastAskAt = now;
      addTextMessage(value, "me");
      input.value = "";
      warningCount += 1;
      addTextMessage(warnings[currentLanguage()] || warnings.en, "bot-message");
      if (warningCount >= 3) {
        disabledForMisuse = true;
        input.disabled = true;
        form.querySelector("button[type='submit']")?.setAttribute("disabled", "disabled");
        if (status) status.textContent = "Chat disabled after repeated misuse. Please contact ECAT respectfully for academic support.";
      }
      return;
    }

    busy = true;
    const sendButton = form.querySelector("button[type='submit']");
    if (sendButton) {
      sendButton.disabled = true;
      sendButton.textContent = "Checking…";
    }

    let securityToken = "";
    try {
      securityToken = await getTurnstileToken();
    } catch (error) {
      if (status) status.textContent = error?.message || "Security verification is unavailable. Please refresh and try again.";
      busy = false;
      if (sendButton) {
        sendButton.disabled = disabledForMisuse;
        sendButton.textContent = "Send";
      }
      return;
    }

    if (!securityToken) {
      input.value = value;
      const localResult = typeof window.ECAT_MITRA_LOCAL_FALLBACK === "function"
        ? window.ECAT_MITRA_LOCAL_FALLBACK(value)
        : "unavailable";
      if (status) status.textContent = localResult === "faq"
        ? "A saved ECAT quick answer is shown below. The live AI was not contacted because security verification is incomplete."
        : localResult === "handoff"
          ? "Mitra has shown the available ECAT guidance below. The live AI was not contacted because security verification is incomplete."
          : "Your question has not been sent to live AI because security verification is incomplete. Please complete the check above and press Send again.";
      busy = false;
      if (sendButton) {
        sendButton.disabled = disabledForMisuse;
        sendButton.textContent = "Send";
      }
      return;
    }

    lastAskAt = Date.now();
    addTextMessage(value, "me");
    input.value = "";

    const history = getHistory().slice(0, -1);
    const payload = {
      question: value,
      language: currentLanguage(),
      board: contextValue("mitraBoard", "Not selected"),
      classLevel: contextValue("mitraClass", "Not selected"),
      subject: contextValue("mitraSubject", "General"),
      history,
      turnstileToken: securityToken
    };

    if (sendButton) sendButton.textContent = "Please wait…";
    if (status) status.textContent = "Mitra is preparing your answer…";
    const pending = addTextMessage("Checking your question and preparing an answer…", "bot-message mitra-pending");
    let tokenSubmitted = false;

    try {
      tokenSubmitted = true;
      const response = await fetch(MITRA_API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(45_000)
      });
      const data = await response.json().catch(() => ({}));
      pending.remove();

      if (!response.ok || !data.answer) throw new Error(data.error || "Mitra could not complete this request.");

      addTextMessage(data.answer, "bot-message mitra-ai-answer");
      if (!data.moderated) {
        addSources(data.sources || [], value);
        addBrandFooter();
      }
      if (status) {
        status.textContent = data.searched
          ? "Answer prepared with live web sources. Open the references for important exam or official information."
          : "Answer prepared, but live web sources were unavailable this time.";
      }
      if (byId("speakReplies")?.checked && "speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(data.answer);
        const lang = currentLanguage();
        utterance.lang = lang === "hi" ? "hi-IN" : lang === "en" ? "en-IN" : "bn-IN";
        utterance.rate = 0.95;
        speechSynthesis.cancel();
        speechSynthesis.speak(utterance);
      }
    } catch (error) {
      pending.remove();
      addTextMessage((error?.message || "Mitra is temporarily unavailable.") + " You can still use the Google Search link below.", "bot-message");
      addSources([], value);
      if (status) status.textContent = error?.name === "TimeoutError" || error?.name === "AbortError"
        ? "Mitra took too long to respond. Please try again."
        : "Mitra could not complete this request. Please try again. The live AI request was attempted only after security verification.";
    } finally {
      if (tokenSubmitted) resetTurnstileToken();
      busy = false;
      if (sendButton) {
        sendButton.disabled = disabledForMisuse;
        sendButton.textContent = "Send";
      }
      if (!disabledForMisuse) input.focus();
    }
  }

  // The remote AI bridge is attached only after both endpoint and Turnstile key are configured.
  // Until then, ECAT's local, pre-written help in ecat-core.js remains fully functional.
  if (MITRA_READY) {
    document.addEventListener("submit", (event) => {
      if (event.target !== form) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      ask(input.value);
    }, true);

    document.addEventListener("click", (event) => {
      const button = event.target.closest("#q button");
      if (!button) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      ask(button.textContent || "");
    }, true);
  }

  if (status) status.textContent = MITRA_READY
    ? "Mitra AI Information Assistant is connected. Ask about ECAT classes, boards, centres, admission, fees or contact details."
    : (localHelpStatus[byId("helpLang")?.value || "bi"] || localHelpStatus.en);
})();