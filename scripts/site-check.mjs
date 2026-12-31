import fs from "node:fs";

const failures = [];
const pass = (message) => console.log("PASS  " + message);
const fail = (message) => failures.push(message);
const read = (file) => fs.readFileSync(file, "utf8");

for (const file of [
  "index.html","about-ecat.html","boards-and-classes.html","coaching-danrpur-hooghly.html","learning-games.html","games.html","ecat-subha-games.html","ecat-subha-activities.html","ecat-prep-arcade.html","privacy-policy.html",
  "google560e3f82636d23c8.html",
  "tailwind.games.config.cjs","assets/game-tailwind.input.css","assets/game-tailwind.css",
  "assets/ecat-core.js","assets/ecat-sound.js","assets/ecat-sound.css","assets/ecat-security.js","assets/contact-form.js","assets/ecat-premium.js","assets/mitra-ai.js","assets/ecat-icon.svg","assets/ecat-logo-original.jpg","assets/mitra-human-teacher.webp",
  "assets/landing-pages.css","assets/programme-slideshow.css","assets/programme-slideshow.js","assets/ecat-vector-foundation.svg","assets/ecat-vector-mentoring.svg","assets/ecat-vector-science.svg","assets/ecat-brand-promo.svg","assets/learning-games.css","assets/learning-games.js","assets/game-hub.css","assets/ecat-subha-games.css","assets/ecat-subha-games.js","assets/ecat-subha-activities.css","assets/ecat-subha-activities.js","assets/ecat-prep-arcade.css","assets/ecat-prep-arcade.js","assets/homepage.css","assets/homepage-overrides.css","assets/method-section.css","assets/page-motion.css","assets/page-motion.js","scripts/browser-check.mjs","assets/privacy-policy.css","assets/ecat-gallery.js","robots.txt","sitemap.xml","SECURITY.md"
]) {
  if (fs.existsSync(file)) pass("required file exists: " + file);
  else fail("missing required file: " + file);
}



for (const file of ["ecat-subha-activities.html","ecat-prep-arcade.html"]) {
  const page = read(file);
  if (!page.includes('href="assets/game-tailwind.css"') || page.includes("cdn.tailwindcss.com")) fail(file + ": local precompiled game styles must load without the Tailwind CDN runtime");
  else pass(file + ": game utility CSS is served locally, without the Tailwind CDN runtime");
}
if (!read("assets/game-tailwind.css").includes(".flex") || !read("assets/game-tailwind.css").includes(".grid")) fail("locally compiled Tailwind stylesheet must contain the utility classes used by the game pages");
else pass("locally compiled Tailwind stylesheet contains the required utility classes");

const googleVerificationName = "google560e3f82636d23c8.html";
const googleVerificationText = "google-site-verification: google560e3f82636d23c8.html";
if (read(googleVerificationName) !== googleVerificationText || fs.statSync(googleVerificationName).size !== 53) {
  fail("Google Search Console verification file must match the supplied 53-byte filename/content exactly");
} else pass("Google Search Console verification file has the exact supplied 53-byte content");

const pageFiles = [
  "index.html",
  "about-ecat.html",
  "boards-and-classes.html",
  "coaching-danrpur-hooghly.html",
  "learning-games.html",
  "games.html",
  "ecat-subha-games.html",
  "ecat-subha-activities.html",
  "ecat-prep-arcade.html",
  "privacy-policy.html"
];
const mobileCtaPages = ["about-ecat.html","boards-and-classes.html","coaching-danrpur-hooghly.html","games.html","learning-games.html"];
const mobileCtaMarkup = '<nav class="ecat-mobile-cta" aria-label="Quick contact">';
const mobileCtaWhatsApp = 'https://wa.me/918101375578?text=Hello%20ECAT%2C%20please%20share%20batch%20and%20demo%20details';
for (const file of mobileCtaPages) {
  const page = read(file);
  if (!page.includes('class="has-mobile-cta"') && !page.includes('about-page has-mobile-cta') && !page.includes('games-page has-mobile-cta')) {
    fail(file + ": mobile contact bar body opt-in is missing");
  }
  if (!page.includes(mobileCtaMarkup) || !page.includes('href="tel:+917003818850"') || !page.includes('href="' + mobileCtaWhatsApp + '"') || !page.includes('rel="noopener noreferrer"')) {
    fail(file + ": mobile Call and WhatsApp actions are incomplete");
  } else pass(file + ": includes the standalone mobile Call and WhatsApp actions");
}
if (read("index.html").includes(mobileCtaMarkup)) fail("homepage must retain its existing four-action quick-access bar without a duplicate CTA");
else pass("homepage keeps its existing quick-access bar without a duplicate CTA");
const standaloneCtaCss = read("assets/landing-pages.css");
if (!standaloneCtaCss.includes(".ecat-mobile-cta{display:none}") || !standaloneCtaCss.includes("@media(max-width:768px)") || !standaloneCtaCss.includes("body.has-mobile-cta{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))")) {
  fail("standalone mobile CTA must be mobile-only and reserve safe-area-aware bottom space");
} else pass("standalone mobile CTA is mobile-only and reserves safe-area-aware bottom space");
const expectedCanonicals = {
  "index.html": "https://e-cat007.github.io/2025ECAT/",
  "about-ecat.html": "https://e-cat007.github.io/2025ECAT/about-ecat.html",
  "boards-and-classes.html": "https://e-cat007.github.io/2025ECAT/boards-and-classes.html",
  "coaching-danrpur-hooghly.html": "https://e-cat007.github.io/2025ECAT/coaching-danrpur-hooghly.html",
  "learning-games.html": "https://e-cat007.github.io/2025ECAT/learning-games.html",
  "games.html": "https://e-cat007.github.io/2025ECAT/games.html",
  "ecat-subha-games.html": "https://e-cat007.github.io/2025ECAT/ecat-subha-games.html",
  "ecat-subha-activities.html": "https://e-cat007.github.io/2025ECAT/ecat-subha-activities.html",
  "ecat-prep-arcade.html": "https://e-cat007.github.io/2025ECAT/ecat-prep-arcade.html",
  "privacy-policy.html": "https://e-cat007.github.io/2025ECAT/privacy-policy.html"
};
for (const file of pageFiles) {
  const page = read(file);
  const title = page.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  const description = page.match(/<meta\s+name="description"\s+content="([^"]+)"/i)?.[1];
  const canonical = page.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
  const pageCsp = page.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1] || "";
  const pageCspCount = (page.match(/http-equiv="Content-Security-Policy"/gi) || []).length;
  const ogImages = [...page.matchAll(/<meta\s+property="og:image"\s+content="([^"]+)"/gi)].map(match => match[1]);
  const ogImage = ogImages[0];
  if (!title) fail(file + ": page title missing");
  if (!description) fail(file + ": meta description missing");
  if (canonical !== expectedCanonicals[file]) fail(file + ": canonical URL missing or incorrect");
  if (!pageCsp.includes("default-src 'self'") || !pageCsp.includes("object-src 'none'") || !pageCsp.includes("base-uri 'self'")) {
    fail(file + ": expected restrictive Content Security Policy meta tag missing");
  }
  if (pageCspCount !== 1) fail(file + ": exactly one Content Security Policy meta tag is required");
  const expectedOgImage = "https://e-cat007.github.io/2025ECAT/assets/ecat-advertisement.jpg";
  const expectedFallbackOgImage = "https://e-cat007.github.io/2025ECAT/assets/ecat-advertisement.webp";
  if (ogImage !== expectedOgImage || ogImages[1] !== expectedFallbackOgImage || ogImages.length !== 2) {
    fail(file + ": Open Graph JPEG primary image or WebP fallback is missing or incorrectly ordered");
  }
  const pageIds = [...page.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
  const pageDuplicates = pageIds.filter((id, index) => pageIds.indexOf(id) !== index);
  if (pageDuplicates.length) fail(file + ": duplicate IDs: " + [...new Set(pageDuplicates)].join(", "));
  const pageIdSet = new Set(pageIds);
  const pageFragments = [...page.matchAll(/href=["']#([^"']+)["']/g)].map((m) => m[1]);
  const missingFragments = [...new Set(pageFragments.filter((id) => !pageIdSet.has(id)))];
  if (missingFragments.length) fail(file + ": broken internal fragments: " + missingFragments.join(", "));
  const inlineExecutables = [...page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)]
    .filter((m) => !/\bsrc\s*=/.test(m[1]) && m[2].trim() && !/application\/ld\+json/i.test(m[1]));
  if (inlineExecutables.length) fail(file + ": executable inline scripts found");
  if (title && description && canonical === expectedCanonicals[file] && pageCsp.includes("object-src 'none'")) {
    pass(file + ": title, description, canonical URL and CSP present");
  }
}

for (const file of pageFiles) {
  const imageTags = [...read(file).matchAll(/<img[^>]*>/gi)].map(match => match[0]);
  const missingDimensions = imageTags.filter(tag => !tag.includes("width=") || !tag.includes("height="));
  if (missingDimensions.length) fail(file + ": every image needs width and height attributes");
  else pass(file + ": all images reserve layout space with width and height");
}
const homepageMarkup = read("index.html");
if (!/<img[^>]*class="hero-banner-image"[^>]*loading="eager"/i.test(homepageMarkup)) {
  fail("the main homepage hero image must not be lazy-loaded");
} else pass("main homepage hero image loads eagerly");
for (const stylesheet of ["assets/homepage-overrides.css", "assets/page-motion.css"]) {
  const css = read(stylesheet);
  if (!css.includes("text-wrap:balance") || !css.includes("outline:3px solid #f4b400") ||
      !css.includes("min-height:44px") || !css.includes("animation-timeline:scroll(root)")) {
    fail(stylesheet + ": missing the agreed modern accessibility and motion rules");
  } else pass(stylesheet + ": balanced headings, visible focus, 44px controls and scroll progress rules present");
}

const deploymentAllowlist = read("scripts/prepare-pages.mjs");
if (!deploymentAllowlist.includes("soundStyleTag") || !deploymentAllowlist.includes("soundScriptTag")) fail("all published HTML pages must receive ECAT Sound Studio assets during Pages staging");
else pass("all public Pages are configured to receive ECAT Sound Studio controls");
const soundStudio = read("assets/ecat-sound.js");
if (!soundStudio.includes("ecatThemeToggle") || !soundStudio.includes("function startTheme") || !soundStudio.includes("get themeOn()") || !soundStudio.includes("calmChords")) fail("every public page must expose the optional calm ECAT theme and its distinct music state");
else pass("all public pages expose the optional calm ECAT theme with original ambient chords");
if (!soundStudio.includes('if(!gamePage)return;') || !soundStudio.includes("Arcade music")) fail("arcade music must remain a separate optional control limited to game pages");
else pass("arcade soundtrack remains separate from the calm all-page theme");
if (!deploymentAllowlist.includes('"privacy-policy.html"')) fail("privacy policy is not included in the public Pages deployment allowlist");
else pass("privacy policy is included in the public Pages deployment allowlist");

