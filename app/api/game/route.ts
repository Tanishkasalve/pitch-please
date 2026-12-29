import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { age, login, logout, state, limit, save, setAvatar, Problem } from "../../../lib/db";
import { advance, newGame } from "../../../lib/game";
import { hear, speak, translateLine, live, serviceFailure } from "../../../lib/sarvam";
import { modes, Line, Game, Lang, money, pick } from "../../../lib/types";
export const runtime = "nodejs";
export const maxDuration = 60;
const cookie = "pitch-session";
const name = z
  .string()
  .trim()
  .regex(/^[\p{L}\p{M}\d_]{3,20}$/u);
const avatar = z.int().min(0).max(5);
const lang = z.enum(["en", "hi", "hg"]);
const turn = z.object({ id: z.uuid(), revision: z.int(), lang });
const actions = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["create", "login"]), name, password: z.string().min(6).max(72), avatar }),
  z.object({ action: z.literal("logout") }),
  z.object({ action: z.literal("profile"), avatar }),
  z.object({ action: z.literal("start"), mode: z.enum(modes), guest: name.optional() }),
  turn.extend({ action: z.literal("advance"), answer: z.string().trim().max(900) }),
  turn.extend({ action: z.literal("clear") }),
  turn.extend({ action: z.literal("speak"), index: z.int().min(0).max(6) }),
  turn.extend({ action: z.literal("translate") }),
]);
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
function sound(g: Game, index: number, lang: Lang) {
  const report = g.reports[g.turn];
  if (report && g.stage === "showdown") {
    const deal = report.deals[index];
    return deal
      ? { role: index as Line["role"], text: deal.comment, lang: report.lang }
      : {
          role: "host" as const,
          text: pick(lang, ["You raised ", "तुम्हें मिले ", "Tumne uthaye "]) + money(report.total) + "!",
          lang,
        };
  }
  const last = g.lines.at(-1);
  if (!last || last.role === "player") throw new Problem("unavailable");
  return last;
}
export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) throw new Problem("invalid", 403);
    const token = req.cookies.get(cookie)?.value || "";
    const upload = req.headers.get("content-type")?.startsWith("multipart/form-data;");
    const length = Number(req.headers.get("content-length"));
    if (!length || length > (upload ? 4100000 : 12000)) throw new Problem("size", 413);
    if (upload) {
      const data = await state(token);
      if (!data.account || !data.game) throw new Problem("invalid", 401);
      if (!live()) throw new Problem("voiceOff");
      await limit(data.account.name + ":record", 8);
      const form = await req.formData();
      const file = form.get("audio");
      if (
        !(file instanceof File) ||
        !file.size ||
        file.size > 4000000 ||
        !/^audio\/(webm|ogg|mp4|wav)(;|$)/.test(file.type)
      )
        throw new Problem("size");
      const language = lang.parse(form.get("lang"));
      if (form.get("id") !== data.game.id || form.get("revision") !== String(data.game.revision))
        throw new Problem("changed", 409);
      if (!["pitch", "twist", "question"].includes(data.game.stage)) throw new Problem("changed");
      try {
        return json({ text: await hear(file, language) });
      } catch (error) {
        serviceFailure("Saaras", error);
        throw new Problem("hearFail", 503);
      }
    }
    if (!req.headers.get("content-type")?.startsWith("application/json")) throw new Problem("invalid");
    const args = actions.parse(await req.json());
    if (args.action === "create" || args.action === "login") {
      await limit("login:" + (req.headers.get("x-forwarded-for")?.split(",")[0] || "local"), 20);
      await limit("user:" + args.name.toLowerCase(), 8);
      const key = await login(args.name, args.password, args.avatar, args.action === "create");
      const response = json(await state(key));
      response.cookies.set(cookie, key, {
        httpOnly: true,
        sameSite: "lax",
        secure: !!process.env.VERCEL || process.env.PITCH_SECURE_COOKIE === "true",
        maxAge: age,
        path: "/",
      });
      return response;
    }
    const data = await state(token);
    if (!data.account) throw new Problem("expired", 401);
    if (args.action === "logout") {
      await logout(token);
      const response = json(await state(""));
      response.cookies.delete(cookie);
      return response;
    }
    await limit(data.account.name + ":" + args.action, args.action === "speak" ? 20 : 35);
    if (args.action === "profile") await setAvatar(data.account, args.avatar);
    else if (args.action === "start") {
      if (data.game && data.game.stage !== "showdown") throw new Problem("changed");
      if (
        args.mode === "battle" &&
        (!args.guest || args.guest.toLowerCase() === data.account.name.toLowerCase())
      )
        throw new Problem("guestName");
      await save(
        data,
        newGame(
          args.mode,
          args.mode === "battle" ? [data.account.name, args.guest!] : [data.account.name],
          data.game?.challenge,
        ),
      );
    } else if ("id" in args) {
      const game = data.game;
      if (!game || game.id !== args.id || game.revision !== args.revision)
        throw new Problem("changed", 409);
      if (args.action === "clear") await save(data, null);
      else if (args.action === "advance") {
        if (game.stage === "showdown") throw new Problem("changed");
        if (
          ["pitch", "question", "twist"].includes(game.stage) &&
          !args.answer &&
          (!game.deadline || Date.now() < game.deadline)
        )
          throw new Problem("empty");
        const next = structuredClone(game);
        await advance(next, args.lang, args.answer);
        await save(data, next);
      } else if (args.action === "speak") {
        if (!live()) throw new Problem("voiceOff");
        const line = sound(game, args.index, args.lang);
        try {
          return json({ audio: await speak(line) });
        } catch (error) {
          serviceFailure("Bulbul", error);
          throw new Problem("speakFail", 503);
        }
      } else if (args.action === "translate") {
        const line = game.lines.at(-1);
        if (!live() || !line || line.role === "player" || args.lang === line.lang)
          throw new Problem("unavailable");
        try {
          return json({ text: await translateLine(line, args.lang) });
        } catch (error) {
          serviceFailure(
            args.lang === "en" || line.lang === "en" ? "Mayura" : "105B translation",
            error,
          );
          throw new Problem("unavailable", 503);
        }
      }
    }
    return json(await state(token));
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status);
    return json(
      { error: e instanceof z.ZodError || e instanceof SyntaxError ? "invalid" : "unavailable" },
      e instanceof z.ZodError || e instanceof SyntaxError ? 400 : 503,
    );
  }
}
