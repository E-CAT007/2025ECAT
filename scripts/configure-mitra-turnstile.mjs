import { readFile } from "node:fs/promises";

const apiToken = process.env.CLOUDFLARE_API_TOKEN;
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const requiredHostname = "e-cat007.github.io";

if (!apiToken || !accountId) {
  throw new Error("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are required.");
}

const frontend = await readFile(new URL("../assets/mitra-ai.js", import.meta.url), "utf8");
const siteKey = process.env.TURNSTILE_SITE_KEY ||
  frontend.match(/const TURNSTILE_SITE_KEY = "([^"]+)"/)?.[1] ||
  "";

if (!/^0x[A-Za-z0-9_-]{10,100}$/.test(siteKey)) {
  throw new Error("The public Turnstile site key is missing or invalid.");
}

const apiUrl = "https://api.cloudflare.com/client/v4/accounts/" +
  encodeURIComponent(accountId) +
  "/challenges/widgets/" +
  encodeURIComponent(siteKey);

async function requestCloudflare(method, body) {
  const response = await fetch(apiUrl, {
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
    const detail = Array.isArray(payload.errors)
      ? payload.errors.map(item => String(item.message || item.code || "Cloudflare API error")).join("; ")
      : "Cloudflare API returned HTTP " + response.status;
    if (response.status === 403) {
      throw new Error(
        "Cloudflare denied access. Add Turnstile Sites Write (or Account Settings Write) " +
        "to the CLOUDFLARE_API_TOKEN GitHub secret, then rerun this workflow."
      );
    }
    throw new Error(detail);
  }
  return payload.result;
}

const current = await requestCloudflare("GET");
const domains = Array.isArray(current.domains) ? current.domains : [];
if (!domains.includes(requiredHostname)) {
  throw new Error(
    "The existing Turnstile widget does not include " + requiredHostname +
    ". No widget settings were changed."
  );
}
if (typeof current.name !== "string" || !current.name.trim()) {
  throw new Error("Cloudflare returned no widget name. No widget settings were changed.");
}

if (current.mode !== "managed") {
  const update = {
    domains,
    mode: "managed",
    name: current.name
  };
  for (const field of [
    "bot_fight_mode",
    "clearance_level",
    "ephemeral_id",
    "offlabel"
  ]) {
    if (Object.prototype.hasOwnProperty.call(current, field) && current[field] !== null) {
      update[field] = current[field];
    }
  }
  await requestCloudflare("PUT", update);
}

const verified = await requestCloudflare("GET");
if (verified.mode !== "managed" ||
    !Array.isArray(verified.domains) ||
    !verified.domains.includes(requiredHostname)) {
  throw new Error("Cloudflare did not confirm Managed mode for the ECAT hostname.");
}

process.stdout.write(
  "Verified the existing ECAT Turnstile widget is in Managed mode for " +
  requiredHostname + ". Hostname list and widget name were preserved.\n"
);
