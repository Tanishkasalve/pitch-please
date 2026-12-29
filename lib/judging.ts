import { brief } from "./challenges";
import { panel, ids } from "./panel";
import { Decision, Game, Lang, Report, weights, pick, Line } from "./types";

export function transcript(game: Game) {
  const lines = game.lines.filter((l) => l.role === "player");
  return {
    pitch: lines[0]?.text || "",
    answers: lines.slice(1).filter((l) => l.kind === "answer"),
    responses: lines.filter((l) => l.kind === "twist"),
  };
}
const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{M}\d]+/gu) || [];
const matches = (text: string, items: string[]) =>
  items.some((item) => text.toLowerCase().includes(item));
const cost = [
  "price",
  "cost",
  "sell",
  "profit",
  "earn",
  "margin",
  "pay",
  "rupee",
  "₹",
  "subscription",
  "paisa",
  "paise",
  "bech",
  "kamai",
  "daam",
  "kharch",
  "कीमत",
  "दाम",
  "पैसे",
  "रुप",
  "बेच",
  "बच",
  "खर्च",
];
const customer = [
  "customer",
  "buyer",
  "people",
  "student",
  "office",
  "parents",
  "user",
  "traveller",
  "worker",
  "family",
  "friends",
  "shop",
  "dost",
  "log",
  "wale",
  "grahak",
  "ग्राहक",
  "लोग",
  "दोस्त",
  "छात्र",
  "यात्री",
  "परिवार",
  "ऑफ़िस",
];
const reasons = [
  "because",
  "so that",
  "instead",
  "by ",
  "if ",
  "so ",
  "will",
  "use",
  "kyunki",
  "isliye",
  "agar",
  "taaki",
  "ke liye",
  "kar",
  "क्योंकि",
  "ताकि",
  "इसलिए",
  "अगर",
  "कर",
  "लिए",
];
const actions = [
  [
    "quality",
    "better",
    "unique",
    "offer",
    "service",
    "sasta",
    "behtar",
    "achha",
    "quality",
    "सस्ता",
    "गुणवत्ता",
    "बेहतर",
    "अच्छा",
  ],
  ["promo", "demo", "video", "test", "share", "trial", "post", "दिखा", "वीडियो", "जाँच", "प्रचार"],
  ["fix", "test", "sorry", "refund", "replace", "maafi", "sudha", "सुधार", "माफ़ी", "वापस", "ठीक"],
  ["budget", "spend", "cost", "buy", "save", "kharch", "bach", "खर्च", "बचा", "खरीद", "₹"],
  [
    "offer",
    "deal",
    "counter",
    "no",
    "reject",
    "negotiate",
    "refuse",
    "share",
    "nahi",
    "mana",
    "मना",
    "हिस्सा",
    "नहीं",
    "सौदा",
    "बात",
  ],
  ["fix", "refund", "replace", "test", "return", "maafi", "sudha", "वापस", "सुधार", "ठीक", "माफ़ी"],
  [
    "batch",
    "limit",
    "queue",
    "hire",
    "team",
    "preorder",
    "wait",
    "order",
    "pehle",
    "पहले",
    "टीम",
    "ऑर्डर",
    "बारी",
    "किस्त",
  ],
  ["manual", "offline", "battery", "solar", "hand", "haath", "bina", "हाथ", "बिना", "बैटरी", "सौर"],
  ["school", "kids", "child", "safe", "parents", "bach", "स्कूल", "बच्च", "माता", "सुरक्षित"],
  [
    "courier",
    "delivery",
    "pickup",
    "local",
    "shop",
    "drop",
    "driver",
    "dukaan",
    "खुद",
    "दुकान",
    "डिलीवरी",
    "भेज",
  ],
];
const detail = (text: string) => Math.min(1, words(text).length / 12);
const hasNumber = (s: string) => /\p{N}/u.test(s);
const concrete = (s: string) =>
  Number(
    hasNumber(s) ||
      matches(s, [
        "test",
        "trial",
        "demo",
        "sample",
        "example",
        "survey",
        "pilot",
        "proof",
        "feedback",
        "नमूना",
        "जाँच",
        "उदाहरण",
        "दिखा",
        "sabka",
        "pehle",
      ]),
  );
