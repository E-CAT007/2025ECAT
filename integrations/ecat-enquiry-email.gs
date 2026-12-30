/*
 * ECAT admission enquiry email receiver for Google Apps Script.
 *
 * Deploy this as a Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Before deploying, set this Script Property:
 *   MAIL_SECRET = a long random value
 *
 * The matching value must be stored only as the Cloudflare Worker Secret
 * MAIL_SECRET. Never place it in website JavaScript or commit it here.
 *
 * Expected POST JSON from the Cloudflare Worker:
 * {
 *   "secret": "<Worker secret>",
 *   "reference": "ECAT-...",
 *   "enquiry": {
 *     "name": "Parent/student name",
 *     "email": "parent@example.com",
 *     "message": "Class, preferred learning point and question"
 *   },
 *   "replyTo": "parent@example.com"
 * }
 *
 * This endpoint emails ECAT only. It does not email parents automatically.
 * Do not send the Cloudflare Turnstile token or other secrets here.
 */

const ECAT_ALERT_RECIPIENT = "chatterjee.subha24@gmail.com";
const ECAT_SECRET_PROPERTY = "MAIL_SECRET";
const MAX_BODY_LENGTH = 12000;

function output_(value) {
  return ContentService
    .createTextOutput(value)
    .setMimeType(ContentService.MimeType.TEXT);
}

function cleanText_(value, limit) {
  return String(value == null ? "" : value)
    .replace(/[\\u0000-\\u001F\\u007F]/g, " ")
    .replace(/\\s+/g, " ")
    .trim()
    .slice(0, limit);
}

function validEmail_(value) {
  const email = cleanText_(value, 254);
  return /^[^\\s@,]+@[^\\s@,]+\\.[^\\s@,]+$/.test(email) ? email : "";
}

function doPost(e) {
  try {
    const expectedSecret = PropertiesService
      .getScriptProperties()
      .getProperty(ECAT_SECRET_PROPERTY);

    const raw = e && e.postData && typeof e.postData.contents === "string"
      ? e.postData.contents
      : "";

    if (!expectedSecret || !raw || raw.length > MAX_BODY_LENGTH) {
      return output_("unauthorised");
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch (parseError) {
      return output_("bad request");
    }

    if (!data || typeof data !== "object" || data.secret !== expectedSecret) {
      return output_("unauthorised");
    }

    const enquiry = data.enquiry;
    if (!enquiry || typeof enquiry !== "object" || Array.isArray(enquiry)) {
      return output_("bad request");
    }

    const name = cleanText_(enquiry.name, 80);
    const parentEmail = validEmail_(enquiry.email || data.replyTo);
    const message = cleanText_(enquiry.message, 1200);
    const reference = cleanText_(data.reference, 80);

    if (name.length < 2 || !parentEmail || !message || !reference) {
      return output_("bad request");
    }

    const body = [
      "A new ECAT admission enquiry was received.",
      "",
      "Reference: " + reference,
      "Name: " + name,
      "Parent / guardian email: " + parentEmail,
      "",
      "Enquiry:",
      message,
      "",
      "Reply to the parent using the reply address above."
    ].join("\\n");

    MailApp.sendEmail({
      to: ECAT_ALERT_RECIPIENT,
      subject: "New ECAT admission enquiry - " + reference,
      body: body,
      replyTo: parentEmail
    });

    return output_("ok");
  } catch (error) {
    // Do not log enquiry details, addresses, request bodies or credentials.
    console.warn("ECAT enquiry email delivery failed.");
    return output_("error");
  }
}
