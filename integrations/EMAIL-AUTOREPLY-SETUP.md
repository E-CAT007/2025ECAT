# ECAT parent email acknowledgement setup

This is a one-time setup. It does not require daily Cloudflare access.

## 1. Deploy the Google Apps Script

1. Open https://script.google.com/home and create a new project named `ECAT Enquiry Email`.
2. Replace the starter code with the contents of [ecat-enquiry-email.gs](ecat-enquiry-email.gs).
3. Save the project.
4. Open **Project Settings → Script Properties** and add:
   - Property: `MAIL_SECRET`
   - Value: a new, long random secret used only for this integration.
5. Choose **Deploy → New deployment → Web app**.
6. Set **Execute as: Me** and **Who has access: Anyone**. Deploy and approve the requested Mail permission.
7. Copy the Web app URL ending in `/exec`. Keep it private.

## 2. Add the two Worker settings once

In Cloudflare, open **Workers & Pages → turnstile-verify → Settings → Variables and Secrets**.

Add:
- Variable `MAIL_WEB_APP_URL`: the Apps Script Web app URL ending in `/exec`.
- Secret `MAIL_SECRET`: exactly the same random secret saved in Apps Script Script Properties.

Do not put either value in the public website, GitHub, or chat. Do not change the existing KV binding, Turnstile secret, admin secret, Telegram secrets, or allowed origin.

## 3. Connect the Worker

The Worker must POST the verified submission to `MAIL_WEB_APP_URL` after the KV save, using `MAIL_SECRET` and this JSON shape:

```json
{
  "secret": "the MAIL_SECRET value",
  "reference": "ECAT-enquiry-reference",
  "enquiry": {
    "name": "Parent/student name",
    "email": "parent@example.com",
    "message": "Class, learning point and question"
  }
}
```

Run the email request with `ctx.waitUntil()` in a separate try/catch, just like the Telegram notification. A mail-service failure must never undo the KV save or alter the visitor's existing success response. Never log the secret, parent's email, name, or enquiry message.

The deployed Apps Script sends the parent a receipt acknowledgement and sends the full enquiry to ECAT at `chatterjee.subha24@gmail.com`. It does not send SMS or WhatsApp.

## 4. Test once

Submit one genuine test enquiry using an email address you control. Check:
- the form displays its normal success message;
- the parent acknowledgement reaches that email (also check Spam);
- ECAT receives the separate enquiry email;
- the Telegram alert still arrives.

Google Apps Script email sending has daily quotas. Google's current published quota for consumer accounts is 100 recipients per day, and quotas can change: https://developers.google.com/apps-script/guides/services/quotas

## WhatsApp greeting

WhatsApp Business greeting messages are configured in the phone app, not Cloudflare:
**Tools → Greeting message → Send greeting message → Everyone → Save**.

This greeting is sent when a customer messages the WhatsApp Business number for the first time or after the applicable inactivity period. It is not triggered by the website form alone. The form's WhatsApp follow-up link lets the parent start that chat.