const limited = (s: string) => words(s).length < 3 || new Set(words(s)).size < 3;
export function adaptation(line: Line) {
  const s = line.text;
  if (limited(s) || line.event === undefined) return 0;
  return Math.min(
    15,
    Math.round(
      4 * detail(s) +
        5 * Number(matches(s, actions[line.event])) +
        4 * Number(matches(s, reasons)) +
        2 * concrete(s),
    ),
  );
}
export function assess(game: Game, lang: Lang) {
  const { pitch, answers, responses } = transcript(game);
  const text = [pitch, ...answers.map((l) => l.text)].join(" ");
  const target = brief(game.challenge, game.lines.find((l) => l.kind === "pitch")?.lang || lang);
  const vocabulary = new Set(words(text));
  const keywords = words(target.customer + " " + target.idea + " " + target.problem).filter(
    (w) => w.length >= 4,
  );
  const relevant = keywords.some((w) => vocabulary.has(w));
  const why = matches(text, reasons);
  const pay = matches(text, cost);
  const who = matches(text, customer) || relevant;
  const proof = concrete(text);
  const backed = answers.length
    ? answers.reduce(
        (sum, l) =>
          sum +
          (limited(l.text)
            ? 0
            : detail(l.text) * 6 + Number(matches(l.text, reasons)) * 5 + concrete(l.text) * 4),
        0,
      ) / answers.length
    : detail(pitch) * 8 + proof * 4 + Number(why) * 3;
  const adapt = responses.length
    ? responses.reduce((sum, l) => sum + adaptation(l), 0) / responses.length
    : 4 * Number(why) +
      5 * proof +
      5 * Number(matches(text, ["if", "when", "instead", "agar", "par", "अगर", "लेकिन"]));
  const metrics = [
    Math.min(
      20,
      Math.round(
        detail(pitch) * 5 +
          Math.min(8, vocabulary.size / 3) +
          Number(relevant) * 4 +
          3 * Number(matches(text, ["like", "instead", "but", "jaise", "जैसे", "मगर", "!"])),
      ),
    ),
    Math.min(
      20,
      Number(pay) * 7 +
        Number(why) * 5 +
        proof * 5 +
        Number(matches(text, ["profit", "margin", "cost", "खर्च", "bach", "बच"])) * 3,
    ),
    6 * Number(who) + 5 * Number(relevant) + 4 * Number(why),
    Math.round(backed),
    Math.round(adapt),
    Math.min(15, Math.round(5 * detail(pitch) + 4 * proof + 3 * Number(why) + 3 * Number(who))),
  ];
  return limited(pitch) ? weights.map(() => 0) : metrics;
}
export function quote(text: string) {
  return Array.from(text).slice(0, 58).join("") + (Array.from(text).length > 58 ? "…" : "");
}
export function localReport(game: Game, lang: Lang) {
  const metrics = assess(game, lang);
  const { pitch } = transcript(game);
  const score = metrics.reduce((a, b) => a + b, 0);
  const deals = ids.map((id) => {
    const c = panel[id];
    const priority = metrics[c.priority] / weights[c.priority];
    const confidence = score * 0.55 + priority * 45;
    const decision: Decision =
      confidence < [54, 45, 49, 62, 47, 69][id]
        ? "reject"
        : confidence >= 79
          ? "invest"
          : id % 2
            ? "counter"
            : "equity";
    const comment = pick(lang, decision === "reject" ? c.no : c.yes);
    return { decision, comment };
  });
  const best = score
    ? pick(lang, ["Your strongest point: ", "तुम्हारी खास बात: ", "Sabse mast baat: "]) +
      "“" +
      quote(
        game.lines
          .filter((l) => l.role === "player")
          .sort(
            (a, b) =>
              Number(concrete(b.text)) - Number(concrete(a.text)) || b.text.length - a.text.length,
          )[0]?.text || pitch,
      ) +
      "”"
    : pick(lang, [
        "The stage is yours next time.",
        "अगली बार मंच तुम्हारा है।",
        "Agli baar stage tera hai.",
      ]);
  const tip =
    metrics[1] < 12
      ? pick(lang, [
          "Name your price and what one unit costs.",
          "कीमत और एक चीज़ बनाने का खर्च बताओ।",
          "Price aur ek piece ka kharcha batao.",
        ])
      : metrics[2] < 10
        ? pick(lang, [
            "Tell us who buys it first and why.",
            "कौन पहले खरीदेगा और क्यों?",
            "Pehla buyer kaun hai aur kyun?",
          ])
        : pick(lang, [
            "Show us a real example of your idea in action.",
            "एक उदाहरण से दिखाओ कि ये कैसे चलेगा।",
            "Ek example deke dikhao kaise chalega.",
          ]);
  return { metrics, deals, best, tip };
}
type Review = ReturnType<typeof localReport>;
export function settle(review: Review, lang: Lang, local: boolean): Report {
  const score = review.metrics.reduce((a, b) => a + b, 0);
  const deals = review.deals.map(({ decision, comment }, i) => {
    const priority = panel[i].priority;
    const conviction = score * 0.65 + (review.metrics[priority] / weights[priority]) * 35;
    const offer =
      decision === "reject"
        ? 0
        : Math.max(1, Math.round(conviction / 10) + (decision === "counter" ? -2 : 0));
    const stake = decision === "reject" ? 0 : decision === "equity" ? 8 : decision === "counter" ? 6 : 4;
    return { decision, comment, amount: offer * 50000, stake };
  });
  const total = deals.reduce((sum, d) => sum + d.amount, 0);
  const ownership = deals.reduce((sum, d) => sum + d.stake, 0);
  return {
    score,
    metrics: review.metrics,
    deals,
    total,
    ownership,
    valuation: ownership ? Math.round((total * 100) / ownership) : 0,
    best: review.best,
    tip: review.tip,
    local,
    lang,
  };
}
