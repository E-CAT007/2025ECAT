/*
 * ECAT admission enquiry email receiver for Google Apps Script.
 *
 * Deploy as a Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Set this Script Property before deployment:
 *   MAIL_SECRET = a long, randomly generated value
 *
 * Store the same value only as the Cloudflare Worker Secret MAIL_SECRET.
 * Never put it in website JavaScript, HTML, logs or this repository.
 *
 * Expected POST JSON from the Cloudflare Worker:
 * {
 *   "secret": "<Worker secret>",
 *   "reference": "ECAT-...",
 *   "enquiry": {
 *     "name": "Parent/student name",
 *     "email": "parent@example.com",
 *     "message": "Class, preferred learning point and question"
 *   }
 * }
 *
 * Sends a short acknowledgement to the parent and the full enquiry to ECAT.
 * This does not send SMS or WhatsApp. It never emails the Turnstile token.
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
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limit);
}

function cleanMessage_(value, limit) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim()
    .slice(0, limit);
}

function validEmail_(value) {
  const email = cleanText_(value, 254);
  return /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(email) ? email : "";
}

function doPost(e) {
  const result = { parent: false, ecat: false };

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
    const parentEmail = validEmail_(enquiry.email);
    const message = cleanMessage_(enquiry.message, 1200);
    const reference = cleanText_(data.reference, 80);

    if (name.length < 2 || !parentEmail || !message || !reference) {
      return output_("bad request");
    }

    // Parent receives only a receipt acknowledgement, not the submitted message.
    try {
      MailApp.sendEmail({
        to: parentEmail,
        subject: "We received your ECAT enquiry",
        body: [
          "Dear Parent / Guardian,",
          "",
          "Thank you for contacting ECAT Coaching Centre.",
          "We have received your enquiry successfully.",
          "Our team will contact you soon.",
          "",
          "For assistance, call 7003818850 or WhatsApp 8101375578.",
          "",
          "ECAT Coaching Centre"
        ].join("\n"),
        name: "ECAT Coaching Centre"
      });
      result.parent = true;
    } catch (parentMailError) {
      console.warn("ECAT parent acknowledgement delivery failed.");
    }

    // ECAT receives the enquiry details separately.
    try {
      MailApp.sendEmail({
        to: ECAT_ALERT_RECIPIENT,
        subject: "New ECAT admission enquiry - " + reference,
        body: [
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
        ].join("\n"),
        replyTo: parentEmail,
        name: "ECAT Admission Enquiries"
      });
      result.ecat = true;
    } catch (ecatMailError) {
      console.warn("ECAT internal enquiry notification failed.");
    }

    if (result.parent && result.ecat) return output_("ok");
    if (result.parent) return output_("parent-only");
    if (result.ecat) return output_("ecat-only");
    return output_("delivery-failed");
  } catch (error) {
    // Do not log names, email addresses, enquiry text, request bodies or credentials.
    console.warn("ECAT enquiry email processing failed.");
    return output_("error");
  }
}