const namingFiles = pageFiles.map(read).join("\n") + "\n" + read("assets/ecat-core.js");
if (/Puinan Special Coaching Point|PUINAN · SPECIAL COACHING POINT/i.test(namingFiles)) {
  fail("Old Puinan coaching-point name remains; use ECAT · Puinan (Babnan More)");
} else pass("Puinan learning point uses the standard name across site pages and translations");
const mitraNotes = [...read("assets/ecat-core.js").matchAll(new RegExp(`mitraNote:'([^']*)'`, "g"))].map(match => match[1]).slice(-3);if (mitraNotes.length !== 3 || !mitraNotes.every(note => /classes|ক্লাস|कक्षाओं/i.test(note) && /admission|ভর্তি|प्रवेश/i.test(note) && /centres|কেন্দ্র|केंद्र/i.test(note) && /contacts|যোগাযোগ|संपर्क/i.test(note)) ||
    mitraNotes.some(note => /any subject|exam answers|projects and homework|যেকোনো বিষয়|পরীক্ষার উত্তর|विषय.*होमवर्क/i.test(note))) {
  fail("Mitra guidance note must focus on ECAT website information in all language modes");
} else pass("Mitra guidance note focuses on ECAT classes, admission, centres and contacts in three languages");


const mainSitePages = ["about-ecat.html","boards-and-classes.html","coaching-danrpur-hooghly.html","learning-games.html"];
for (const file of mainSitePages) {
  const page = read(file);
  const navStart = page.indexOf('<nav class="site-nav" aria-label="Main navigation">');
  const navEnd = page.indexOf("</nav>", navStart);
  const nav = navStart >= 0 && navEnd >= 0 ? page.slice(navStart, navEnd) : "";
  if (!nav.includes('<a href="index.html" aria-label="Return to ECAT homepage">← ECAT Home</a>')) fail(file + ": visible return-to-home action missing from main navigation");
  for (const target of mainSitePages) {
    if (!nav.includes('href="' + target + '"')) fail(file + ": shared navigation is missing " + target);
  }
  if (!nav.includes('href="' + file + '" aria-current="page"')) fail(file + ": current page is not identified in navigation");
  if (nav && nav.includes('href="index.html" aria-label="Return to ECAT homepage">← ECAT Home</a>') &&
      mainSitePages.every(target => nav.includes('href="' + target + '"')) &&
      nav.includes('href="' + file + '" aria-current="page"')) pass(file + ": shared navigation includes ECAT Home, every main page and the current page");
}
const privacyPage = read("privacy-policy.html");
if (!privacyPage.includes('class="privacy-home-link" href="index.html" aria-label="Return to ECAT homepage">← ECAT Home</a>') ||
    !read("assets/privacy-policy.css").includes(".privacy-header{position:sticky;top:0;z-index:50")) {
  fail("privacy page needs a persistent, explicit ECAT Home return action");
} else pass("privacy page keeps its ECAT Home return action visible while scrolling");
const landingCss = read("assets/landing-pages.css");
if (!landingCss.includes(".site-top{position:sticky;top:0;z-index:50")) fail("standalone page navigation must remain visible while scrolling");
else pass("standalone page navigation remains visible while scrolling");
const mentorNameCorpus = pageFiles.map(read).join("\n") + "\n" + read("assets/ecat-core.js") + "\n" + read("README.md") + "\n" + read("mitra-worker/src/index.js");
if (mentorNameCorpus.includes("Hiranyamoy")) fail("incorrect mentor spelling remains in website, Mitra, Worker or README content");
else if (!mentorNameCorpus.includes("Hiranmoy Chatterjee")) fail("correct mentor name Hiranmoy Chatterjee is missing");
else pass("mentor name is consistently spelled Hiranmoy Chatterjee");


const showcaseMarkup = read("index.html");
const showcaseSlides = [...showcaseMarkup.matchAll(/<article[^>]*class="ad-slide[^"]*"[^>]*data-slide="([0-9]+)"/g)].map(match => Number(match[1]));
if (showcaseSlides.length !== 9 || new Set(showcaseSlides).size !== 9 || !showcaseSlides.every((value,index)=>value===index)) fail("Explore ECAT showcase must contain nine slides in sequential order");
else pass("Explore ECAT showcase contains nine sequential slides, including the Prep Arcade");
const showcaseController = read("assets/ecat-core.js");
if (!showcaseController.includes("const delay=5000") || !showcaseController.includes("setInterval(()=>showSlide(current+1),delay)") || showcaseController.includes("carousel.addEventListener('mouseenter',stop)")) fail("Explore ECAT showcase must auto-advance every 5 seconds and must not freeze on pointer hover");
else pass("Explore ECAT showcase automatically advances every 5 seconds without freezing on pointer hover");
if (!showcaseMarkup.includes('href="learning-games.html?topic=mixed"') || !showcaseMarkup.includes('class="ad-slide games-feature"')) fail("Explore ECAT carousel must link to the Prep Arcade mixed challenge");
else pass("Explore ECAT carousel includes a direct Prep Arcade feature");

const html = read("index.html");
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
for (const [label, needle] of [
  ["description", 'name="description"'],
  ["theme colour", 'name="theme-color"'],
  ["Open Graph title", 'property="og:title"'],
  ["Open Graph description", 'property="og:description"']
]) {
  const count = html.split(needle).length - 1;
  if (count !== 1) fail("homepage should contain exactly one " + label + " meta tag (found " + count + ")");
  else pass("homepage has one " + label + " meta tag");
}
const galleryStart = html.indexOf('<section class="learning-gallery" id="campus-gallery"');
const galleryEnd = html.indexOf("</section>", galleryStart);
const gallerySection = galleryStart >= 0 && galleryEnd >= 0
  ? html.slice(galleryStart, galleryEnd + "</section>".length)
  : "";
if (!gallerySection) fail("homepage educational stock/vector gallery is missing");
else if (html.indexOf('id="campus-gallery"') > html.indexOf('id="showcase"')) fail("educational gallery must appear before the main showcase");
else pass("educational gallery is prominently placed before the main showcase");
const photoSlides = (gallerySection.match(/data-program-slide/g) || []).length;
if (photoSlides !== 5) fail("programme slideshow must contain five selected educational-photo slides (found " + photoSlides + ")");
else pass("programme slideshow contains five selected educational-photo slides");
if (/3231358|4622108|photograph-of-girls-in-a-classroom|indian-students-doing-homework-in-campus-meadow/i.test(gallerySection) || html.includes("Yogendra Singh") || html.includes("Kiran Pokuri Photography")) fail("the two specifically rejected school/study photographs or their credits remain");
else pass("both specifically rejected photographs and their credits are removed");
const vectorAssets = [
  "assets/ecat-vector-foundation.svg",
  "assets/ecat-vector-mentoring.svg",
  "assets/ecat-vector-science.svg"
];
for (const asset of vectorAssets) {
  if (!gallerySection.includes('src="' + asset + '"')) fail("homepage gallery is missing " + asset);
  else if (!fs.existsSync(asset)) fail("referenced vector artwork file does not exist: " + asset);
  else {
    const imageTag = gallerySection.split("<img").find(fragment => fragment.includes('src="' + asset + '"')) || "";
    if (!imageTag.includes('alt="') || !imageTag.includes('width="1200"') || !imageTag.includes('height="800"') || !imageTag.includes('decoding="async"')) {
      fail(asset + " needs meaningful alt text, intrinsic dimensions and asynchronous decoding");
    }
  }
}
if (!gallerySection.includes('data-i18n="galleryIntro"') || !gallerySection.includes('data-i18n="galleryTitle"')) fail("gallery needs the professional, translatable introduction and title");
else pass("gallery uses polished, translatable learning-pathway copy");
const vectorCss = read("assets/homepage-overrides.css");
if (!vectorCss.includes(".ecat-vector-art-grid{grid-column:1/-1;") || !vectorCss.includes("object-fit:contain") || !vectorCss.includes("height:clamp(230px,22vw,290px)")) fail("ECAT vector cards must span the full gallery width, stay uncropped and render at a substantial size");
else pass("ECAT vector cards span the gallery and display as large, uncropped illustrations");
if (/images\.openai\.com\/static-rsc/i.test(html)) fail("homepage contains temporary OpenAI archive image URLs");
else pass("homepage does not reference temporary OpenAI image URLs");
if (!html.includes('<script src="assets/programme-slideshow.js" defer></script>')) fail("programme slideshow controller is not loaded by the homepage");
else pass("programme slideshow controller is loaded");
if (!html.includes('<link rel="stylesheet" href="assets/programme-slideshow.css">')) fail("programme slideshow responsive stylesheet is not loaded by the homepage");
else pass("programme slideshow responsive stylesheet is loaded");
if (/<style\b|\sstyle=["']/i.test(html)) fail("homepage still contains inline styles");
else pass("homepage CSS is externalised");
const homepageCsp = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1] || "";
const mitraBridgeSource = read("assets/mitra-ai.js");
const mitraEndpoint = mitraBridgeSource.match(/const MITRA_API_ENDPOINT = "([^"]*)"/)?.[1] || "";
const mitraFallbackEndpoint = mitraBridgeSource.match(/const MITRA_FALLBACK_ENDPOINT = "([^"]*)"/)?.[1] || "";
const mitraSiteKey = mitraBridgeSource.match(/const TURNSTILE_SITE_KEY = "([^"]*)"/)?.[1] || "";
const localRouteAt = mitraBridgeSource.indexOf("ECAT_MITRA_LOCAL_ANSWER(value)");
const firstTokenAt = mitraBridgeSource.indexOf("getTurnstileToken()");
if (localRouteAt < 0 || firstTokenAt < 0 || localRouteAt > firstTokenAt) fail("Mitra must answer recognised ECAT questions locally before Turnstile or any Worker call");
else pass("Mitra local-first FAQ routing runs before Turnstile and Worker requests");
if (!mitraBridgeSource.includes("MITRA_FALLBACK_ENDPOINT") || !mitraBridgeSource.includes("postWithWorkerFailover") ||
    !mitraBridgeSource.includes("statusCode === 429") || !mitraBridgeSource.includes("statusCode >= 500") ||
    !mitraBridgeSource.includes("(response.ok && !answer)")) fail("Mitra AI must silently fail over on 429, 5xx and network timeouts");
