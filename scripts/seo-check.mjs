import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const BASE = "https://e-cat007.github.io/2025ECAT/";
const PAGE_FILES = [
  "index.html","about-ecat.html","boards-and-classes.html","coaching-danrpur-hooghly.html",
  "games.html","learning-games.html","privacy-policy.html","ecat-subha-activities.html",
  "ecat-subha-games.html","ecat-prep-arcade.html"
];
const failures = [];
const pass = (message) => console.log("PASS  " + message);
const fail = (message) => failures.push(message);
const read = (file) => fs.readFileSync(file,"utf8");
const tags = (html,name) => [...html.matchAll(new RegExp("<"+name+"\\b[^>]*>","gi"))].map(m=>m[0]);
const attr = (tag,name) => tag.match(new RegExp("\\b"+name+"\\s*=\\s*[\"']([^\"']*)[\"']","i"))?.[1] ?? "";
const meta = (html,attribute,key) => tags(html,"meta")
  .filter(tag => attr(tag,attribute).toLowerCase() === key.toLowerCase())
  .map(tag => attr(tag,"content"));
const links = (html,rel) => tags(html,"link")
  .filter(tag => attr(tag,"rel").toLowerCase().split(/\s+/).includes(rel.toLowerCase()));
const canonical = Object.fromEntries(PAGE_FILES.map(file => [
  file, BASE + (file === "index.html" ? "" : file)
]));
const pageData = new Map();
const titles = new Set();
const descriptions = new Set();

for (const file of PAGE_FILES) {
  const html = read(file);
  pageData.set(file,html);

  const titleMatches = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  const description = meta(html,"name","description");
  const canonicalLinks = links(html,"canonical").map(tag => attr(tag,"href"));
  const title = titleMatches[0]?.[1]?.trim() || "";

  if (titleMatches.length !== 1 || !title) fail(file + ": exactly one non-empty title is required");
  else if (titles.has(title)) fail(file + ": title duplicates another page");
  else { titles.add(title); pass(file + ": unique page title"); }

  if (description.length !== 1 || description[0].length < 80) fail(file + ": one useful meta description is required");
  else if (descriptions.has(description[0])) fail(file + ": meta description duplicates another page");
  else descriptions.add(description[0]);

  if (canonicalLinks.length !== 1 || canonicalLinks[0] !== canonical[file]) fail(file + ": canonical URL is missing or incorrect");

  if (meta(html,"property","og:site_name").length !== 1 ||
      meta(html,"property","og:site_name")[0] !== "ECAT Coaching Centre") fail(file + ": og:site_name is not standardized");

  for (const key of ["og:title","og:description","og:url"]) {
    if (meta(html,"property",key).length !== 1) fail(file + ": exactly one " + key + " is required");
  }
  if (meta(html,"property","og:url")[0] !== canonical[file]) fail(file + ": og:url does not match canonical");

  const ogImages = meta(html,"property","og:image");
  if (ogImages.length !== 2 ||
      ogImages[0] !== BASE + "assets/ecat-advertisement.jpg" ||
      ogImages[1] !== BASE + "assets/ecat-advertisement.webp") {
    fail(file + ": JPEG primary and WebP fallback OG images must be present in order");
  }
  const widths = meta(html,"property","og:image:width");
  const heights = meta(html,"property","og:image:height");
  if (widths.length !== 2 || widths.some(v => v !== "960") ||
      heights.length !== 2 || heights.some(v => v !== "640")) {
    fail(file + ": both social image variants must declare their actual 960×640 dimensions");
  }

  if (meta(html,"name","twitter:card").length !== 1 ||
      meta(html,"name","twitter:card")[0] !== "summary_large_image") fail(file + ": twitter:card must be summary_large_image");
  for (const key of ["twitter:title","twitter:description","twitter:image"]) {
    if (meta(html,"name",key).length !== 1) fail(file + ": missing " + key);
  }
  if (links(html,"icon").length !== 1) fail(file + ": SVG favicon is missing");
  const apple = links(html,"apple-touch-icon");
  if (apple.length !== 1 || !apple[0].includes("assets/apple-touch-icon.png") || !apple[0].includes("180x180")) {
    fail(file + ": 180×180 Apple touch icon is missing");
  }
  const manifest = links(html,"manifest");
  if (manifest.length !== 1 || !manifest[0].includes("manifest.webmanifest")) fail(file + ": manifest link is missing");

  const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1.length !== 1 || !h1[0][1].replace(/<[^>]+>/g," ").trim()) fail(file + ": exactly one non-empty H1 is required");
  if (/ECAT Coaching Center logo/i.test(html)) fail(file + ": US spelling remains in logo alt");
  if (/aggregateRating/i.test(html)) fail(file + ": aggregateRating must not be used without verified data");
  if (!html.includes('http-equiv="Content-Security-Policy"')) fail(file + ": CSP meta tag missing");
  pass(file + ": canonical, social metadata, icons and page heading audited");
}

