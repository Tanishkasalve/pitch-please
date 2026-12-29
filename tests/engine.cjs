const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
fs.mkdirSync(".data", { recursive: true });
const dir = fs.mkdtempSync(".data/test-");
const requests = [];
process.env.SARVAM_API_KEY = "test-only";
global.fetch = async (input, options) => {
  requests.push(new Request(input, options));
  return new Response('{"error":"Service offline"}', {
    status: 503,
    headers: { "content-type": "application/json" },
  });
};
async function test() {
  execFileSync(process.execPath, [
    require.resolve("typescript/bin/tsc"),
    "lib/game.ts",
    "--outDir",
    dir,
    "--target",
    "es2022",
    "--module",
    "nodenext",
    "--skipLibCheck",
    "--esModuleInterop",
  ]);
  const load = (name) => require(path.resolve(dir, name + ".js"));
  const { newGame, advance } = load("game"),
    { hear, speak, translateLine } = load("sarvam"),
    { brief, twist, challengeCount, eventCount } = load("challenges");
  const { settle } = load("judging");
  const { panel } = load("panel");
  assert.equal(challengeCount, 24);
  assert.equal(eventCount, 10);
  for (const l of ["hi", "hg", "en"]) {
    for (let i = 0; i < challengeCount; i++) assert.ok(Object.values(brief(i, l)).every(Boolean));
    for (let i = 0; i < eventCount; i++) assert.ok(Object.values(twist(i, l)).every(Boolean));
  }
  const line = { text: "Your price?", role: 0, lang: "en" };
  await assert.rejects(
    hear(new File(["clip"], "speech.webm", { type: "audio/webm;codecs=opus" }), "hg"),
  );
  await assert.rejects(speak(line));
  await assert.rejects(translateLine(line, "hi"));
  const g = newGame("solo", ["Player"]);
  await advance(g, "en", "");
  await advance(g, "en", "");
  await advance(g, "en", "We sell a product for ₹100 to office workers.");
  assert.equal(g.local, true);
  assert.match(g.lines.at(-1).text, /₹100/);
  assert.equal(g.stage, "question");
  assert.deepEqual(
    requests.map((r) => r.url),
    [
      "https://api.sarvam.ai/speech-to-text",
      "https://api.sarvam.ai/text-to-speech",
      "https://api.sarvam.ai/translate",
      "https://api.sarvam.ai/v2/chat/completions",
    ],
  );
  for (const r of requests) assert.equal(r.headers.get("api-subscription-key"), "test-only");
  const form = await requests[0].formData();
  assert.equal(form.get("model"), "saaras:v4");
  assert.equal(form.get("mode"), "translit");
  assert.equal(form.get("file").type, "audio/webm");
  assert.equal((await requests[1].json()).model, "bulbul:v4-flash");
  assert.equal((await requests[2].json()).model, "mayura:v1");
  const chat = await requests[3].json();
  assert.equal(chat.model, "sarvam-105b");
  assert.equal(chat.response_format.type, "json_schema");
  const { question } = load("sarvam");
  global.fetch = async () =>
    Response.json({
      choices: [
        { message: { content: JSON.stringify({ message: "Who pays ₹100? How much does it cost?" }) } },
      ],
    });
  assert.equal(await question(g, "en", 0, true), "Who pays ₹100?");
  global.fetch = async () =>
    Response.json({
      choices: [
        { message: { content: JSON.stringify({ message: "A statement without a question." }) } },
      ],
    });
  await assert.rejects(question(g, "en", 0, true), /Invalid question/);
  const ended = newGame("speed", ["Player"]);
  await advance(ended, "en", "");
  await advance(ended, "en", "");
  ended.deadline = Date.now() - 100;
  await advance(ended, "en", "too late");
  assert.equal(ended.reports[0].total, 0);
  const offers = settle(
    {
      metrics: [20, 20, 15, 15, 15, 15],
      deals: panel.map((_, i) => ({
        decision: ["reject", "invest", "equity", "counter", "invest", "invest"][i],
        comment: "A deal",
      })),
      best: "One",
      tip: "Two",
    },
    "en",
    true,
  );
  assert.equal(offers.total, 2400000);
  assert.equal(offers.ownership, 26);
  assert.equal(offers.valuation, Math.round((2400000 * 100) / 26));
  console.log("Verified the library, timers, funding, Sarvam request formats and failure handling.");
}
test().finally(() => {
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
  fs.rmdirSync(dir);
});
