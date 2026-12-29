import { randomInt, randomUUID } from "node:crypto";
import { prompt } from "./dialogue";
import { challengeCount, eventCount, twist } from "./challenges";
import { panel, ids } from "./panel";
import { adaptation, quote, transcript } from "./judging";
import { review, question, live, serviceFailure } from "./sarvam";
import { Game, Lang, Mode, pick, totalRounds, winnerOf, survivalTarget, Line } from "./types";
export function newGame(mode: Mode, founders: string[], previous?: number): Game {
  const next = randomInt(challengeCount);
  const challenge = next === previous ? (next + 1) % challengeCount : next;
  const first = randomInt(6);
  const panel = ids.map((_, i) => ids[(first + i * 5) % 6]);
  return {
    id: randomUUID(),
    revision: 0,
    mode,
    stage: "brief",
    challenge,
    deadline: 0,
    founders,
    turn: 0,
    lines: [],
    events: [],
    panel,
    reports: [],
    survived: 0,
    local: !live(),
    coins: 0,
    unlocked: [],
  };
}
export function startClock(game: Game, stage: Game["stage"], seconds = 0) {
  game.stage = stage;
  game.deadline = seconds ? Date.now() + seconds * 1000 : 0;
}
async function askPanel(g: Game, lang: Lang) {
  const n = transcript(g).answers.length;
  const id = g.panel[n];
  const interrupt = n === 0 || n === 2;
  let text = prompt(g, lang, id, interrupt);
  g.local = !live();
  if (!g.local) {
    try {
      text = await question(g, lang, id, interrupt);
    } catch (error) {
      serviceFailure("questions", error);
      g.local = true;
    }
  }
  g.lines.push({ role: id, lang, text, kind: interrupt ? "interrupt" : "question" });
  startClock(g, "question");
}
function surprise(g: Game, lang: Lang) {
  const event =
    g.mode === "battle" && g.turn === 1
      ? g.events[0]
      : g.mode === "survival"
        ? (g.panel[0] + g.survived * 3) % eventCount
        : randomInt(eventCount);
  const card = twist(event, lang);
  g.events.push(event);
  g.lines.push({ role: "host", kind: "event", event, text: card.news + " " + card.task, lang });
  startClock(g, "twist", g.mode === "survival" ? Math.max(15, 50 - g.survived * 4) : 0);
}
async function close(g: Game, lang: Lang) {
  const report = await review(g, lang);
  g.reports.push(report);
  if (g.mode === "battle" && g.turn === 0) {
    startClock(g, "handoff");
    return;
  }
  if (g.mode === "battle") g.winner = winnerOf(g.reports[0], g.reports[1]);
  startClock(g, "showdown");
}
export async function advance(g: Game, lang: Lang, answer: string) {
  if (g.stage === "brief") {
    startClock(g, "prep", g.mode === "speed" ? 10 : 25);
    return;
  }
  if (g.stage === "handoff") {
    g.turn = 1;
    g.lines = [];
    startClock(g, "prep", 25);
    return;
  }
  if (g.stage === "prep") {
    startClock(g, "pitch", g.mode === "speed" ? 60 : 0);
    return;
  }
  const expired = g.deadline > 0 && Date.now() >= g.deadline;
  const kind = g.stage === "pitch" ? "pitch" : g.stage === "twist" ? "twist" : "answer";
  const line: Line = {
    role: "player",
    text: expired ? "" : answer,
    kind,
    lang,
    event: kind === "twist" ? g.events.at(-1) : undefined,
  };
  g.lines.push(line);
  if (expired || g.mode === "speed") return close(g, lang);
  if (g.mode === "survival") {
    if (kind === "pitch") {
      surprise(g, lang);
      return;
    }
    const success = adaptation(line) >= survivalTarget(g);
    if (!success) return close(g, lang);
    g.survived++;
    const id = g.panel[g.survived % 6];
    g.lines.push({
      role: id,
      lang,
      kind: "reaction",
      text: pick(lang, panel[id].yes) + " “" + quote(line.text) + "”",
    });
    surprise(g, lang);
    return;
  }
  const count = transcript(g).answers.length;
  if (kind === "answer" && count === (g.mode === "battle" ? 1 : 2) && g.events.length === g.turn) {
    const id = g.panel[count - 1];
    g.lines.push({
      role: id,
      lang,
      kind: "reaction",
      text: pick(lang, panel[id].yes) + " “" + quote(line.text) + "”",
    });
    surprise(g, lang);
    return;
  }
  if (count === totalRounds(g.mode)) return close(g, lang);
  await askPanel(g, lang);
}
