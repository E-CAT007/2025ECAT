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
  async function getTurnstileToken() {
    if (!TURNSTILE_SITE_KEY) throw new Error("Mitra security verification is not configured yet. Please contact the ECAT administrator.");
    if (!window.turnstile) {
      if (!turnstileLoadPromise) {
        turnstileLoadPromise = new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
          script.async = true;
          script.defer = true;
          script.onload = resolve;
          script.onerror = () => reject(new Error("Security verification could not load."));
          document.head.append(script);
        });
      }
      await turnstileLoadPromise;
    }
    if (!window.turnstile) throw new Error("Security verification is unavailable.");
    const container = byId("mitra-turnstile");
    if (!container) throw new Error("Security verification container is missing.");
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Security verification timed out. Please try again.")), 20000);
      const options = {
        sitekey: TURNSTILE_SITE_KEY,
        action: "mitra-chat",
        execution: "execute",
        appearance: "interaction-only",
        callback: (token) => { clearTimeout(timeout); resolve(token); },
        "error-callback": () => { clearTimeout(timeout); reject(new Error("Security verification failed. Please try again.")); },
        "expired-callback": () => { clearTimeout(timeout); reject(new Error("Security check expired. Please send your question again."); }
      };
      try {
        if (turnstileWidgetId === null) turnstileWidgetId = window.turnstile.render(container, options);
        else window.turnstile.reset(turnstileWidgetId);
        window.turnstile.execute(turnstileWidgetId);
      } catch (_) { clearTimeout(timeout); reject(new Error("Security verification could not start.")); }
    });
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
    lastAskAt = now;

    addTextMessage(value, "me");
    input.value = "";

    if (abusivePattern.test(value)) {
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

    const history = getHistory().slice(0, -1);
    const payload = {
      question: value,
      language: currentLanguage(),
      board: contextValue("mitraBoard", "Not selected"),
      classLevel: contextValue("mitraClass", "Not selected"),
      subject: contextValue("mitraSubject", "General"),
      history
    };

    busy = true;
    const sendButton = form.querySelector("button[type='submit']");
    if (sendButton) {
      sendButton.disabled = true;
      sendButton.textContent = "Please wait…";
    }
    if (status) status.textContent = "Mitra is searching learning sources and preparing a clear answer…";
    const pending = addTextMessage("Searching reliable learning sources and preparing your answer…", "bot-message mitra-pending");

    try {
      payload.turnstileToken = await getTurnstileToken();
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
      if (status) status.textContent = "The AI service is temporarily unavailable. Please try again later.";
    } finally {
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
