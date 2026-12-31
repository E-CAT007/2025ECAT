import fs from "node:fs";
import path from "node:path";

const output = "_site";
const requiredFiles = [
  "index.html",
  "about-ecat.html",
  "boards-and-classes.html",
  "coaching-danrpur-hooghly.html",
  "learning-games.html",
  "games.html",
  "ecat-subha-games.html",
  "ecat-subha-activities.html",
  "ecat-prep-arcade.html",
  "privacy-policy.html",
  "google560e3f82636d23c8.html",
  "robots.txt",
  "sitemap.xml",
  "manifest.webmanifest",
  ".nojekyll"
];
const publicDirectories = ["assets"];
const forbiddenNames = [
  "a.html", "B.html", "README.md", "MITRA_SETUP.md",
  "SECURITY.md", "SECURITY_LAUNCH_CHECKLIST.md", "LICENSE",
  "COPYRIGHT.md", "scripts", "mitra-worker", ".github",
  ".gitignore", "_headers"
];

for (const file of requiredFiles) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    throw new Error("Required public website file is missing: " + file);
  }
}
for (const directory of publicDirectories) {
  if (!fs.existsSync(directory) || !fs.statSync(directory).isDirectory()) {
    throw new Error("Required public asset directory is missing: " + directory);
  }
}
if (!fs.existsSync("assets/ecat-advertisement.jpg") || fs.statSync("assets/ecat-advertisement.jpg").size < 10_000) {
  throw new Error("The generated 960x640 JPEG social-preview image is missing or invalid.");
}
if (!fs.existsSync(".well-known/security.txt")) {
  throw new Error("Missing .well-known/security.txt disclosure file");
}

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const file of requiredFiles) {
  fs.copyFileSync(file, path.join(output, file));
}
for (const directory of publicDirectories) {
  fs.cpSync(directory, path.join(output, directory), { recursive: true });
}

// Add the same optional sound controls to every HTML page in the public allowlist.
const soundStyleTag = '<link rel="stylesheet" href="assets/ecat-sound.css?v=20261231-inflow">';
const soundScriptTag = '<script src="assets/ecat-sound.js?v=20261231-collapsible" defer></script>';
const publicHtmlPages = requiredFiles.filter(file => file.endsWith('.html') && file !== 'google560e3f82636d23c8.html');
for (const file of publicHtmlPages) {
  const stagedFile = path.join(output, file);
  let html = fs.readFileSync(stagedFile, 'utf8');
  if (!html.includes(soundStyleTag)) {
    if (!html.includes('</head>') || !html.includes('</body>')) throw new Error('Cannot install ECAT sound controls in ' + file);
    html = html.replace('</head>', '  ' + soundStyleTag + '\n</head>');
    html = html.replace('</body>', '  ' + soundScriptTag + '\n</body>');
    fs.writeFileSync(stagedFile, html, 'utf8');
  }
}
fs.mkdirSync(path.join(output, ".well-known"), { recursive: true });
fs.copyFileSync(".well-known/security.txt", path.join(output, ".well-known/security.txt"));

for (const name of forbiddenNames) {
  if (fs.existsSync(path.join(output, name))) {
    throw new Error("Non-public source or project file entered Pages output: " + name);
  }
}
const expectedTopLevel = new Set([
  "index.html", "about-ecat.html", "boards-and-classes.html",
  "coaching-danrpur-hooghly.html", "learning-games.html", "games.html", "ecat-subha-games.html", "ecat-subha-activities.html", "ecat-prep-arcade.html", "privacy-policy.html", "google560e3f82636d23c8.html", "robots.txt", "sitemap.xml", "manifest.webmanifest",
  ".nojekyll", ".well-known", "assets"
]);
for (const name of fs.readdirSync(output)) {
  if (!expectedTopLevel.has(name)) {
    throw new Error("Unexpected top-level file in Pages output: " + name);
  }
}
function collectStagedPaths(directory, prefix = "") {
  const paths = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? prefix + "/" + entry.name : entry.name;
    paths.push(relative);
    if (entry.isDirectory()) paths.push(...collectStagedPaths(path.join(directory, entry.name), relative));
  }
  return paths;
}
const stagedPaths = collectStagedPaths(output);
const forbiddenSegments = new Set(["mitra-worker", "scripts", ".github"]);
for (const stagedPath of stagedPaths) {
  if (stagedPath.split("/").some(segment => forbiddenSegments.has(segment))) {
    throw new Error("Private project source entered Pages output: " + stagedPath);
  }
}
console.log("PASS: staged the approved ECAT website, Games hub and selected game pages.");
console.log("PASS: excluded Worker source, setup notes, CI scripts and legacy login demos.");
