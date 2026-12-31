import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const bridge = await readFile(new URL("../assets/mitra-ai.js", import.meta.url), "utf8");
const worker = await readFile(new URL("../mitra-worker/src/index.js", import.meta.url), "utf8");
const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

function functionBlock(name, nextName) {
  const start = bridge.indexOf("  function " + name + "(");
  const end = bridge.indexOf("  function " + nextName + "(", start + 1);
  assert.ok(start >= 0 && end > start, "Expected helper functions " + name + " and " + nextName);
  return bridge.slice(start, end);
}

const helperSource = [
  functionBlock("cleanMitraText", "formatMitraMessage"),
  functionBlock("formatMitraMessage", "toSpeechText"),
  functionBlock("toSpeechText", "speechLanguage"),
  functionBlock("speechLanguage", "splitSpeechRuns"),
  functionBlock("splitSpeechRuns", "chooseSpeechVoice"),
  functionBlock("chooseSpeechVoice", "refreshSpeechVoices")
].join("\n");
const helpers = vm.runInNewContext(helperSource + "\n({ cleanMitraText, toSpeechText, splitSpeechRuns, chooseSpeechVoice })");

test("plain-text display cleanup removes stray Markdown markers", () => {
  const clean = helpers.cleanMitraText("**Course**\n* bullet\n* * *\n# Heading\n_under_score_\n\x60code\x60");
  for (const forbidden of ["*", "#", "_", "\x60"]) assert.equal(clean.includes(forbidden), false);
  assert.match(clean, /Course/);
  assert.match(clean, /bullet/);
  assert.match(clean, /Heading/);
});

test("speech cleanup removes markup, arrows, emojis and raw URLs", () => {
  const clean = helpers.toSpeechText("**Course** * bullet * * * # Heading _name_ \x60code\x60 ~tilde |pipe > quote [brackets] <b>html</b> ↗ https://example.com plain-domain.example 😃 Bengali/English");
  for (const forbidden of ["*", "#", "_", "\x60", "~", "|", ">", "[", "]", "<b>", "↗", "https://", "example.com", "plain-domain.example", "😃"]) {
    assert.equal(clean.includes(forbidden), false, "unexpected speech token: " + forbidden);
  }
  assert.match(clean, /Bengali or English/);
});

test("speech cleanup reads phone numbers as separate digits", () => {
  const clean = helpers.toSpeechText("Call 8101375578 or 810-137-5578 for help.");
  assert.equal((clean.match(/8 1 0 1 3 7 5 5 7 8/g) || []).length, 2);
});

test("mixed Bengali, English and Hindi speech is split into language-specific runs", () => {
  const runs = helpers.splitSpeechRuns("নমস্কার, welcome to ECAT, आपका स्वागत है!", "bi");
  assert.deepEqual(Array.from(runs, run => run.lang), ["bn-IN", "en-IN", "hi-IN"]);
  assert.ok(runs.every(run => run.text.trim().length > 0));
});

test("voice chooser prefers natural neural voices over compact robotic voices", () => {
  const voices = [
    { name: "Compact Robotic Bengali", lang: "bn-IN", default: true },
    { name: "Google Bengali Natural", lang: "bn-IN", default: false }
  ];
  assert.equal(helpers.chooseSpeechVoice("bn-IN", voices).name, "Google Bengali Natural");
});

test("voice reply is opt-in and exposes a disabled optional Studio endpoint", () => {
  assert.match(bridge, /voiceschanged/);
  assert.match(bridge, /onvoiceschanged/);
  assert.match(html, /id="speakReplies" type="checkbox"\s*\/>/);
  assert.doesNotMatch(html, /id="speakReplies" type="checkbox" checked/);
  assert.match(bridge, /const MITRA_TTS_URL = typeof window\.MITRA_TTS_URL/);
  assert.match(bridge, /response\.status === 429/);
});

test("Worker instructs Mitra to use warm plain text without Markdown", () => {
  assert.match(worker, /Write warm, calm, clear plain text only/);
  assert.match(worker, /never output \*\*, \*, \*\*\*, # headings, underscores, backticks, Markdown tables/);
  assert.match(worker, /Do not use Markdown, asterisks, heading markers, underscores, backticks, tables, bullets/);
});

test("display formatting uses safe DOM text nodes, never an HTML-writing sink", () => {
  assert.match(bridge, /function formatMitraMessage\(el, rawText\)/);
  assert.match(bridge, /span\.textContent = line/);
  assert.doesNotMatch(bridge, /innerHTML\s*=|outerHTML\s*=|insertAdjacentHTML\s*\(/i);
});
