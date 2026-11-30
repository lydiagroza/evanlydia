import { test } from "node:test";
import assert from "node:assert/strict";
import { parseShare } from "./parse.ts";

test("wordle", () => {
  const r = parseShare("Wordle 1,624 4/6\n\n⬛🟨⬛⬛⬛\n⬛⬛🟩🟨⬛\n🟩🟩🟩⬛⬛\n🟩🟩🟩🟩🟩");
  assert.equal(r.game, "wordle");
  assert.equal(r.puzzle, "1624");
  assert.equal(r.score, 4);
  assert.equal(r.failed, false);
});

test("wordle fail and hard mode", () => {
  const r = parseShare("Wordle 1,624 X/6*\n\n⬛🟨⬛⬛⬛");
  assert.equal(r.score, 7);
  assert.equal(r.failed, true);
});

test("globle", () => {
  const r = parseShare("🌎 Nov 30, 2026 🌍\n🔥 3 | Avg. Guesses: 5.2\n🟧🟥🟩 = 6\n\nhttps://globle-game.com\n#globle");
  assert.equal(r.game, "globle");
  assert.equal(r.score, 6);
});

test("flagle ignores the date", () => {
  const r = parseShare("#Flagle #1234 (30.11.2026) 3/6\n🟥🟥🟥🟥🟥\n🟩🟩🟩🟩🟩\nhttps://www.flagle.io");
  assert.equal(r.game, "flagle");
  assert.equal(r.puzzle, "1234");
  assert.equal(r.score, 3);
});

test("krillion", () => {
  const r = parseShare("Krillion #138 🦐\n345\n\n🦑🦑🦑🏮🦑🫧🫧");
  assert.equal(r.game, "krillion");
  assert.equal(r.puzzle, "138");
  assert.equal(r.score, 345);
  assert.equal(r.confidence, "high");
});

test("farflung reads 280, not the number in the link", () => {
  const r = parseShare("Farflung #57 · 280/500 km\nRare · Common · Miss · Elusive · Elusive\nhttps://farflung.game/s/9xvcfj?e=57");
  assert.equal(r.game, "farflung");
  assert.equal(r.puzzle, "57");
  assert.equal(r.score, 280);
  assert.equal(r.maxScore, 500);
});

test("numbers in links are never scores", () => {
  const r = parseShare("Mysterygame\nhttps://example.com/s/abc?e=57");
  assert.notEqual(r.score, 57);
});

test("medrare", () => {
  const r = parseShare("MedRare #34 · 195\n🧬🫀🫀🫀🩹🫀🩹\nTop ~50%\nhttps://medrare.io/");
  assert.equal(r.game, "medrare");
  assert.equal(r.puzzle, "34");
  assert.equal(r.score, 195);
});

test("plain", () => {
  const r = parseShare("Plain #44 ✈️ 2,949 m\n🎯🟨🟥🟧🟨🟥🟥\nCan you beat me? 👇\nhttps://playplain.app/c/LQCFML");
  assert.equal(r.game, "plain");
  assert.equal(r.puzzle, "44");
  assert.equal(r.score, 2949);
});

test("plain in km", () => {
  assert.equal(parseShare("Plain #45 ✈️ 1.5 km").score, 1500);
});

test("flaggle spelling is recognised", () => {
  const r = parseShare("Flaggle #321 4/6\nhttps://www.flaggle.net");
  assert.equal(r.game, "flagle");
  assert.equal(r.score, 4);
});

test("flaggle points", () => {
  const r = parseShare("#Flaggle 31 Nov\n\n⬛⬛🟩 3 pts\n\nhttps://ducc.pythonanywhere.com/flaggle/");
  assert.equal(r.game, "flagle");
  assert.equal(r.puzzle, "31 Nov");
  assert.equal(r.score, 3);
  assert.equal(r.confidence, "high");
});

test("goatle", () => {
  const r = parseShare("Goatle 30 Nov · 280/300\nRound 1: 🟩🟩🟩🟩⬛ 💡1\nRound 2: 🟩🟩🟩🟩🟩 💡0\nRound 3: 🟩🟩🟩🟩🟩 💡0");
  assert.equal(r.game, "goatle");
  assert.equal(r.puzzle, "30 Nov");
  assert.equal(r.score, 280);
  assert.equal(r.maxScore, 300);
});

test("unknown game with fraction", () => {
  const r = parseShare("Foodle #88 2/6\n🟨🟨⬛⬛⬛\n🟩🟩🟩🟩🟩");
  assert.equal(r.game, "foodle");
  assert.equal(r.score, 2);
  assert.equal(r.confidence, "high");
});

test("date-only text is not a score", () => {
  const r = parseShare("Farflung 11/30/2026\n🟥🟨🟩");
  assert.equal(r.game, "farflung");
  assert.notEqual(r.score, 11);
});

test("empty", () => {
  assert.equal(parseShare("  ").game, null);
});
