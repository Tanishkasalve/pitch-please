import { useEffect, useRef, useState } from "react";
import { Mic, Square, Volume2, Pause } from "lucide-react";
import { Game } from "../lib/types";
import { Key } from "../lib/words";
import { api, failKey, Loading, useStudio } from "./shared";
export function Speaker({
  game,
  index = 0,
  auto = false,
}: {
  game: Game;
  index?: number;
  auto?: boolean;
}) {
  const { t, lang, muted, data } = useStudio();
  const [status, set] = useState(""),
    [error, fail] = useState<Key>();
  const audio = useRef<HTMLAudioElement>(null);
  async function play() {
    const el = audio.current!;
    if (!el.paused) {
      el.pause();
      return;
    }
    fail(undefined);
    set("loading");
    try {
      if (!el.src) {
        const res = await api<{ audio: string }>({
          action: "speak",
          lang,
          index,
          id: game.id,
          revision: game.revision,
        });
        if (!el.isConnected || el.muted) {
          set("");
          return;
        }
        el.src = "data:audio/wav;base64," + res.audio;
      }
      await el.play();
    } catch {
      set("");
      fail("speakFail");
    }
  }
  useEffect(() => {
    const el = audio.current;
    // Cancel pending autoplay if the effect is cleaned up before the first frame.
    const frame = auto && data.live && !muted ? requestAnimationFrame(() => void play()) : undefined;
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      el?.pause();
    };
  }, [game.revision, index]);
  useEffect(() => {
    if (muted) audio.current?.pause();
  }, [muted]);
  if (!data.live) return null;
  return (
    <div className="listen">
      <audio
        ref={audio}
        muted={muted}
        onPlaying={() => set("play")}
        onPause={() => set("")}
        onEnded={() => set("")}
      />
      <button
        disabled={muted || status === "loading"}
        className="icon"
        aria-label={t(status === "play" ? "stop" : "listen")}
        onClick={play}
      >
        {status === "loading" ? <Loading /> : status === "play" ? <Pause /> : <Volume2 />}
      </button>
      {error && <small role="alert">{t(error)}</small>}
    </div>
  );
}
export function Recorder({
  game,
  setText,
  setBusy,
  disabled,
}: {
  game: Game;
  setText: (s: string) => void;
  setBusy: (value: boolean) => void;
  disabled: boolean;
}) {
  const { data, lang, t } = useStudio();
  const [status, set] = useState<Key>(),
    [error, fail] = useState<Key>();
  const capture = useRef<MediaRecorder | null>(null);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      capture.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  const finish = () => {
    setBusy(false);
    set(undefined);
  };
  async function record() {
    if (!data.live) {
      fail("voiceOff");
      return;
    }
    if (capture.current) {
      capture.current.stop();
      return;
    }
    let stream: MediaStream | undefined;
    setBusy(true);
    fail(undefined);
    set("mic");
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
      const chunks: Blob[] = [];
      const limit = setTimeout(() => {
        if (recorder.state === "recording") recorder.stop();
      }, 29000);
      recorder.onerror = () => {
        clearTimeout(limit);
        stream?.getTracks().forEach((track) => track.stop());
        if (active.current) {
          fail("hearFail");
          finish();
        }
      };
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        clearTimeout(limit);
        recorder.stream.getTracks().forEach((track) => track.stop());
        capture.current = null;
        if (!active.current) return;
        set("transcribing");
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType.split(";")[0] });
          if (blob.size > 4000000) throw Error("size");
          const form = new FormData();
          form.set("lang", lang);
          form.set("id", game.id);
          form.set("revision", String(game.revision));
          form.set(
            "audio",
            blob,
            "pitch." + (blob.type.includes("mp4") ? "mp4" : blob.type.includes("ogg") ? "ogg" : "webm"),
          );
          const res = await api<{ text: string }>(form);
          if (active.current) setText(res.text);
        } catch (e) {
          if (active.current) fail(failKey(e));
        } finally {
          if (active.current) finish();
        }
      };
      recorder.start(300);
      capture.current = recorder;
      set("recording");
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      fail("mic");
      finish();
    }
  }
  return (
    <div className="mic">
      <button
        className={"secondary " + (status === "recording" ? "recording" : "")}
        disabled={disabled || (!!status && !capture.current)}
        onClick={record}
      >
        {status === "recording" ? <Square size={17} /> : <Mic size={18} />}
        {t(status || "recordVoice")}
        {status === "recording" && " · " + t("stop")}
      </button>
      {error && <small role="alert">{t(error)}</small>}
    </div>
  );
}
