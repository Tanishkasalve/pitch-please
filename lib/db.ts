import { createClient, type Client } from "@libsql/client";
import { createClient as createRemoteClient } from "@libsql/client/web";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Account, Game, Stats, emptyStats, points, progress, State } from "./types";
import { live } from "./sarvam";

const derive = promisify(scrypt);
let connection: Promise<Client> | undefined;
async function connect() {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  if (
    (process.env.VERCEL || url || authToken) &&
    (!url || !authToken || !/^libsql:\/\/[^/]+\.turso\.io\/?$/.test(url))
  )
    throw new Error("Missing or invalid Turso settings.");
  const dir = process.env.PITCH_DATA_DIR || ".data";
  if (!url) mkdirSync(dir, { recursive: true });
  const client = url
    ? createRemoteClient({ url, authToken })
    : createClient({ url: pathToFileURL(resolve(join(dir, "pitch.sqlite"))).href });
  try {
    if (!url) await client.execute("PRAGMA journal_mode=WAL");
    await client.batch(
      [
        "CREATE TABLE IF NOT EXISTS players(name TEXT PRIMARY KEY COLLATE NOCASE, avatar INTEGER, password TEXT, stats TEXT, game TEXT, revision INTEGER DEFAULT 0)",
        "CREATE TABLE IF NOT EXISTS logins(token TEXT PRIMARY KEY,name TEXT,expires INTEGER)",
        "CREATE TABLE IF NOT EXISTS limits(id TEXT PRIMARY KEY,expires INTEGER,hits INTEGER)",
      ],
      "write",
    );
    return client;
  } catch (error) {
    client.close();
    throw error;
  }
}
function db() {
  return (connection ??= connect().catch((error) => {
    connection = undefined;
    throw error;
  }));
}
export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function limit(key: string, max: number) {
  const now = Date.now();
  const result = await (
    await db()
  ).execute({
    sql: "INSERT INTO limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=CASE WHEN expires<? THEN 1 ELSE hits+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END RETURNING hits",
    args: [hash(key), now + 60000, now, now],
  });
  if (Number(result.rows[0]?.hits) > max) throw new Problem("slow", 429);
}
export const age = 30 * 86400;
export async function login(name: string, password: string, avatar: number, create: boolean) {
  const client = await db();
  const row = (
    await client.execute({ sql: "SELECT name,password FROM players WHERE name=?", args: [name] })
  ).rows[0];
  if (create && row) throw new Problem("taken");
  const [salt, stored] = String(row?.password || "").split(":");
  const random = salt || randomBytes(16).toString("hex");
  const key = (await derive(password, random, 64)) as Buffer;
  if (create) {
    const result = await client.execute({
      sql: "INSERT INTO players(name,avatar,password,stats) VALUES(?,?,?,?) ON CONFLICT(name) DO NOTHING",
      args: [name, avatar, random + ":" + key.toString("hex"), JSON.stringify(emptyStats())],
    });
    if (!result.rowsAffected) throw new Problem("taken");
  } else if (!stored || !timingSafeEqual(key, Buffer.from(stored, "hex")))
    throw new Problem("check", 401);
  const token = randomBytes(32).toString("hex");
  const now = Date.now();
  await client.batch(
    [
      { sql: "DELETE FROM logins WHERE expires<?", args: [now] },
      { sql: "DELETE FROM limits WHERE expires<?", args: [now] },
      { sql: "INSERT INTO logins VALUES(?,?,?)", args: [hash(token), name, now + age * 1000] },
    ],
    "write",
  );
  return token;
}
export async function logout(token: string) {
  await (await db()).execute({ sql: "DELETE FROM logins WHERE token=?", args: [hash(token)] });
}
export async function state(token: string): Promise<State> {
  const client = await db();
  const row = token
    ? (
        await client.execute({
          sql: "SELECT p.name,p.avatar,p.stats,p.game FROM players p JOIN logins l ON p.name=l.name WHERE l.token=? AND l.expires>?",
          args: [hash(token), Date.now()],
        })
      ).rows[0]
    : null;
  const account = row ? { name: String(row.name), avatar: Number(row.avatar) } : null;
  const stats: Stats = row ? JSON.parse(String(row.stats)) : emptyStats();
  const game: Game | null = row?.game ? JSON.parse(String(row.game)) : null;
  const leaders = account
    ? (
        await client.execute(
          "SELECT name,avatar,stats FROM players ORDER BY json_extract(stats,'$.coins') DESC,name LIMIT 50",
        )
      ).rows.map((r) => ({ name: r.name, avatar: r.avatar, ...JSON.parse(String(r.stats)) }))
    : [];
  return { account, stats, game, leaders, now: Date.now(), live: live() };
}
export async function setAvatar(account: Account, avatar: number) {
  await (
    await db()
  ).execute({ sql: "UPDATE players SET avatar=? WHERE name=?", args: [avatar, account.name] });
}
export async function save(data: State, g: Game | null) {
  const revision = data.game?.revision || 0;
  if (g) g.revision = revision + 1;
  let stats = data.stats;
  if (g?.stage === "showdown" && data.game?.stage !== "showdown") {
    stats = progress(data.stats, g);
    g.coins = points(g);
    g.unlocked = stats.badges.filter((i) => !data.stats.badges.includes(i));
  }
  const write = await (
    await db()
  ).execute({
    sql: "UPDATE players SET game=?,stats=?,revision=? WHERE name=? AND revision=?",
    args: [
      g ? JSON.stringify(g) : null,
      JSON.stringify(stats),
      g ? g.revision : 0,
      data.account!.name,
      revision,
    ],
  });
  if (!write.rowsAffected) throw new Problem("changed", 409);
}
