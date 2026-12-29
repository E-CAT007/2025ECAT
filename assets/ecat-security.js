/* ECAT browser-side form hardening.
   This is a usability layer, not a substitute for server-side validation and rate limiting. */
(() => {
  "use strict";

  const normalize = (value, maxLength = 300) => String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);

  // Make every new-tab link safe even if a future section forgets its rel attribute.
  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    link.setAttribute("rel", "noopener noreferrer");
  });

  const nameInput = document.getElementById("n");
  if (nameInput) {
    nameInput.type = "text";
    nameInput.required = true;
    nameInput.minLength = 2;
    nameInput.maxLength = 80;
    nameInput.autocomplete = "name";
  }

  // Keep the existing #ci ID because both Mitra front-end scripts use it.
  const chatForm = document.getElementById("cf");
  const chatInput = document.getElementById("ci");
  const chatStatus = document.getElementById("helpStatus");
  let lastChatSubmit = 0;

  if (chatInput) {
    chatInput.type = "text";
    chatInput.required = true;
    chatInput.minLength = 2;
    chatInput.maxLength = 300;
    chatInput.autocomplete = "off";
    chatInput.addEventListener("input", () => chatInput.setCustomValidity(""));
  }

  if (chatForm && chatInput) {
    document.addEventListener("submit", (event) => {
      if (event.target !== chatForm) return;
      const message = normalize(chatInput.value, 300);
      chatInput.value = message;
      if (message.length < 2) {
        event.preventDefault();
        event.stopImmediatePropagation();
        chatInput.setCustomValidity("Please enter at least two characters.");
        chatInput.reportValidity();
        return;
      }
      chatInput.setCustomValidity("");
      const now = Date.now();
      if (now - lastChatSubmit < 1500) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (chatStatus) chatStatus.textContent = "Please wait a moment before sending another question.";
        return;
      }
      lastChatSubmit = now;
    }, true);
  }
})();
