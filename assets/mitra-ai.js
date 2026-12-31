/* ECAT MITRA — AI Website Information Assistant front-end bridge.
   The Worker endpoint is public; all provider API keys stay in Cloudflare Secrets. */
(() => {
  "use strict";

  // The Worker endpoint is filled automatically by the deployment workflow.
  // Turnstile site keys are public by design; never put the secret key here.
  const MITRA_API_ENDPOINT = "https://ecat-mitra-api.ecat007.workers.dev/chat";
  const MITRA_FALLBACK_ENDPOINT = "https://ecat-mitra.ecat007.workers.dev/chat";
  const TURNSTILE_SITE_KEY = "0x4AAAAAAHJy_-0XXud3UH73";
  const MITRA_REQUEST_TIMEOUT_MS = 35_000;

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
  const advancedRow = byId("mitra-advanced-row");
  const advancedToggle = byId("mitra-advanced-toggle");
  const modeHelp = byId("mitra-mode-help");
  const modeNote = byId("mitra-note");
  const topics = byId("q");
  const topicsToggle = byId("mitra-topics-toggle");
  let advancedModeEnabled = false;
  let activeCopyLanguage = byId("siteLanguage")?.value || "bi";

  const modeCopy = {
    bi: {
      offHint: "Instant ECAT guide active — subject help-এর জন্য Advanced AI On করুন।",
      onHint: "Advanced AI চালু আছে — ECAT teaching team-এর পাশাপাশি quick study guidance পাবেন।",
      offNote: "Mitra-তে ECAT-এর ক্লাস, ভর্তি, ফি, ব্যাচ ও কেন্দ্রের instant তথ্য পান। School subject-এর doubt হলে Coaching WhatsApp 8101375578-এ শিক্ষকদের সঙ্গে কথা বলুন।",
      onNote: "Advanced AI, ECAT teaching team-এর পাশাপাশি quick study guidance দেয়। Chat-এ ব্যক্তিগত তথ্য শেয়ার করবেন না।",
      showTopics: "Show topics",
      hideTopics: "Hide topics"
    },
    bn: {
      offHint: "ECAT-এর তাৎক্ষণিক তথ্য চালু — বিষয়ভিত্তিক সাহায্যের জন্য Advanced AI চালু করুন।",
      onHint: "Advanced AI চালু — ECAT-এর শিক্ষক দলের পাশাপাশি দ্রুত পড়াশোনার সহায়তা পাবেন।",
      offNote: "Mitra-তে ECAT-এর ক্লাস, ভর্তি, ফি, ব্যাচ ও কেন্দ্রের তাৎক্ষণিক তথ্য পান। স্কুলের বিষয় নিয়ে প্রশ্ন থাকলে Coaching WhatsApp 8101375578-এ শিক্ষকদের সঙ্গে কথা বলুন।",
      onNote: "Advanced AI, ECAT-এর শিক্ষক দলের পাশাপাশি দ্রুত পড়াশোনার সহায়তা দেয়। চ্যাটে ব্যক্তিগত তথ্য শেয়ার করবেন না।",
      showTopics: "বিষয় দেখুন",
      hideTopics: "বিষয় লুকান"
    },
    en: {
      offHint: "Instant ECAT guide active — turn on Advanced AI for subject help.",
      onHint: "Advanced AI is on — quick study guidance is available alongside ECAT’s teaching team.",
      offNote: "Mitra shares instant ECAT information. For subject doubts, contact our teachers on WhatsApp: 8101375578.",
      onNote: "Advanced AI provides quick study guidance alongside ECAT’s teaching team. Please keep private personal details out of chat.",
      showTopics: "Show topics",
      hideTopics: "Hide topics"
    },
    hi: {
      offHint: "ECAT की तुरंत जानकारी उपलब्ध — विषयों में मदद के लिए Advanced AI चालू करें।",
      onHint: "Advanced AI चालू है — ECAT की teaching team के साथ त्वरित पढ़ाई मार्गदर्शन भी उपलब्ध है।",
      offNote: "Mitra ECAT की कक्षाओं, प्रवेश, फीस, बैच और केंद्रों की तुरंत जानकारी देता है। विषय संबंधी प्रश्नों के लिए WhatsApp 8101375578 पर शिक्षकों से संपर्क करें।",
      onNote: "Advanced AI, ECAT की teaching team के साथ त्वरित पढ़ाई मार्गदर्शन देता है। चैट में निजी व्यक्तिगत जानकारी साझा न करें।",
      showTopics: "विषय दिखाएँ",
      hideTopics: "विषय छिपाएँ"
    }
  };

  function currentCopy() {
    return modeCopy[activeCopyLanguage] || modeCopy.bi;
  }

  function updateModeInterface(announce = false) {
    const copy = currentCopy();
    if (advancedToggle) {
      advancedToggle.setAttribute("aria-pressed", advancedModeEnabled ? "true" : "false");
      advancedToggle.textContent = advancedModeEnabled ? "Advanced AI: On" : "Advanced AI: Off";
    }
    if (modeHelp) modeHelp.textContent = advancedModeEnabled ? copy.onHint : copy.offHint;
    if (modeNote) modeNote.textContent = advancedModeEnabled ? copy.onNote : copy.offNote;
    if (topicsToggle && !topicsToggle.hidden) {
      topicsToggle.textContent = topics?.hidden ? copy.showTopics : copy.hideTopics;
    }
    if (announce && status) status.textContent = advancedModeEnabled ? copy.onHint : copy.offHint;
  }

  function collapseTopicsAfterFirstMessage() {
    if (!topics || !topicsToggle) return;
    topics.hidden = true;
    topicsToggle.hidden = false;
    topicsToggle.setAttribute("aria-expanded", "false");
    topicsToggle.textContent = currentCopy().showTopics;
  }

  topicsToggle?.addEventListener("click", () => {
    if (!topics) return;
    const expanded = topicsToggle.getAttribute("aria-expanded") === "true";
    const show = !expanded;
    topics.hidden = !show;
    topicsToggle.setAttribute("aria-expanded", show ? "true" : "false");
    topicsToggle.textContent = show ? currentCopy().hideTopics : currentCopy().showTopics;
  });

  if (advancedRow) advancedRow.hidden = !MITRA_READY;
  if (advancedToggle) {
    advancedToggle.setAttribute("aria-pressed", "false");
    advancedToggle.textContent = "Advanced AI: Off";
    advancedToggle.addEventListener("click", () => {
      advancedModeEnabled = !advancedModeEnabled;
      updateModeInterface(true);
      if (advancedModeEnabled) preloadTurnstileForAdvancedMode();
    });
  }
  updateModeInterface(false);

  document.addEventListener("change", event => {
    const target = event.target;
    if (target?.id === "helpLang" || target?.id === "siteLanguage") {
      if (["bi", "bn", "en", "hi"].includes(target.value)) activeCopyLanguage = target.value;
      updateModeInterface(false);
    }
  });

  input.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (event.shiftKey) return;
    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });

  const localHelpStatus = {
    bi: "আমি ECAT-এর ক্লাস, ভর্তি, ফি, ব্যাচ, কেন্দ্র ও guidance সম্পর্কে সাহায্য করতে পারি। স্কুলের বিষয় বুঝতে বা প্রশ্ন সমাধান করতে Coaching WhatsApp-এ আমাদের teaching team-এর সঙ্গে যোগাযোগ করুন।",
    bn: "আমি ECAT-এর ক্লাস, ভর্তি, ফি, ব্যাচ, কেন্দ্র ও guidance সম্পর্কে সাহায্য করতে পারি। স্কুলের বিষয় বুঝতে বা প্রশ্ন সমাধান করতে Coaching WhatsApp-এ আমাদের teaching team-এর সঙ্গে যোগাযোগ করুন।",
    en: "I can help with ECAT classes, admission, fees, batches, centres and guidance. For a school subject explanation or question solution, contact our teaching team on Coaching WhatsApp.",
    hi: "मैं ECAT की कक्षाओं, प्रवेश, फीस, बैच, केंद्र और मार्गदर्शन में मदद कर सकता/सकती हूँ। किसी school subject को समझने या प्रश्न हल कराने के लिए हमारी teaching team से Coaching WhatsApp पर संपर्क करें।"
  };
  function updateLocalHelpStatus() {
    if (status) status.textContent = localHelpStatus[byId("helpLang")?.value || "bi"] || localHelpStatus.en;
  }


  // Optional public Worker URL only; Azure credentials remain in Worker Secrets.
  // Leave window.MITRA_TTS_URL unset to keep zero-key browser speech as the default.
  const MITRA_TTS_URL = typeof window.MITRA_TTS_URL === "string" ? window.MITRA_TTS_URL.trim() : "";
  const speakRepliesControl = byId("speakReplies");
  const voiceStatus = byId("mitra-voice-status");
  let cachedSpeechVoices = [];
  let activeSpeechButton = null;
  let activeSpeechAudio = null;
  let activeSpeechObjectUrl = "";
  let speechSession = 0;
  const speechSynthesisApi = "speechSynthesis" in window ? window.speechSynthesis : null;

  function cleanMitraText(rawText) {
    return String(rawText ?? "")
      .replace(/\r\n?/g, "\n")
      .replace(/<[^>\n]*>/g, " ")
      .replace(/\[([^\]]+)\]\((?:https?:\/\/|mailto:)[^)]+\)/gi, "$1")
      .split("\n")
      .map((line) => {
        if (/^\s*(?:\*\s*){3,}$/.test(line)) return "";
        return line
          .replace(/^\s{0,3}#{1,6}\s*/, "")
          .replace(/^\s*(?:[-+*]\s+|\d+[.)]\s*)/, "")
          .replace(/\*\*/g, "")
          .replace(/[*#_\x60~|]/g, " ")
          .replace(/[ \t]+/g, " ")
          .trim();
      })
      .filter(Boolean)
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function formatMitraMessage(el, rawText) {
    if (!el || typeof el.replaceChildren !== "function") return "";
    const plain = cleanMitraText(rawText);
    el.replaceChildren();
    plain.split("\n").forEach((line, index) => {
      if (index) el.append(document.createElement("br"));
      const span = document.createElement("span");
      span.textContent = line;
      el.append(span);
    });
    return plain;
  }

  function toSpeechText(rawText) {
    return cleanMitraText(rawText)
      .replace(/\b(?:https?|ftp):\/\/\S+/gi, " ")
      .replace(/\bwww\.\S+/gi, " ")
      .replace(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/gi, " ")
      .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, " ")
      .replace(/(?<!\d)(?:\+?91[\s().-]*)?([6-9](?:[\s().-]*\d){9})(?!\d)/g, (_match, digits) => digits.replace(/\D/g, "").split("").join(" "))
      .replace(/\s*\/\s*/g, " or ")
      .replace(/&amp;/gi, " and ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&gt;/gi, " greater than ")
      .replace(/&lt;/gi, " less than ")
      .replace(/&quot;|&apos;|&#39;/gi, " ")
      .replace(/[\u200D\uFE0E\uFE0F]/g, " ")
      .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}]/gu, " ")
      .replace(/[\u2190-\u21FF\u27F0-\u27FF\u2900-\u297F\u2B00-\u2BFF]/gu, " ")
      .replace(/[\[\]{}()<>]/g, " ")
      .replace(/[*#_\x60~|]/g, " ")
      .replace(/[\r\n]+/g, ". ")
      .replace(/\s+([,.;:!?])/g, "$1")
      .replace(/([.!?])(?:\s*[.!?])+/g, "$1")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function speechLanguage(script, fallback = "bi") {
    if (script === "bn") return "bn-IN";
    if (script === "hi") return "hi-IN";
    if (script === "en") return "en-IN";
    return fallback === "hi" ? "hi-IN" : fallback === "en" ? "en-IN" : "bn-IN";
  }

  function splitSpeechRuns(rawText, fallbackLanguage = "bi") {
    const plain = toSpeechText(rawText);
    const runs = [];
    let script = "";
    let buffer = "";
    const detectScript = (character) => {
      if (/[\u0980-\u09FF]/u.test(character)) return "bn";
      if (/[\u0900-\u097F]/u.test(character)) return "hi";
      if (/[A-Za-z\u00C0-\u024F]/u.test(character)) return "en";
      return "";
    };
    const pushRun = () => {
      const text = buffer.trim();
      if (text) runs.push({ text, lang: speechLanguage(script, fallbackLanguage) });
      buffer = "";
    };

    for (const character of [...plain]) {
      const nextScript = detectScript(character);
      if (nextScript && script && nextScript !== script) {
        pushRun();
        script = nextScript;
      } else if (nextScript && !script) {
        script = nextScript;
      }
      buffer += character;
    }
    pushRun();

    const merged = [];
    for (const run of runs) {
      if (!/[\p{L}\p{N}]/u.test(run.text)) {
        if (merged.length) merged[merged.length - 1].text += run.text;
        else if (runs.length > 1) runs[1].text = run.text + runs[1].text;
        continue;
      }
      merged.push(run);
    }
    return merged;
  }

  function chooseSpeechVoice(language, voices = cachedSpeechVoices) {
    const target = String(language || "bn-IN").toLowerCase();
    const prefix = target.split("-")[0];
    let best = null;
    let bestScore = -Infinity;
    for (const voice of Array.isArray(voices) ? voices : []) {
      const voiceLanguage = String(voice.lang || "").toLowerCase();
      const name = String(voice.name || "");
      const lowerName = name.toLowerCase();
      let score = voiceLanguage === target ? 120 : voiceLanguage.startsWith(prefix + "-") ? 88 : -40;
      if (voiceLanguage !== prefix && !voiceLanguage.startsWith(prefix + "-")) continue;
      if (/online\s*\(\s*natural\s*\)/i.test(name)) score += 65;
      if (/natural/i.test(name)) score += 48;
      if (/neural/i.test(name)) score += 48;
      if (/wavenet/i.test(name)) score += 42;
      if (/google/i.test(name)) score += 28;
      if (voice.default) score += 3;
      if (/compact|robot|robotic|novelty|cartoon|whisper|espeak|festival|test voice/i.test(lowerName)) score -= 90;
      if (score > bestScore) {
        best = voice;
        bestScore = score;
      }
    }
    return bestScore >= 0 ? best : null;
  }

  function refreshSpeechVoices() {
    try { cachedSpeechVoices = speechSynthesisApi?.getVoices?.() || []; }
    catch (_) { cachedSpeechVoices = []; }
    return cachedSpeechVoices;
  }

  function setVoiceStatus(message) {
    if (voiceStatus) voiceStatus.textContent = message || "";
  }

  function resetSpeechButton() {
    if (activeSpeechButton) {
      activeSpeechButton.textContent = "Listen";
      activeSpeechButton.setAttribute("aria-pressed", "false");
    }
    activeSpeechButton = null;
  }

  function releaseServerAudio() {
    if (activeSpeechAudio) {
      try {
        activeSpeechAudio.pause();
        activeSpeechAudio.removeAttribute("src");
        activeSpeechAudio.load();
      } catch (_) {}
    }
    activeSpeechAudio = null;
    if (activeSpeechObjectUrl) {
      try { URL.revokeObjectURL(activeSpeechObjectUrl); } catch (_) {}
    }
    activeSpeechObjectUrl = "";
  }

  function stopMitraSpeech() {
    speechSession += 1;
    try { speechSynthesisApi?.cancel(); } catch (_) {}
    releaseServerAudio();
    resetSpeechButton();
    setVoiceStatus("");
  }

  function finishMitraSpeech(session, clearStatus = true) {
    if (session !== speechSession) return;
    releaseServerAudio();
    resetSpeechButton();
    if (clearStatus) setVoiceStatus("");
  }

  async function tryServerStudioSpeech(text, language, session) {
    const languageKey = String(language || "").toLowerCase();
    const studioLanguage = ({
      bn: "bn-IN", "bn-in": "bn-IN",
      en: "en-IN", "en-in": "en-IN",
      hi: "hi-IN", "hi-in": "hi-IN"
    })[languageKey] || "";
    // Bilingual replies stay on script-aware browser voices rather than one server voice.
    if (!MITRA_TTS_URL || !/^https:\/\//i.test(MITRA_TTS_URL) || !studioLanguage) return false;
    try {
      const response = await fetch(MITRA_TTS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: studioLanguage }),
        signal: AbortSignal.timeout(8000)
      });
      if (session !== speechSession) return true;
      if (response.status === 429) {
        setVoiceStatus("Studio voice is busy. Using your browser voice instead.");
        return false;
      }
      if (!response.ok || !/^audio\//i.test(response.headers.get("content-type") || "")) return false;
      const blob = await response.blob();
      if (session !== speechSession || !blob.size) return session !== speechSession;
      activeSpeechObjectUrl = URL.createObjectURL(blob);
      const audio = new Audio(activeSpeechObjectUrl);
      activeSpeechAudio = audio;
      return await new Promise((resolve) => {
        let settled = false;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          if (!ok) releaseServerAudio();
          resolve(ok);
        };
        audio.addEventListener("ended", () => finish(true), { once: true });
        audio.addEventListener("error", () => finish(false), { once: true });
        Promise.resolve(audio.play()).catch(() => finish(false));
      });
    } catch (_) {
      return false;
    }
  }

  function speakBrowserRuns(runs, session) {
    if (!speechSynthesisApi || typeof window.SpeechSynthesisUtterance !== "function") return Promise.resolve(false);
    return new Promise((resolve) => {
      let index = 0;
      let settled = false;
      const finish = (success) => {
        if (settled) return;
        settled = true;
        resolve(success);
      };
      const next = () => {
        if (session !== speechSession) return finish(false);
        if (index >= runs.length) return finish(true);
        const run = runs[index++];
        try {
          const utterance = new window.SpeechSynthesisUtterance(run.text);
          utterance.lang = run.lang;
          utterance.rate = 0.92;
          utterance.pitch = 0.98;
          utterance.volume = 1.0;
          const voice = chooseSpeechVoice(run.lang);
          if (voice) utterance.voice = voice;
          utterance.onend = next;
          utterance.onerror = () => {
            try { speechSynthesisApi.cancel(); } catch (_) {}
            finish(false);
          };
          speechSynthesisApi.speak(utterance);
        } catch (_) {
          finish(false);
        }
      };
      next();
    });
  }

  async function speakMitraText(rawText, language = "bi", button = null) {
    const plain = toSpeechText(rawText);
    if (!plain) {
      setVoiceStatus("There is no readable text in this reply.");
      return false;
    }
    stopMitraSpeech();
    const session = speechSession;
    if (button) {
      activeSpeechButton = button;
      button.textContent = "Stop";
      button.setAttribute("aria-pressed", "true");
    }
    const studioPlayed = await tryServerStudioSpeech(plain, language, session);
    if (session !== speechSession) return false;
    if (studioPlayed) {
      finishMitraSpeech(session);
      return true;
    }
    if (!speechSynthesisApi || typeof window.SpeechSynthesisUtterance !== "function") {
      setVoiceStatus("Voice playback is not available in this browser. You can still read the reply.");
      finishMitraSpeech(session, false);
      return false;
    }
    refreshSpeechVoices();
    if (!cachedSpeechVoices.length) {
      setVoiceStatus("Voice playback is not ready in this browser. You can still read the reply.");
      finishMitraSpeech(session, false);
      return false;
    }
    const runs = splitSpeechRuns(plain, language);
    const spoken = await speakBrowserRuns(runs, session);
    if (session === speechSession) {
      if (!spoken) setVoiceStatus("Voice playback stopped or could not start. You can still read the reply.");
      finishMitraSpeech(session, spoken);
    }
    return spoken;
  }

  function attachMitraListenButtons() {
    if (!log) return;
    log.querySelectorAll("p.bot-message:not(.mitra-pending)").forEach((message) => {
      if (message.dataset.mitraFormatted !== "true") {
        const raw = message.dataset.mitraRawText ?? message.textContent ?? "";
        message.dataset.mitraRawText = raw;
        formatMitraMessage(message, raw);
        message.dataset.mitraFormatted = "true";
      }
      if (message.querySelector(".mitra-listen-toggle")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "mitra-listen-toggle";
      button.textContent = "Listen";
      button.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-label", "Listen to this Mitra reply");
      message.append(document.createElement("br"), button);
    });
  }

  if (speechSynthesisApi) {
    refreshSpeechVoices();
    if (typeof speechSynthesisApi.addEventListener === "function") {
      speechSynthesisApi.addEventListener("voiceschanged", refreshSpeechVoices);
    } else {
      speechSynthesisApi.onvoiceschanged = refreshSpeechVoices;
    }
  }

  if (log) {
    attachMitraListenButtons();
    if (typeof MutationObserver === "function") {
      const messageObserver = new MutationObserver(attachMitraListenButtons);
      messageObserver.observe(log, { childList: true, subtree: true });
    }
    log.addEventListener("click", (event) => {
      const button = event.target?.closest?.(".mitra-listen-toggle");
      if (!button) return;
      const message = button.closest("p.bot-message");
      if (!message) return;
      if (button.getAttribute("aria-pressed") === "true") stopMitraSpeech();
      else void speakMitraText(message.dataset.mitraRawText || message.textContent || "", byId("helpLang")?.value || "bi", button);
    });
  }

  byId("voiceStop")?.addEventListener("click", stopMitraSpeech);
  const chatPanelForVoice = byId("chat");
  if (chatPanelForVoice && typeof MutationObserver === "function") {
    new MutationObserver(() => {
      if (chatPanelForVoice.hidden) stopMitraSpeech();
    }).observe(chatPanelForVoice, { attributes: true, attributeFilter: ["hidden"] });
  }

  window.ECATMitraVoice = Object.freeze({
    cleanMitraText,
    formatMitraMessage,
    toSpeechText,
    splitSpeechRuns,
    chooseSpeechVoice,
    speak: speakMitraText,
    stop: stopMitraSpeech
  });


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
    p.dataset.mitraRawText = String(text ?? "");
    formatMitraMessage(p, text);
    p.dataset.mitraFormatted = "true";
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
    const feePolicyByLanguage = {
      bi: "Fees are discussed after counselling. Students with genuine financial need may be considered for educational support after an individual assessment. / ফি নিয়ে counselling-এর পর আলোচনা করা হয়। প্রকৃত আর্থিক প্রয়োজন থাকলে ব্যক্তিগত মূল্যায়নের পর শিক্ষাসহায়তার জন্য বিবেচনা করা হতে পারে।",
      bn: "ফি নিয়ে পরামর্শের পর আলোচনা করা হয়। প্রকৃত আর্থিক প্রয়োজন থাকলে ব্যক্তিগত মূল্যায়নের পর শিক্ষাসহায়তার জন্য বিবেচনা করা হতে পারে।",
      en: "Fees are discussed only after counselling. Students with genuine financial need may be considered for educational support after an individual assessment.",
      hi: "फीस पर चर्चा केवल परामर्श के बाद होती है। वास्तविक आर्थिक आवश्यकता होने पर व्यक्तिगत मूल्यांकन के बाद शैक्षणिक सहायता के लिए विचार किया जा सकता है।"
    };
    line2.textContent = feePolicyByLanguage[currentLanguage()] || feePolicyByLanguage.en;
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
  let tokenWaiter = null;

  function setTurnstileRowVisible(visible) {
    const row = byId("mitra-turnstile-row");
    if (row) row.hidden = !visible;
  }

  function finishTokenWait(token) {
    if (!tokenWaiter) return;
    clearTimeout(tokenWaiter.timer);
    const resolve = tokenWaiter.resolve;
    tokenWaiter = null;
    resolve(token);
  }

  function loadTurnstileApi() {
    if (window.turnstile?.render) return Promise.resolve(window.turnstile);
    if (turnstileLoadPromise) return turnstileLoadPromise;

    const apiPrefix = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    const pending = new Promise((resolve, reject) => {
      let script = [...document.scripts].find((item) => item.src && item.src.startsWith(apiPrefix));
      let createdScript = false;
      let settled = false;
      let timer = null;

      const cleanup = () => {
        if (timer !== null) clearTimeout(timer);
        if (!script) return;
        script.removeEventListener("load", loaded);
        script.removeEventListener("error", failed);
        if (createdScript) {
          script.onload = null;
          script.onerror = null;
        }
      };
      const finish = (error, api) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (error) {
          if (script?.parentNode) script.parentNode.removeChild(script);
          reject(error);
        } else {
          resolve(api);
        }
      };
      const loaded = () => {
        const api = window.turnstile;
        if (!api || typeof api.render !== "function") {
          finish(new Error("Cloudflare verification loaded without its render API."));
          return;
        }
        finish(null, api);
      };
      const failed = () => {
        finish(new Error("Cloudflare verification could not load. Check your connection and try again."));
      };

      timer = setTimeout(
        () => finish(new Error("Cloudflare verification could not load within 10 seconds. Please try again.")),
        10000
      );

      if (script) {
        script.addEventListener("load", loaded, { once: true });
        script.addEventListener("error", failed, { once: true });
        if (window.turnstile?.render) loaded();
      } else {
        script = document.createElement("script");
        createdScript = true;
        script.src = apiPrefix + "?render=explicit";
        script.setAttribute("data-turnstile-api", "");
        script.onload = loaded;
        script.onerror = failed;
        document.head.append(script);
      }
    });

    turnstileLoadPromise = pending.catch((error) => {
      turnstileLoadPromise = null;
      throw error;
    });
    return turnstileLoadPromise;
  }

  // Load the explicit Turnstile API only after a visitor opts into Advanced AI.
  // The widget and interaction-only challenge remain deferred until an AI question is submitted.
  function preloadTurnstileForAdvancedMode() {
    if (!MITRA_READY || !advancedModeEnabled) return;
    void loadTurnstileApi().catch(() => {
      // The submit path retries the API load and reports a failure only if needed.
    });
  }

  async function ensureTurnstileWidget() {
    if (!TURNSTILE_SITE_KEY) throw new Error("Mitra security verification is not configured.");
    const container = byId("mitra-turnstile");
    if (!container) throw new Error("Mitra verification container is missing.");
    if (turnstileWidgetId !== null) return;

    const api = await loadTurnstileApi();
    if (!api || typeof api.render !== "function") {
      throw new Error("Cloudflare verification is unavailable. Please refresh and try again.");
    }
    try {
      turnstileWidgetId = api.render(container, {
        sitekey: TURNSTILE_SITE_KEY,
        action: "mitra-chat",
        execution: "render",
        appearance: "interaction-only",
        size: "flexible",
        retry: "auto",
        "retry-interval": 8000,
        "before-interactive-callback": () => {
          setTurnstileRowVisible(true);
          if (status) status.textContent = "Cloudflare needs a quick human check for this advanced question.";
        },
        "after-interactive-callback": () => {
          if (turnstileToken) setTurnstileRowVisible(false);
        },
        callback: (token) => {
          turnstileToken = token;
          setTurnstileRowVisible(false);
          finishTokenWait(token);
        },
        "error-callback": (errorCode) => {
          turnstileToken = "";
          const codeValue = errorCode ? " (Cloudflare code " + String(errorCode).slice(0, 32) + ")" : "";
          setTurnstileRowVisible(true);
          if (status) status.textContent = "Cloudflare could not complete verification" + codeValue + ". Retrying automatically.";
          console.warn("ECAT Mitra Turnstile error:", errorCode || "unknown");
          return false;
        },
        "expired-callback": () => {
          turnstileToken = "";
          if (status) status.textContent = "The verification expired. Mitra will request a fresh token for the next attempt.";
        },
        "timeout-callback": () => {
          turnstileToken = "";
          setTurnstileRowVisible(true);
          if (status) status.textContent = "Cloudflare needs you to finish the human check shown above.";
        }
      });
      if (turnstileWidgetId === undefined || turnstileWidgetId === null) {
        turnstileWidgetId = null;
        throw new Error("Cloudflare did not create the verification widget.");
      }
    } catch (error) {
      turnstileWidgetId = null;
      throw error?.message ? error : new Error("Cloudflare verification could not start.");
    }
  }

  function waitForTurnstileToken(timeoutMs = 45000) {
    if (turnstileToken) return Promise.resolve(turnstileToken);
    if (tokenWaiter) return tokenWaiter.promise;

    let resolveWait;
    const promise = new Promise((resolve) => { resolveWait = resolve; });
    const timer = setTimeout(() => {
      tokenWaiter = null;
      setTurnstileRowVisible(true);
      resolveWait("");
    }, timeoutMs);
    tokenWaiter = { promise, resolve: resolveWait, timer };
    return promise;
  }

  async function getTurnstileToken(refresh = false) {
    await ensureTurnstileWidget();
    if (refresh) {
      turnstileToken = "";
      const waiting = waitForTurnstileToken();
      try { window.turnstile.reset(turnstileWidgetId); } catch (_) {}
      return waiting;
    }
    if (!turnstileToken && window.turnstile && turnstileWidgetId !== null) {
      try { turnstileToken = window.turnstile.getResponse(turnstileWidgetId) || ""; } catch (_) {}
    }
    if (turnstileToken) return turnstileToken;
    return waitForTurnstileToken();
  }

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

  function addWhatsAppHandoff() {
    const wrap = document.createElement("div");
    wrap.className = "mitra-handoff";
    const link = document.createElement("a");
    link.href = "https://wa.me/918101375578?text=" + encodeURIComponent("Hello ECAT, I need help with a question from the ECAT website. Please guide me.");
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Continue with ECAT Coaching on WhatsApp · 8101375578";
    wrap.append(link);
    log.append(wrap);
    log.scrollTop = log.scrollHeight;
  }

  function extractWorkerAnswer(data) {
    return String(
      data?.answer ||
      data?.reply ||
      data?.response ||
      data?.text ||
      data?.choices?.[0]?.message?.content ||
      data?.result?.response ||
      ""
    ).trim();
  }

  function isRetryableWorkerStatus(statusCode) {
    return statusCode === 408 || statusCode === 425 || statusCode === 429 ||
      statusCode === 404 || statusCode >= 500;
  }

  async function postToWorker(endpoint, payload) {
    let response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(MITRA_REQUEST_TIMEOUT_MS)
      });
    } catch (error) {
      const timedOut = error?.name === "TimeoutError" || /timed out|timeout/i.test(error?.message || "");
      if (timedOut) {
        const timeoutError = new Error("Mitra is taking longer than usual. Your question remains visible in the chat. Please try again shortly.");
        timeoutError.name = "MitraTimeoutError";
        timeoutError.retryable = true;
        timeoutError.isMitraTimeout = true;
        throw timeoutError;
      }
      error.retryable = true;
      throw error;
    }

    const data = await response.json().catch(() => ({}));
    const answer = extractWorkerAnswer(data);
    if (response.ok && answer) return { ...data, answer };

    const message = typeof data.error === "string" ? data.error : "AI Worker returned HTTP " + response.status;
    const error = new Error(message);
    error.status = response.status;
    error.retryable = isRetryableWorkerStatus(response.status) || (response.ok && !answer);
    throw error;
  }

  async function postWithWorkerFailover(payload) {
    const endpoints = [MITRA_API_ENDPOINT, MITRA_FALLBACK_ENDPOINT].filter(Boolean);
    let lastError = null;
    let primaryTimedOut = false;
    for (let index = 0; index < endpoints.length; index += 1) {
      if (index > 0) {
        // Turnstile tokens are single-use. Obtain a fresh token before the standby Worker.
        payload = { ...payload, turnstileToken: await getTurnstileToken(true) };
        if (!payload.turnstileToken) throw new Error("Cloudflare verification needs attention before the standby AI can be tried.");
      }
      try {
        return await postToWorker(endpoints[index], payload);
      } catch (error) {
        lastError = error;
        if (index === 0 && error?.isMitraTimeout) primaryTimedOut = true;
        if (!error.retryable || index === endpoints.length - 1) {
          if (index > 0) {
            const backupError = new Error(primaryTimedOut
              ? "Mitra's main AI service took too long and its backup service could not complete the request. Your question remains visible in the chat. Please try again shortly or contact ECAT on WhatsApp."
              : "Mitra's backup service is unavailable right now. Your question remains visible in the chat. Please try again shortly or contact ECAT on WhatsApp.");
            backupError.status = error.status;
            backupError.retryable = false;
            backupError.isMitraTimeout = primaryTimedOut;
            throw backupError;
          }
          throw error;
        }
        console.warn("Mitra primary AI endpoint unavailable; trying standby Worker.", error.status || error.name || "network error");
      }
    }
    throw lastError || new Error("Both Mitra AI services are unavailable.");
  }

  async function ask(question) {
    const value = String(question || "").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
    if (!value || busy || disabledForMisuse) return;
    if (value.length < 2 || value.length > 300) {
      addTextMessage("Please keep each question under 300 characters. You can send a follow-up question separately.", "bot-message");
      return;
    }

    collapseTopicsAfterFirstMessage();

    // Always answer recognised ECAT FAQs locally: no Turnstile, no Worker and no API delay.
    if (typeof window.ECAT_MITRA_LOCAL_ANSWER === "function" && window.ECAT_MITRA_LOCAL_ANSWER(value)) {
      input.value = "";
      return;
    }

    if (!advancedModeEnabled) {
      addTextMessage(value, "me");
      addTextMessage("Advanced AI is turned off. The ECAT Coaching team can help with questions beyond the standard ECAT information.", "bot-message");
      addWhatsAppHandoff();
      input.value = "";
      if (status) status.textContent = "Advanced AI is off. No AI or verification service was contacted.";
      return;
    }

    if (abusivePattern.test(value)) {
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
      sendButton.textContent = "Preparing…";
    }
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
      turnstileToken: ""
    };

    const progress = ({
      bi: {
        checking: "আপনার প্রশ্নের quick security check চলছে…",
        waiting: "Mitra আপনার প্রশ্নটি যাচাই করছে…",
        writing: "Quick check complete ✓ — Mitra এখন উত্তর তৈরি করছে…"
      },
      bn: {
        checking: "আপনার প্রশ্নের নিরাপত্তা যাচাই চলছে…",
        waiting: "Mitra আপনার প্রশ্নটি যাচাই করছে…",
        writing: "নিরাপত্তা যাচাই সম্পূর্ণ ✓ — এখন উত্তর তৈরি হচ্ছে…"
      },
      en: {
        checking: "Checking your question securely…",
        waiting: "Mitra is checking your question…",
        writing: "Quick check complete ✓ — writing your answer…"
      },
      hi: {
        checking: "आपके प्रश्न की सुरक्षा जाँच हो रही है…",
        waiting: "Mitra आपके प्रश्न को जाँच रहा है…",
        writing: "सुरक्षा जाँच पूरी ✓ — अब उत्तर तैयार हो रहा है…"
      }
    })[currentLanguage()] || {
      checking: "Checking your question securely…",
      waiting: "Mitra is checking your question…",
      writing: "Quick check complete ✓ — writing your answer…"
    };
    if (status) status.textContent = progress.checking;
    const pending = addTextMessage(progress.waiting, "bot-message mitra-pending");
    let tokenSubmitted = false;

    try {
      if (sendButton) sendButton.textContent = "Checking…";
      const token = await getTurnstileToken();
      if (!token) throw new Error("Cloudflare could not finish the background check. Please try again or use WhatsApp.");
      payload.turnstileToken = token;
      tokenSubmitted = true;

      if (status) status.textContent = progress.writing;
      pending.textContent = progress.writing;
      if (sendButton) sendButton.textContent = "Writing…";
      const data = await postWithWorkerFailover(payload);
      pending.remove();

      addTextMessage(data.answer, "bot-message mitra-ai-answer");
      if (!data.moderated) {
        addSources(data.sources || [], value);
        addBrandFooter();
      }
      if (status) {
        status.textContent = data.searched
          ? "Advanced answer prepared with live web sources."
          : "Advanced answer prepared by Mitra AI.";
      }
      if (speakRepliesControl?.checked) {
        void speakMitraText(data.answer, currentLanguage());
      }
    } catch (error) {
      pending.remove();
      addTextMessage("Mitra’s advanced AI is unavailable right now. Please continue with the ECAT Coaching team.", "bot-message");
      addWhatsAppHandoff();
      addSources([], value);
      if (status) status.textContent = error?.message || "Both AI services could not complete this request. WhatsApp support is available below.";
    } finally {
      if (tokenSubmitted) resetTurnstileToken();
      setTurnstileRowVisible(false);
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
    form.addEventListener("submit", (event) => {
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

  if (MITRA_READY) updateModeInterface(true);
  else updateLocalHelpStatus();
})();