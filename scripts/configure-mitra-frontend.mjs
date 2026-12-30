import fs from "node:fs/promises";
import path from "node:path";

// Deployment helper: use Wrangler's returned Worker URL; never guess a production endpoint.

const root = path.resolve(process.env.ECAT_ROOT || process.cwd());
const deploymentUrl = String(process.env.MITRA_DEPLOYMENT_URL || "").trim();
const siteKeyOverride = String(process.env.TURNSTILE_SITE_KEY || "").trim();

if (!deploymentUrl) throw new Error("Cloudflare did not return a Worker deployment URL.");

const frontendPath = path.join(root, "assets", "mitra-ai.js");
const homepagePath = path.join(root, "index.html");
const frontend = await fs.readFile(frontendPath, "utf8");
const endpointPattern = /const MITRA_API_ENDPOINT = "[^"]*";/g;
const siteKeyPattern = /const TURNSTILE_SITE_KEY = "[^"]*";/g;
if ((frontend.match(endpointPattern) || []).length !== 1 || (frontend.match(siteKeyPattern) || []).length !== 1) {
  throw new Error("Mitra frontend configuration markers were not found exactly once.");
}
const siteKeyDeclaration = frontend.match(/const TURNSTILE_SITE_KEY = ("(?:\\.|[^"\\])*");/);
if (!siteKeyDeclaration) throw new Error("The checked-in public Turnstile site key could not be read.");
const checkedInSiteKey = JSON.parse(siteKeyDeclaration[1]);
const siteKey = siteKeyOverride || checkedInSiteKey;
if (siteKey.length < 10 || siteKey.length > 300 || !/^[A-Za-z0-9_-]+$/.test(siteKey)) {
  throw new Error("The public Turnstile site key is missing or has an invalid format.");
}

let workerBase;
try {
  workerBase = new URL(deploymentUrl);
} catch {
  throw new Error("The Cloudflare Worker deployment URL is invalid.");
}
if (workerBase.protocol !== "https:" || !workerBase.hostname.toLowerCase().endsWith(".workers.dev") ||
    workerBase.username || workerBase.password || workerBase.search || workerBase.hash ||
    (workerBase.pathname !== "/" && workerBase.pathname !== "")) {
  throw new Error("The deployment URL must be an HTTPS Cloudflare workers.dev origin without a path.");
}

const apiEndpoint = new URL("/chat", workerBase).href;
const workerOrigin = workerBase.origin;
const configuredFrontend = frontend
  .replace(endpointPattern, "const MITRA_API_ENDPOINT = " + JSON.stringify(apiEndpoint) + ";")
  .replace(siteKeyPattern, "const TURNSTILE_SITE_KEY = " + JSON.stringify(siteKey) + ";");

const homepage = await fs.readFile(homepagePath, "utf8");
const cspMatch = homepage.match(/(<meta http-equiv="Content-Security-Policy" content=")([^"]+)(">)/i);
if (!cspMatch) throw new Error("The homepage Content Security Policy meta tag is missing.");
const directives = cspMatch[2].split(";").map(item => item.trim()).filter(Boolean);
const connectIndex = directives.findIndex(item => /^connect-src\s/i.test(item));
if (connectIndex < 0) throw new Error("The homepage CSP has no connect-src directive.");
const connectTokens = directives[connectIndex].split(/\s+/);
if (!connectTokens.includes(workerOrigin)) connectTokens.push(workerOrigin);
directives[connectIndex] = connectTokens.join(" ");
const updatedCsp = directives.join("; ");
const configuredHomepage = homepage.replace(cspMatch[0], cspMatch[1] + updatedCsp + cspMatch[3]);

await Promise.all([
  fs.writeFile(frontendPath, configuredFrontend),
  fs.writeFile(homepagePath, configuredHomepage)
]);

console.log("PASS: connected Mitra to " + apiEndpoint);
console.log("PASS: reused the checked-in public Turnstile site key.");
console.log("PASS: added the exact Worker origin to homepage connect-src CSP.");
