export type Result = {
  id: string;
  player: string;
  game: string;
  puzzle: string | null;
  /** the day the puzzle was played, YYYY-MM-DD in the player's own time zone */
  date: string;
  score: number;
  maxScore: number | null;
  failed: boolean;
  raw: string;
  createdAt: number;
};
