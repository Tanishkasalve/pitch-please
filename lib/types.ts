export const languages = { en: "English", hi: "हिन्दी", hg: "Hinglish" } as const;
export type Lang = keyof typeof languages;
export type Copy = readonly [string, string, string];
export const pick = (lang: Lang, copy: Copy) => copy[lang === "en" ? 0 : lang === "hi" ? 1 : 2];
export const modes = ["solo", "battle", "speed", "survival"] as const;
export type Mode = (typeof modes)[number];
export const avatars = ["Rocket", "Star", "Flame", "Crown", "Zap", "Gem"] as const;
export type Account = { name: string; avatar: number };
export type Investor = 0 | 1 | 2 | 3 | 4 | 5;
export type Decision = "invest" | "reject" | "equity" | "counter";
export type Deal = { decision: Decision; amount: number; stake: number; comment: string };
export type Report = {
  score: number;
  metrics: number[];
  deals: Deal[];
  total: number;
  valuation: number;
  ownership: number;
  best: string;
  tip: string;
  local: boolean;
  lang: Lang;
};
export type Stage = "brief" | "prep" | "pitch" | "question" | "twist" | "handoff" | "showdown";
export type Line = {
  role: Investor | "host" | "player";
  text: string;
  lang: Lang;
  kind: "pitch" | "question" | "interrupt" | "answer" | "twist" | "reaction" | "event";
  event?: number;
};
export type Game = {
  id: string;
  revision: number;
  mode: Mode;
  stage: Stage;
  challenge: number;
  deadline: number;
  founders: string[];
  turn: number;
  lines: Line[];
  events: number[];
  panel: Investor[];
  reports: Report[];
  survived: number;
  local: boolean;
  coins: number;
  unlocked: number[];
  winner?: number;
};
export type Stats = {
  coins: number;
  best: number;
  played: number;
  investments: number;
  record: number;
  badges: number[];
};
export type Leader = Account & Stats;
export type State = {
  account: Account | null;
  stats: Stats;
  leaders: Leader[];
  game: Game | null;
  live: boolean;
  now: number;
};
export const money = (amount: number) => "₹" + amount.toLocaleString("en-IN");
export const totalRounds = (mode: Mode) => (mode === "solo" ? 3 : mode === "battle" ? 1 : 0);
export const skillNames = ["creativity", "logic", "customer", "answers", "adapt", "persuasion"] as const;
export const weights = [20, 20, 15, 15, 15, 15];
export const emptyStats = (): Stats => ({
  coins: 0,
  best: 0,
  played: 0,
  investments: 0,
  record: 0,
  badges: [],
});
export const survivalTarget = (g: Game) => Math.min(13, 5 + g.survived);
export const activeName = (game: Game) => game.founders[game.turn];
export const recentLine = (game: Game) => game.lines.at(-1);
export const winnerOf = (a: Report, b: Report) =>
  a.score === b.score
    ? a.total === b.total
      ? -1
      : a.total > b.total
        ? 0
        : 1
    : a.score > b.score
      ? 0
      : 1;
export function points(game: Game) {
  const r = game.reports[0];
  return (
    10 +
    r.score +
    r.deals.filter((d) => d.amount).length * 5 +
    game.survived * 15 +
    (game.winner === 0 ? 50 : 0)
  );
}
export function progress(stats: Stats, g: Game) {
  const r = g.reports[0];
  const updated = {
    ...stats,
    played: stats.played + 1,
    coins: stats.coins + points(g),
    best: Math.max(stats.best, r.total),
    investments: stats.investments + r.deals.filter((d) => d.amount).length,
    record: Math.max(stats.record, g.survived),
  };
  const badges = [
    true,
    r.deals.filter((d) => d.amount).length >= 4,
    r.deals[5].amount > 0,
    g.events.length > 0 && r.metrics[4] >= 12,
    r.score >= 85,
    updated.played >= 10,
  ];
  updated.badges = [...new Set([...stats.badges, ...badges.flatMap((yes, i) => (yes ? [i] : []))])];
  return updated;
}
