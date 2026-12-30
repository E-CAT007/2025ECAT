import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/configure-mitra-frontend.mjs", import.meta.url));
const publicSiteKey = "0x4AAAAAAHJy_-0XXud3UH73";
const originalFrontend = [
  'const MITRA_API_ENDPOINT = "";',
  'const TURNSTILE_SITE_KEY = "' + publicSiteKey + '";'
].join("\n");
const originalHomepage = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; connect-src 'self' https://challenges.cloudflare.com; frame-src 'self'\">";

async function fixture(frontend = originalFrontend) {
  const root = await mkdtemp(path.join(os.tmpdir(), "ecat-mitra-config-"));
  await mkdir(path.join(root, "assets"));
  await writeFile(path.join(root, "assets", "mitra-ai.js"), frontend);
  await writeFile(path.join(root, "index.html"), originalHomepage);
  return root;
}

function run(root, deploymentUrl = "https://ecat-mitra-api.example-account.workers.dev", siteKey = "") {
  return spawnSync(process.execPath, [script], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ECAT_ROOT: root, MITRA_DEPLOYMENT_URL: deploymentUrl, TURNSTILE_SITE_KEY: siteKey }
  });
}

test("uses the checked-in public site key and configures the exact Worker endpoint/CSP idempotently", async () => {
  const root = await fixture();
  try {
    const first = run(root);
    assert.equal(first.status, 0, first.stderr);
    let frontend = await readFile(path.join(root, "assets", "mitra-ai.js"), "utf8");
    let homepage = await readFile(path.join(root, "index.html"), "utf8");
    assert.ok(frontend.includes('const MITRA_API_ENDPOINT = "https://ecat-mitra-api.example-account.workers.dev/chat";'));
    assert.ok(frontend.includes('const TURNSTILE_SITE_KEY = "' + publicSiteKey + '";'));
    assert.ok(homepage.includes("https://ecat-mitra-api.example-account.workers.dev"));
    const second = run(root);
    assert.equal(second.status, 0, second.stderr);
    homepage = await readFile(path.join(root, "index.html"), "utf8");
    assert.equal((homepage.match(/https:\/\/ecat-mitra-api\.example-account\.workers\.dev/g) || []).length, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("allows an explicit public site-key override without requiring a GitHub variable", async () => {
  const root = await fixture();
  try {
    const result = run(root, undefined, "1xOPTIONAL_OVERRIDE_PUBLIC_KEY_123");
    assert.equal(result.status, 0, result.stderr);
    const frontend = await readFile(path.join(root, "assets", "mitra-ai.js"), "utf8");
    assert.ok(frontend.includes('const TURNSTILE_SITE_KEY = "1xOPTIONAL_OVERRIDE_PUBLIC_KEY_123";'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("rejects non-Cloudflare or insecure deployment URLs without editing files", async () => {
  const root = await fixture();
  try {
    const result = run(root, "https://attacker.example/workers");
    assert.notEqual(result.status, 0);
    assert.equal(await readFile(path.join(root, "assets", "mitra-ai.js"), "utf8"), originalFrontend);
    assert.equal(await readFile(path.join(root, "index.html"), "utf8"), originalHomepage);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("rejects a missing or invalid embedded site key before editing files", async () => {
  const invalidFrontend = originalFrontend.replace(publicSiteKey, "");
  const root = await fixture(invalidFrontend);
  try {
    const result = run(root);
    assert.notEqual(result.status, 0);
    assert.equal(await readFile(path.join(root, "assets", "mitra-ai.js"), "utf8"), invalidFrontend);
    assert.equal(await readFile(path.join(root, "index.html"), "utf8"), originalHomepage);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
