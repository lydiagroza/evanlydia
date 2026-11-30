"use client";

import { useMemo } from "react";
import { PLAYERS, playerSlot } from "@/lib/players";

// Pixel-art jigsaw row. Each piece is S x S pixels. Between neighbouring pieces
// there's a small round knob with a narrow neck that pokes into one side or the
// other, at one of a few heights, like a real puzzle.
const S = 16;
const KNOB_R = 2.6;
const KNOB_HEIGHTS = [8, 6, 10];

/** Same layout every time: knob direction and height per seam. */
function seam(i: number) {
  const h = Math.imul(i + 1, 2654435761) >>> 0;
  return { right: (h & 4) === 0, cy: KNOB_HEIGHTS[(h >>> 5) % KNOB_HEIGHTS.length] };
}

type Run = { x: number; y: number; w: number; c: "fill" | "ink" | "soft" };

/** Works out which piece owns each pixel, then turns it into runs of rects per piece. */
function buildPieces(goal: number, wins: number): Run[][] {
  const W = goal * S;
  const owner = new Int16Array(W * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < W; x++) owner[y * W + x] = Math.floor(x / S);

  for (let i = 0; i < goal - 1; i++) {
    const b = (i + 1) * S; // x of the seam
    const { right, cy } = seam(i);
    const cx = right ? b + 3 : b - 3;
    const who = right ? i : i + 1;
    for (let y = 0; y < S; y++) {
      for (let x = b - 6; x < b + 6; x++) {
        const inDisc = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= KNOB_R ** 2;
        const inNeck = (y === cy - 1 || y === cy) && (right ? x >= b && x < cx : x < b && x >= cx);
        if (inDisc || inNeck) owner[y * W + x] = who;
      }
    }
  }

  const filled = (p: number) => p < wins;
  const pieces: Run[][] = Array.from({ length: goal }, () => []);
  for (let y = 0; y < S; y++) {
    let run: Run | null = null;
    let runOwner = -1;
    for (let x = 0; x < W; x++) {
      const p = owner[y * W + x];
      const r = x + 1 < W ? owner[y * W + x + 1] : -1;
      const d = y + 1 < S ? owner[(y + 1) * W + x] : -1;
      const edge = x === 0 || y === 0 || r !== p || d !== p;
      // Lines touching a won piece are dark; lines between empty pieces are soft.
      const touchesFilled = filled(p) || (r >= 0 && r !== p && filled(r)) || (d >= 0 && d !== p && filled(d));
      const c: Run["c"] = edge ? (touchesFilled ? "ink" : "soft") : "fill";
      if (run && runOwner === p && run.c === c) {
        run.w++;
      } else {
        run = { x, y, w: 1, c };
        runOwner = p;
        pieces[p].push(run);
      }
    }
  }
  return pieces;
}

/** The race is to the next multiple of 10 above the leader, so there's always a puzzle to finish. */
function goalFor(leaderWins: number) {
  return Math.max(10, Math.ceil((leaderWins + 1) / 10) * 10);
}

function PieceRow({ wins, goal }: { wins: number; goal: number }) {
  const pieces = useMemo(() => buildPieces(goal, wins), [goal, wins]);
  return (
    <svg className="piece-row" viewBox={`0 0 ${goal * S} ${S}`} preserveAspectRatio="xMinYMid meet" shapeRendering="crispEdges" aria-hidden>
      {pieces.map((runs, i) => {
        const won = i < wins;
        return (
          <g
            key={i}
            className={won ? `piece ${i % 2 ? "alt" : ""}` : "piece-empty"}
            style={won ? { animationDelay: `${i * 70}ms` } : undefined}
          >
            {runs.map((r, j) => (
              <rect key={j} x={r.x} y={r.y} width={r.w} height={1} className={`c-${r.c}`} />
            ))}
          </g>
        );
      })}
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
