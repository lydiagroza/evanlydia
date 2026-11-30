import { GAMES, getGame, slugify } from "./games.ts";

export type Parsed = {
  /** game id (matches GAMES, or a slug for a game typed in by hand) */
  game: string | null;
  /** puzzle number from the share text, if any */
  puzzle: string | null;
  /** the score: guesses taken. For a failed game this is maxScore + 1. */
  score: number | null;
  /** most guesses allowed, when the share text says (e.g. the 6 in 4/6) */
  maxScore: number | null;
  failed: boolean;
  /** how the score was found, so the UI can ask the user to double-check */
  confidence: "high" | "low" | "none";
};

const EMPTY: Parsed = {
  game: null,
  puzzle: null,
  score: null,
  maxScore: null,
  failed: false,
  confidence: "none",
};

/** Normalise "1,234" / "1.234" / "1 234" into "1234". */
function cleanNumber(s: string): string {
  return s.replace(/[,.\s]/g, "");
}

export function detectGame(text: string): string | null {
  const lower = text.toLowerCase();
  // Prefer the game whose keyword appears earliest in the text. Share texts
  // put the game name near the top; a URL to another game may come later.
  let best: { id: string; at: number } | null = null;
  for (const g of GAMES) {
    for (const k of g.keywords) {
      const at = lower.indexOf(k);
      if (at !== -1 && (!best || at < best.at)) best = { id: g.id, at };
    }
  }
  if (best) return best.id;

  // Unknown game: use the first word of the first line ("Foodle #12 3/6" -> foodle),
  // or the domain of a URL if there is one.
  const url = text.match(/https?:\/\/(?:www\.)?([a-z0-9-]+)\./i);
  const firstLine = text.trim().split("\n")[0] ?? "";
  const word = firstLine.replace(/^[#\s\p{Extended_Pictographic}️]+/u, "").match(/^[A-Za-z][A-Za-z ]{1,30}?(?=\s*[#\d]|$)/);
  if (word) return slugify(word[0]);
  if (url) return slugify(url[1]);
  return null;
}

/** "4/6", "X/6". Ignores dates like 11/30/2026 and fractions inside bigger numbers. */
function findFraction(text: string): { score: number | null; max: number; failed: boolean } | null {
  const re = /(?<![\d/])(\d{1,2}|X)\s*\/\s*(\d{1,2})(?![\d/])/gi;
  for (const m of text.matchAll(re)) {
    const max = parseInt(m[2], 10);
    if (max < 2 || max > 20) continue;
    if (m[1].toUpperCase() === "X") return { score: null, max, failed: true };
    const score = parseInt(m[1], 10);
    if (score >= 0 && score <= max) return { score, max, failed: false };
  }
  return null;
}

const SQUARE = /[\u{1F7E5}-\u{1F7EB}⬛⬜\u{1F532}\u{1F533}]/gu;

/** Count rows that are mostly colored squares: a Wordle-style grid. */
function countGridRows(text: string): number {
  return text
    .split("\n")
    .filter((line) => (line.match(SQUARE)?.length ?? 0) >= 3)
    .length;
}

function parseWordle(text: string): Partial<Parsed> {
  const m = text.match(/wordle\s+#?([\d,.\s]*\d)\s+(\d|X)\s*\/\s*6/i);
  if (!m) return {};
  const failed = m[2].toUpperCase() === "X";
  return {
    puzzle: cleanNumber(m[1]),
    score: failed ? 7 : parseInt(m[2], 10),
    maxScore: 6,
    failed,
    confidence: "high",
  };
}

function parseGloble(text: string): Partial<Parsed> {
  // "🟩🟧🟥 = 6"  or older "I guessed today's Globle in 6 tries"
  const eq = text.match(/=\s*(\d{1,3})\b/);
  const tries = text.match(/in\s+(\d{1,3})\s+(?:tries|guesses)/i);
  const n = eq?.[1] ?? tries?.[1];
  if (!n) return {};
  return { score: parseInt(n, 10), maxScore: null, failed: false, confidence: "high" };
}

function parseFlagle(text: string): Partial<Parsed> {
  // Flaggle: "#Flaggle 31 Nov\n\n⬛⬛🟩 3 pts". Points work like guesses: lower wins.
  const day = text.match(/flagg?le\s+(\d{1,2}\s+[a-z]{3})/i)?.[1] ?? null;
  const pts = text.match(/(\d+)\s*pts?\b/i);
  if (pts) return { puzzle: day, score: parseInt(pts[1], 10), maxScore: null, failed: false, confidence: "high" };

  // Older Flagle style: "#Flagle #123 (30.11.2026) 3/6".
  const puzzle = text.match(/flagg?le\s*#\s*(\d+)/i)?.[1] ?? day;
  const f = findFraction(text);
  if (!f) return { puzzle };
  return {
    puzzle,
    score: f.failed ? f.max + 1 : f.score,
    maxScore: f.max,
    failed: f.failed,
    confidence: "high",
  };
}

/** Works for most "Game #123 4/6" style shares. */
function parseGeneric(text: string): Partial<Parsed> {
  const puzzle = text.match(/#\s*(\d[\d,.]*)/)?.[1];
  const out: Partial<Parsed> = { puzzle: puzzle ? cleanNumber(puzzle) : null };

  const f = findFraction(text);
  if (f) {
    return { ...out, score: f.failed ? f.max + 1 : f.score, maxScore: f.max, failed: f.failed, confidence: "high" };
  }
  const tries = text.match(/(?:in|took|=)\s*(\d{1,3})\s*(?:tries|guesses|attempts)?\b/i);
  if (tries) return { ...out, score: parseInt(tries[1], 10), confidence: "low" };

  const rows = countGridRows(text);
  if (rows > 0) return { ...out, score: rows, confidence: "low" };
  return out;
}

function parseKrillion(text: string): Partial<Parsed> {
  // "Krillion #138 🦐\n345\n\n🦑🦑🦑🏮🦑🫧🫧": the points are on a line of their own.
  const puzzle = text.match(/krillion\s*#\s*(\d+)/i)?.[1] ?? null;
  const points = text.match(/^\s*([\d,]{1,5})\s*(?:pts|points)?\s*$/im);
  if (!points) return { puzzle };
  return { puzzle, score: parseInt(cleanNumber(points[1]), 10), maxScore: 700, failed: false, confidence: "high" };
}

function parseFarflung(text: string): Partial<Parsed> {
  // "Farflung #57 · 280/500 km": the score is the first number of "280/500".
  const puzzle = text.match(/farflung\s*#\s*(\d+)/i)?.[1] ?? null;
  // The lookarounds skip dates like 11/30/2026.
  const m = text.match(/(?<![\d/])(\d[\d,]*)\s*\/\s*(\d[\d,]*)(?![\d/])/);
  if (!m) return { puzzle };
  return {
    puzzle,
    score: parseInt(cleanNumber(m[1]), 10),
    maxScore: parseInt(cleanNumber(m[2]), 10),
    failed: false,
    confidence: "high",
  };
}

function parseMedRare(text: string): Partial<Parsed> {
  // "MedRare #34 · 195": the points follow the puzzle number.
  const m = text.match(/medrare\s*#\s*(\d+)\s*[·•|:-]\s*([\d,]+)/i);
  if (!m) return { puzzle: text.match(/medrare\s*#\s*(\d+)/i)?.[1] ?? null };
  return { puzzle: m[1], score: parseInt(cleanNumber(m[2]), 10), maxScore: null, failed: false, confidence: "high" };
}

function parsePlain(text: string): Partial<Parsed> {
  // "Plain #44 ✈️ 2,949 m": altitude in metres (km converted to metres).
  const puzzle = text.match(/plain\s*#\s*(\d+)/i)?.[1] ?? null;
  const m = text.match(/(\d[\d,]*(?:\.\d+)?)\s*(km|m)\b/i);
  if (!m) return { puzzle };
  const n = parseFloat(m[1].replace(/,/g, ""));
  const metres = Math.round(m[2].toLowerCase() === "km" ? n * 1000 : n);
  return { puzzle, score: metres, maxScore: null, failed: false, confidence: "high" };
}

function parseGoatle(text: string): Partial<Parsed> {
  // "Goatle 30 Nov · 280/300": points out of 300 on the first line.
  const day = text.match(/goatle\s+(\d{1,2}\s+[a-z]{3})/i)?.[1] ?? null;
  const m = text.match(/(?<![\d/])(\d[\d,]*)\s*\/\s*(\d[\d,]*)(?![\d/])/);
  if (!m) return { puzzle: day };
  return {
    puzzle: day,
    score: parseInt(cleanNumber(m[1]), 10),
    maxScore: parseInt(cleanNumber(m[2]), 10),
    failed: false,
    confidence: "high",
  };
}

const PARSERS: Record<string, (t: string) => Partial<Parsed>> = {
  wordle: parseWordle,
  globle: parseGloble,
  flagle: parseFlagle,
  krillion: parseKrillion,
  farflung: parseFarflung,
  medrare: parseMedRare,
  plain: parsePlain,
  goatle: parseGoatle,
};

export function parseShare(raw: string): Parsed {
  const text = raw.replace(/\r\n/g, "\n").trim();
  if (!text) return EMPTY;

  const game = detectGame(text);
  if (!game) return EMPTY;

  // Links can hold numbers ("?e=57") that look like scores, so read scores
  // from the text without them. The game name was already found above.
  const noLinks = text.replace(/https?:\/\/\S+/g, "");
  const specific = PARSERS[game]?.(noLinks) ?? {};
  const result = specific.score != null || specific.failed ? specific : { ...parseGeneric(noLinks), ...dropEmpty(specific) };

  return { ...EMPTY, ...result, game };
}

function dropEmpty<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v != null)) as Partial<T>;
}

export function describeScore(score: number, failed: boolean, maxScore: number | null, gameId: string): string {
  if (failed) return maxScore ? `X/${maxScore}` : "X";
  if (maxScore) return `${score.toLocaleString("en-US")}/${maxScore.toLocaleString("en-US")}`;
  return `${score.toLocaleString("en-US")} ${getGame(gameId).unit}`;
}
