"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getGame } from "@/lib/games";
import { describeScore } from "@/lib/parse";
import { PLAYERS, playerColor, playerSlot } from "@/lib/players";
import { localToday } from "@/lib/client";
import {
  averageByGame,
  buildMatchups,
  cumulativeWins,
  dailyWinners,
  startOfWeek,
  distribution,
  playerStats,
  scoreTrend,
} from "@/lib/stats";
import type { Result } from "@/lib/types";
import { AverageByGame, Distribution, Legend, ScoreTrend, WinsOverTime } from "./Charts";
import { DuckRace } from "./DuckRace";

const [A, B] = PLAYERS;

function Name({ p }: { p: string }) {
  return (
    <span>
      <span className="dot" style={{ background: playerColor(p) }} />
      {p}
    </span>
  );
}

function fmt(n: number | null, digits = 2) {
  return n == null ? "–" : Number.isInteger(n) ? String(n) : n.toFixed(digits);
}

function prettyDate(d: string) {
  return new Date(d + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

export function Dashboard({ results, game }: { results: Result[]; game: string | null }) {
  // "Today" is the viewer's local date, so it's only known in the browser.
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(localToday()), []);

  const allGames = useMemo(() => [...new Set(results.map((r) => r.game))].sort(), [results]);
  const scoped = useMemo(() => (game ? results.filter((r) => r.game === game) : results), [results, game]);
  const matchups = useMemo(() => buildMatchups(scoped), [scoped]);
  const stats = useMemo(() => playerStats(scoped, matchups, today ?? ""), [scoped, matchups, today]);
  const days = useMemo(() => dailyWinners(matchups), [matchups]);

  if (results.length === 0) {
    return (
      <div className="card empty">
        <h2>Press start!</h2>
        <p className="muted">No scores yet. Finish a game, tap Share, and paste it in.</p>
        <Link href="/submit" className="btn primary" style={{ display: "inline-block", textDecoration: "none" }}>
          Add your first result
        </Link>
      </div>
    );
  }

  const gameDef = game ? getGame(game) : null;

  // The showdown only counts today's games, so it starts at 0–0 every day.
  const showdown = today ? matchups.filter((m) => m.date === today) : [];
  const sd = { [A]: 0, [B]: 0, ties: 0 };
  for (const m of showdown) {
    if (m.winner === "tie") sd.ties++;
    else sd[m.winner]++;
  }
  const decided = showdown.length;
  const leader = sd[A] === sd[B] ? null : sd[A] > sd[B] ? A : B;

  // The duck race is this week's (Monday to Sunday) days won.
  const weekStart = today ? startOfWeek(today) : null;
  const weekDays = weekStart && today ? days.filter((d) => d.date >= weekStart && d.date <= today) : [];
  const weekWins = { [A]: 0, [B]: 0 };
  for (const d of weekDays) if (d.winner !== "tie") weekWins[d.winner]++;
  const daysLeft = today && weekStart ? 7 - (Math.round((Date.parse(today) - Date.parse(weekStart)) / 86400000) + 1) : 7;

  const todays = today ? results.filter((r) => r.date === today) : [];
  const todayGames = [...new Set(todays.map((r) => r.game))].sort();
  const todayMatchups = today ? buildMatchups(todays) : [];
  const todayTally = { [A]: 0, [B]: 0 };
  for (const m of todayMatchups) if (m.winner !== "tie") todayTally[m.winner]++;

  const recentDays = days.slice(-10).reverse();

  return (
    <div className="stack">
      <div className="tabs">
        <Link href="/" className={!game ? "active" : ""}>
          All games
        </Link>
        {allGames.map((g) => (
          <Link key={g} href={`/?game=${g}`} className={game === g ? "active" : ""}>
            {getGame(g).name}
          </Link>
        ))}
      </div>

      {/* Head to head */}
      <div className="card">
        <div className="tape" aria-hidden />
        <h2>{gameDef ? `Today's ${gameDef.name} showdown` : "Today's showdown"}</h2>
        <p className="sub">
          Starts at 0–0 every day. A win is a better score on the same game today.
          {decided ? ` ${decided} game${decided === 1 ? "" : "s"} played by both of you so far${sd.ties ? `, ${sd.ties} tied` : ""}.` : " Nothing played by both of you yet."}
        </p>
        <div className="versus">
          {[A, null, B].map((p) =>
            p ? (
              <div key={p} className={`fighter ${playerSlot(p)}`}>
                <div className="avatar" aria-hidden>{p[0]}</div>
                <div className="name">{p}</div>
                <div className="big">{sd[p]}</div>
                <div className="label">wins</div>
              </div>
            ) : (
              <div key="vs" className="vs-mid">
                <div className="vs" aria-hidden>VS</div>
                <div className="leader">{leader ? `${leader} leads` : "All square!"}</div>
                <div className="days">
                  this week {weekWins[A]}–{weekWins[B]} days
                </div>
              </div>
            ),
          )}
        </div>
        {decided > 0 && (
          <div className="hp" aria-hidden>
            {sd[A] > 0 && <div style={{ flex: sd[A], background: "var(--p1)" }} />}
            {sd.ties > 0 && <div style={{ flex: sd.ties, background: "var(--tie)" }} />}
            {sd[B] > 0 && <div style={{ flex: sd[B], background: "var(--p2)" }} />}
          </div>
        )}
      </div>

      {/* The race */}
      <div className="card">
        <h2>This week's duck race</h2>
        <p className="sub">
          Win a day (more games than the other person) and your duck paddles one step. A new race starts every Monday.
          {weekStart ? ` Week of ${prettyDate(weekStart)}, ${daysLeft === 0 ? "last day!" : `${daysLeft} day${daysLeft === 1 ? "" : "s"} to go after today`}.` : ""}
        </p>
        <DuckRace wins={weekWins} goal={7} unit="days" />
      </div>

      {/* Today */}
      {!game && (
        <div className="card">
          <h2>Today{today ? ` · ${prettyDate(today)}` : ""}</h2>
          <p className="sub">
            {todayMatchups.length
              ? `${A} ${todayTally[A]} – ${todayTally[B]} ${B} so far`
              : todays.length
                ? "Waiting on the other player…"
                : "Nobody has played yet today. Go go go!"}
          </p>
          {todayGames.length > 0 && (
            <div className="grid grid-games">
              {todayGames.map((g) => {
                const def = getGame(g);
                const m = todayMatchups.find((x) => x.game === g);
                return (
                  <div key={g} className="card today-game">
                    <div className="title">
                      <span>
                        {def.name}
                      </span>
                    </div>
                    {PLAYERS.map((p) => {
                      const r = todays.find((x) => x.game === g && x.player === p);
                      const won = m?.winner === p;
                      return (
                        <div key={p} className={`score-row ${won ? "win" : ""}`}>
                          <Name p={p} />
                          <span className="val">
                            {r ? describeScore(r.score, r.failed, r.maxScore, g) : <span className="muted">not yet</span>}
                            {won && <span className="win-tag">win</span>}
                          </span>
                        </div>
                      );
                    })}
                    {m?.winner === "tie" && <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Tie</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Overall numbers */}
      <div className="card">
        <h2>Overall stats</h2>
        <p className="sub">
          {gameDef ? `Average and best are in ${gameDef.unit}${gameDef.lowerIsBetter ? ", lower is better" : ""}.` : "Average and best count guesses on solved games, lower is better. Points and distance games (Krillion, Plain…) are in their own tabs."}
        </p>
        <table>
          <thead>
            <tr>
              <th></th>
              <th className="num">Played</th>
              <th className="num">Wins</th>
              <th className="num">Win %</th>
              <th className="num">Solved</th>
              <th className="num">Avg</th>
              <th className="num">Best</th>
              <th className="num">Streak</th>
            </tr>
          </thead>
          <tbody>
            {PLAYERS.map((p) => {
              const s = stats[p];
              const games = s.wins + s.losses + s.ties;
              return (
                <tr key={p}>
                  <td><Name p={p} /></td>
                  <td className="num">{s.played}</td>
                  <td className="num">{s.wins}</td>
                  <td className="num">{games ? Math.round((s.wins / games) * 100) + "%" : "–"}</td>
                  <td className="num">{s.played ? Math.round((s.solved / s.played) * 100) + "%" : "–"}</td>
                  <td className="num">{fmt(s.avgScore)}</td>
                  <td className="num">{fmt(s.best)}</td>
                  <td className="num">{s.streak ? `${s.streak} day${s.streak === 1 ? "" : "s"}` : "0"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="grid grid-2">
        <div className="card">
          <h2>Wins over time</h2>
          <p className="sub">Running total of head-to-head wins</p>
          <Legend />
          {matchups.length ? <WinsOverTime data={cumulativeWins(matchups)} /> : <p className="muted">Needs a game you've both played.</p>}
        </div>

        {gameDef ? (
          <div className="card">
            <h2>{gameDef.name} score by day</h2>
            <p className="sub">{gameDef.lowerIsBetter ? "Lower is better. Unsolved games are left out." : "Higher is better."}</p>
            <Legend />
            <ScoreTrend data={scoreTrend(scoped)} />
          </div>
        ) : (
          <div className="card">
            <h2>Average score by game</h2>
            <p className="sub">Guess games only, lower is better</p>
            <Legend />
            <AverageByGame data={averageByGame(scoped)} />
          </div>
        )}

        {gameDef && (
          <div className="card">
            <h2>Score spread</h2>
            <p className="sub">How many times each score happened</p>
            <Legend />
            <Distribution data={distribution(scoped)} />
          </div>
        )}

        <div className="card">
          <h2>Recent days</h2>
          <p className="sub">Games won by each of you, per day</p>
          {recentDays.length ? (
            <table>
              <tbody>
                {recentDays.map((d) => (
                  <tr key={d.date}>
                    <td>{prettyDate(d.date)}</td>
                    <td className="num">
                      {d.tally[A]} – {d.tally[B]}
                    </td>
                    <td className="num">{d.winner === "tie" ? <span className="muted">Tie</span> : <Name p={d.winner} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="muted">Nothing yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
