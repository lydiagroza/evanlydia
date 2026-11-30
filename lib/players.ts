export const PLAYERS: [string, string] = ["Lydia", "Eva"];

/** CSS variable holding each player's color. */
export function playerColor(player: string): string {
  return player === PLAYERS[0] ? "var(--p1)" : "var(--p2)";
}
