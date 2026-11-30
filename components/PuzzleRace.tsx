"use client";

import { PLAYERS, playerSlot } from "@/lib/players";

// A classic rounded jigsaw piece: a 10x10 body with soft corners, a round tab
// on the right and a matching round hole on the left. Pieces sit every 10
// units, so each tab fills the next piece's hole and the row locks together.
const PIECE_W = 10;
const PIECE_H = 10;
const R = 1.8; // corner radius
const KNOB = 2; // tab radius; the tab spans y 3.6 to 6.4 on the edge

/** The first piece is an edge piece: flat on the left, no hole. */
function piecePath(i: number) {
  const x = i * PIECE_W;
  const X = (n: number) => +(x + n).toFixed(2);
  return [
    `M ${X(R)} 0`,
    `L ${X(10 - R)} 0`,
    `A ${R} ${R} 0 0 1 ${X(10)} ${R}`,
    `L ${X(10)} 3.6`,
    `A ${KNOB} ${KNOB} 0 1 1 ${X(10)} 6.4`, // tab sticks out to the right
    `L ${X(10)} ${10 - R}`,
    `A ${R} ${R} 0 0 1 ${X(10 - R)} 10`,
    `L ${X(R)} 10`,
    `A ${R} ${R} 0 0 1 ${X(0)} ${10 - R}`,
    ...(i === 0
      ? [`L ${X(0)} ${R}`]
      : [`L ${X(0)} 6.4`, `A ${KNOB} ${KNOB} 0 1 0 ${X(0)} 3.6`, `L ${X(0)} ${R}`]), // hole cut into the left side
    `A ${R} ${R} 0 0 1 ${X(R)} 0`,
    "Z",
  ].join(" ");
}

/** The race is to the next multiple of 10 above the leader, so there's always a puzzle to finish. */
function goalFor(leaderWins: number) {
  return Math.max(10, Math.ceil((leaderWins + 1) / 10) * 10);
}

function PieceRow({ wins, goal }: { wins: number; goal: number }) {
  const width = goal * PIECE_W + 3.5;
  return (
    <svg className="piece-row" viewBox={`-1 -1 ${width + 2} ${PIECE_H + 2}`} preserveAspectRatio="xMinYMid meet" aria-hidden>
      {/* empty slots first, so filled pieces draw on top */}
      {Array.from({ length: goal }, (_, i) =>
        i >= wins ? <path key={`e${i}`} d={piecePath(i)} className="piece-empty" /> : null,
      )}
      {Array.from({ length: Math.min(wins, goal) }, (_, i) => (
        <g key={i} className={`piece ${i % 2 ? "alt" : ""}`} style={{ animationDelay: `${i * 70}ms` }}>
          <path d={piecePath(i)} className="piece-shape" />
          {/* little shine in the top-left corner */}
          <rect x={i * PIECE_W + 1.6} y={1.6} width={3.2} height={1.4} rx={0.7} className="piece-shine" />
        </g>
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
