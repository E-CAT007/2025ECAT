import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const core = await readFile(new URL("../assets/ecat-core.js", import.meta.url), "utf8");
const bridge = await readFile(new URL("../assets/mitra-ai.js", import.meta.url), "utf8");

const start = core.indexOf("  function answerKey(question){");
const end = core.indexOf("\n  let inappropriateAttempts", start);
assert.ok(start >= 0 && end > start, "The local ECAT intent classifier must exist.");
const classifierSource = core.slice(start, end).trim();
const answerKey = vm.runInNewContext(
  "(() => { " + classifierSource + "; return answerKey; })()"
);

test("all standard ECAT questions are classified for instant local answers", () => {
  const cases = [
    ["What classes does ECAT offer?", "classes"],
    ["Which boards does ECAT support?", "classes"],
    ["Which mediums are available?", "classes"],
    ["Do you have Bengali and English medium?", "classes"],
    ["Do you offer Science, Commerce and Arts?", "classes"],
    ["What are the fees after counselling?", "fees"],
    ["What is the Danrpur address?", "location"],
    ["Is ECAT in 712305?", "location"],
    ["What is the W59X+QQX plus code?", "location"],
    ["Does the morning batch start on 2 January 2027?", "timing"],
    ["Do you offer online classes?", "classes"],
    ["Is Puinan only for urgent cases?", "location"],
    ["Who are ECAT's mentors?", "mentor"],
    ["Open the Route Finder", "route"],
    ["How do I get a free demo?", "demo"],
    ["What are the phone and WhatsApp numbers?", "contact"]
  ];

  for (const [question, expected] of cases) {
    assert.equal(answerKey(question), expected, question);
  }
});

test("school-level references do not turn subject questions into the local classes answer", () => {
  const cases = [
    "Explain Ohm's law simply for Class 10.",
    "Explain photosynthesis with a diagram.",
    "Explain photosynthesis step by step.",
    "Can you solve this algebra problem step by step?",
    "What is the difference between force and momentum?",
    "Help me prepare a study plan for my examination.",
    "Class 10 Mathematics homework.",
    "What is calculus?",
    "Why does current change when resistance increases?"
  ];
  for (const question of cases) {
    assert.equal(answerKey(question), "unknown", question);
  }
});

test("class, board and medium FAQs require an actual offering question", () => {
  const cases = [
    ["What classes does ECAT offer?", "classes"],
    ["Which class does ECAT teach for Grade 10?", "classes"],
    ["Do you teach Class 10?", "classes"],
    ["Which board does ECAT support?", "classes"],
    ["Which mediums are available?", "classes"],
    ["Do you have Bengali and English medium?", "classes"],
    ["Do you offer Science, Commerce and Arts?", "classes"]
  ];
  for (const [question, expected] of cases) {
    assert.equal(answerKey(question), expected, question);
  }
});

test("local routing returns inside ask() before the first remote Worker path", () => {
  const askStart = bridge.indexOf("async function ask(question)");
  const askEnd = bridge.indexOf("// The remote AI bridge", askStart);
  const askBody = askStart >= 0 && askEnd > askStart ? bridge.slice(askStart, askEnd) : "";
  const localAt = askBody.indexOf("ECAT_MITRA_LOCAL_ANSWER(value)");
  const localReturnAt = localAt >= 0 ? askBody.indexOf("return;", localAt) : -1;
  const workerAt = askBody.indexOf("postWithWorkerFailover(payload)");
  assert.ok(localAt >= 0, "The local first-response bridge must exist inside ask().");
  assert.ok(localReturnAt > localAt, "A recognised local FAQ must return from ask().");
  assert.ok(workerAt > localReturnAt, "The remote Worker path must only be reached after the local FAQ declines the question.");
});

test("Advanced AI is optional, obtains fresh tokens per Worker and exposes retry/human handoff", () => {
  const guard = readFile; // The helper is independently tested in mitra-guard.test.mjs.
  assert.match(bridge, /let advancedModeEnabled = true/);
  assert.match(bridge, /MITRA_FALLBACK_ENDPOINT/);
  assert.match(bridge, /postWithWorkerFailover/);
  assert.match(bridge, /const turnstileToken = await getFreshTurnstileToken\(\)/);
  assert.match(bridge, /MitraGuard\.postJSON\([\s\S]*?18000/);
  assert.match(bridge, /error\?\.retryable === true/);
  assert.match(bridge, /isRetryableWorkerStatus\(Number\(error\?\.status\)\)/);
  assert.match(bridge, /addFailureActions\(value\)/);
  assert.match(bridge, /textContent = "Retry"/);
  assert.match(bridge, /WhatsApp ECAT · 8101375578/);
});
