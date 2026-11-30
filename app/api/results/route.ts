import { NextResponse } from "next/server";
import { authorized } from "@/lib/auth";
import { slugify } from "@/lib/games";
import { PLAYERS } from "@/lib/players";
import { listResults, saveResult } from "@/lib/store";
import type { Result } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await listResults());
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong passcode" }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const player = String(body.player ?? "");
  const game = slugify(String(body.game ?? ""));
  const date = String(body.date ?? "");
  const score = Number(body.score);
  const maxScore = body.maxScore == null || body.maxScore === "" ? null : Number(body.maxScore);
  const failed = Boolean(body.failed);

  if (!PLAYERS.includes(player)) return NextResponse.json({ error: "Unknown player" }, { status: 400 });
  if (!game) return NextResponse.json({ error: "Pick a game" }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "Bad date" }, { status: 400 });
  if (!Number.isFinite(score) || score < 0 || score > 100000) {
    return NextResponse.json({ error: "Enter a score" }, { status: 400 });
  }
  if (maxScore != null && !Number.isFinite(maxScore)) return NextResponse.json({ error: "Bad max score" }, { status: 400 });

  // One result per person, per game, per day. Sending again replaces it.
  const result: Result = {
    id: `${date}:${game}:${player}`,
    player,
    game,
    date,
    score,
    maxScore,
    failed,
    puzzle: body.puzzle ? String(body.puzzle).slice(0, 20) : null,
    raw: String(body.raw ?? "").slice(0, 2000),
    createdAt: Date.now(),
  };

  try {
    await saveResult(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  return NextResponse.json(result, { status: 201 });
}
