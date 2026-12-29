"use client";
import { createContext, useContext, useRef, useEffect, ReactNode } from "react";
import {
  Rocket,
  Star,
  Flame,
  Crown,
  Zap,
  Gem,
  MicVocal,
  X,
  Volume2,
  VolumeX,
  Globe,
  LoaderCircle,
} from "lucide-react";
import { Lang, State, languages } from "../lib/types";
import { Key, words, copy as dictionary } from "../lib/words";
export type Controls = {
  data: State;
  lang: Lang;
  t: ReturnType<typeof words>;
  change: (l: Lang) => void;
  muted: boolean;
  mute: () => void;
  busy: boolean;
  error: Key | null;
  run: (body: object) => Promise<boolean>;
  open: (panel: Key | null) => void;
  play: (key: Key) => void;
};
export const Studio = createContext<Controls>(null!);
export const useStudio = () => useContext(Studio);
export async function api<T>(body: object): Promise<T> {
  const form = body instanceof FormData;
  const response = await fetch("/api/game", {
    method: "POST",
    body: form ? body : JSON.stringify(body),
    headers: form ? {} : { "Content-Type": "application/json" },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "unavailable");
  return data;
}
export const failKey = (error: unknown): Key =>
  error instanceof Error && Object.hasOwn(dictionary, error.message)
    ? (error.message as Key)
    : "unavailable";
export function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand" onClick={onClick}>
      <MicVocal size={31} strokeWidth={2.6} />
      Pitch <span>Please!</span>
    </button>
  );
}
export function Language() {
  const { lang, t, change } = useStudio();
  return (
    <label className="language">
      <Globe size={17} />
      <select value={lang} onChange={(e) => change(e.target.value as Lang)} aria-label={t("language")}>
        {Object.entries(languages).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
export function AudioToggle() {
  const { muted, mute, t } = useStudio();
  return (
    <button className="icon" onClick={mute} aria-label={t(muted ? "unmute" : "mute")}>
      {muted ? <VolumeX /> : <Volume2 />}
    </button>
  );
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t, error } = useStudio();
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <button className="icon close" aria-label={t("close")} onClick={close}>
          <X />
        </button>
        <h2>{title}</h2>
        {children}
        {error && <p role="alert">{t(error)}</p>}
      </div>
    </dialog>
  );
}
const icons = [Rocket, Star, Flame, Crown, Zap, Gem];
export function Avatar({ id }: { id: number }) {
  const Icon = icons[id];
  return (
    <span className={"avatar avatar" + id}>
      <Icon size={23} />
    </span>
  );
}
export function Loading() {
  return <LoaderCircle className="spin" size={20} />;
}
export function Action({
  children,
  disabled = false,
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
}) {
  const { busy } = useStudio();
  return (
    <button className="primary" disabled={busy || disabled} onClick={onClick}>
      {busy ? <Loading /> : children}
    </button>
  );
}
