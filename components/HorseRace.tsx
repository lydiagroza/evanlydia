"use client";

import { useEffect, useState } from "react";
import { PLAYERS, playerSlot } from "@/lib/players";

// Pixel horse, facing right. "#" body (player color), "d" ink outline/mane,
// "e" eye, "s" saddle. Rows 0-8 are shared; the last two rows are the legs,
// which swap between two frames to make the gallop.
const BODY = [
  "..........d...",
  ".........d##..",
  "........d##e#.",
  "........d#####",
  ".......d###...",
  ".d##sss####...",
  "d##########...",
  "d.#########...",
  "..##....##....",
];
const LEGS_A = [".#..#..#..#...", "d....d.d....d."];
const LEGS_B = ["..##....##....", "..dd....dd...."];
const W = 14;
const H = BODY.length + 2;

function Sprite({ rows }: { rows: string[] }) {
  const rects = [];
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      const c = rows[y][x];
      if (c === ".") continue;
      const cls = c === "#" ? "px-body" : c === "s" ? "px-saddle" : "px-ink";
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} className={cls} />);
    }
  }
  return <>{rects}</>;
}

function Horse() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="horse-svg" shapeRendering="crispEdges" aria-hidden>
      <g className="frame-a">
        <Sprite rows={[...BODY, ...LEGS_A]} />
      </g>
      <g className="frame-b">
        <Sprite rows={[...BODY, ...LEGS_B]} />
      </g>
    </svg>
  );
}

/** The race is to the next multiple of 10 above the leader, so there's always a finish line ahead. */
function goalFor(leaderWins: number) {
  return Math.max(10, Math.ceil((leaderWins + 1) / 10) * 10);
}

export function HorseRace({ wins }: { wins: Record<string, number> }) {
  const goal = goalFor(Math.max(...PLAYERS.map((p) => wins[p] ?? 0)));
  // Start both horses at the gate, then let them run to their spots.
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
            <div className="track">
              <div className="finish" aria-hidden />
              <div
                className={`runner ${started ? "go" : ""}`}
                style={{ left: `calc(${started ? pct : 0} * (100% - var(--horse-w) - 14px))` }}
              >
                <span className="dust" aria-hidden />
                <Horse />
              </div>
            </div>
          </div>
        );
      })}
      <div className="race-goal pixel">race to {goal}</div>
    </div>
  );
}