else pass("Mitra AI supports primary/standby failover for rate limits, server errors and timeouts");
if (!html.includes('id="mitra-advanced-toggle"') || !mitraBridgeSource.includes("advancedModeEnabled")) fail("Mitra Advanced AI toggle is missing");
else pass("Mitra includes an Advanced AI on/off toggle");
if (!mitraBridgeSource.includes('appearance: "interaction-only"') || !html.includes('id="mitra-turnstile-row" class="mitra-turnstile-slot" hidden')) {
  fail("Mitra Turnstile must be interaction-only and appear in its own hidden row only when needed");
} else pass("Mitra Turnstile is interaction-only and has a dedicated hidden row");
if (!html.includes('<link rel="preconnect" href="https://challenges.cloudflare.com" crossorigin>')) {
  fail("homepage should preconnect to Cloudflare before Mitra is opened");
} else pass("homepage preconnects to Cloudflare's Turnstile origin");
const preloadStart = mitraBridgeSource.indexOf("function preloadTurnstileForAdvancedMode()");
const preloadEnd = mitraBridgeSource.indexOf("\n  async function ensureTurnstileWidget()", preloadStart);
const preloadBody = preloadStart >= 0 && preloadEnd > preloadStart
  ? mitraBridgeSource.slice(preloadStart, preloadEnd)
  : "";
const toggleStart = mitraBridgeSource.indexOf('advancedToggle.addEventListener("click"');
const toggleEnd = mitraBridgeSource.indexOf("\n    });", toggleStart);
const toggleBody = toggleStart >= 0 && toggleEnd > toggleStart
  ? mitraBridgeSource.slice(toggleStart, toggleEnd)
  : "";
