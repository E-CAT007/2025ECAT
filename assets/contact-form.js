/* ECAT secure admission form.
   Turnstile is loaded only after a parent starts using the enquiry form.
   Cloudflare secrets stay in the Worker; this file contains only the public site key. */
(() => {
  "use strict";

  const ENDPOINT = "https://turnstile-verify.ecat007.workers.dev";
  const TURNSTILE_SITE_KEY = "0x4AAAAAAHJy_-0XXud3UH73";
  const form = document.getElementById("f");
  if (!form) return;

  const status = document.getElementById("s");
  const widgetContainer = document.getElementById("admission-turnstile");
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonText = submitButton ? submitButton.textContent : "Send securely";
  let busy = false;
  let loadPromise = null;
  let widgetId = null;
  let turnstileToken = "";
  let tokenWaiter = null;
  let challengeVisible = false;

  const clean = (value, limit) => String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limit);

  function setStatus(message, state = "") {
    if (!status) return;
    status.textContent = message;
    status.dataset.state = state;
  }

  function finishToken(token) {
    if (!tokenWaiter) return;
    clearTimeout(tokenWaiter.timer);
    const resolve = tokenWaiter.resolve;
    tokenWaiter = null;
    resolve(token);
  }

  function showWhatsAppFallback(message) {
    setStatus(message, "error");
    if (!status || status.querySelector(".admission-whatsapp-fallback")) return;
    const link = document.createElement("a");
    link.className = "admission-whatsapp-fallback";
    link.href = "https://wa.me/918101375578?text=" + encodeURIComponent("Hello ECAT, I could not submit my admission enquiry through the website. Please guide me.");
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = " WhatsApp ECAT · 8101375578";
    status.append(link);
  }

  function loadTurnstile() {
    if (window.turnstile?.render) return Promise.resolve(window.turnstile);
    if (loadPromise) return loadPromise;
    const scriptPrefix = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    const pending = new Promise((resolve, reject) => {
      let script = Array.from(document.scripts || []).find(item => item.src && item.src.startsWith(scriptPrefix));
      let createdScript = false;
      let settled = false;
      let timer;
      const cleanup = () => {
        clearTimeout(timer);
        if (!script) return;
        script.removeEventListener?.("load", loaded);
        script.removeEventListener?.("error", failed);
        if (createdScript) { script.onload = null; script.onerror = null; }
      };
      const finish = (error, api) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (error) {
          if (createdScript && script?.parentNode) script.parentNode.removeChild(script);
          reject(error);
        } else resolve(api);
      };
      const loaded = () => {
        const api = window.turnstile;
        if (!api || typeof api.render !== "function") {
          finish(new Error("Cloudflare verification loaded without its render API. Please refresh and try again."));
          return;
        }
        finish(null, api);
      };
      const failed = () => finish(new Error("Cloudflare verification could not load. Check your connection and try again."));
      timer = setTimeout(() => finish(new Error("Cloudflare verification could not load within 10 seconds. Please try again.")), 10000);
      if (script) {
        script.addEventListener("load", loaded, { once: true });
        script.addEventListener("error", failed, { once: true });
        if (window.turnstile?.render) loaded();
      } else {
        script = document.createElement("script");
        createdScript = true;
        script.src = scriptPrefix + "?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = loaded;
        script.onerror = failed;
        document.head.append(script);
      }
    });
    loadPromise = pending.catch(error => { loadPromise = null; throw error; });
    return loadPromise;
  }

  function markChallengeVisible() {
    challengeVisible = true;
    if (!tokenWaiter) return;
    clearTimeout(tokenWaiter.timer);
    const waiter = tokenWaiter;
    waiter.timer = setTimeout(() => {
      if (tokenWaiter !== waiter) return;
      tokenWaiter = null;
      waiter.resolve("");
    }, 60000);
  }

  async function ensureWidget() {
    if (widgetId !== null) return;
    if (!widgetContainer) throw new Error("The enquiry security-check area is missing.");
    const api = await loadTurnstile();
    if (typeof api.render !== "function") throw new Error("Cloudflare verification is unavailable. Please refresh and try again.");
    widgetId = api.render(widgetContainer, {
      sitekey: TURNSTILE_SITE_KEY,
      execution: "render",
      appearance: "interaction-only",
      size: "flexible",
      retry: "auto",
      "before-interactive-callback": () => {
        markChallengeVisible();
        setStatus("Cloudflare needs a quick human check before the enquiry can be sent.");
      },
      callback: token => {
        turnstileToken = token;
        finishToken(token);
        setStatus("Security check completed. Your enquiry is ready to send.", "success");
      },
      "error-callback": code => {
        turnstileToken = "";
        console.warn("ECAT enquiry Turnstile error:", code || "unknown");
        setStatus("Cloudflare verification is retrying. Please keep this form open.", "error");
        return false;
      },
      "expired-callback": () => {
        turnstileToken = "";
        setStatus("The security check expired. Please submit again.", "error");
      },
      "timeout-callback": () => {
        turnstileToken = "";
        setStatus("Please complete the security check shown above.", "error");
      }
    });
    if (widgetId === undefined || widgetId === null) {
      widgetId = null;
      throw new Error("Cloudflare did not create the enquiry widget.");
    }
  }

  function waitForToken() {
    if (turnstileToken) return Promise.resolve(turnstileToken);
    if (tokenWaiter) return tokenWaiter.promise;
    let resolveWait;
    const promise = new Promise(resolve => { resolveWait = resolve; });
    const waiter = { promise, resolve: resolveWait, timer: null };
    waiter.timer = setTimeout(() => {
      if (tokenWaiter !== waiter) return;
      tokenWaiter = null;
      resolveWait("");
    }, challengeVisible ? 60000 : 10000);
    tokenWaiter = waiter;
    return promise;
  }

  form.addEventListener("focusin", () => {
    ensureWidget().catch(error => showWhatsAppFallback(error.message || "Security verification is unavailable."));
  }, { once: true });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (busy || !form.reportValidity()) return;

    const initialFields = new FormData(form);
    const name = clean(initialFields.get("name"), 80);
    const email = clean(initialFields.get("email"), 254);
    const course = clean(initialFields.get("class_course"), 80);
    const point = clean(initialFields.get("learning_point"), 120);
    const contactChoice = clean(initialFields.get("contact_choice"), 20);
    const question = clean(initialFields.get("message"), 800);
    const guardianConsent = initialFields.get("guardian_consent") === "confirmed";

    if (name.length < 2 || !email || !course || !point || !question || !guardianConsent) {
      setStatus("Please complete all required fields before submitting.", "error");
      return;
    }

    busy = true;
    form.setAttribute("aria-busy", "true");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Checking…";
    }

    try {
      setStatus("Checking your browser in the background…");
      await ensureWidget();
      let token = turnstileToken || "";
      if (!token) token = await waitForToken();
      if (!token) {
        showWhatsAppFallback("Cloudflare needs a human check. Complete the check above and press Send again.");
        return;
      }

      const preferredContact = contactChoice === "counselling"
        ? "Counselling and mentor guidance"
        : "Coaching team";
      const message = [
        "Parent/guardian consent: Confirmed",
        `Class / course: ${course}`,
        `Preferred learning point: ${point}`,
        `Preferred contact: ${preferredContact}`,
        `Question: ${question}`
      ].join("\n");

      const payload = {
        name,
        email,
        message,
        "cf-turnstile-response": token
      };

      if (submitButton) submitButton.textContent = "Sending…";
      setStatus("Sending your enquiry securely…");
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "strict-origin-when-cross-origin"
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) {
        const serverError = typeof result.error === "string"
          ? clean(result.error, 180)
          : Array.isArray(result.errors)
            ? result.errors.slice(0, 3).map(item => clean(item, 80)).filter(Boolean).join(", ")
            : "";
        throw new Error(serverError || "Your enquiry could not be submitted. Please check the security box and try again.");
      }

      form.reset();
      setStatus("Thank you. Your enquiry has been received by ECAT.", "success");
      const whatsappLink = document.createElement("a");
      const whatsappNumber = contactChoice === "counselling" ? "918900032981" : "918101375578";
      whatsappLink.href = "https://wa.me/" + whatsappNumber + "?text=Hello%20ECAT%2C%20I%20have%20submitted%20an%20admission%20enquiry%20through%20your%20website.%20Please%20guide%20me.";
      whatsappLink.target = "_blank";
      whatsappLink.rel = "noopener noreferrer";
      whatsappLink.textContent = contactChoice === "counselling"
        ? " Message Hiranmoy Chatterjee on WhatsApp"
        : " Message ECAT coaching team on WhatsApp";
      status?.append(whatsappLink);
    } catch (error) {
      showWhatsAppFallback(error?.message || "Network error. Please try again or contact ECAT by phone or WhatsApp.");
    } finally {
      busy = false;
      form.removeAttribute("aria-busy");
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
      turnstileToken = "";
      challengeVisible = false;
      if (window.turnstile && widgetId !== null) {
        try { window.turnstile.reset(widgetId); } catch (_) {}
      }
    }
  }, true);
})();
