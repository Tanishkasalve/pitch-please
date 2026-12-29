import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Timer,
  ChevronLeft,
  ArrowRight,
  MicVocal,
  Flame,
  TriangleAlert,
  Star,
  Coins,
  Truck,
  Users,
  TrendingUp,
  Zap,
  Gift,
  ShieldAlert,
  Store,
} from "lucide-react";
import { prompt } from "../lib/dialogue";
import { Game, activeName, recentLine, totalRounds, survivalTarget } from "../lib/types";
import { brief, twist } from "../lib/challenges";
import { ids, portrait, nameOf, temperatures } from "../lib/panel";
import { Action, api, useStudio } from "./shared";
import { Speaker, Recorder } from "./voice";
import { sound } from "./sound";
const icons = [Store, Star, ShieldAlert, Coins, Gift, TriangleAlert, TrendingUp, Zap, Users, Truck];
const colours = [
  "#ff9a67",
  "#ffc951",
  "#ff7288",
  "#7dd6fb",
  "#ba8cff",
  "#ff7777",
  "#76ecc5",
  "#f4b754",
  "#b68cff",
  "#8fcaff",
];
function Brief({ game }: { game: Game }) {
  const { t, lang } = useStudio();
  const info = brief(game.challenge, lang);
  return (
    <div className="card brief">
      <div className="label">{t("challenge")}</div>
      <h2>{info.title}</h2>
      <p>{info.idea}</p>
      <div className="details">
        {(["buyer", "problem", "rule"] as const).map((k, i) => (
          <div key={k}>
            <small>{t(k)}</small>
            <b>{[info.customer, info.problem, info.rule][i]}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
function Exchange({ game }: { game: Game }) {
  const { t, lang, data } = useStudio();
  const line = recentLine(game)!;
  const [translationError, failed] = useState(false);
  const [translated, set] = useState(""),
    [pending, loading] = useState(false);
  const id = typeof line.role === "number" ? line.role : 0;
  const event = line.event;
  const card = event !== undefined ? twist(event, lang) : null;
  const prior = game.lines.at(-2);
  const message =
    game.local && line.lang !== lang && !card
      ? prompt(game, lang, id, line.kind === "interrupt")
      : line.text;
  const Icon = event !== undefined ? icons[event] : Zap;
  const canTranslate = data.live && !game.local && lang !== line.lang && !card;
  useEffect(() => {
    set("");
    failed(false);
  }, [lang]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={"card exchange " + (card ? "twist" : "")}
      style={{ borderColor: card ? colours[event!] : temperatures[id] + "77" }}
    >
      {card ? (
        <>
          <div className="label" style={{ color: colours[event!] }}>
            <Icon />
            {t("twist")}
          </div>
          <h2>{card.title}</h2>
          {prior?.kind === "reaction" && (
            <div className="reaction">
              <b>{nameOf(prior.role as typeof id, lang)}</b> {prior.text}
            </div>
          )}
          <p>{card.news}</p>
          <b>{card.task}</b>
          {game.mode === "survival" && (
            <div className="target">
              <Flame />
              {t("target")} {survivalTarget(game)} / 15 · {t("survived")} {game.survived}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="label">
            <Zap size={16} />
            {t(line.kind === "interrupt" ? "interrupt" : "question")}
          </div>
          <h3>{nameOf(id, lang)}</h3>
          <p>“{translated || message}”</p>
          {translationError && <small role="alert">{t("unavailable")}</small>}
          {canTranslate && (
            <button
              className="link"
              disabled={pending}
              onClick={async () => {
                loading(true);
                failed(false);
                try {
                  const res = await api<{ text: string }>({
                    action: "translate",
                    id: game.id,
                    revision: game.revision,
                    lang,
                  });
                  set(res.text);
                } catch {
                  failed(true);
                } finally {
                  loading(false);
                }
              }}
            >
              {t("translate")}
            </button>
          )}
        </>
      )}
      <Speaker game={game} auto />
    </motion.div>
  );
}
export default function Stage({ game, back }: { game: Game; back: () => void }) {
  const { t, lang, run, busy, open, data, muted, error } = useStudio();
  const [text, write] = useState(""),
    [recording, setBusy] = useState(false),
    [review, setReview] = useState(false);
  const [remaining, tick] = useState(Math.max(0, Math.ceil((game.deadline - data.now) / 1000)));
  const offset = useRef(Date.now() - data.now);
  const fired = useRef(false);
  const latest = useRef({ lang, text, muted });
  latest.current = { lang, text, muted };
  const line = recentLine(game);
  const stage = game.stage;
  const short = stage === "prep" || stage === "brief" || stage === "handoff";
  const count = game.lines.filter((l) => l.kind === "answer").length;
  const active = typeof line?.role === "number" ? line.role : undefined;
  const timed = game.deadline > 0;
  async function submit() {
    if (busy) return;
    if (
      await run({
        action: "advance",
        id: game.id,
        revision: game.revision,
        answer: latest.current.text,
        lang: latest.current.lang,
      })
    ) {
      write("");
      setReview(false);
      setBusy(false);
    }
  }
  useEffect(() => {
    offset.current = Date.now() - data.now;
    fired.current = false;
    if (line?.kind === "interrupt" && !muted) sound("interrupt");
    if (!game.deadline) return;
    let warning = false;
    const update = () => {
      const left = game.deadline - Date.now() + offset.current;
      tick(Math.max(0, Math.ceil(left / 1000)));
      if (left <= 5000 && !warning && !latest.current.muted) {
        sound("warning");
        warning = true;
      }
      if (left <= -200 && !fired.current) {
        fired.current = true;
        void submit();
      }
    };
    update();
    const timer = setInterval(update, 150);
    return () => clearInterval(timer);
  }, [game.revision]);
  return (
    <main className="wrap stage">
      <div className="stagebar">
        <button onClick={back} className="link">
          <ChevronLeft size={18} />
          {t("home")}
        </button>
        <div className="label">
          {t(game.mode)} · {activeName(game)}
        </div>
        <button className="link" onClick={() => open("exit")}>
          {t("discard")}
        </button>
      </div>
      <div className="lineup compact">
        {ids.map((id) => (
          <div
            key={id}
            className={"investor " + (id === active ? "active" : "")}
            style={{ borderColor: id === active ? temperatures[id] : undefined }}
          >
            <img src={portrait(id)} alt={nameOf(id, lang)} />
            <b>{nameOf(id, lang)}</b>
          </div>
        ))}
      </div>
      <div className="gameGrid">
        {stage !== "handoff" && <Brief game={game} />}
        <div className={"playArea " + (stage === "handoff" ? "pass" : "")}>
          {timed && (
            <div className={"clock " + (remaining < 6 ? "urgent" : "")}>
              <Timer />
              {remaining}s
            </div>
          )}
          {stage === "brief" && (
            <div className="card stack">
              <h2>{t(game.mode)}</h2>
              <p>
                {t(
                  game.mode === "solo"
                    ? "soloDesc"
                    : game.mode === "speed"
                      ? "speedDesc"
                      : game.mode === "battle"
                        ? "battleDesc"
                        : "survivalDesc",
                )}
              </p>
              <p>{t("rules")}</p>
              <small>{t(data.live ? "liveAI" : "localInfo")}</small>
              <Action onClick={submit}>
                {t("prepare")}
                <ArrowRight />
              </Action>
            </div>
          )}
          {stage === "prep" && (
            <div className="card stack">
              <h2>{t("prep")}</h2>
              <p>{t("prepHint")}</p>
              {game.mode === "survival" && <p>{t("survivalHint")}</p>}
              <Action onClick={submit}>
                {t("pitch")}
                <MicVocal />
              </Action>
            </div>
          )}
          {stage === "handoff" && (
            <div className="card stack">
              <h2>
                {t("handoff")} {game.founders[1]}
              </h2>
              <p>{t("guestInfo")}</p>
              <Action onClick={submit}>
                {t("next")}
                <ArrowRight />
              </Action>
            </div>
          )}
          {!short && (
            <>
              {stage === "pitch" ? (
                <div className="card stack">
                  <h2>{t("pitchTitle")}</h2>
                  <p>{t("pitchHint")}</p>
                </div>
              ) : (
                <Exchange game={game} key={game.revision} />
              )}
              {stage === "question" && (
                <small>
                  {t("round")} {count + 1} / {totalRounds(game.mode)}
                </small>
              )}
              {data.live && game.local && <small>{t("fallback")}</small>}
              <div className="card entry">
                <textarea
                  maxLength={900}
                  aria-label={t(stage === "pitch" ? "pitch" : "answer")}
                  placeholder={t(stage === "pitch" ? "pitchBox" : "answerBox")}
                  value={text}
                  onChange={(e) => write(e.target.value)}
                  disabled={recording || busy}
                />
                {review && <small>{t("review")}</small>}
                <div className="actions">
                  <Recorder
                    game={game}
                    key={game.revision}
                    setText={(s) => {
                      write(s);
                      setReview(true);
                    }}
                    setBusy={setBusy}
                    disabled={busy}
                  />
                  <Action disabled={recording || (!text.trim() && !(timed && error))} onClick={submit}>
                    {t(stage === "pitch" ? "submit" : stage === "twist" ? "respond" : "answer")}
                    <ArrowRight size={19} />
                  </Action>
                </div>
                {busy && <p role="status">{t("processing")}</p>}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
