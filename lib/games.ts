// The games the app knows about. Add a new one by adding an entry here.
// Unknown games still work: the parser falls back to a generic score finder
// and you can type the game name in by hand.

export type GameDef = {
  id: string;
  name: string;
  url?: string;
  /** One line about the game, shown on the Games page. */
  blurb?: string;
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
    blurb: "Guess the five-letter word in six tries.",
    name: "Wordle",
    url: "https://www.nytimes.com/games/wordle",
    keywords: ["wordle"],
    lowerIsBetter: true,
    unit: "guesses",
  },
  {
    id: "globle",
    blurb: "Find the mystery country using how close each guess is.",
    name: "Globle",
    url: "https://globle-game.com",
    keywords: ["globle"],
    lowerIsBetter: true,
    unit: "guesses",
  },
  {
    id: "flagle",
    blurb: "Work out the country from its flag, piece by piece.",
    name: "Flaggle",
    url: "https://www.flaggle.net",
    keywords: ["flagle", "flaggle"],
    // "⬛⬛🟩 3 pts": fewer points is better.
    lowerIsBetter: true,
    unit: "pts",
  },
  {
    id: "krillion",
    blurb: "Seven prompts a day. Rarer answers score more points.",
    name: "Krillion",
    url: "https://krillion.io",
    keywords: ["krillion", "kirilion"],
    lowerIsBetter: false,
    unit: "points",
  },
  {
    id: "farflung",
    blurb: "Guess the places and get as close as you can.",
    name: "Farflung",
    url: "https://farflung.game",
    keywords: ["farflung", "far flung"],
    // "280/500 km": a score out of 500, higher wins.
    lowerIsBetter: false,
    unit: "points",
  },
  {
    id: "medrare",
    blurb: "Medical trivia where the rare answers are worth the most.",
    name: "MedRare",
    url: "https://medrare.io",
    keywords: ["medrare", "med rare"],
    // "MedRare #34 · 195": rarity points like Krillion, higher wins.
    lowerIsBetter: false,
    unit: "points",
  },
  {
    id: "plain",
    blurb: "Name the thing closest to the real value and your plane climbs.",
    name: "Plain",
    url: "https://playplain.app",
    // "plain" alone is an ordinary word, so match the share's header or link.
    keywords: ["playplain", "plain #"],
    // "Plain #44 ✈️ 2,949 m": your plane's altitude (10 m per point, max 10,000 m). Higher wins.
    lowerIsBetter: false,
    unit: "m",
  },
  {
    id: "goatle",
    blurb: "Three rounds a day, up to 300 points.",
    name: "Goatle",
    url: "https://goatle.io",
    keywords: ["goatle"],
    // "Goatle 30 Nov · 280/300": points out of 300, higher wins.
    lowerIsBetter: false,
    unit: "points",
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
