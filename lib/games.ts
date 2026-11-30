// The games the app knows about. Add a new one by adding an entry here.
// Unknown games still work: the parser falls back to a generic score finder
// and you can type the game name in by hand.

export type GameDef = {
  id: string;
  name: string;
  url?: string;
  /** Words that identify this game's share text (lowercase). */
  keywords: string[];
  /** true when fewer guesses wins (Wordle, Globle...). */
  lowerIsBetter: boolean;
  /** What the score means, shown in the UI. */
  unit: string;
};

export const GAMES: GameDef[] = [
  {
    id: "wordle",
    name: "Wordle",
    url: "https://www.nytimes.com/games/wordle",
    keywords: ["wordle"],
    lowerIsBetter: true,
    unit: "guesses",
  },
  {
    id: "globle",
    name: "Globle",
    url: "https://globle-game.com",
    keywords: ["globle"],
    lowerIsBetter: true,
    unit: "guesses",
  },
  {
    id: "flagle",
    name: "Flagle",
    url: "https://www.flagle.io",
    keywords: ["flagle"],
    lowerIsBetter: true,
    unit: "guesses",
  },
  {
    id: "krillion",
    name: "Krillion",
    url: "https://krillion.io",
    keywords: ["krillion", "kirilion"],
    lowerIsBetter: false,
    unit: "points",
  },
  {
    id: "farflung",
    name: "Farflung",
    url: "https://farflung.game",
    keywords: ["farflung", "far flung"],
    // "280/500 km": a score out of 500, higher wins.
    lowerIsBetter: false,
    unit: "points",
  },
  {
    id: "medrare",
    name: "MedRare",
    url: "https://medrare.io",
    keywords: ["medrare", "med rare"],
    // "MedRare #34 · 195": rarity points like Krillion, higher wins.
    lowerIsBetter: false,
    unit: "points",
  },
  {
    id: "plain",
    name: "Plain",
    url: "https://playplain.app",
    // "plain" alone is an ordinary word, so match the share's header or link.
    keywords: ["playplain", "plain #"],
    // "Plain #44 ✈️ 2,949 m": distance off, lower wins.
    lowerIsBetter: true,
    unit: "m",
  },
];

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function getGame(id: string): GameDef {
  const known = GAMES.find((g) => g.id === id);
  if (known) return known;
  // A game added by hand that isn't in the list above.
  const name = id
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return { id, name, keywords: [id], lowerIsBetter: true, unit: "points" };
}
