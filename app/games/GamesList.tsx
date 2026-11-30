"use client";

import { useEffect, useState } from "react";
import { GAMES } from "@/lib/games";
import { describeScore } from "@/lib/parse";
import { PLAYERS, playerSlot } from "@/lib/players";
import { localToday } from "@/lib/client";
import type { Result } from "@/lib/types";

export function GamesList({ results }: { results: Result[] }) {
  // "Today" is the viewer's own date, only known in the browser.
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(localToday()), []);
  const todays = today ? results.filter((r) => r.date === today) : [];

  const games = GAMES.filter((g) => g.url);
  const doneByBoth = games.filter((g) => PLAYERS.every((p) => todays.some((r) => r.game === g.id && r.player === p))).length;

  return (
    <div className="stack">
      <div className="card">
        <h2>The games</h2>
        <p className="sub">
          Tap Play to open a game in a new tab, then come back and paste your result.
          {today && ` ${doneByBoth} of ${games.length} played by both of you today.`}
        </p>
        <div className="grid games-grid">
          {games.map((g) => (
            <div key={g.id} className="card game-card">
              <div className="game-head">
                <h3 className="pixel">{g.name}</h3>
                <span className="game-rule">{g.lowerIsBetter ? "lower wins" : "higher wins"}</span>
              </div>
              {g.blurb && <p className="game-blurb">{g.blurb}</p>}
              <div className="game-today">
                {PLAYERS.map((p) => {
                  const r = todays.find((x) => x.game === g.id && x.player === p);
                  return (
                    <div key={p} className={`today-chip ${playerSlot(p)} ${r ? "done" : ""}`}>
                      <span className="chip-name">{p}</span>
                      <span>
                        {r ? (
                          <>
                            <b>played</b> <span className="chip-score">{describeScore(r.score, r.failed, r.maxScore, g.id)}</span>
                          </>
                        ) : (
                          "not yet"
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
              <a className="btn primary play" href={g.url} target="_blank" rel="noopener noreferrer">
                Play {g.name}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
