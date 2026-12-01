import { getGame } from "./games";
import { PLAYERS } from "./players";
import type { Result } from "./types";

export type Matchup = {
  date: string;
  game: string;
  results: Record<string, Result>;
  /** player name, or "tie" */
  winner: string;
};

export type PlayerStats = {
  played: number;
  wins: number;
  losses: number;
  ties: number;
  avgScore: number | null;
  solved: number;
  failed: number;
  best: number | null;
  /** consecutive days with at least one game submitted, ending today or yesterday */
  streak: number;
  daysWon: number;
};

/** Failed games rank below every finished game. */
function rankValue(r: Result, lowerIsBetter: boolean): number {
  if (r.failed) return lowerIsBetter ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
  return r.score;
}

function decide(a: Result, b: Result): string {
  const lower = getGame(a.game).lowerIsBetter;
  const va = rankValue(a, lower);
  const vb = rankValue(b, lower);
  if (va === vb) return "tie";
  const aWins = lower ? va < vb : va > vb;
  return aWins ? a.player : b.player;
}

export function buildMatchups(results: Result[]): Matchup[] {
  const groups = new Map<string, Record<string, Result>>();
  for (const r of results) {
    const key = `${r.date}|${r.game}`;
    const g = groups.get(key) ?? {};
    g[r.player] = r;
    groups.set(key, g);
  }
  const out: Matchup[] = [];
  for (const [key, g] of groups) {
    const [a, b] = PLAYERS.map((p) => g[p]);
    if (!a || !b) continue;
    const [date, game] = key.split("|");
    out.push({ date, game, results: g, winner: decide(a, b) });
  }
  return out.sort((x, y) => x.date.localeCompare(y.date));
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The Monday of the week containing this date (YYYY-MM-DD). */
export function startOfWeek(date: string): string {
  const dow = new Date(date + "T12:00:00Z").getUTCDay(); // 0 = Sunday
  return addDays(date, dow === 0 ? -6 : 1 - dow);
}

function streak(dates: Set<string>, today: string): number {
  if (!today) return 0; // not known yet (server render)
  let day = dates.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (dates.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

/** Per day: who won more of the games both people played. */
export function dailyWinners(matchups: Matchup[]): { date: string; winner: string; tally: Record<string, number> }[] {
  const byDate = new Map<string, Record<string, number>>();
  for (const m of matchups) {
    const t = byDate.get(m.date) ?? { [PLAYERS[0]]: 0, [PLAYERS[1]]: 0 };
    if (m.winner !== "tie") t[m.winner]++;
    byDate.set(m.date, t);
  }
  return [...byDate]
    .map(([date, tally]) => {
      const [a, b] = PLAYERS.map((p) => tally[p]);
      return { date, tally, winner: a === b ? "tie" : a > b ? PLAYERS[0] : PLAYERS[1] };
    })
    .sort((x, y) => x.date.localeCompare(y.date));
}

export function playerStats(results: Result[], matchups: Matchup[], today: string): Record<string, PlayerStats> {
  const days = dailyWinners(matchups);
  // Guesses, points and metres can't be averaged together. A one-game view
  // uses that game; the all-games view averages guess games only.
  const games = new Set(results.map((r) => r.game));
  const oneGame = games.size === 1 ? getGame([...games][0]) : null;
  const out: Record<string, PlayerStats> = {};
  for (const p of PLAYERS) {
    const mine = results.filter((r) => r.player === p);
    const solved = mine.filter((r) => !r.failed);
    const pool = oneGame ? solved : solved.filter((r) => getGame(r.game).unit === "guesses");
    const scores = pool.map((r) => r.score);
    out[p] = {
      played: mine.length,
      wins: matchups.filter((m) => m.winner === p).length,
      losses: matchups.filter((m) => m.winner !== p && m.winner !== "tie").length,
      ties: matchups.filter((m) => m.winner === "tie").length,
      avgScore: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
      solved: solved.length,
      failed: mine.length - solved.length,
      best: scores.length ? (oneGame && !oneGame.lowerIsBetter ? Math.max(...scores) : Math.min(...scores)) : null,
      streak: streak(new Set(mine.map((r) => r.date)), today),
      daysWon: days.filter((d) => d.winner === p).length,
    };
  }
  return out;
}

/** Running total of head-to-head wins, one point per day. */
export function cumulativeWins(matchups: Matchup[]) {
  const totals: Record<string, number> = { [PLAYERS[0]]: 0, [PLAYERS[1]]: 0 };
  const rows: Record<string, string | number>[] = [];
  for (const m of matchups) {
    if (m.winner !== "tie") totals[m.winner]++;
    const last = rows[rows.length - 1];
    const row = { date: m.date, ...totals };
    if (last && last.date === m.date) rows[rows.length - 1] = row;
    else rows.push(row);
  }
  return rows;
}

/** Guess-based games only: points and distance games are on a different scale. */
export function averageByGame(results: Result[]) {
  const games = [...new Set(results.map((r) => r.game))].filter((g) => getGame(g).unit === "guesses");
  return games.map((g) => {
    const row: Record<string, string | number | null> = { game: getGame(g).name };
    for (const p of PLAYERS) {
      const solved = results.filter((r) => r.game === g && r.player === p && !r.failed);
      row[p] = solved.length ? +(solved.reduce((s, r) => s + r.score, 0) / solved.length).toFixed(2) : null;
    }
    return row;
  });
}

/** One game: each person's score by day. Failed games are left out of the line. */
export function scoreTrend(results: Result[]) {
  const byDate = new Map<string, Record<string, string | number>>();
  for (const r of results) {
    if (r.failed) continue;
    const row = byDate.get(r.date) ?? { date: r.date };
    row[r.player] = r.score;
    byDate.set(r.date, row);
  }
  return [...byDate.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

/** One game: how often each score happened, per person. Points and distance
 *  games are grouped into ranges (e.g. 300–399) so the chart has a few bars. */
export function distribution(results: Result[]) {
  const guesses = results.length === 0 || getGame(results[0].game).unit === "guesses";
  const top = Math.max(0, ...results.filter((r) => !r.failed).map((r) => r.score));
  const size = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000].find((s) => top / s <= 8) ?? 250000;
  const bucket = (r: Result): [string, number] => {
    if (r.failed) return ["X", Number.MAX_SAFE_INTEGER];
    if (guesses) return [String(r.score), r.score];
    const low = Math.floor(r.score / size) * size;
    return [`${low.toLocaleString("en-US")}–${(low + size - 1).toLocaleString("en-US")}`, low];
  };
  const labels = new Map(results.map(bucket));
  return [...labels]
    .sort((a, b) => a[1] - b[1])
    .map(([label]) => {
      const row: Record<string, string | number> = { score: label };
      for (const p of PLAYERS) row[p] = results.filter((r) => r.player === p && bucket(r)[0] === label).length;
      return row;
    });
}
