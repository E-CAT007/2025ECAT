// ECAT Mitra guard: bounded Turnstile and JSON requests.
(function () {
  "use strict";

  const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  let loading = null;

  function loadTurnstile() {
    if (window.turnstile && typeof window.turnstile.render === "function") {
      return Promise.resolve(window.turnstile);
    }
    if (loading) return loading;

    loading = new Promise((resolve, reject) => {
      let script = Array.from(document.scripts || []).find(item => item.src && item.src.startsWith(SRC.split("?")[0]));
      let ownsScript = false;
      let settled = false;
      let timer;

      const finish = (error, api) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (error && ownsScript && script && script.parentNode) script.parentNode.removeChild(script);
        if (error) reject(error);
        else resolve(api);
      };
      const fail = () => finish(new Error("Cloudflare Turnstile could not load within 10 seconds."));
      const ready = () => {
        const api = window.turnstile;
        if (!api || typeof api.render !== "function") {
          fail();
          return;
        }
        if (typeof api.ready === "function") api.ready(() => finish(null, api));
        else finish(null, api);
      };

      timer = setTimeout(fail, 10000);
      if (script) {
        script.addEventListener("load", ready, { once: true });
        script.addEventListener("error", fail, { once: true });
        if (window.turnstile && typeof window.turnstile.render === "function") ready();
      } else {
        script = document.createElement("script");
        ownsScript = true;
        script.src = SRC;
        script.async = true;
        script.defer = true;
        script.onload = ready;
        script.onerror = fail;
        document.head.appendChild(script);
      }
    }).catch(error => {
      loading = null;
      throw error;
    });
    return loading;
  }

  // Returns a fresh, single-use token. Script loading and human verification share
  // one 10-second deadline, so the chat cannot wait 10 seconds twice.
  function getToken(container, sitekey, onInteraction) {
    if (!container) return Promise.reject(new Error("Mitra verification container is missing."));
    if (!sitekey) return Promise.reject(new Error("Mitra Turnstile site key is not configured."));

    return new Promise((resolve, reject) => {
      let id;
      let settled = false;
      const timer = setTimeout(() => finish(new Error("Cloudflare verification timed out after 10 seconds.")), 10000);

      const finish = (error, token) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (id !== undefined && id !== null && window.turnstile && typeof window.turnstile.remove === "function") {
          try { window.turnstile.remove(id); } catch (_) {}
        }
        if (error) reject(error);
        else resolve(token);
      };

      loadTurnstile().then(api => {
        if (settled) return;
        try {
          id = api.render(container, {
            sitekey,
            action: "mitra-chat",
            execution: "render",
            appearance: "interaction-only",
            size: "flexible",
            callback: token => finish(null, token),
            "before-interactive-callback": () => {
              if (typeof onInteraction === "function") onInteraction();
            },
            "error-callback": code => {
              finish(new Error("Cloudflare verification failed" + (code ? " (" + String(code).slice(0, 32) + ")" : "") + "."));
              return false;
            },
            "timeout-callback": () => finish(new Error("Cloudflare requires another human check. Please retry.")),
            "expired-callback": () => finish(new Error("The Cloudflare verification expired. Please retry."))
          });
          if (id === undefined || id === null) finish(new Error("Cloudflare did not create a verification widget."));
          // Handle an API that invokes callback synchronously during render().
          if (settled && id !== undefined && id !== null && window.turnstile && typeof window.turnstile.remove === "function") {
            try { window.turnstile.remove(id); } catch (_) {}
          }
        } catch (error) {
          finish(error instanceof Error ? error : new Error("Cloudflare verification could not start."));
        }
      }).catch(error => finish(error instanceof Error ? error : new Error("Cloudflare verification could not load.")));
    });
  }

  // Bounds the complete fetch + response-body read and preserves HTTP status for failover.
  async function postJSON(url, body, ms = 18000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      let response;
      try {
        response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: controller.signal
        });
      } catch (cause) {
        const error = new Error(controller.signal.aborted ? "Mitra AI request timed out." : (cause && cause.message) || "Mitra AI network request failed.");
        error.retryable = true;
        throw error;
      }

      let data;
      try {
        data = await response.json();
      } catch (_) {
        const error = new Error("Mitra AI returned an unreadable response.");
        error.status = response.status;
        error.retryable = response.ok || [408, 425, 429, 404].includes(response.status) || response.status >= 500;
        throw error;
      }

      if (!response.ok) {
        const error = new Error(typeof data?.error === "string" ? data.error : "Mitra AI returned HTTP " + response.status);
        error.status = response.status;
        error.retryable = [408, 425, 429, 404].includes(response.status) || response.status >= 500;
        throw error;
      }
      return data;
    } finally {
      clearTimeout(timer);
    }
  }

  // Enter submits unless the browser is composing Bengali, Hindi or another IME input.
  function onEnter(input, send) {
    input.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      send();
    });
  }

  window.MitraGuard = { getToken, postJSON, onEnter };
})();
