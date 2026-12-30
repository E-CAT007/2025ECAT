/* ECAT secure admission form.
   Cloudflare secrets stay in the Worker; this file contains only the public endpoint. */
(() => {
  "use strict";

  const ENDPOINT = "https://turnstile-verify.ecat007.workers.dev";
  const form = document.getElementById("f");
  if (!form) return;

  const status = document.getElementById("s");
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonText = submitButton ? submitButton.textContent : "Send securely";
  let busy = false;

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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (busy || !form.reportValidity()) return;

    const fields = new FormData(form);
    const name = clean(fields.get("name"), 80);
    const email = clean(fields.get("email"), 254);
    const course = clean(fields.get("class_course"), 80);
    const point = clean(fields.get("learning_point"), 120);
    const contactChoice = clean(fields.get("contact_choice"), 20);
    const question = clean(fields.get("message"), 800);
    const turnstileToken = clean(fields.get("cf-turnstile-response"), 2048);

    if (name.length < 2 || !email || !course || !point || !question) {
      setStatus("Please complete all required fields before submitting.", "error");
      return;
    }
    if (!turnstileToken) {
      setStatus("Please complete the Cloudflare security check before submitting.", "error");
      return;
    }

    const preferredContact = contactChoice === "counselling"
      ? "Counselling and mentor guidance"
      : "Coaching team";
    const message = [
      `Class / course: ${course}`,
      `Preferred learning point: ${point}`,
      `Preferred contact: ${preferredContact}`,
      `Question: ${question}`
    ].join("\n");

    const payload = {
      name,
      email,
      message,
      "cf-turnstile-response": turnstileToken
    };

    busy = true;
    form.setAttribute("aria-busy", "true");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
    }
    setStatus("Sending your enquiry securely…");

    try {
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

      // Let the parent open WhatsApp and send a follow-up message.
      // WhatsApp Business can then send its configured greeting message.
      if (status) {
        const whatsappLink = document.createElement("a");
        const whatsappNumber = contactChoice === "counselling" ? "918900032981" : "918101375578";
        whatsappLink.href = "https://wa.me/" + whatsappNumber + "?text=Hello%20ECAT%2C%20I%20have%20submitted%20an%20admission%20enquiry%20through%20your%20website.%20Please%20guide%20me.";
        whatsappLink.target = "_blank";
        whatsappLink.rel = "noopener noreferrer";
        whatsappLink.textContent = contactChoice === "counselling"
          ? " Message Hiranmoy Chatterjee on WhatsApp"
          : " Message ECAT coaching team on WhatsApp";
        status.append(whatsappLink);
      }
    } catch (error) {
      setStatus(error?.message || "Network error. Please try again or contact ECAT by phone or WhatsApp.", "error");
    } finally {
      busy = false;
      form.removeAttribute("aria-busy");
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
      if (window.turnstile && typeof window.turnstile.reset === "function") {
        window.turnstile.reset();
      }
    }
  }, true);
})();
