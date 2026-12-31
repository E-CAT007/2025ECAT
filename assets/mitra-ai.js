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
})();  async function ask(question) {
    const value = String(question || "").replace(/[\\u0000-\\u001F\\u007F]/g, " ").replace(/\\s+/g, " ").trim();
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
      if (status) status.textContent = "Please complete the Verify you are human check above, then press Send again. Your question has not been sent yet.";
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
        : "Mitra could not complete this request. Please try again later.";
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