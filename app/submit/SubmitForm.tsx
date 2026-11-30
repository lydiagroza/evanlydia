"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { GAMES, getGame, slugify } from "@/lib/games";
import { describeScore, parseShare } from "@/lib/parse";
import { PLAYERS, playerColor } from "@/lib/players";
import { authedFetch, localToday } from "@/lib/client";

type Status = { kind: "ok" | "error"; msg: string } | null;

export function SubmitForm() {
  const params = useSearchParams();
  const [player, setPlayer] = useState<string>("");
  const [raw, setRaw] = useState("");
  const [game, setGame] = useState("");
  const [customGame, setCustomGame] = useState("");
  const [puzzle, setPuzzle] = useState("");
  const [score, setScore] = useState("");
  const [maxScore, setMaxScore] = useState("");
  const [failed, setFailed] = useState(false);
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  // Remember who's using this device; default date to today.
  useEffect(() => {
    setPlayer(localStorage.getItem("player") ?? "");
    setDate(localToday());
    // Text sent here from the phone's share sheet.
    const shared = [params.get("title"), params.get("text"), params.get("url")].filter(Boolean).join("\n");
    if (shared) setRaw(shared);
  }, [params]);

  const parsed = useMemo(() => parseShare(raw), [raw]);

  // Fill the fields from the pasted text. The user can still change them.
  useEffect(() => {
    if (!raw.trim()) return;
    const known = parsed.game && GAMES.some((g) => g.id === parsed.game);
    setGame(parsed.game ? (known ? parsed.game : "__other") : "");
    setCustomGame(parsed.game && !known ? getGame(parsed.game).name : "");
    setPuzzle(parsed.puzzle ?? "");
    setScore(parsed.score != null ? String(parsed.score) : "");
    setMaxScore(parsed.maxScore != null ? String(parsed.maxScore) : "");
    setFailed(parsed.failed);
    setStatus(null);
  }, [raw, parsed]);

  function choosePlayer(p: string) {
    setPlayer(p);
    localStorage.setItem("player", p);
  }

  async function pasteClipboard() {
    try {
      setRaw(await navigator.clipboard.readText());
    } catch {
      setStatus({ kind: "error", msg: "Couldn't read the clipboard. Long-press the box and paste instead." });
    }
  }

  const gameId = game === "__other" ? slugify(customGame) : game;
  const max = maxScore ? Number(maxScore) : null;
  const effectiveScore = failed ? (max ? max + 1 : Number(score) || 0) : Number(score);
  const ready = player && gameId && date && (failed || score !== "");

  async function save() {
    setSaving(true);
    setStatus(null);
    try {
      const res = await authedFetch("/api/results", {
        method: "POST",
        body: JSON.stringify({ player, game: gameId, puzzle, score: effectiveScore, maxScore: max, failed, date, raw }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setStatus({
        kind: "ok",
        msg: `Saved ${getGame(gameId).name}: ${describeScore(effectiveScore, failed, max, gameId)} for ${player}.`,
      });
      setRaw("");
      setGame("");
      setScore("");
      setMaxScore("");
      setPuzzle("");
      setFailed(false);
    } catch (e) {
      setStatus({ kind: "error", msg: (e as Error).message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack" style={{ maxWidth: 640 }}>
      <div className="card">
        <h2>Who's playing?</h2>
        <p className="sub">This device remembers your choice.</p>
        <div className="who">
          {PLAYERS.map((p) => (
            <button
              key={p}
              className={player === p ? "on" : ""}
              style={{ color: player === p ? playerColor(p) : undefined }}
              onClick={() => choosePlayer(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="card stack">
        <div>
          <h2>Paste your result</h2>
          <p className="sub">Tap Share at the end of the game, then paste it here.</p>
          <textarea
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={"Wordle 1,624 4/6\n\n⬛🟨⬛⬛⬛\n🟩🟩🟩🟩🟩"}
          />
          <div style={{ marginTop: 8 }}>
            <button className="btn small" onClick={pasteClipboard}>
              Paste from clipboard
            </button>
          </div>
        </div>

        {raw.trim() && parsed.confidence !== "high" && (
          <div className="notice">
            {parsed.score == null
              ? "Couldn't find a score in that text. Fill it in below."
              : "Best guess at the score. Check it before saving."}
          </div>
        )}

        <div className="row">
          <div>
            <label className="field">Game</label>
            <select value={game} onChange={(e) => setGame(e.target.value)}>
              <option value="">Choose…</option>
              {GAMES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.emoji} {g.name}
                </option>
              ))}
              <option value="__other">Other…</option>
            </select>
          </div>
          {game === "__other" && (
            <div>
              <label className="field">Game name</label>
              <input type="text" value={customGame} onChange={(e) => setCustomGame(e.target.value)} />
            </div>
          )}
          <div>
            <label className="field">Date played</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div className="row">
          <div>
            <label className="field">Score ({gameId ? getGame(gameId).unit : "guesses"})</label>
            <input type="number" min={0} value={failed ? "" : score} disabled={failed} onChange={(e) => setScore(e.target.value)} />
          </div>
          <div>
            <label className="field">Out of (optional)</label>
            <input type="number" min={1} value={maxScore} onChange={(e) => setMaxScore(e.target.value)} />
          </div>
          <div>
            <label className="field">Puzzle # (optional)</label>
            <input type="text" value={puzzle} onChange={(e) => setPuzzle(e.target.value)} />
          </div>
        </div>

        <label className="check">
          <input type="checkbox" checked={failed} onChange={(e) => setFailed(e.target.checked)} />
          Didn't solve it (X)
        </label>

        {status && <div className={`notice ${status.kind}`}>{status.msg}</div>}

        <div>
          <button className="btn primary" disabled={!ready || saving} onClick={save}>
            {saving ? "Saving…" : "Save result"}
          </button>
          {!player && <span className="muted" style={{ marginLeft: 12, fontSize: 13 }}>Pick who's playing first.</span>}
        </div>
      </div>
    </div>
  );
}
