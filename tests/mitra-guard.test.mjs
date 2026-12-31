import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../assets/mitra-guard.js", import.meta.url), "utf8");
const bridge = await readFile(new URL("../assets/mitra-ai.js", import.meta.url), "utf8");

function loadGuard(fetchImpl = async () => ({
  ok: true,
  status: 200,
  json: async () => ({ answer: "ECAT AI reply" })
})) {
  const timers = [];
  const removedWidgets = [];
  const scripts = [];
  let renderedOptions = null;
  const window = {};
  const api = {
    render(container, options) {
      renderedOptions = options;
      options["before-interactive-callback"]?.();
      Promise.resolve().then(() => options.callback("fresh-single-use-token"));
      return "widget-1";
    },
    remove(id) { removedWidgets.push(id); }
  };
  const document = {
    scripts,
    createElement(name) {
      return {
        tagName: name,
        addEventListener() {},
        parentNode: null
      };
    },
    head: {
      appendChild(script) {
        scripts.push(script);
        window.turnstile = api;
        script.onload();
      }
    }
  };
  const context = {
    window,
    document,
    fetch: fetchImpl,
    AbortController,
    Promise,
    JSON,
    Error,
    String,
    Array,
    setTimeout(callback, milliseconds) {
      timers.push(milliseconds);
      return timers.length;
    },
    clearTimeout() {}
  };
  vm.runInNewContext(source, context, { filename: "mitra-guard.js" });
  return {
    guard: window.MitraGuard,
    timers,
    removedWidgets,
    get renderedOptions() { return renderedOptions; }
  };
}

test("Turnstile uses the Mitra server-verified action and reveals the row on interaction", async () => {
  const fixture = loadGuard();
  const container = {};
  let rowRevealCount = 0;

  const token = await fixture.guard.getToken(container, "public-site-key", () => {
    rowRevealCount += 1;
  });

  assert.equal(token, "fresh-single-use-token");
  assert.equal(rowRevealCount, 1);
  assert.equal(fixture.renderedOptions.action, "mitra-chat");
  assert.equal(fixture.renderedOptions.appearance, "interaction-only");
  assert.equal(fixture.removedWidgets[0], "widget-1");
  assert.ok(fixture.timers.includes(10000), "script loading and automatic verification have a 10-second bound");
  assert.ok(fixture.timers.includes(60000), "a visible human challenge receives up to 60 seconds");
  assert.doesNotMatch(source, /\.ready\s*\(/, "Turnstile must use script onload, not turnstile.ready()");
});

test("postJSON sends JSON, preserves the caller timeout and parses the Worker answer", async () => {
  let captured;
  const fixture = loadGuard(async (url, options) => {
    captured = { url, options, body: JSON.parse(options.body) };
    return { ok: true, status: 200, json: async () => ({ answer: "ECAT AI reply" }) };
  });

  const data = await fixture.guard.postJSON(
    "https://ecat-mitra-api.ecat007.workers.dev/chat",
    { question: "Explain Ohm's law", language: "en", turnstileToken: "one-use" },
    18000
  );

  assert.equal(data.answer, "ECAT AI reply");
  assert.equal(captured.url, "https://ecat-mitra-api.ecat007.workers.dev/chat");
  assert.equal(captured.options.method, "POST");
  assert.equal(captured.options.headers["Content-Type"], "application/json");
  assert.equal(captured.body.turnstileToken, "one-use");
  assert.ok(fixture.timers.includes(18000), "AI request timeout is 18 seconds");
});

test("postJSON exposes retryable Worker status for standby failover", async () => {
  const fixture = loadGuard(async () => ({
    ok: false,
    status: 429,
    json: async () => ({ error: "Rate limited" })
  }));

  await assert.rejects(
    fixture.guard.postJSON("https://example.workers.dev/chat", { question: "test" }, 18000),
    error => error.status === 429 && error.retryable === true
  );
});

test("postJSON keeps non-JSON 5xx responses retryable", async () => {
  const fixture = loadGuard(async () => ({
    ok: false,
    status: 503,
    json: async () => { throw new Error("not-json"); }
  }));

  await assert.rejects(
    fixture.guard.postJSON("https://ecat-mitra-api.workers.dev/chat", { question: "test" }, 18000),
    error => error.status === 503 && error.retryable === true
  );
});

test("guard helper uses script onload, 10-second loading and a 60-second visible challenge while retaining Enter handling", () => {
  assert.match(source, /setTimeout\(onScriptError, 10000\)/);
  assert.match(source, /armTimeout\(10000\)/);
  assert.match(source, /armTimeout\(60000\)/);
  assert.doesNotMatch(source, /\.ready\s*\(/);
  assert.match(source, /script\.onload = onScriptLoad/);
  assert.match(source, /function onEnter\(input, send\)/);
  assert.match(bridge, /input\.addEventListener\("keydown"/);
  assert.doesNotMatch(bridge, /MitraGuard\.onEnter/);
});
