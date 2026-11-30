export const PLAYERS: [string, string] = ["Lydia", "Eva"];

/** Little avatar shown next to each name. Swap for any emoji you like. */
export const AVATARS: Record<string, string> = { Lydia: "🌷", Eva: "🎨" };

/** CSS variable holding each player's color. */
export function playerColor(player: string): string {
  return player === PLAYERS[0] ? "var(--p1)" : "var(--p2)";
}

/** "p1" or "p2", for CSS classes. */
export function playerSlot(player: string): "p1" | "p2" {
  return player === PLAYERS[0] ? "p1" : "p2";
}
