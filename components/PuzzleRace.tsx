"use client";

import { PLAYERS, playerSlot } from "@/lib/players";

// One pixel-art jigsaw piece, 10 units wide with a 2-unit tab on the right and a
// matching notch on the left. Pieces sit every 10 units, so each tab fills the
// next piece's notch and the row locks together.
const PIECE_W = 10;
const PIECE_H = 8;
function piecePoints(i: number) {
  const x = i * PIECE_W;
  return [
    [0, 0], [10, 0], [10, 3], [12, 3], [12, 5], [10, 5], [10, 8],
    [0, 8], [0, 5], [2, 5], [2, 3], [0, 3],
  ]
    .map(([px, py]) => `${x + px},${py}`)
    .join(" ");
}

/** The race is to the next multiple of 10 above the leader, so there's always a puzzle to finish. */
function goalFor(leaderWins: number) {
  return Math.max(10, Math.ceil((leaderWins + 1) / 10) * 10);
}

function PieceRow({ wins, goal }: { wins: number; goal: number }) {
  const width = goal * PIECE_W + 2;
  return (
    <svg
      className="piece-row"
      viewBox={`-1 -1 ${width + 1} ${PIECE_H + 2}`}
      preserveAspectRatio="xMinYMid meet"
      shapeRendering="crispEdges"
      aria-hidden
    >
      {/* empty slots first, so filled pieces draw on top */}
      {Array.from({ length: goal }, (_, i) =>
        i >= wins ? <polygon key={`e${i}`} points={piecePoints(i)} className="piece-empty" /> : null,
      )}
      {Array.from({ length: Math.min(wins, goal) }, (_, i) => (
        <polygon
          key={i}
          points={piecePoints(i)}
          className={`piece ${i % 2 ? "alt" : ""}`}
          style={{ animationDelay: `${i * 70}ms` }}
        />
      ))}
    </svg>
  );
}

export function PuzzleRace({ wins }: { wins: Record<string, number> }) {
  const goal = goalFor(Math.max(...PLAYERS.map((p) => wins[p] ?? 0)));
  return (
    <div className="race" role="img" aria-label={PLAYERS.map((p) => `${p} ${wins[p] ?? 0} pieces`).join(", ") + ` of ${goal}`}>
      {PLAYERS.map((p) => (
        <div key={p} className={`lane ${playerSlot(p)}`}>
          <div className="lane-label">
            <span className="lane-name">{p}</span>
            <span className="lane-wins pixel">{wins[p] ?? 0}</span>
          </div>
          <PieceRow wins={wins[p] ?? 0} goal={goal} />
        </div>
      ))}
      <div className="race-goal pixel">first to {goal} pieces</div>
    </div>
  );
}
