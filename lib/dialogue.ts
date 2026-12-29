import { brief } from "./challenges";
import { panel } from "./panel";
import { quote } from "./judging";
import { Game, Lang, pick, Investor } from "./types";
export function prompt(game: Game, lang: Lang, id: Investor, interrupt: boolean) {
  const p = panel[id];
  const last = game.lines.filter((l) => l.role === "player").at(-1);
  const answer = last?.text || "";
  const b = brief(game.challenge, lang);
  const intro = interrupt ? pick(lang, ["Hold on! ", "रुको! ", "Ruko! "]) : "";
  const text = answer ? "“" + quote(answer) + "” " : "";
  const react =
    last?.kind === "twist" ? pick(lang, ["Bold move. ", "बड़ा फैसला! ", "Bada decision! "]) : "";
  if (id === 5) return text + pick(lang, interrupt ? p.challenge : p.follow);
  if (id === 0 && /\d/.test(answer))
    return (
      intro +
      text +
      pick(lang, [
        "That's the price. What's your cost?",
        "ये दाम है। खर्च कितना होगा?",
        "Ye price hai. Cost kitna?",
      ])
    );
  if (id === 1)
    return (
      intro +
      text +
      pick(lang, [
        "Beta, would " + b.customer.toLowerCase() + " really pay for that?",
        "बेटा, इसके लिए पैसे कौन देगा?",
        "Beta, iske paise kaun dega?",
      ])
    );
  if (id === 3)
    return (
      intro +
      text +
      pick(lang, ["Hmm. Remember the rule? ", "हम्म। शर्त याद है? ", "Hmm. Rule yaad hai? "]) +
      b.rule
    );
  return intro + react + text + pick(lang, interrupt ? p.challenge : p.follow);
}