const sitemap = read("sitemap.xml");
const sitemapUrls = [...sitemap.matchAll(/<loc>([\s\S]*?)<\/loc>/gi)].map(m => m[1].trim());
if (sitemapUrls.length !== PAGE_FILES.length || PAGE_FILES.some(file => !sitemapUrls.includes(canonical[file]))) {
  fail("sitemap.xml must list exactly the ten canonical user-facing HTML pages");
} else pass("sitemap.xml lists all ten canonical pages exactly once");
const lastmods = [...sitemap.matchAll(/<lastmod>([\s\S]*?)<\/lastmod>/gi)].map(m => m[1].trim());
if (lastmods.length !== 10 || lastmods.some(value => value !== "2027-01-01")) fail("all ten sitemap lastmod dates must be 2027-01-01");
else pass("sitemap lastmod dates are current (2027-01-01)");
if (/google560e3f82636d23c8\.html|\(1\)\.html/i.test(sitemap)) fail("verification and legacy duplicate files must remain excluded from sitemap");
else pass("Search Console and legacy duplicate pages are excluded from sitemap");

const robots = read("robots.txt");
if (!new RegExp("^Sitemap:\\s*" + BASE + "sitemap\\.xml\\s*$","m").test(robots)) fail("robots.txt must reference exact public sitemap URL");
if (/^Disallow:\s*\/(?:assets|css|js|images|$)/im.test(robots)) fail("robots.txt must not block CSS, JavaScript or image resources");
else pass("robots.txt leaves rendering assets crawlable");

const manifestData = JSON.parse(read("manifest.webmanifest"));
if (manifestData.name !== "ECAT Coaching Centre" || manifestData.short_name !== "ECAT" ||
    manifestData.start_url !== "/2025ECAT/" || manifestData.scope !== "/2025ECAT/") fail("manifest brand or site scope is incorrect");
for (const icon of manifestData.icons || []) {
  if (!fs.existsSync(path.normalize(icon.src))) fail("manifest icon does not exist: " + icon.src);
}
if (!manifestData.icons?.some(icon => icon.src === "assets/apple-touch-icon.png" &&
    icon.sizes === "180x180" && icon.type === "image/png")) fail("manifest must include the 180×180 Apple touch PNG");
const appleMetadata = await sharp("assets/apple-touch-icon.png").metadata();
if (appleMetadata.format !== "png" || appleMetadata.width !== 180 || appleMetadata.height !== 180) fail("Apple touch icon must be a 180×180 PNG");
else pass("Apple touch icon is a genuine 180×180 PNG");
for (const imageFile of ["assets/ecat-advertisement.webp","assets/ecat-advertisement.jpg"]) {
  const metadata = await sharp(imageFile).metadata();
  if (metadata.width !== 960 || metadata.height !== 640) fail(imageFile + ": actual dimensions are not 960×640");
  else pass(imageFile + ": actual dimensions verified as 960×640");
}

const parseSchemas = (html,file) => {
  const result = [];
  for (const block of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { result.push(JSON.parse(block[1])); }
    catch (error) { fail(file + ": invalid JSON-LD: " + error.message); }
  }
  return result;
};
const findType = (nodes,type) => {
  const found = [];
  const walk = value => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) { value.forEach(walk); return; }
    if (value["@type"] === type) found.push(value);
    Object.values(value).forEach(walk);
  };
  nodes.forEach(walk);
  return found;
};
const homepageSchemas = parseSchemas(pageData.get("index.html"),"index.html");
const organizations = findType(homepageSchemas,"EducationalOrganization");
const organization = organizations[0];
if (organizations.length !== 1 || organization?.name !== "ECAT Coaching Centre" ||
    organization?.legalName !== "Excellence Centre for Academic Transformation") {
  fail("homepage requires one EducationalOrganization with the approved name and legalName");
} else pass("EducationalOrganization primary brand and legalName are correct");
if (!organization?.alternateName?.includes("ECAT") ||
    !organization?.alternateName?.includes("Excellence Centre for Academic Transformation")) fail("alternateName entries are incomplete");
