import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, ChevronLeft, Coins, ArrowRight, RotateCw, Medal } from "lucide-react";
import { Game, money, pick, skillNames, weights } from "../lib/types";
import { brief } from "../lib/challenges";
import { ids, nameOf, portrait } from "../lib/panel";
import { badgeTitles } from "../lib/words";
import { useStudio, Action } from "./shared";
import { Speaker } from "./voice";
import { sound } from "./sound";

export default function Results({ game, back }: { game: Game; back: () => void }) {
  const { lang, t, play, muted, data } = useStudio();
  const [shown, reveal] = useState(0),
    [founder, choose] = useState(0);
  const r = game.reports[founder];
  const complete = shown === 6;
  const winner = game.winner;
  const total = r.deals.slice(0, shown).reduce((sum, d) => sum + d.amount, 0);
  function show(next: number) {
    reveal(next);
    if (!muted)
      sound(next === 6 && r.total ? "applause" : r.deals[next - 1].amount ? "offer" : "reject");
  }
  useEffect(() => {
    if (complete) return;
    const timer = setTimeout(() => show(shown + 1), 1200);
    return () => clearTimeout(timer);
  }, [shown]);
  return (
    <main className="wrap results">
      <div className="stagebar">
        <button className="link" onClick={back}>
          <ChevronLeft />
          {t("home")}
        </button>
        <span>{brief(game.challenge, lang).title}</span>
      </div>
      <div className="funding card">
        <div className="label">
          <Trophy size={18} />
          {t("showdown")}
        </div>
        <motion.h2 key={total} initial={{ scale: 0.92 }} animate={{ scale: 1 }}>
          {money(total)}
        </motion.h2>
        <p>
          {t("raised")} · {game.founders[founder]}
        </p>
        {complete && (
          <div className="summary">
            <b>
              {t("score")} {r.score}/100
            </b>
            <b>
              {t("valuation")} {money(r.valuation)}
            </b>
            <b>
              {t("stake")} {r.ownership}%
            </b>
            {game.mode === "survival" && (
              <b>
                {t("survived")} {game.survived}
              </b>
            )}
          </div>
        )}
        {complete && winner !== undefined && (
          <div className="winner">
            <h3>{winner === -1 ? t("tie") : t("winner") + " · " + game.founders[winner]}</h3>
            {winner !== -1 && (
              <p>{t(game.reports[0].score === game.reports[1].score ? "wonMoney" : "wonScore")}</p>
            )}
            <div className="tabs">
              {game.founders.map((name, i) => (
                <button
                  aria-pressed={founder === i}
                  key={i}
                  className="secondary"
                  onClick={() => choose(i)}
                >
                  {name} · {game.reports[i].score}/100 · {money(game.reports[i].total)}
                </button>
              ))}
            </div>
          </div>
        )}
        {!complete && (
          <div className="tabs">
            <button className="secondary" onClick={() => show(shown + 1)}>
              {t("reveal")}
            </button>
            <button className="secondary" onClick={() => show(6)}>
              {t("revealAll")}
            </button>
          </div>
        )}
        {complete && data.live && <Speaker game={game} index={6} auto />}
      </div>
      <div className="deals">
        {ids.map((id) => {
          const deal = r.deals[id];
          return (
            <div className={"card deal " + (shown > id ? (deal.amount ? "yes" : "no") : "")} key={id}>
              <div className="row">
                <img src={portrait(id)} alt="" />
                <b>{nameOf(id, lang)}</b>
              </div>
              {shown > id ? (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <h3>{t(deal.decision)}</h3>
                  {!!deal.amount && (
                    <b>
                      {money(deal.amount)} · {deal.stake}%
                    </b>
                  )}
                  <p>“{deal.comment}”</p>
                  {complete && founder === game.turn && <Speaker game={game} index={id} />}
                </motion.div>
              ) : (
                <div className="waiting">?</div>
              )}
            </div>
          );
        })}
      </div>
      {complete && (
        <>
          <div className="report">
            <div className="card stack">
              <h3>{t("feedback")}</h3>
              {skillNames.map((k, i) => (
                <div key={k}>
                  <div className="row">
                    <b>{t(k)}</b>
                    <span>
                      {r.metrics[i]}/{weights[i]}
                    </span>
                  </div>
                  <progress value={r.metrics[i]} max={weights[i]} />
                </div>
              ))}
            </div>
            <div className="card stack">
              <b>{t("strength")}</b>
              <p>{r.best}</p>
              <b>{t("improve")}</b>
              <p>{r.tip}</p>
              <small>{t(r.local ? (data.live ? "fallback" : "localInfo") : "liveAI")}</small>
              <p>{t("funds")}</p>
            </div>
          </div>
          <div className="rewards">
            <div>
              <Coins />
              {game.founders[0]} · +{game.coins} {t("coins")}
            </div>
            {game.unlocked.map((i) => (
              <div key={i}>
                <Medal />
                {t("unlock")} · {pick(lang, badgeTitles[i])}
              </div>
            ))}
          </div>
          <div className="tabs">
            <Action onClick={() => play(game.mode)}>
              <RotateCw />
              {t("playAgain")}
            </Action>
            <button className="secondary" onClick={back}>
              {t("home")}
              <ArrowRight />
            </button>
          </div>
        </>
      )}
    </main>
  );
}
