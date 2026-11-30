import "server-only";
import { Redis } from "@upstash/redis";
import { promises as fs } from "fs";
import path from "path";
import type { Result } from "./types";

// On Vercel: Upstash Redis (added from the Vercel Marketplace, which sets these
// env vars for you). Locally without those vars: a JSON file in .data/.
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

const KEY = "results";
const FILE = path.join(process.cwd(), ".data", "results.json");

async function readFile(): Promise<Record<string, Result>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeFile(data: Record<string, Result>) {
  if (process.env.VERCEL) {
    throw new Error("No database connected. Add Upstash Redis to this project in the Vercel dashboard (Storage tab).");
  }
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(data, null, 2));
}

export async function listResults(): Promise<Result[]> {
  const all = redis ? ((await redis.hgetall<Record<string, Result>>(KEY)) ?? {}) : await readFile();
  return Object.values(all).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

export async function saveResult(r: Result): Promise<void> {
  if (redis) {
    await redis.hset(KEY, { [r.id]: r });
    return;
  }
  const all = await readFile();
  all[r.id] = r;
  await writeFile(all);
}

export async function deleteResult(id: string): Promise<boolean> {
  if (redis) return (await redis.hdel(KEY, id)) > 0;
  const all = await readFile();
  if (!all[id]) return false;
  delete all[id];
  await writeFile(all);
  return true;
}
