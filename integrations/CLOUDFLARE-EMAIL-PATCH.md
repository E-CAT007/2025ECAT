# Cloudflare Worker: parent email acknowledgement patch

Apply this patch to the existing `turnstile-verify` Worker only after the Google Apps Script web app is deployed and the two settings are added:

- `MAIL_WEB_APP_URL` — the deployed Apps Script URL ending in `/exec`.
- `MAIL_SECRET` — a Cloudflare Secret whose identical value is saved in Apps Script Script Properties.

Keep the existing Telegram code, CORS object, `SUBMISSIONS` KV binding, allowed origin, Turnstile settings, admin authentication, and visitor response unchanged.

## A. Add this helper above `async function listSubmissions`

```js
async function sendEmailNotification(env, record) {
  try {
    const webAppUrl = env.MAIL_WEB_APP_URL;
    const mailSecret = env.MAIL_SECRET;

    if (!webAppUrl || !mailSecret) {
      console.warn(JSON.stringify({
        event: "email_notification_skipped",
        reason: "missing_configuration"
      }));
      return;
    }

    const fields = record.fields || {};
    const enquiry = {
      name: typeof fields.name === "string" ? fields.name : "",
      email: typeof fields.email === "string" ? fields.email : "",
      message: typeof fields.message === "string" ? fields.message : ""
    };

    if (
      enquiry.name.trim().length < 2 ||
      !/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(enquiry.email.trim()) ||
      !enquiry.message.trim()
    ) {
      console.warn(JSON.stringify({
        event: "email_notification_skipped",
        reason: "required_fields_missing"
      }));
      return;
    }

    const response = await fetch(webAppUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: mailSecret,
        reference: "ECAT-" + record.id,
        enquiry
      })
    });

    const resultText = (await response.text()).trim();

    if (
      !response.ok ||
      !["ok", "parent-only", "ecat-only"].includes(resultText)
    ) {
      console.warn(JSON.stringify({
        event: "email_notification_failed",
        httpStatus: response.status,
        result: ["ok", "parent-only", "ecat-only", "delivery-failed", "unauthorised", "bad request", "error"].includes(resultText)
          ? resultText
          : "unexpected_response"
      }));
      return;
    }

    console.log(JSON.stringify({
      event: "email_notification_processed",
      parentEmailSent: resultText === "ok" || resultText === "parent-only",
      ecatEmailSent: resultText === "ok" || resultText === "ecat-only"
    }));
  } catch {
    console.warn(JSON.stringify({
      event: "email_notification_failed"
    }));
  }
}
```

## B. Confirm the Worker fetch handler receives `ctx`

The handler signature must be:

```js
async fetch(request, env, ctx) {
```

If it already has `ctx` for Telegram, do not change it.

## C. Start email only after the KV write succeeds

Immediately after the existing successful KV write and `stored = true`, add:

```js
try {
  ctx.waitUntil(sendEmailNotification(env, record));
} catch {
  console.warn(JSON.stringify({
    event: "email_notification_schedule_failed"
  }));
}
```

Place this alongside the existing Telegram scheduling call, after `await env.SUBMISSIONS.put(...)` succeeds and before the existing `submission_stored` log and visitor response.

If the Worker already schedules Telegram in that location, keep that code and add this email scheduling block beside it.

## D. Preserve the current response

Do not alter the existing final visitor response:

```js
return json({ success: true, id, stored, fieldsMissing: record.fieldsMissing });
```

Both Telegram and email work independently in background tasks. A failure in either must not delete the saved enquiry, throw into the visitor request, or change the existing response.

## E. Safe test

After deployment, submit exactly one test enquiry using an email inbox you control. Confirm the parent acknowledgement email, the ECAT notification email, the normal website success message, and the Telegram alert. Check Spam if an email is missing.

The Worker should log only generic success/failure flags. Never log the secret, full request, parent name, parent email, or enquiry message.
