"use client";

import { useState } from "react";
import { GAMES, getGame } from "@/lib/games";
import { describeScore } from "@/lib/parse";
import { PLAYERS, playerColor } from "@/lib/players";
import { authedFetch } from "@/lib/client";
import type { Result } from "@/lib/types";

export function HistoryList({ initial }: { initial: Result[] }) {
  const [rows, setRows] = useState(initial);
  const [player, setPlayer] = useState("");
  const [game, setGame] = useState("");
  const [error, setError] = useState("");

  const games = [...new Set([...GAMES.map((g) => g.id), ...rows.map((r) => r.game)])];
  const shown = rows.filter((r) => (!player || r.player === player) && (!game || r.game === game));

  async function remove(r: Result) {
    if (!confirm(`Delete ${r.player}'s ${getGame(r.game).name} from ${r.date}?`)) return;
    const res = await authedFetch(`/api/results/${encodeURIComponent(r.id)}`, { method: "DELETE" });
    if (res.ok) setRows((all) => all.filter((x) => x.id !== r.id));
    else setError((await res.json()).error ?? "Delete failed");
  }

  return (
    <div className="card">
      <h2>📖 History</h2>
      <p className="sub">Every result you've saved. Sending a result again for the same game and day replaces it.</p>
      <div className="row" style={{ marginBottom: 12, maxWidth: 420 }}>
        <select value={player} onChange={(e) => setPlayer(e.target.value)}>
          <option value="">Both players</option>
          {PLAYERS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select value={game} onChange={(e) => setGame(e.target.value)}>
          <option value="">All games</option>
          {games.map((g) => (
            <option key={g} value={g}>
              {getGame(g).name}
            </option>
          ))}
        </select>
      </div>
      {error && <div className="notice error">{error}</div>}
      {shown.length === 0 ? (
        <p className="muted">Nothing here yet.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Player</th>
                <th>Game</th>
                <th className="num">Score</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>
                    <span className="dot" style={{ background: playerColor(r.player) }} />
                    {r.player}
                  </td>
                  <td>
                    {getGame(r.game).emoji} {getGame(r.game).name}
                    {r.puzzle && <span className="muted"> #{r.puzzle}</span>}
                    {r.raw && (
                      <details>
                        <summary>share text</summary>
                        <pre style={{ whiteSpace: "pre-wrap", fontSize: 12, margin: "6px 0 0" }}>{r.raw}</pre>
                      </details>
                    )}
                  </td>
                  <td className="num">{describeScore(r.score, r.failed, r.maxScore, r.game)}</td>
                  <td className="num">
                    <button className="btn small" onClick={() => remove(r)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
