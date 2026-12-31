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

  function loadTurnstile() {
    if (window.turnstile?.render) return Promise.resolve(window.turnstile);
    if (loadPromise) return loadPromise;

    loadPromise = new Promise((resolve, reject) => {
      const prefix = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      let script = [...document.scripts].find(item => item.src.startsWith(prefix));
      const ready = () => {
        if (window.turnstile?.ready) window.turnstile.ready(() => resolve(window.turnstile));
        else if (window.turnstile?.render) resolve(window.turnstile);
        else {
          loadPromise = null;
          reject(new Error("Cloudflare verification did not finish loading. Please refresh and try again."));
        }
      };
      const failed = () => {
        loadPromise = null;
        reject(new Error("Cloudflare verification could not load. Check your connection and try again."));
      };
      if (script) {
        script.addEventListener("load", ready, { once: true });
        script.addEventListener("error", failed, { once: true });
        if (window.turnstile?.render) ready();
      } else {
        script = document.createElement("script");
        script.src = prefix + "?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = ready;
        script.onerror = failed;
        document.head.append(script);
      }
    });
    return loadPromise;
  }

  async function ensureWidget() {
    if (widgetId !== null) return;
    if (!widgetContainer) throw new Error("The enquiry security-check area is missing.");
    const api = await loadTurnstile();
    await new Promise((resolve, reject) => {
      const render = () => {
        if (widgetId !== null) return resolve();
        try {
          widgetId = api.render(widgetContainer, {
            sitekey: TURNSTILE_SITE_KEY,
            execution: "render",
            appearance: "interaction-only",
            size: "flexible",
            retry: "auto",
            "before-interactive-callback": () => setStatus("Cloudflare needs a quick human check before the enquiry can be sent."),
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
          if (widgetId === undefined || widgetId === null) throw new Error("Cloudflare did not create the enquiry widget.");
          resolve();
        } catch (error) {
          reject(error);
        }
      };
      if (typeof api.ready === "function") api.ready(render);
      else render();
    });
  }

  function waitForToken(timeoutMs = 45000) {
    if (turnstileToken) return Promise.resolve(turnstileToken);
    if (tokenWaiter) return tokenWaiter.promise;
    let resolveWait;
    const promise = new Promise(resolve => { resolveWait = resolve; });
    const timer = setTimeout(() => {
      tokenWaiter = null;
      resolveWait("");
    }, timeoutMs);
    tokenWaiter = { promise, resolve: resolveWait, timer };
    return promise;
  }

  form.addEventListener("focusin", () => {
    ensureWidget().catch(error => setStatus(error.message || "Security verification is unavailable.", "error"));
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
        setStatus("Cloudflare needs a human check. Complete the check above and press Send again.", "error");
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
      setStatus(error?.message || "Network error. Please try again or contact ECAT by phone or WhatsApp.", "error");
    } finally {
      busy = false;
      form.removeAttribute("aria-busy");
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
      turnstileToken = "";
      if (window.turnstile && widgetId !== null) {
        try { window.turnstile.reset(widgetId); } catch (_) {}
      }
    }
  }, true);
})();
