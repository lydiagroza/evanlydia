"use client";

import { useEffect, useState } from "react";
import { PLAYERS, playerSlot } from "@/lib/players";

// Pixel rubber duck facing right. "#" body (player color), "w" wing highlight,
// "d" ink outline, "e" eye, "b" beak.
const DUCK = [
  "..........dddd....",
  ".........d####d...",
  "........d######d..",
  "........d###e##d..",
  "........d######dbb",
  ".........d####dbbb",
  ".dd.......d##d....",
  "d##d....dd####d...",
  "d###dddd#######d..",
  "d##############d..",
  "d###wwwww######d..",
  ".d###wwww#####d...",
  "..d##########d....",
  "...dddddddddd.....",
];
const W = 18;
const H = DUCK.length;

function Duck() {
  const rects = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = DUCK[y][x];
      if (!c || c === ".") continue;
      const cls = c === "#" ? "dk-body" : c === "w" ? "dk-wing" : c === "b" ? "dk-beak" : "dk-ink";
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} className={cls} />);
    }
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="duck-svg" shapeRendering="crispEdges" aria-hidden>
      {rects}
    </svg>
  );
}

/** The race is to the next multiple of 10 above the leader, so there's always a finish line ahead. */
function goalFor(leaderWins: number) {
  return Math.max(10, Math.ceil((leaderWins + 1) / 10) * 10);
}

export function DuckRace({ wins }: { wins: Record<string, number> }) {
  const goal = goalFor(Math.max(...PLAYERS.map((p) => wins[p] ?? 0)));
  // Start both ducks at the start line, then let them paddle to their spots.
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 150);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="race" role="img" aria-label={PLAYERS.map((p) => `${p} ${wins[p] ?? 0} wins`).join(", ") + `, race to ${goal}`}>
      {PLAYERS.map((p) => {
        const w = wins[p] ?? 0;
        const pct = Math.min(1, w / goal);
        return (
          <div key={p} className={`lane ${playerSlot(p)}`}>
            <div className="lane-label">
              <span className="lane-name">{p}</span>
              <span className="lane-wins pixel">{w}</span>
            </div>
            <div className="pond">
              <div className="finish" aria-hidden />
              <div
                className={`swimmer ${started ? "go" : ""}`}
                style={{ left: `calc(${started ? pct : 0} * (100% - var(--duck-w) - 18px))` }}
              >
                <span className="splash" aria-hidden />
                <Duck />
              </div>
              <div className="waves" aria-hidden />
            </div>
          </div>
        );
      })}
      <div className="race-goal pixel">race to {goal}</div>
    </div>
  );
}
