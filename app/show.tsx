"use client";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Play,
  ArrowRight,
  LogIn,
  CircleHelp,
  Settings,
  Eye,
  EyeOff,
  LogOut,
  Coins,
  Trophy,
  Timer,
  Flame,
  Rocket,
  Swords,
  Medal,
  ChartNoAxesColumn,
  Check,
  ChevronRight,
  Landmark,
} from "lucide-react";
import { State, Lang, modes, avatars, languages, money, pick } from "../lib/types";
import { ids, panel, nameOf, portrait, temperatures } from "../lib/panel";
import { Key, words, badgeRules, badgeTitles, description } from "../lib/words";
import {
  useStudio,
  Studio,
  api,
  Action,
  Avatar,
  Brand,
  AudioToggle,
  Language,
  Modal,
  failKey,
} from "./shared";
import { sound } from "./sound";
import Stage from "./stage";
import Results from "./results";
function Welcome() {
  const { t, open, lang } = useStudio();
  const [investor, select] = useState<number>();
  return (
    <main>
      <section className="hero">
        <div className="lights" />
        <div className="studio">
          <motion.img
            initial={{ scale: 1.02 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1 }}
            src="/studio.webp"
            alt={t("panel")}
            fetchPriority="high"
          />
        </div>
        <div className="wrap heroContent">
          <motion.div className="copy" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <div className="label">
              <span className="dot" />
              {t("subtitle")}
            </div>
            <h1>
              Pitch
              <br />
              <span>Please!</span>
            </h1>
            <h2>{t("tagline")}</h2>
            <p>{t("hero")}</p>
            <button className="primary start" onClick={() => open("register")}>
              <Play fill="currentColor" size={21} />
              {t("start")}
              <ArrowRight size={22} />
            </button>
          </motion.div>
        </div>
      </section>
      <section className="wrap cast">
        <div className="title">
          <h2>{t("meet")}</h2>
        </div>
        <div className="lineup">
          {ids.map((id) => (
            <button
              key={id}
              className="investor"
              onClick={() => select(id)}
              style={{ borderColor: temperatures[id] + "55" }}
            >
              <img src={portrait(id)} alt="" />
              <b>{nameOf(id, lang)}</b>
            </button>
          ))}
        </div>
      </section>
      {investor !== undefined && (
        <Modal title={nameOf(ids[investor], lang)} close={() => select(undefined)}>
          <div className="preview">
            <img src={portrait(ids[investor])} alt="" />
            <p>“{pick(lang, panel[investor].challenge)}”</p>
          </div>
          <button
            className="primary"
            onClick={() => {
              select(undefined);
              open("register");
            }}
          >
            {t("start")}
            <ArrowRight />
          </button>
        </Modal>
      )}
    </main>
  );
}
function ProfileForm({ create }: { create: boolean }) {
  const { run, t, open } = useStudio();
  const [avatar, choose] = useState(0),
    [visible, show] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        if (
          await run({
            action: create ? "create" : "login",
            name: fields.get("name"),
            password: fields.get("password"),
            avatar,
          })
        )
          open(null);
      }}
    >
      <p>{t("saved")}</p>
      <label>
        {t("username")}
        <input
          name="name"
          required
          minLength={3}
          maxLength={20}
          pattern="[\p{L}\p{M}\d_]{3,20}"
          title={t("usernameHelp")}
          placeholder={t("usernameHelp")}
          autoComplete="username"
        />
      </label>
      <label>
        {t("pass")}
        <span className="password">
          <input
            name="password"
            required
            minLength={6}
            maxLength={72}
            type={visible ? "text" : "password"}
            autoComplete={create ? "new-password" : "current-password"}
            placeholder={t("passwordHelp")}
          />
          <button
            type="button"
            className="icon"
            aria-label={t(visible ? "hide" : "show")}
            onClick={() => show(!visible)}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        </span>
      </label>
      {create && <Avatars {...{ avatar, choose }} />}
      <Action>{t(create ? "register" : "login")}</Action>
      <button type="button" className="link" onClick={() => open(create ? "login" : "register")}>
        {t(create ? "here" : "new")}
      </button>
    </form>
  );
}
function Avatars({ avatar, choose }: { avatar: number; choose: (id: number) => void }) {
  const { t } = useStudio();
  return (
    <fieldset>
      <legend>{t("chooseAvatar")}</legend>
      <div className="avatars">
        {avatars.map((name, id) => (
          <button
            type="button"
            aria-label={name}
            aria-pressed={avatar === id}
            key={name}
            onClick={() => choose(id)}
          >
            <Avatar id={id} />
          </button>
        ))}
      </div>
    </fieldset>
  );
}
function Dashboard() {
  const { data, t, open, play, busy } = useStudio();
  const { account, stats, game } = data;
  const statCards = [
    [Coins, "coins", stats.coins],
    [Landmark, "best", money(stats.best)],
    [ChartNoAxesColumn, "played", stats.played],
    [Trophy, "invested", stats.investments],
    [Flame, "record", stats.record],
  ] as const;
  const modeIcons = [Rocket, Swords, Timer, Flame];
  return (
    <main className="wrap desk">
      <div className="hello">
        <div>
          <div className="label">{t("welcome")}</div>
          <h2>{account!.name}</h2>
        </div>
        {game && (
          <button
            className="primary"
            onClick={() => play(game.stage === "showdown" ? "result" : "resume")}
          >
            <Play size={18} />
            {t(game.stage === "showdown" ? "result" : "resume")}
          </button>
        )}
      </div>
      <div className="stats">
        {statCards.map(([Icon, k, v]) => (
          <div key={k} className="card">
            <Icon size={22} />
            <small>{t(k)}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <div className="title">
        <h2>{t("modes")}</h2>
      </div>
      <div className="modes">
        {modes.map((mode, i) => {
          const Icon = modeIcons[i];
          return (
            <button key={mode} disabled={busy} className="card mode" onClick={() => play(mode)}>
              <Icon size={36} />
              <div>
                <h3>{t(mode)}</h3>
                <p>{t(description(mode))}</p>
              </div>
              <ChevronRight />
            </button>
          );
        })}
      </div>
      <div className="shortcuts">
        {(
          [
            [Medal, "awards"],
            [Trophy, "board"],
            [Settings, "settings"],
            [CircleHelp, "how"],
          ] as const
        ).map(([Icon, k]) => (
          <button key={k} className="secondary" onClick={() => open(k)}>
            <Icon size={18} />
            {t(k)}
          </button>
        ))}
      </div>
    </main>
  );
}
function Popups({ modal, close }: { modal: Key; close: () => void }) {
  const { data, t, lang, run, muted, mute, busy, play } = useStudio();
  const [avatar, choose] = useState(data.account?.avatar || 0);
  const { game, account, stats } = data;
  return (
    <Modal title={t(modal)} close={close}>
      {["login", "register"].includes(modal) && <ProfileForm create={modal === "register"} />}
      {modal === "how" && (
        <div className="stack">
          <p>{t("rules")}</p>
          {modes.map((m) => (
            <div key={m}>
              <b>{t(m)}</b>
              <p>{t(description(m))}</p>
            </div>
          ))}
          <p>{t("funds")}</p>
        </div>
      )}
      {modal === "settings" && (
        <div className="stack">
          <div className="row">
            {t("language")}
            <Language />
          </div>
          <div className="row">
            {t("sound")}
            <button className="secondary" onClick={mute}>
              {t(muted ? "unmute" : "mute")}
            </button>
          </div>
          <p>{t(data.live ? "liveAI" : "localInfo")}</p>
        </div>
      )}
      {modal === "profile" && (
        <div className="stack">
          <h3>{account?.name}</h3>
          <Avatars {...{ avatar, choose }} />
          <Action
            onClick={async () => {
              if (await run({ action: "profile", avatar })) close();
            }}
          >
            {t("save")}
          </Action>
          <button
            className="secondary"
            disabled={busy}
            onClick={async () => {
              if (await run({ action: "logout" })) close();
            }}
          >
            <LogOut size={18} />
            {t("logout")}
          </button>
        </div>
      )}
      {modal === "awards" && (
        <div className="stack">
          {badgeTitles.map((b, i) => (
            <div className={"badge " + (stats.badges.includes(i) ? "won" : "")} key={i}>
              <Medal />
              <div>
                <b>{pick(lang, b)}</b>
                <p>{t(badgeRules[i])}</p>
              </div>
              {stats.badges.includes(i) ? <Check /> : <small>{t("locked")}</small>}
            </div>
          ))}
        </div>
      )}
      {modal === "board" && (
        <div className="stack">
          <p>{t("local")}</p>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>{t("rank")}</th>
                  <th>{t("username")}</th>
                  <th>{t("coins")}</th>
                  <th>{t("best")}</th>
                </tr>
              </thead>
              <tbody>
                {data.leaders.map((p, i) => (
                  <tr key={p.name} className={p.name === account?.name ? "won" : ""}>
                    <td>#{i + 1}</td>
                    <td>{p.name}</td>
                    <td>{p.coins}</td>
                    <td>{money(p.best)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {modal === "battle" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (
              await run({
                action: "start",
                mode: "battle",
                guest: new FormData(e.currentTarget).get("guest"),
              })
            )
              play("resume");
          }}
        >
          <p>{t("guestInfo")}</p>
          <label>
            {t("guest")}
            <input name="guest" minLength={3} maxLength={20} required />
          </label>
          <Action>{t("startGame")}</Action>
        </form>
      )}
      {modal === "exit" && game && (
        <div className="stack">
          <p>{t("timed")}</p>
          <button className="secondary" onClick={close}>
            {t("cancel")}
          </button>
          <Action
            onClick={async () => {
              if (await run({ action: "clear", id: game.id, revision: game.revision, lang })) close();
            }}
          >
            {t("discard")}
          </Action>
        </div>
      )}
    </Modal>
  );
}
export default function Show({ initial }: { initial: State }) {
  const [data, set] = useState(initial),
    [lang, setLang] = useState<Lang>("en"),
    [muted, setMuted] = useState(false),
    [modal, open] = useState<Key | null>(null),
    [busy, loading] = useState(false),
    [error, fail] = useState<Key | null>(null);
  const [stage, go] = useState(Boolean(initial.game && initial.game.stage !== "showdown"));
  const lock = useRef(false);
  const t = words(lang);
  useEffect(() => {
    const pref = localStorage.getItem("pitch-lang");
    if (pref && Object.hasOwn(languages, pref)) setLang(pref as Lang);
    setMuted(localStorage.getItem("pitch-mute") === "yes");
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "hg" ? "hi-Latn" : lang;
  }, [lang]);
  const change = (l: Lang) => {
    setLang(l);
    localStorage.setItem("pitch-lang", l);
  };
  const mute = () => {
    setMuted(!muted);
    localStorage.setItem("pitch-mute", muted ? "no" : "yes");
  };
  async function run(body: object) {
    if (lock.current) return false;
    lock.current = true;
    loading(true);
    fail(null);
    try {
      const state = await api<State>(body);
      set(state);
      if (!state.game) go(false);
      return true;
    } catch (e) {
      fail(failKey(e));
      return false;
    } finally {
      loading(false);
      lock.current = false;
    }
  }
  function popup(k: Key | null) {
    fail(null);
    open(k);
  }
  async function play(key: Key) {
    if (key === "resume" || key === "result") {
      go(true);
      popup(null);
      return;
    }
    if (data.game && data.game.stage !== "showdown") {
      popup("exit");
      return;
    }
    if (key === "battle") {
      popup("battle");
      return;
    }
    if (await run({ action: "start", mode: key })) {
      go(true);
      popup(null);
    }
  }
  const back = () => {
    go(false);
    popup(null);
  };
  const game = stage ? data.game : null;
  return (
    <Studio.Provider value={{ data, t, lang, change, muted, mute, busy, error, run, open: popup, play }}>
      <div
        onClickCapture={(e) => {
          if (!muted && (e.target as HTMLElement).closest("button")) sound("click");
        }}
      >
        <header>
          <div className="wrap nav">
            <Brand onClick={back} />
            <div className="tools">
              <button className="help" onClick={() => popup("how")}>
                <CircleHelp size={18} />
                <span>{t("how")}</span>
              </button>
              <Language />
              <AudioToggle />
              {data.account ? (
                <>
                  <button aria-label={t("settings")} className="icon" onClick={() => popup("settings")}>
                    <Settings />
                  </button>
                  <button onClick={() => popup("profile")} aria-label={t("profile")}>
                    <Avatar id={data.account.avatar} />
                  </button>
                </>
              ) : (
                <button className="secondary login" onClick={() => popup("login")}>
                  <LogIn size={17} />
                  {t("login")}
                </button>
              )}
            </div>
          </div>
        </header>
        {game ? (
          game.stage === "showdown" ? (
            <Results key={game.id} game={game} back={back} />
          ) : (
            <Stage key={game.id} game={game} back={back} />
          )
        ) : data.account ? (
          <Dashboard />
        ) : (
          <Welcome />
        )}
        {error && !modal && (
          <div role="alert" className="alert">
            {t(error)}
          </div>
        )}
        {modal && <Popups key={modal} modal={modal} close={() => popup(null)} />}
      </div>
    </Studio.Provider>
  );
}
