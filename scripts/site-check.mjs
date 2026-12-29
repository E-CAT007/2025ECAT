import fs from "node:fs";

const failures = [];
const pass = (message) => console.log("PASS  " + message);
const fail = (message) => failures.push(message);
const read = (file) => fs.readFileSync(file, "utf8");

for (const file of [
  "index.html","about-ecat.html","boards-and-classes.html","coaching-danrpur-hooghly.html",
  "assets/ecat-core.js","assets/ecat-premium.js","assets/mitra-ai.js","assets/ecat-icon.svg",
  "assets/landing-pages.css","robots.txt","sitemap.xml","SECURITY.md"
]) {
  if (fs.existsSync(file)) pass("required file exists: " + file);
  else fail("missing required file: " + file);
}

const html = read("index.html");
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) fail("duplicate HTML IDs: " + [...new Set(duplicates)].join(", "));
else pass("no duplicate HTML IDs");

const idSet = new Set(ids);
const fragments = [...html.matchAll(/href=["']#([^"']+)["']/g)].map((m) => m[1]);
const missing = [...new Set(fragments.filter((id) => !idSet.has(id)))];
if (missing.length) fail("broken internal fragments: " + missing.join(", "));
else pass("all internal fragment links resolve");

const executableScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)]
  .filter((m) => !/\bsrc\s*=/.test(m[1]) && m[2].trim() && !/application\/ld\+json/i.test(m[1]));
if (executableScripts.length) fail("homepage contains executable inline scripts");
else pass("no executable inline scripts");

const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/i)?.[1] || "";
if (!csp) fail("Content Security Policy meta tag missing");
else {
  if (!csp.includes("default-src 'self'")) fail("CSP default-src is not self-only");
  if (/script-src[^;]*unsafe-inline/.test(csp)) fail("CSP script-src allows unsafe-inline");
  if (!csp.includes("object-src 'none'")) fail("CSP object-src none missing");
  if (!csp.includes("base-uri 'self'")) fail("CSP base-uri self missing");
  pass("CSP is present and disallows inline scripts and object embeds");
}

const ld = html.match(/<script\s+type="application\/ld\+json"\s*>([\s\S]*?)<\/script\b[^>]*>/i);
if (!ld) fail("JSON-LD structured data missing");
else {
  try {
    const schema = JSON.parse(ld[1]);
    if (schema["@type"] !== "EducationalOrganization") fail("JSON-LD type is not EducationalOrganization");
    if (!String(schema.url || "").startsWith("https://e-cat007.github.io/2025ECAT/")) fail("JSON-LD canonical URL incorrect");
    pass("EducationalOrganization JSON-LD parses");
  } catch (error) {
    fail("JSON-LD invalid: " + error.message);
  }
}

const robots = read("robots.txt");
const sitemap = read("sitemap.xml");
if (!robots.includes("https://e-cat007.github.io/2025ECAT/sitemap.xml")) fail("robots.txt sitemap URL incorrect");
else pass("robots.txt points to the canonical sitemap");
if (/https:\/\/e-cat007\.github\.io\/ecat\//.test(sitemap)) fail("sitemap contains the old short URL");
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (sitemapUrls.length < 4) fail("sitemap should list homepage and three useful landing pages");
if (sitemapUrls.some((url) => !url.startsWith("https://e-cat007.github.io/2025ECAT/"))) fail("sitemap contains a non-canonical URL");
else pass("sitemap lists canonical ECAT pages");

const feeScan = ["index.html", "assets/ecat-core.js"].map(read).join("\n");
if (/no admission fee|ভর্তি ফি নেই|कोई Admission Fee नहीं/i.test(feeScan)) fail("old no-admission-fee promise remains");
else pass("fee wording does not promise free support to everyone");

const front = read("assets/mitra-ai.js");
if (!front.includes("MITRA_API_ENDPOINT")) fail("Mitra endpoint configuration missing");
else pass("Mitra endpoint setting exists in front-end");

if (failures.length) {
  console.error("\nFAILED CHECKS:");
  for (const message of failures) console.error("FAIL  " + message);
  process.exitCode = 1;
} else {
  console.log("\nAll ECAT website checks passed.");
}
