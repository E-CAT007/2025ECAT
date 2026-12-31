import { readFile } from "node:fs/promises";

const apiToken = process.env.CLOUDFLARE_API_TOKEN;
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const expectedHostname = "e-cat007.github.io";

if (!apiToken || !accountId) {
  throw new Error("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are required GitHub Actions secrets.");
}

const frontend = await readFile(new URL("../assets/mitra-ai.js", import.meta.url), "utf8");
const siteKey = process.env.TURNSTILE_SITE_KEY ||
  frontend.match(/const TURNSTILE_SITE_KEY = "([^"]+)"/)?.[1] ||
  "";

if (!/^0x[A-Za-z0-9_-]{10,100}$/.test(siteKey)) {
  throw new Error("The configured public Turnstile site key is missing or invalid.");
}

const endpoint = "https://api.cloudflare.com/client/v4/accounts/" +
  encodeURIComponent(accountId) + "/challenges/widgets/" + encodeURIComponent(siteKey);

async function cloudflareRequest(method, body) {
  const response = await fetch(endpoint, {
    method,
    headers: {
      Authorization: "Bearer " + apiToken,
      "Content-Type": "application/json"
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(15000)
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success !== true || !payload.result) {
    const details = Array.isArray(payload.errors)
      ? payload.errors.map(item => String(item.message || item.code || "Cloudflare API error")).join("; ")
      : "Cloudflare API returned HTTP " + response.status;
    if (response.status === 403) {
      throw new Error("Cloudflare refused the widget update. Add the Turnstile Sites Write permission (or Account Settings Write) to CLOUDFLARE_API_TOKEN, then rerun this workflow.");
    }
    throw new Error(details);
  }
  return payload.result;
}

const current = await cloudflareRequest("GET");
const domains = Array.isArray(current.domains) ? current.domains : [];
if (!domains.includes(expectedHostname)) {
  throw new Error("The existing Turnstile widget does not include e-cat007.github.io. No widget settings were changed.");
}
if (!current.name) {
  throw new Error("Cloudflare returned no widget name. No widget settings were changed.");
}

if (current.mode !== "managed") {
  const update = {
    domains,
    mode: "managed",
    name: current.name
  };
  for (const key of ["bot_fight_mode", "clearance_level", "ephemeral_id", "offlabel"]) {
    if (Object.prototype.hasOwnProperty.call(current, key)) update[key] = current[key];
  }
  await cloudflareRequest("PUT", update);
}

const verified = await cloudflareRequest("GET");
if (verified.mode !== "managed" || !Array.isArray(verified.domains) ||
    !verified.domains.includes(expectedHostname)) {
  throw new Error("Cloudflare did not confirm Managed mode for the ECAT hostname.");
}

process.stdout.write(
  "Verified existing ECAT Turnstile widget: mode=managed; hostname=" +
  expectedHostname + "; name=" + verified.name + ".\n"
);