if (organization?.geo) fail("do not add unverified GeoCoordinates");
if (!organization?.hasOfferCatalog) fail("existing hasOfferCatalog must remain");
if (!Array.isArray(organization?.employee) ||
    !organization.employee.some(person => person.name === "Hiranmoy Chatterjee" && person.jobTitle === "Doctor · Lawyer · Senior Guide & Mentor") ||
    !organization.employee.some(person => person.name === "Subha Chatterjee" && person.jobTitle === "Electrical Engineer · Mentor")) {
  fail("faculty Person entries must match visible Hiranmoy and Subha credentials");
} else pass("faculty Person entries match visible bios and credentials");
const event = findType(homepageSchemas,"Event").find(item => item.name === "Danrpur Bengali-medium morning batch");
if (!event || event.startDate !== "2027-01-02" ||
    event.eventAttendanceMode !== "https://schema.org/OfflineEventAttendanceMode" ||
    event.location?.address?.streetAddress !== "Danrpur Tematha More, Gobindapur, Polba-Dadpur" ||
    event.location?.address?.postalCode !== "712305") {
  fail("morning batch Event does not match visible 2 January 2027 Danrpur details");
} else pass("Danrpur Bengali-medium morning batch Event matches visible page details");
const faq = findType(homepageSchemas,"FAQPage")[0];
if (!faq || faq.mainEntity?.length !== 3) fail("homepage FAQPage must contain its three visible FAQs");
else {
  const homepage = pageData.get("index.html");
  for (const question of faq.mainEntity) {
    if (!homepage.includes(question.name) || !homepage.includes(question.acceptedAnswer?.text || "")) {
      fail("FAQPage answer/question is not synchronized: " + question.name);
    }
  }
  pass("homepage FAQPage is synchronized with visible questions and answers");
}
if (/aggregateRating/i.test(JSON.stringify(homepageSchemas))) fail("unverified aggregateRating must not appear in JSON-LD");

for (const file of PAGE_FILES.filter(file => file !== "index.html")) {
  const schemas = parseSchemas(pageData.get(file),file);
  if (findType(schemas,"BreadcrumbList").length !== 1 ||
      findType(schemas,"WebPage").length + findType(schemas,"CollectionPage").length !== 1) {
    fail(file + ": exactly one BreadcrumbList and one WebPage/CollectionPage are required");
  }
  if (file === "learning-games.html" && findType(schemas,"Quiz").length !== 1) fail("Quiz schema missing on learning-games.html");
  if (["ecat-subha-activities.html","ecat-subha-games.html","ecat-prep-arcade.html"].includes(file) &&
      findType(schemas,"LearningResource").length !== 1) fail(file + ": LearningResource schema missing");
}
pass("subpage breadcrumbs, WebPage and learning-resource JSON-LD parse");

for (const file of PAGE_FILES) {
  const html = pageData.get(file);
  for (const tag of [...tags(html,"a"),...tags(html,"img"),...tags(html,"script"),...tags(html,"link")]) {
    for (const attribute of ["href","src"]) {
      const value = attr(tag,attribute).trim();
      if (!value || /^(?:https?:|mailto:|tel:|javascript:|data:|blob:|\/\/)/i.test(value) || value.startsWith("#")) continue;
      const target = new URL(value,"https://ecat.local/" + file);
      if (target.origin !== "https://ecat.local") continue;
      let relative = decodeURIComponent(target.pathname.replace(/^\/+/,""));
      if (!relative) relative = "index.html";
      if (relative.endsWith("/")) relative += "index.html";
      if (!fs.existsSync(path.normalize(relative))) fail(file + ": broken local " + attribute + " path " + value);
    }
  }
}
for (const tag of tags(pageData.get("index.html"),"img").filter(tag => attr(tag,"src") === "assets/mitra-human-teacher.webp")) {
  const decorative = attr(tag,"aria-hidden") === "true" && attr(tag,"role") === "presentation" && !attr(tag,"alt");
  if ((!attr(tag,"alt") && !decorative) || !attr(tag,"loading")) fail("Mitra human-teacher images require descriptive alt text or explicit decorative semantics, plus lazy loading");
}
if (failures.length) {
  console.error("\nSEO validation failures:");
  failures.forEach(item => console.error("FAIL  " + item));
  console.error("\n" + failures.length + " SEO validation failure(s).");
  process.exitCode = 1;
} else console.log("\nPASS: technical and local entity SEO validation completed.");