if (!preloadBody.includes("loadTurnstileApi().catch") ||
    !toggleBody.includes("if (advancedModeEnabled) preloadTurnstileForAdvancedMode();") ||
    mitraBridgeSource.includes("preloadTurnstileForMitraOpen")) {
  fail("Mitra must preload the Turnstile API only after Advanced AI is explicitly switched on");
} else pass("Mitra preloads Turnstile only after the user enables Advanced AI; widget rendering remains deferred");
if (!/id="mitra-advanced-toggle"[^>]*aria-pressed="false">Advanced AI: Off/.test(html) ||
    !mitraBridgeSource.includes("let advancedModeEnabled = false") ||
    !html.includes("Instant ECAT guide active — turn on Advanced AI for subject help.")) {
  fail("Mitra must start in Advanced AI off mode with a clear instant-guide explanation");
} else pass("Mitra defaults to the instant ECAT guide with Advanced AI off");
if (!mitraBridgeSource.includes('event.key !== "Enter"') ||
    !mitraBridgeSource.includes("form.requestSubmit()") ||
    !mitraBridgeSource.includes("if (event.shiftKey) return")) {
  fail("Mitra input must submit on Enter without Shift and preserve Shift+Enter");
} else pass("Mitra binds Enter to the normal form submit handler without treating Shift+Enter as Send");
if (!html.includes('id="mitra-topics-toggle"') ||
    !mitraBridgeSource.includes("collapseTopicsAfterFirstMessage()") ||
    !mitraBridgeSource.includes('topics.hidden = true')) {
  fail("Mitra must collapse quick topics after the first message and provide a Show topics control");
} else pass("Mitra collapses quick topics after the first message and exposes a Show topics toggle");
const mitraUxCss = read("assets/homepage-overrides.css");
if (!mitraUxCss.includes("min-height:0") ||
    !mitraUxCss.includes("max-height:none") ||
    !mitraUxCss.includes("max-height:92px") ||
    !mitraUxCss.includes("overflow-y:auto") ||
    !mitraUxCss.includes("flex:1 1 0") ||
    !mitraUxCss.includes("flex:0 0 auto") ||
    !mitraUxCss.includes("font-size:15px")) {
  fail("Mitra panel must keep fixed controls visible and give the transcript/topics independent scroll areas");
} else pass("Mitra panel uses shrinkable transcript scrolling and a capped, independently scrollable topics list");
if (!mitraUxCss.includes("bottom:calc(12px + env(safe-area-inset-bottom,0px))") ||
    !/calc\(100dvh - (?:64|88)px - env\(safe-area-inset-top,0px\) - env\(safe-area-inset-bottom,0px\)\)/.test(mitraUxCss)) {
  fail("Mitra panel must fit inside the dynamic viewport and respect mobile safe areas");
} else pass("Mitra panel is bounded by the visible viewport and mobile safe area");
if (!mitraBridgeSource.includes("For subject doubts, contact our teachers on WhatsApp: 8101375578.") ||
    !mitraBridgeSource.includes("Advanced AI provides quick study guidance alongside ECAT’s teaching team.") ||
    !mitraBridgeSource.includes("Please keep private personal details out of chat.")) {
  fail("Mitra disclaimer must describe the active mode and its WhatsApp/privacy guidance");
} else pass("Mitra disclaimer changes between instant ECAT information and AI study guidance");
if (!mitraBridgeSource.includes('checking: "Checking your question securely…"') ||
    !mitraBridgeSource.includes('writing: "Quick check complete ✓ — writing your answer…"') ||
    !mitraBridgeSource.includes("status.textContent = progress.writing")) {
  fail("Mitra must clearly report the security-check and answer-generation stages");
} else pass("Mitra shows a clear transition from completed security check to answer generation");
const mitraWorkerResponseStyle = read("mitra-worker/src/index.js");
if (!mitraWorkerResponseStyle.includes("aim for 3–5 short, clear lines") ||
    !mitraWorkerResponseStyle.includes("max_tokens: 800")) {
  fail("Mitra Worker should prefer concise school answers while preserving worked steps and a lower output cap");
} else pass("Mitra Worker prefers concise answers, preserves necessary worked steps and caps output at 800 tokens");
if (/\.ready\s*\(/.test(mitraBridgeSource) ||
    !mitraBridgeSource.includes('script.addEventListener("load", loaded, { once: true })') ||
    !mitraBridgeSource.includes("script.onload = loaded") ||
    !mitraBridgeSource.includes('script.setAttribute("data-turnstile-api", "")') ||
    !mitraBridgeSource.includes("turnstileWidgetId = api.render(container, {") ||
    !mitraBridgeSource.includes("item.src && item.src.startsWith(apiPrefix)") ||
    /script\.(?:async|defer)\s*=/.test(mitraBridgeSource)) {
  fail("Mitra Turnstile must reuse an existing API script and render after onload without ready(), async or defer flags");
} else pass("Mitra Turnstile reuses the shared API script and renders directly after onload without ready(), async or defer flags");
if (mitraEndpoint && !mitraSiteKey) fail("Mitra Worker endpoint cannot be enabled without a Turnstile site key");
if (mitraSiteKey && !/^[A-Za-z0-9_-]{10,300}$/.test(mitraSiteKey)) fail("Mitra public Turnstile site key has an invalid format");
if (mitraEndpoint) {
  try {
    const endpoint = new URL(mitraEndpoint);
    const connectDirective = homepageCsp.split(";").find(directive => directive.trim().startsWith("connect-src ")) || "";
    if (endpoint.protocol !== "https:" || !endpoint.pathname.endsWith("/chat")) fail("Mitra Worker endpoint must be an HTTPS /chat URL");
    if (!connectDirective.split(/\s+/).includes(endpoint.origin)) fail("Mitra Worker origin is missing from the exact homepage CSP connect-src allowlist");
    else pass("Mitra primary Worker endpoint is configured with an exact HTTPS CSP origin");
    if (!mitraFallbackEndpoint) fail("Mitra standby Worker endpoint is missing");
    else {
      const standby = new URL(mitraFallbackEndpoint);
      if (standby.protocol !== "https:" || !standby.pathname.endsWith("/chat")) fail("Mitra standby endpoint must be an HTTPS /chat URL");
      if (!connectDirective.split(/\s+/).includes(standby.origin)) fail("Mitra standby Worker origin is missing from the exact homepage CSP connect-src allowlist");
      else pass("Mitra standby Worker endpoint is configured with an exact HTTPS CSP origin");
    }
  } catch (_) { fail("Mitra Worker endpoint is not a valid absolute URL"); }
} else pass("Mitra remote endpoint remains disabled until its exact Worker URL is deployed; the public Turnstile site key is ready");
if (homepageCsp.includes("https://*.workers.dev") || /style-src[^;]*unsafe-inline/.test(homepageCsp) || !homepageCsp.includes("style-src-elem 'self'") || !homepageCsp.includes("style-src-attr 'none'") || !homepageCsp.includes("img-src 'self' data: https://images.pexels.com") || !homepageCsp.includes("connect-src 'self' https://challenges.cloudflare.com https://turnstile-verify.ecat007.workers.dev")) {
  fail("homepage CSP must deny inline styles and wildcard Worker origins while allowing only the required Pexels image CDN");
} else pass("homepage CSP denies inline styles and wildcard Worker origins, with a single approved stock-image CDN");
if ((html.match(/alt="Mitra, ECAT’s information assistant for classes, admission and centre details"/g)||[]).length !== 2) fail("both Mitra images need accurate alternative text describing the information-assistant role");
else pass("both Mitra images describe ECAT information help accurately for screen readers");
if (!read("mitra-worker/src/index.js").includes("You are MITRA, the welcoming ECAT website information assistant") ||
    !read("mitra-worker/src/index.js").includes("SCOPE — ADVANCED LEARNING MODE") ||
    !mitraBridgeSource.includes("Mitra · ECAT Information Assistant")) {
  fail("Mitra Worker, active UI title and advanced-learning scope are inconsistent");
} else pass("Mitra Worker and active interface are aligned for ECAT information and advanced learning");
if (!/id="n" type="text"[^>]*minlength="2"[^>]*maxlength="80"[^>]*pattern=/.test(html)) fail("admission name input needs safe text pattern and length bounds");
else pass("admission name input has type, pattern and length validation");
if (!/id="ci" name="chat-question" minlength="2" maxlength="300"/.test(html) || !/id="cf" class="mitra-compose" autocomplete="off"/.test(html)) fail("Mitra question field needs required 2–300 character limits and autocomplete disabled");
else pass("Mitra question field has a 2–300 character limit and autocomplete disabled");
if (!/id="f" action="#enquiry" method="post" autocomplete="on"/.test(html) || !/id="n" type="text" name="name" minlength="2" maxlength="80"/.test(html) || !/id="contactEmail" type="email" name="email" maxlength="254" autocomplete="email"[^>]*required/.test(html) || !/id="c" name="class_course" required/.test(html) || !/id="learningPoint" name="learning_point" required/.test(html) || !/id="contactChoice" name="contact_choice" required/.test(html) || !/id="m" name="message" rows="4" minlength="4" maxlength="800" placeholder="Write your question here…" required/.test(html)) fail("secure admission form must keep bounded identity, email, course, contact and message fields");
else pass("secure admission form has required identity, email, course, contact and message fields");
if (!html.includes('id="admission-turnstile" class="cf-turnstile"')) fail("admission form must include its lazy Turnstile container");
else pass("admission form includes a lazy-loaded Turnstile container");
if (html.includes('<script src="https://challenges.cloudflare.com/turnstile/v0/api.js"') || !html.includes('<script src="assets/contact-form.js" defer></script>')) fail("Turnstile must not load globally for instant local Mitra answers; the secure contact-form controller must remain loaded");
else pass("Turnstile is not loaded globally; the secure contact-form controller loads it on demand");
const contactFormSource = read("assets/contact-form.js");
if (!contactFormSource.includes('appearance: "interaction-only"') || !contactFormSource.includes('form.addEventListener("focusin"')) fail("admission form Turnstile must be lazy-loaded with interaction-only appearance");
else pass("admission form Turnstile uses lazy interaction-only rendering");
if (/\.ready\s*\(/.test(contactFormSource) ||
    /script\.(?:async|defer)\s*=/.test(contactFormSource) ||
    !contactFormSource.includes("script.onload = loaded") ||
    !contactFormSource.includes("api.render(widgetContainer") ||
    !contactFormSource.includes("10000") || !contactFormSource.includes("60000") ||
    !contactFormSource.includes("https://wa.me/918101375578") ||
    !contactFormSource.includes("Please complete the quick security check above, then tap Send again.") ||
    !contactFormSource.includes("Security check completed ✓ — tap Send to submit.") ||
    !contactFormSource.includes("tokenWaitTimedOut && !challengeVisible") ||
    !contactFormSource.includes("preserveTokenForSecondTap") ||
    !contactFormSource.includes("error?.turnstileLoadFailure") ||
    contactFormSource.includes('showWhatsAppFallback(error?.message')) {
  fail("admission Turnstile must show calm waiting/ready copy and offer WhatsApp only for real verification load or 10-second timeout failures");
} else pass("admission Turnstile uses calm waiting and ready messages, a deliberate second tap and narrowly scoped WhatsApp recovery");
if (!contactFormSource.includes('https://turnstile-verify.ecat007.workers.dev') || !contactFormSource.includes('"cf-turnstile-response"') || !contactFormSource.includes('result.success !== true') || !contactFormSource.includes('credentials: "omit"')) fail("contact form must send the Turnstile token to the exact Worker and handle its success result");
else pass("contact form posts the Turnstile token to the exact Worker and handles success without credentials");
if (!html.includes('<script src="assets/ecat-security.js" defer></script>')) fail("browser-side form hardening script is not loaded");
else pass("browser-side form hardening script is loaded");
if (!html.includes('href="privacy-policy.html">Privacy Policy</a>')) fail("homepage footer is missing the privacy policy link");
else pass("homepage footer links to the privacy policy");
const programSlide = html.match(/<article[^>]*class="ad-slide program-feature"[^>]*>[\s\S]*?<\/article>/i)?.[0] || "";
if (!programSlide) fail("programme showcase slide is missing");
else if (!programSlide.includes('href="#campus-gallery"')) fail("programme showcase should link to the educational gallery");
else pass("programme showcase links back to the educational gallery");
const footerStart = html.indexOf("<footer>");
const footerEnd = html.indexOf("</footer>", footerStart);
const footer = footerStart >= 0 && footerEnd >= 0 ? html.slice(footerStart, footerEnd + 9) : "";
if (!footer.includes('class="footer-illustration-note"') || !footer.includes("curated visual collection") || !footer.includes("Pexels")) fail("footer needs concise visual-showcase copy and photography credits");
else pass("footer uses concise brand copy and retains photography attribution");
const programmeJs = read("assets/programme-slideshow.js");
const programmeCss = read("assets/programme-slideshow.css");
if (!programmeJs.includes("IntersectionObserver") || !programmeJs.includes("visibilitychange")) fail("programme slideshow must pause and resume based on visibility");
else pass("programme slideshow observes viewport and browser-tab visibility");
if (!programmeJs.includes("5000") || !programmeJs.includes("focusin") || !programmeJs.includes("touchend") || !programmeJs.includes("ArrowRight") || !programmeJs.includes("event.stopPropagation()")) fail("programme slideshow autoplay, keyboard/touch navigation or nested-event isolation is missing");
else pass("programme slideshow supports five-second autoplay, keyboard/touch navigation and isolated nested gestures");
if (!programmeCss.includes("object-fit: cover") || !programmeCss.includes("max-width: 760px") || !programmeCss.includes("prefers-reduced-motion: reduce") || !programmeCss.includes("height: clamp")) fail("programme slideshow needs responsive sizing, image cropping and reduced-motion styling");
else pass("programme slideshow CSS supports responsive sizing and reduced-motion preferences");
if (!html.includes('href="#campus-gallery" data-i18n="navPhotos">Gallery</a>')) fail("educational gallery navigation link is missing");
else pass("educational gallery is directly accessible from the main navigation");
if (!read("assets/homepage-overrides.css").includes("#toTop{left:20px;right:auto;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:6}")) fail("scroll-to-top must not overlap Mitra");
else pass("scroll-to-top is positioned away from the Mitra launcher");

const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) fail("duplicate HTML IDs: " + [...new Set(duplicates)].join(", "));
else pass("no duplicate HTML IDs");

const premiumSource = read("assets/ecat-premium.js");
if (!premiumSource.includes("#campus-gallery .gallery-heading") || premiumSource.includes("#learning-gallery")) fail("premium scroll-reveal must target the restored gallery ID");
else pass("premium scroll-reveal targets the restored gallery ID");

const heroStart = html.indexOf('<h1 lang="en-IN">');
const heroEnd = html.indexOf("</h1>", heroStart);
const heroHeading = heroStart >= 0 && heroEnd >= 0 ? html.slice(heroStart, heroEnd + 5) : "";
if (!heroHeading.includes('data-i18n="heroTitle"') || !heroHeading.includes('class="hero-sub" data-i18n="heroSubtitle"')) fail("hero title and board subtitle must be separate semantic translation nodes");
else pass("hero heading uses separate, safe title and board-subtitle translation nodes");
if (html.includes("data-i18n-html")) fail("homepage must not inject translated markup through data-i18n-html");
else pass("homepage does not use HTML-bearing translation attributes");

const coreSource = read("assets/ecat-core.js");
function extractBalancedObject(source, openingBraceIndex) {
  if (source[openingBraceIndex] !== "{") return "";
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = openingBraceIndex; i < source.length; i++) {
    const char = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === "\`") quote = char;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return source.slice(openingBraceIndex, i + 1);
  }
  return "";
}
function getLanguageDictionarySource(language) {
  const declaration = coreSource.indexOf("const translations={");
  const languageMarker = declaration >= 0 ? coreSource.indexOf(language + ":{", declaration) : -1;
  if (languageMarker < 0) return "";
  let combined = extractBalancedObject(coreSource, languageMarker + language.length + 1);
  const marker = "Object.assign(translations." + language + ",{";
  let cursor = declaration;
  while (true) {
    const assignment = coreSource.indexOf(marker, cursor);
    if (assignment < 0) break;
    const openingBrace = assignment + marker.length - 1;
    const object = extractBalancedObject(coreSource, openingBrace);
    if (!object) break;
    combined += "\n" + object;
    cursor = openingBrace + object.length;
  }
  return combined;
}
const homepageTranslationKeys = [...new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map(match => match[1]))];
for (const language of ["bn", "en", "hi"]) {
  const dictionary = getLanguageDictionarySource(language);
  const dictionaryKeys = new Set([...dictionary.matchAll(/([A-Za-z][A-Za-z0-9]*):\s*['"\x60]/g)].map(match => match[1]));
  const missingKeys = homepageTranslationKeys.filter(key => !dictionaryKeys.has(key));
  if (missingKeys.length) fail(language + " translation dictionary is missing homepage keys: " + missingKeys.join(", "));
  else pass(language + " translation dictionary covers all " + homepageTranslationKeys.length + " homepage text fields");
}
const translatedHeroTitles = [...coreSource.matchAll(/heroTitle:'([^']*)'/g)].map(match => match[1]);
const translatedHeroSubtitles = [...coreSource.matchAll(/heroSubtitle:'([^']*)'/g)].map(match => match[1]);
if (translatedHeroTitles.length < 6 || translatedHeroTitles.some(value => /[<>]/.test(value))) fail("hero title translations must be plain text in Bengali, English and Hindi dictionaries");
else pass("hero title dictionary values are plain text; no HTML tags can leak into the page");
const latestHeroSubtitles = translatedHeroSubtitles.slice(-3);
if (latestHeroSubtitles.length !== 3 || latestHeroSubtitles.some(value => /[<>]/.test(value) || !/Class XII|कक्षा XII/.test(value)) || !html.includes("Bengali &amp; English medium · WBBSE, WBCHSE, CBSE &amp; CISCE")) fail("hero translations must use a short class/location subtitle while the summary preserves all board and medium information");
else pass("hero translations use a compact local subtitle and the summary retains all supported boards and mediums");
const heroSummaryMarkup = homepageMarkup.match(/<p[^>]*data-i18n="heroSummary"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || "";
if (!/CISCE<br\s*\/>\s+Fees/i.test(heroSummaryMarkup)) fail("bilingual hero summary must keep whitespace after its line break so en to bi restoration does not concatenate CISCE and Fees");
else pass("bilingual hero summary keeps CISCE and Fees separated after language restoration");
if (coreSource.includes("renderHeroTitle") || coreSource.includes("restoreHeroTitle")) fail("legacy HTML-parsing hero renderer must be removed");
else pass("legacy fragile HTML parser is removed from language switching");

if (/\b(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(/i.test(coreSource)) {
  fail("ECAT core must not write translated content through HTML sinks");
} else pass("ECAT core translations use safe DOM text nodes");

if (fs.existsSync("a.html") || fs.existsSync("B.html")) {
  fail("unused legacy password-demo pages must not remain in the active repository");
} else pass("unused legacy password-demo pages are absent");


const readme = read("README.md");
const coreJs = read("assets/ecat-core.js");
const publicGoogleLinkSources = html + "\\n" + coreJs + " " + readme;
if (publicGoogleLinkSources.includes("https://share.google/VwIIbLHQxvUFkw81a4")) {
  fail("old shortened ECAT Google profile link remains in the homepage or Quick Help");
} else pass("homepage and Quick Help do not use the old shortened Google link");
if (!coreJs.includes("https://www.google.com/maps/search/?api=1&query=ECAT%20Danrpur%20Hooghly&query_place_id=ChIJ09U2y-SL-DkRdmEpDDVVNIk")) fail("Quick Help verified Google Place ID link missing");
else pass("Quick Help uses the verified Google Place ID URL");
if (!html.includes("https://www.google.com/maps/search/?api=1") || !html.includes("query_place_id=ChIJ09U2y-SL-DkRdmEpDDVVNIk")) fail("verified ECAT Google Maps Place ID link missing from homepage");
else pass("homepage uses the verified ECAT Google Maps Place ID URL");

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
    const googleProfile = (Array.isArray(schema.sameAs) ? schema.sameAs : []).find((url) =>
      typeof url === "string" && url.includes("query_place_id=ChIJ09U2y-SL-DkRdmEpDDVVNIk")
    );
    if (!googleProfile || googleProfile.includes("&amp;")) fail("JSON-LD Google profile URL is missing or malformed");
    else pass("JSON-LD Google profile URL contains a valid Place ID query");
    const places = Array.isArray(schema.location) ? schema.location : [];
    const hasDanrpur = places.some(place => place?.["@type"] === "Place" && place.name === "ECAT · Danrpur");
    const hasPuinan = places.some(place => place?.["@type"] === "Place" && place.name === "ECAT · Puinan (Babnan More)");
    if (!hasDanrpur || !hasPuinan) fail("EducationalOrganization JSON-LD must include both named ECAT learning locations");
    else pass("EducationalOrganization JSON-LD includes Danrpur and Puinan learning locations");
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
if (sitemapUrls.length !== 10) fail("sitemap should list the homepage, four main information pages, games hub, three game pages and privacy page");
const requiredSitemapUrls = Object.values(expectedCanonicals);
if (requiredSitemapUrls.some((url) => !sitemapUrls.includes(url))) fail("sitemap is missing one or more canonical ECAT routes");
if (sitemapUrls.some((url) => !url.startsWith("https://e-cat007.github.io/2025ECAT/"))) fail("sitemap contains a non-canonical URL");
else pass("sitemap lists all ten canonical ECAT routes");

const feeScan = ["index.html", "assets/ecat-core.js", "assets/mitra-ai.js"].map(read).join("\n");
if (/no admission fee|does not charge an admission fee|admission fee নেই|admission fee नहीं है|ভর্তি ফি নেই|कोई Admission Fee नहीं/i.test(feeScan)) fail("unverified admission-fee waiver claim remains");
else if (/may receive free support after assessment/i.test(feeScan)) fail("Mitra must describe need-based support as an individual consideration, not an expected outcome");
else if (!/Fees are discussed (?:only )?after counselling/i.test(feeScan)) fail("homepage must retain the current fees-after-counselling policy");
else if (!/ফি নিয়ে পরামর্শের পর আলোচনা করা হয়/.test(feeScan) || !/फीस पर चर्चा केवल परामर्श के बाद होती है/.test(feeScan)) fail("Mitra fee policy must be available in Bengali and Hindi");
else pass("homepage and Mitra fee wording match the counselling-first policy in all language modes");


const worker = read("mitra-worker/src/index.js");
const workerConfig = read("mitra-worker/wrangler.toml");
if (!worker.includes("origin !== allowedOrigin")) fail("Mitra Worker exact-origin guard missing");
else pass("Mitra Worker exact-origin guard exists in source");
if (!worker.includes("verdict.success === true && verdict.hostname === expectedHostname && verdict.action === \"mitra-chat\"")) {
  fail("Mitra server-side Turnstile success, hostname and action verification missing");
} else pass("Mitra server-side Turnstile verification guard exists in source");
if (!worker.includes("env.MITRA_RATE_LIMITER") || !workerConfig.includes('name = "MITRA_RATE_LIMITER"')) {
  fail("Mitra fail-closed rate limiter binding or code check missing");
} else pass("Mitra rate-limiter binding and fail-closed code check exist");
if (!worker.includes("MAX_BODY_BYTES") || !worker.includes("16_384")) fail("Mitra request body size limit missing");
else pass("Mitra streamed request body size limit exists");
if (!worker.includes('parsed.protocol === "https:"')) fail("Mitra source URL HTTPS validation missing");
else pass("Mitra search citations are restricted to HTTPS URLs");
if (!worker.includes("BOARD_OPTIONS") || !worker.includes("CLASS_OPTIONS") || !worker.includes("SUBJECT_OPTIONS") ||
    !worker.includes("allowedOption(body.board") || !worker.includes("allowedOption(body.classLevel") || !worker.includes("allowedOption(body.subject")) {
  fail("Mitra board, class and subject context must use explicit allowlists");
} else pass("Mitra board, class and subject context uses explicit allowlists");
if (!worker.includes("MAX_HISTORY_ITEMS") || !worker.includes("Quoted prior Mitra reply (unverified; client-provided)") ||
    !worker.includes("UNVERIFIED CLIENT-SUPPLIED CHAT HISTORY") || worker.includes("...cleanHistory(body.history)")) {
  fail("Mitra chat history must be bounded and passed as unverified quoted context, not client-controlled assistant roles");
} else pass("Mitra chat history is bounded and cannot inject client-controlled assistant-role messages");
if (!worker.includes("normalizeAllowedOrigin") || !worker.includes("parsed.origin")) fail("Mitra ALLOWED_ORIGIN must be URL-normalized and safely validated");
else pass("Mitra ALLOWED_ORIGIN is normalized and validated");
if (!worker.includes('request.method !== "GET"') || !worker.includes('path === "/health"')) fail("Mitra health endpoint must be GET-only");
else pass("Mitra health endpoint is GET-only");
if (!worker.includes("if (!ip) return json") || worker.includes('|| "unknown"')) fail("Mitra must fail closed when the Cloudflare client IP header is absent");
else pass("Mitra fails closed instead of pooling headerless clients into an unknown rate-limit bucket");
if (worker.indexOf("await verifyTurnstile") < 0 || worker.indexOf("if (abusive(question))") < worker.indexOf("await verifyTurnstile")) fail("Mitra abuse moderation must run only after Turnstile verification");
else pass("Mitra Turnstile verification precedes the abuse moderation response");
if (!worker.includes("Tavily returned HTTP")) fail("Mitra must log non-2xx Tavily search responses");
else pass("Mitra logs non-2xx Tavily responses");

const mitraFront = read("assets/mitra-ai.js");
if (/\.(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(/i.test(mitraFront)) {
  fail("Mitra frontend contains an unsafe HTML-writing sink");
} else if (
  mitraFront.includes("function formatMitraMessage(el, rawText)") &&
  mitraFront.includes("span.textContent = line") &&
  mitraFront.includes("formatMitraMessage(p, text)") &&
  mitraFront.includes("a.textContent = source.title")
) {
  pass("Mitra answer messages and source titles are rendered as safe DOM text nodes, not HTML");
} else {
  fail("Mitra safe text rendering pattern changed; requires manual security review");
}

const homepage = read("index.html");
for (const [label, selector] of [
  ["Mitra launcher portrait", 'class="mitra-bot-icon" aria-hidden="true"><img'],
  ["Mitra chat-header portrait", 'class="mitra-header-bot" aria-hidden="true"><img']
]) {
  if (!homepage.includes(selector)) fail(label + " is missing");
  else pass(label + " is present");
}
if (homepage.includes('<svg viewBox="0 0 64 64" fill="none">')) {
  fail("Old robot-face SVG remains in the Mitra launcher or chat header");
} else pass("Old robot-face SVG removed from Mitra UI");

const mitraCore = read("assets/ecat-core.js");
if (!mitraCore.includes("const quickLabels={bi:['About ECAT','Admission / ভর্তি'") ||
    !mitraCore.includes("en:['About ECAT','Admission'") ||
    !mitraCore.includes("bn:['ECAT পরিচিতি','ভর্তি'") ||
    !mitraCore.includes("hi:['ECAT परिचय','प्रवेश'")) {
  fail("Mitra quick questions must include About ECAT and Admission in all four language modes");
} else pass("Mitra quick questions include About ECAT and Admission in all four language modes");
if ((mitraCore.match(/admission:'/g) || []).length < 4) fail("Mitra admission FAQ is missing one or more language answers");
else pass("Mitra has admission FAQ answers in all four language modes");
if (!mitraCore.includes("return 'admission'") || !mitraCore.includes("function addSectionLink(key)")) {
  fail("Mitra admission routing or page-navigation links are missing");
} else pass("Mitra admission questions route to the admission answer and enquiry form");
if (!mitraCore.includes("প্রবেশ পরীক্ষা") || !mitraCore.includes("प्रवेश परीक्षा")) {
  fail("Mitra entrance questions must recognise Bengali and Hindi exam wording");
} else pass("Mitra recognises Bengali and Hindi entrance-exam wording");
if (!mitraFront.includes("contextRow.hidden = !MITRA_READY")) {
  fail("Inactive AI board/class/subject selectors must be hidden to avoid misleading students");
} else pass("Inactive AI selectors are hidden until the secure tutor is connected");
if (homepage.includes("Live sources")) fail("Mitra launcher must not claim live sources while the AI Worker is unconfigured");
else pass("Mitra launcher does not promise unavailable live sources");
if (!homepage.includes("ECAT · Puinan (Babnan More)")) fail("Puinan coaching point name should include both Puinan and Babnan More");
else pass("Puinan centre is named consistently with its Babnan More landmark");
const centresPolicy = homepage + "\n" + read("coaching-danrpur-hooghly.html") + "\n" + read("about-ecat.html") + "\n" + read("assets/ecat-core.js");
if (!centresPolicy.includes("currently used only for urgent cases") || !centresPolicy.includes("very limited capacity") || !centresPolicy.includes("online classes")) {
  fail("Puinan must be urgent-cases-only with very limited capacity, while Danrpur/online options are recommended");
} else pass("Danrpur/online priority and urgent-cases-only Babnan policy are published");
if (!homepage.includes('id="vw" type="button" aria-label="Switch between mobile and desktop layout preview"') ||
    !mitraCore.includes("setAttribute('aria-label',mode==='mobile'?")) {
  fail("Mobile/desktop preview toggle must have a screen-reader label that updates with its state");
} else pass("Mobile/desktop preview toggle has an accessible dynamic label");
if (!homepage.includes('id="learning-points"') || !mitraCore.includes("'#learning-points'")) {
  fail("Mitra centre shortcut does not point to the learning-centres section");
} else pass("Mitra centre shortcut points to the correct learning-centres section");
if (!homepage.includes('id="enquiry"') || !mitraCore.includes("'#enquiry'")) {
  fail("Mitra admission and fee shortcuts do not point to the enquiry form");
} else pass("Mitra admission and fee shortcuts point to the enquiry form");
if (!mitraCore.includes("quickLabels={bi:['About ECAT','Admission / ভর্তি'") ||
    !mitraCore.includes("'Study help'") ||
    !mitraCore.includes("'পড়াশোনার সাহায্য'") ||
    !mitraCore.includes("'पढ़ाई में मदद'")) {
  fail("Mitra quick questions should include multilingual study-help shortcuts");
} else pass("Mitra offers multilingual study-help quick questions");
if ((mitraCore.match(/about:'/g) || []).length < 4 || !mitraCore.includes("return 'about'")) {
  fail("Mitra is missing the About ECAT answer in one or more language modes");
} else pass("Mitra has multilingual About ECAT answers");
if (!mitraCore.includes("if(key==='unknown'||key==='contact')addHandoff();")) {
  fail("Contact questions must show direct WhatsApp handoff links");
} else pass("Mitra contact questions show direct coaching and counselling links");
for (const [label, pattern] of [
  ["admission intent", "apply|application|register|join"],
  ["centre intent", "danrpur|danpur|gobindapur|babnan|puinan|address|location"],
  ["counselling intent", "counselling|counseling"],
  ["open-ended study questions routed to Advanced AI", "return 'unknown'"],
  ["About ECAT intent", "about ecat"],
]) {
  if (!mitraCore.includes(pattern)) fail("Mitra is missing common student wording for " + label);
  else pass("Mitra recognises common wording for " + label);
}

if (!read("mitra-worker/src/index.js").includes("step-by-step problem solving")) fail("Mitra Advanced AI must support step-by-step learning explanations");
else pass("Mitra Advanced AI supports step-by-step learning explanations");

const chatSecuritySource = read("assets/ecat-security.js");
if (chatSecuritySource.includes("lastChatSubmit") || chatSecuritySource.includes("Please wait a moment before sending another question")) {
  fail("Client-side chat cooldown must not delay instant local answers; rely on server-side AI rate limiting");
} else pass("Mitra has no client-side chat delay; Worker rate limiting remains responsible for AI traffic");

const front = read("assets/mitra-ai.js");
if (!front.includes("MITRA_API_ENDPOINT")) fail("Mitra endpoint configuration missing");
else pass("Mitra endpoint setting exists in front-end");


// ECAT homepage: announcement, shared contacts and cross-linked learning games.
const batchSection = html.match(/<aside[^>]*id="danrpurMorningBatch"[^>]*>[\s\S]*?<\/aside>/i)?.[0] || "";
if (!batchSection || !batchSection.includes("২ জানুয়ারি ২০২৭") || !batchSection.includes("Bengali-medium morning batch")) {
  fail("Danrpur Bengali-medium morning batch must show the 2 January 2027 start date");
} else pass("Danrpur Bengali-medium morning batch and 2 January 2027 start date are visible");
if (html.includes("শীঘ্রই শুরু")) fail("outdated 'starting soon' morning-batch wording remains");
else pass("outdated 'starting soon' wording removed from the homepage");
const contactDirectory = html.match(/<section[^>]*id="contact-directory"[^>]*>[\s\S]*?<\/section>/i)?.[0] || "";
for (const number of ["7003818850","8101375578","8900032981","9800487785"]) {
  if (!contactDirectory.includes(number)) fail("ECAT contact directory is missing " + number);
}
if (contactDirectory && ["7003818850","8101375578","8900032981","9800487785"].every(number => contactDirectory.includes(number))) {
  pass("all four ECAT phone numbers are organised in the homepage contact directory");
}

// Puinan batch enquiries must go to the coaching WhatsApp, not the separate counselling line.
const centresPage = read("coaching-danrpur-hooghly.html");
const puinanPages = html + "\n" + centresPage;
if (/href="https:\/\/wa\.me\/918900032981[^"]*(Puinan|Babnan)/i.test(puinanPages) ||
    !/href="https:\/\/wa\.me\/918101375578[^"]*(Puinan|Babnan)/i.test(html) ||
    !/href="https:\/\/wa\.me\/918101375578[^"]*(Puinan|Babnan)/i.test(centresPage)) {
  fail("Puinan enquiry buttons must use Coaching WhatsApp 8101375578 on both pages");
} else pass("Puinan enquiry buttons use Coaching WhatsApp 8101375578 on both pages");

// Mitra admission replies must give the direct WhatsApp and main call options in all four language modes.
const ecatCore = read("assets/ecat-core.js");
const admissionReplies = [...ecatCore.matchAll(/admission:'([\s\S]*?)',about:/g)].map(match => match[1]);
if (admissionReplies.length !== 4 || !admissionReplies.every(answer =>
  answer.includes("8101375578") && answer.includes("7003818850"))) {
  fail("Mitra admission replies must include Coaching WhatsApp 8101375578 and the main call line 7003818850 in all languages");
} else pass("Mitra admission replies include WhatsApp and the main call line in four language modes");
if (!ecatCore.includes("if(key==='admission')addAdmissionHandoff(lang)") ||
    !ecatCore.includes("tel:+917003818850")) {
  fail("Mitra admission answer must display working WhatsApp and tap-to-call actions");
} else pass("Mitra admission answer displays direct WhatsApp and tap-to-call actions");
if (!html.includes('data-i18n="mitraNote"') ||
    !["mitraNote:'Mitra-কে","mitraNote:'Ask Mitra","mitraNote:'Mitra से"].every(text => ecatCore.includes(text))) {
  fail("Mitra website-guidance note must be localised in Bengali, English and Hindi");
} else pass("Mitra website and study-help guidance is localised in Bengali, English and Hindi");
if (!html.includes('"logo": "https://e-cat007.github.io/2025ECAT/assets/ecat-logo-original.jpg"')) {
  fail("EducationalOrganization JSON-LD must reference the original ECAT logo");
} else pass("EducationalOrganization JSON-LD uses the original ECAT logo");
const mainNav = html.match(/<nav aria-label="Sections" class="top desk">([\s\S]*?)<\/nav>/i)?.[1] || "";
if ((mainNav.match(/Call 7003818850/g) || []).length !== 1) fail("main navigation must keep one direct Call 7003818850 shortcut");
else pass("main navigation has one clearly identified main call shortcut");
if (!html.includes('href="learning-games.html"') || !html.includes('id="games"')) fail("homepage learning games section is not connected to its quiz hub");
else pass("homepage learning games preview links to the full quiz hub");
if (/not-for-profit|best local coaching and guidance destination/i.test(read("about-ecat.html"))) {
  fail("About ECAT contains an unsupported not-for-profit or superlative claim");
} else pass("About ECAT avoids unverified organisation-status and superlative claims");

// Teaching-method section: validate the new learning journey, not legacy layout assumptions.
const methodMarkup = html.match(/<section class="method-platform" id="method"[\s\S]*?<\/section>/i)?.[0] || "";
const methodSteps = (methodMarkup.match(/class="method-step"/g) || []).length;
if (!methodMarkup || methodSteps !== 5 || !methodMarkup.includes('class="method-platform-heading"') || !methodMarkup.includes('class="method-steps"') || !methodMarkup.includes('class="method-next-panel"')) {
  fail("teaching approach must have a clear heading, five steps and a separate next-step panel");
} else pass("teaching approach has a clear heading, five cards and a dedicated next-step panel");
if (!methodMarkup.includes("বুঝে শেখা থেকে নিজের উন্নতি") || !methodMarkup.includes("প্রতিটি পাঠে শিক্ষার্থী যেন বিষয়টি বুঝতে পারে") || !methodMarkup.includes("খাতা দেখে নির্দিষ্ট মতামত")) fail("teaching approach is missing the supplied Bengali learning journey copy");
else pass("teaching approach includes the requested Bengali heading, introduction and detailed steps");
const methodCss = read("assets/method-section.css");
const methodCore = read("assets/ecat-core.js");
if (!html.includes('href="assets/method-section.css"') || !methodCss.includes("grid-template-columns:repeat(6,minmax(0,1fr))") || !methodCss.includes("@media(max-width:900px)") || !methodCss.includes("@media(max-width:620px)") || !methodCss.includes("@media(prefers-reduced-motion:reduce)") || !methodCss.includes(":focus-visible")) fail("teaching approach needs responsive layouts, focus states and reduced-motion support");
else pass("teaching approach has responsive desktop/tablet/mobile layouts, keyboard focus and reduced-motion support");
if (!methodMarkup.includes('href="learning-games.html"') || !methodMarkup.includes('id="methodMitraOpen"') || !methodMarkup.includes('href="https://wa.me/918101375578') || !methodMarkup.includes('rel="noopener noreferrer"')) fail("teaching approach actions must connect to Prep Arcade, Mitra and the teaching team");
else pass("teaching approach actions connect to Prep Arcade, Mitra and the teaching team");
if (!methodCore.includes("byId('methodMitraOpen')?.addEventListener('click',openHelp)") || !methodCore.includes("const textLang=lang==='bn'?'bn':lang==='hi'?'hi':'en'") || !methodCore.includes("methodSection.lang=textLang") || !methodCore.includes("methodSection.lang='bn'")) fail("teaching approach Mitra button or language semantics are not connected");
else pass("teaching approach opens the existing Mitra panel and updates language semantics");
for (const key of ["methodV2Kicker","methodV2Title","methodV2Intro","methodV2Step1Title","methodV2Step1Text","methodV2Step2Title","methodV2Step2Text","methodV2Step3Title","methodV2Step3Text","methodV2Step4Title","methodV2Step4Text","methodV2Step5Title","methodV2Step5Text","methodV2Games","methodV2Mitra","methodV2WhatsApp","methodV2Note"]) { if (!methodCore.includes(key + ":")) fail("teaching approach translation is missing " + key); }
if (["bn","en","hi"].every(lang => methodCore.includes("Object.assign(translations."+lang) && methodCore.includes("methodV2Step5Text:"))) pass("teaching approach has Bengali, English and Hindi translations");
else fail("teaching approach must be translated into all three supported languages");
if (!methodMarkup.includes('data-i18n="methodV2Note"') || !methodCore.includes("Mitra provides general information about ECAT, classes, admission and centres")) fail("Mitra current scope must be described accurately");
else pass("Mitra is accurately described as an ECAT information assistant");
if (!html.includes('data-i18n="galleryHowTo"') || !methodCore.includes("galleryHowTo:") || !methodCore.includes("galleryCardClasses:") || !methodCore.includes("galleryCardGuidance:") || !methodCore.includes("galleryCardScience:")) fail("learning gallery needs translated instructions and action labels");
else pass("learning gallery has translated instructions and three next-step links");
if (!read("assets/programme-slideshow.js").includes("const intervalMs = 5000;") || !html.includes('id="programmeAutoLabel">AUTO · 5 SEC') || !methodCore.includes("const delay=5000") || !methodCore.includes("AUTO · 5 SEC")) fail("both ECAT carousels must use five-second autoplay and keep the visible label in sync");
else pass("both learning carousels use five-second autoplay");

// Search visibility and homepage performance safeguards.
const performanceHomepage = read("index.html");
const advertisementAsset = "assets/ecat-advertisement.webp";
if (!fs.existsSync(advertisementAsset) || fs.statSync(advertisementAsset).size < 1000) {
  fail("shared ECAT advertisement image asset is missing or unexpectedly small");
} else pass("shared ECAT advertisement image asset exists for browser caching");
if (!fs.existsSync("assets/ecat-advertisement.jpg") || fs.statSync("assets/ecat-advertisement.jpg").size < 10_000) {
  fail("generated JPEG social preview image is missing; run scripts/build-social-image.mjs");
} else pass("generated JPEG social preview fallback exists and is large enough to serve");
if (/data:image\/webp;base64,/i.test(performanceHomepage)) {
  fail("homepage must not duplicate the large advertisement as embedded base64 data");
} else pass("homepage uses a cacheable image file instead of repeated embedded base64");
if (/images\.openai\.com\/static-rsc/i.test(performanceHomepage)) fail("old unlabelled Google-photo archive previews must be removed");
else pass("old unreliable Google-photo archive previews have been removed");
if ((performanceHomepage.match(/assets\/ecat-advertisement\.webp/g) || []).length < 3) {
  fail("homepage advertisement and social previews must reference the shared image asset");
} else pass("homepage references the shared advertisement asset for slide and social previews");
if (!html.includes('<meta property="og:image:width" content="960">') ||
    !html.includes('<meta property="og:image:height" content="640">') ||
    !html.includes('<meta property="og:image:type" content="image/jpeg">') ||
    !html.includes('<meta property="og:image:type" content="image/webp">') ||
    !html.includes('<meta name="twitter:image:alt"')) {
  fail("social preview image dimensions, JPEG/WebP types or Twitter alternative text are missing");
} else pass("social preview metadata provides 960×640 JPEG primary and WebP fallback images with alt text");
if (!html.includes('<meta property="og:locale:alternate" content="bn_IN">')) fail("Bengali alternate Open Graph locale is missing");
else pass("Bengali alternate Open Graph locale is present");
if (/href="https:\/\/www\.google\.com\/maps\/[^"]*\?api=1&query=/.test(html)) fail("Google Maps link query ampersands must be HTML-escaped");
else pass("Google Maps query parameters are correctly HTML-escaped");
const securityTxt = read(".well-known/security.txt");
const securityExpiry = Date.parse(securityTxt.match(/^Expires:\s*(.+)$/mi)?.[1] || "");
if (!Number.isFinite(securityExpiry) || securityExpiry <= Date.now()) fail("security.txt Expires date is missing or expired");
else pass("security.txt has a valid future Expires date");


for (const pageFile of pageFiles) {
  const page = read(pageFile);
  const unsafeTarget = [...page.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)].map(match => match[0])
    .filter(tag => !/rel=["'][^"']*noopener[^"']*["']/i.test(tag) || !/rel=["'][^"']*noreferrer[^"']*["']/i.test(tag));
  if (unsafeTarget.length) fail(pageFile + " has target=_blank links without rel=noopener noreferrer");
}
if (!read("assets/mitra-ai.js").includes("value.length > 300") || /value.length > 1200/.test(read("assets/mitra-ai.js"))) fail("Mitra JavaScript must enforce the 300-character message limit");
else pass("Mitra JavaScript enforces the 300-character message limit");
if (/innerHTML\s*=|outerHTML\s*=|insertAdjacentHTML\s*\(/i.test(read("assets/mitra-ai.js") + read("assets/ecat-core.js"))) fail("Mitra/admission scripts must not inject user text through HTML");
else pass("Mitra and admission scripts avoid unsafe HTML sinks");
if (html.includes('<a href="https://wa.me/918101375578">8101375578</a>') ||
    html.includes('<a href="https://wa.me/918900032981">8900032981</a>')) fail("footer WhatsApp links must use noopener/noreferrer when opened in a new tab");
else pass("footer WhatsApp links have safe new-tab handling");
if (!read("assets/mitra-ai.js").includes("(?<![\\d.])(?:\\+?91")) fail("Mitra Google-search privacy filter must use the narrower mobile-number pattern");
else pass("Mitra Google-search privacy filter preserves ordinary long numbers");
if (!contactFormSource.includes("form.reportValidity()") || !contactFormSource.includes("JSON.stringify(payload)") || !contactFormSource.includes('"cf-turnstile-response"') || !contactFormSource.includes("credentials: \"omit\"") || read("assets/ecat-core.js").includes("cleanFormText")) fail("admission form must validate bounded fields and send the Turnstile-protected Worker payload without the legacy bypass");
else pass("admission form validates bounded fields and sends the Turnstile-protected Worker payload");
const securityFront = read("assets/ecat-security.js");
if (securityFront.includes("lastChatSubmit") || securityFront.includes("Please wait a moment before sending another question") ||
    !securityFront.includes("noopener noreferrer") || !securityFront.includes("maxLength = 300")) {
  fail("Mitra must retain bounded input and safe links without a client-side chat cooldown");
} else pass("Mitra input remains bounded and external links hardened, with no client-side chat delay");
if (!read("assets/mitra-ai.js").includes("if (MITRA_READY)") || !read("assets/mitra-ai.js").includes("localHelpStatus.en")) fail("Mitra remote event handlers must only intercept when its Worker and Turnstile are configured; local fallback must remain active");
else pass("Mitra retains its local help fallback until the remote Worker and Turnstile are configured");
if (!read("mitra-worker/src/index.js").includes("const MAX_QUESTION_CHARS = 300") || !read("mitra-worker/src/index.js").includes("rawQuestion.length > MAX_QUESTION_CHARS")) fail("Mitra Worker must enforce the same 300-character question limit server-side");
else pass("Mitra Worker enforces the 300-character question limit server-side");
const publicScripts = ["assets/ecat-core.js","assets/ecat-security.js","assets/contact-form.js","assets/ecat-premium.js","assets/mitra-ai.js","assets/learning-games.js","assets/programme-slideshow.js","assets/ecat-gallery.js"].map(read).join("\n");
const sourceScan = publicScripts + "\n" + read("mitra-worker/src/index.js");
if (/sk-[A-Za-z0-9_-]{15,}|AIza[0-9A-Za-z_-]{20,}/.test(sourceScan)) fail("A common provider API-key pattern appears in public JavaScript or Worker source");
else pass("No common provider API-key pattern is hard-coded in public JavaScript or Worker source");
if (/innerHTML\s*=|outerHTML\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(/i.test(publicScripts)) fail("A browser script contains an unsafe HTML-writing sink");
else pass("Browser scripts use DOM text nodes rather than unsafe HTML-writing sinks");
if (!read("privacy-policy.html").includes('rel="canonical"')) fail("privacy page canonical link missing");
else pass("privacy page has a canonical URL");
const breadcrumbPages = {
  "about-ecat.html": {name: "About ECAT", canonical: "https://e-cat007.github.io/2025ECAT/about-ecat.html"},
  "boards-and-classes.html": {name: "Boards & classes", canonical: "https://e-cat007.github.io/2025ECAT/boards-and-classes.html"},
  "coaching-danrpur-hooghly.html": {name: "Our learning centres", canonical: "https://e-cat007.github.io/2025ECAT/coaching-danrpur-hooghly.html"},
  "learning-games.html": {name: "Learning games & quizzes", canonical: "https://e-cat007.github.io/2025ECAT/learning-games.html"},
  "games.html": {name: "Games & activities", canonical: "https://e-cat007.github.io/2025ECAT/games.html"}
};
for (const [file, expected] of Object.entries(breadcrumbPages)) {
  const page = read(file);
  if (!page.includes('<meta name="twitter:card" content="summary_large_image">') ||
      !page.includes('<meta name="twitter:image" content="https://e-cat007.github.io/2025ECAT/assets/ecat-advertisement.jpg">')) {
    fail(file + " is missing a large-image social sharing preview");
  } else pass(file + " has social sharing preview metadata");
  const schemaText = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1];
  let schema;
  try { schema = schemaText ? JSON.parse(schemaText) : null; } catch {}
  const items = schema?.["@type"] === "BreadcrumbList" ? schema.itemListElement : null;
  if (!Array.isArray(items) || items.length !== 2 ||
      items[0]?.name !== "Home" || items[0]?.item !== "https://e-cat007.github.io/2025ECAT/" ||
      items[1]?.name !== expected.name || items[1]?.item !== expected.canonical) {
    fail(file + " has missing or incorrect breadcrumb structured data");
  } else pass(file + " has valid two-step breadcrumb structured data");
  if (!page.includes('class="breadcrumb"') || !page.includes(expected.name.replace("&", "&amp;"))) {
    fail(file + " must show the same breadcrumb to visitors");
  } else pass(file + " displays its breadcrumb to visitors");
}

const quizPage = read("learning-games.html");
const quizScript = read("assets/learning-games.js");
const quizStyles = read("assets/learning-games.css");
const gamesHtml = quizPage;
if (!quizPage.includes('id="studentResultName"') || !quizPage.includes('id="studentResultClass"') || !quizPage.includes('id="shareResultButton"')) fail("quiz result needs student identity fields and a WhatsApp sharing action");
else pass("quiz result collects student name and optional class before sharing");
if (!quizScript.includes('https://wa.me/918101375578?text=') || !quizScript.includes('localStorage.getItem("ecatQuizHistory")') || !quizScript.includes('localStorage.setItem("ecatQuizHistory"')) fail("quiz result must save local attempt history and prepare a WhatsApp result message");
else pass("quiz attempts are stored locally and can be shared to the ECAT coaching WhatsApp");
if (!quizStyles.includes(".quiz-result-share") || !quizStyles.includes(":focus-visible")) fail("quiz result-sharing form needs responsive styling and visible keyboard focus");
else pass("quiz result-sharing form has dedicated styling and keyboard focus treatment");

const galleryCardsMarkup = read("index.html").slice(read("index.html").indexOf('<div class="ecat-vector-art-grid"'), read("index.html").indexOf("</div></div></section>", read("index.html").indexOf('<div class="ecat-vector-art-grid"')));
if (!galleryCardsMarkup.includes('href="boards-and-classes.html"') || !galleryCardsMarkup.includes('href="learning-games.html?topic=science"') || !galleryCardsMarkup.includes('href="https://wa.me/918900032981')) fail("each learning illustration needs a relevant next-step action");
else pass("each learning illustration has a relevant class, guidance or practice action");
if (!read("assets/homepage-overrides.css").includes(".gallery-card-action:focus-visible") || !read("index.html").includes("gallery-how-to")) fail("learning gallery needs clear usage guidance and accessible action styling");
else pass("learning gallery explains how to explore and provides keyboard-accessible action links");

for (const pagePath of ["about-ecat.html","boards-and-classes.html","coaching-danrpur-hooghly.html","learning-games.html","games.html","privacy-policy.html"]) {
  const page = read(pagePath);
  if (!page.includes('href="assets/page-motion.css"') || !page.includes('src="assets/page-motion.js"')) fail(pagePath + " is missing the accessible page-motion layer");
  else pass(pagePath + " includes the shared motion layer");
}
const privacyText = read("privacy-policy.html");
if (!privacyText.includes("local storage on that device") || !privacyText.includes("must review the message and press Send") || !privacyText.includes("has not connected quiz results to a Google Sheet")) fail("privacy policy must disclose local quiz history, explicit WhatsApp sharing and no Sheets sync");
else pass("privacy policy explains local quiz history, manual WhatsApp sharing and no Google Sheets connection");
if (!gamesHtml.includes("20 unique questions") || !gamesHtml.includes("not yet a complete syllabus question bank")) fail("Prep Arcade must disclose its current starter bank and not imply complete syllabus coverage");
else pass("Prep Arcade accurately discloses its current 20-question starter bank");
if (!read(".github/workflows/site-check.yml").includes("node scripts/browser-check.mjs") || !read(".github/workflows/site-check.yml").includes("actions/upload-artifact@v4")) fail("CI must run rendered browser journeys and upload screenshot evidence");
else pass("CI runs rendered desktop/mobile journeys and stores screenshot evidence");


const arcadeHome = read("index.html");
const arcadeShowcaseAt = arcadeHome.indexOf('id="showcase"');
const arcadeGamesAt = arcadeHome.indexOf('id="games"');
const arcadeClassesAt = arcadeHome.indexOf('<section id="classes">');
if (arcadeShowcaseAt < 0 || arcadeGamesAt < 0 || arcadeClassesAt < 0 || !(arcadeShowcaseAt < arcadeGamesAt && arcadeGamesAt < arcadeClassesAt)) fail("Learning Arcade must appear immediately after the main showcase and before class pathways");
else pass("Learning Arcade is promoted above class pathways, immediately after the main showcase");
for (const destination of ["ecat-subha-games.html","ecat-subha-activities.html","ecat-prep-arcade.html","learning-games.html"]) {
  if (!arcadeHome.includes('href="' + destination + '"')) fail("homepage Learning Arcade is missing " + destination);
  else pass("homepage Learning Arcade links directly to " + destination);
}
if (!arcadeHome.includes('href="#games"') || !arcadeHome.includes('data-i18n="arcadeHeroLink"') || !read("assets/ecat-core.js").includes("arcadeHeroLink")) fail("hero must provide a translated direct Learning Arcade shortcut");
else pass("hero has a direct, translated shortcut to the Learning Arcade");
const arcadeStyles = read("assets/game-hub.css");
if (!arcadeStyles.includes("@keyframes ecatArcadePulse") || !arcadeStyles.includes("@keyframes ecatHubEmblem") || !arcadeStyles.includes("@media(prefers-reduced-motion:reduce)")) fail("Learning Arcade needs subtle motion and a reduced-motion fallback");
else pass("Learning Arcade includes restrained animation and a reduced-motion fallback");
if ((arcadeHome.match(/class="ecat-arcade-card /g)||[]).length !== 4 || (arcadeHome.match(/class="ecat-arcade-quick-grid"/g)||[]).length !== 1 ||
    ["mathematics","english","science","general","mixed"].some(topic=>!arcadeHome.includes('href="learning-games.html?topic='+topic+'"'))) fail("homepage needs four featured game experiences and five quick subject quiz routes");
else pass("homepage has four featured game experiences and five direct subject quiz shortcuts");

const gameHubMarkup = read("games.html");
if (gameHubMarkup.includes('class="game-hub-grid page-motion-target"')) fail("game hub choices must not be hidden by an unobserved scroll-reveal class");
else pass("game hub choice cards are not hidden by an unobserved scroll-reveal class");
for (const destination of ["ecat-subha-games.html","ecat-subha-activities.html","ecat-prep-arcade.html","learning-games.html"]) {
  if (!gameHubMarkup.includes('href="' + destination + '"')) fail("games hub is missing a route to " + destination);
  else pass("games hub links to " + destination);
}
if (!read("index.html").includes('href="games.html"') || !read("learning-games.html").includes('href="games.html"')) fail("homepage and existing quiz page must both link to the all-games hub");
else pass("homepage and existing quiz page both link to the all-games hub");
for (const file of ["ecat-subha-games.html","ecat-subha-activities.html","ecat-prep-arcade.html"]) {
  const page = read(file);
  if (!page.includes('aria-label="Return to ECAT homepage"') || !page.includes('href="games.html"')) fail(file + ": ECAT Home and All Games routes are required");
  else pass(file + ": ECAT Home and All Games routes are present");
}
if (read("ecat-subha-games.html").includes("ecat_games_sw.js")) fail("Subha Games still registers a missing service worker");
else pass("Subha Games does not register a missing service worker");
for (const file of ["assets/ecat-subha-games.js","assets/ecat-subha-activities.js","assets/ecat-prep-arcade.js"]) {
  if (!read(file).trim()) fail(file + ": extracted game controller is empty");
  else pass(file + ": game controller is externalised from the page");
}

// Targeted regression checks for the 31 December 2026 six-item UI repair.
const soundSource = read("assets/ecat-sound.js");
const soundCss = read("assets/ecat-sound.css");
if (!soundSource.includes('id="ecatSoundToggle"') || !soundSource.includes('controls.hidden=true') ||
    !soundSource.includes('dock.append(toggle,controls)') || !soundCss.includes('position:relative;') ||
    soundCss.includes('position:fixed')) {
  fail("shared Sound Studio must be collapsed by default and remain in normal document flow");
} else pass("shared Sound Studio is collapsible, in-flow and cannot cover page controls");

const homeOverrides = read("assets/homepage-overrides.css");
if (!homeOverrides.includes("flex-wrap:nowrap!important") ||
    !homeOverrides.includes("gap:clamp(8px,1vw,14px)") ||
    !homeOverrides.includes("#route #r .route-extra") ||
    !homeOverrides.includes("min-width:155px!important")) {
  fail("homepage desktop navigation, Route Finder spacing or Mitra language dropdown fix is missing");
} else pass("homepage navigation, Route Finder result spacing and Mitra language selector have dedicated fixes");

const activityCss = read("assets/ecat-subha-activities.css");
if (!activityCss.includes("#welcomeView #kineticTitle .k-letter") ||
    !activityCss.includes("opacity:1!important") ||
    !activityCss.includes("animation:none!important")) {
  fail("ECAT Subha Activities welcome heading must be readable immediately without entrance-animation dependence");
} else pass("ECAT Subha Activities welcome heading is readable on first paint");

const uiQuizPage = read("learning-games.html");
const uiQuizCss = read("assets/learning-games.css");
const uiLandingCss = read("assets/landing-pages.css");
if (!uiQuizPage.includes("<title>Five-question Quiz Arena") ||
    !uiQuizPage.includes("<h1>Five-question <span>Quiz Arena</span></h1>") ||
    !uiQuizPage.includes("five-question quizzes in Bengali, English or bilingual mode") ||
    !uiQuizCss.includes(".games-hero h1") ||
    !uiLandingCss.includes("grid-template-columns:94px minmax(170px,.85fr) minmax(0,2fr)")) {
  fail("Five-question Quiz Arena title, hero contrast or learning-page navigation repair is missing");
} else pass("Five-question Quiz Arena title, contrast and learning-page navigation have dedicated fixes");

if (failures.length) {
  console.error("\nFAILED CHECKS:");
  for (const message of failures) console.error("FAIL  " + message);
  process.exitCode = 1;
} else {
  console.log("\nAll ECAT website checks passed.");
}

const homeSource = read("index.html");
const coreCopy = read("assets/ecat-core.js");
if (/Quiz answers and scores stay in this browser session|Quiz-এর উত্তর ও score শুধু এই browser session-এ থাকে|Quiz के उत्तर और score इसी browser session में रहते हैं/.test(homeSource + coreCopy)) fail("homepage quiz privacy copy must describe device-local result history rather than browser-session-only storage");
else pass("homepage quiz copy accurately explains device-local result history");
if (homeSource.includes("Mitra · Student Learning Assistant") || homeSource.includes("Mitra AI student learning assistant")) fail("Mitra UI must not imply an unavailable general AI tutor");
else pass("Mitra UI is clearly branded as ECAT information help");
if (!read("assets/homepage-overrides.css").includes(".mitra-launch{display:grid!important") || !read("assets/homepage-overrides.css").includes(".mitra-launch-copy{display:none!important")) fail("Mitra launcher must remain compact and not obstruct page text");
else pass("Mitra launcher is compact and avoids covering important content");

if (!html.includes('id="barMitraOpen"') || !read("assets/ecat-core.js").includes("byId('barMitraOpen')?.addEventListener('click',openHelp)") || !read("assets/homepage-overrides.css").includes(".mitra-bar-button")) fail("mobile contact bar must provide an accessible Mitra action without a separate obstructive bubble");
else pass("mobile quick-access bar includes the Mitra information assistant without obscuring reading content");
