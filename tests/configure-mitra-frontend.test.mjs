import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../scripts/configure-mitra-frontend.mjs", import.meta.url));
const originalFrontend = [
  'const MITRA_API_ENDPOINT = "";',
  'const TURNSTILE_SITE_KEY = "";'
].join("\n");
const originalHomepage = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; connect-src 'self' https://challenges.cloudflare.com; frame-src 'self'\">";

async function fixture() {
  const root = await mkdtemp(path.join(os.tmpdir(), "ecat-mitra-config-"));
  await mkdir(path.join(root, "assets"));
  await writeFile(path.join(root, "assets", "mitra-ai.js"), originalFrontend);
  await writeFile(path.join(root, "index.html"), originalHomepage);
  return root;
}

function run(root, deploymentUrl = "https://ecat-mitra-api.example-account.workers.dev", siteKey = "1xTEST_PUBLIC_SITE_KEY_123456") {
  return spawnSync(process.execPath, [script], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ECAT_ROOT: root, MITRA_DEPLOYMENT_URL: deploymentUrl, TURNSTILE_SITE_KEY: siteKey }
  });
}

test("configures the exact Worker endpoint and CSP origin idempotently", async () => {
  const root = await fixture();
  try {
    const first = run(root);
    assert.equal(first.status, 0, first.stderr);
    let frontend = await readFile(path.join(root, "assets", "mitra-ai.js"), "utf8");
    let homepage = await readFile(path.join(root, "index.html"), "utf8");
    assert.ok(frontend.includes('const MITRA_API_ENDPOINT = "https://ecat-mitra-api.example-account.workers.dev/chat";'));
    assert.ok(frontend.includes('const TURNSTILE_SITE_KEY = "1xTEST_PUBLIC_SITE_KEY_123456";'));
    assert.ok(homepage.includes("https://ecat-mitra-api.example-account.workers.dev"));
    const second = run(root);
    assert.equal(second.status, 0, second.stderr);
    homepage = await readFile(path.join(root, "index.html"), "utf8");
    assert.equal((homepage.match(/https:\/\/ecat-mitra-api\.example-account\.workers\.dev/g) || []).length, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("rejects non-Cloudflare or insecure deployment URLs without editing files", async () => {
  const root = await fixture();
  try {
    const result = run(root, "https://attacker.example/workers", "1xTEST_PUBLIC_SITE_KEY_123456");
    assert.notEqual(result.status, 0);
    assert.equal(await readFile(path.join(root, "assets", "mitra-ai.js"), "utf8"), originalFrontend);
    assert.equal(await readFile(path.join(root, "index.html"), "utf8"), originalHomepage);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("rejects a missing Turnstile site key before editing files", async () => {
  const root = await fixture();
  try {
    const result = run(root, "https://ecat-mitra-api.example-account.workers.dev", "");
    assert.notEqual(result.status, 0);
    assert.equal(await readFile(path.join(root, "assets", "mitra-ai.js"), "utf8"), originalFrontend);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
