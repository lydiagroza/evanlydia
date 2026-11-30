# evanlydia

A scoreboard for Lydia and Eva playing daily puzzle games (Wordle, Globle, Flagle, Kirilion, Farflung, and more).
Finish a game, tap **Share**, paste the text into the site, and it works out the game, the puzzle number and your score,
then updates the head-to-head stats and charts.

## Using it

- **Add result**: pick who you are (your phone remembers), paste your share text, check the details, save.
  Saving again for the same game on the same day replaces your earlier result.
- **Scoreboard**: head-to-head wins, today's games, overall stats, charts. Tap a game at the top to see just that game.
- **History**: every saved result, with delete.

A win is a better score than the other person on the same game on the same day. Fewer guesses wins; a failed game (X) loses to any solved one.

**Phone shortcut:** open the site and choose "Add to Home Screen". On Android the installed app then shows up in the share
sheet, so you can share a result straight to it. On iPhone, the game copies the result, then you tap "Paste from clipboard".

## Deploying on Vercel

1. Push this repo to GitHub (Vercel deploys every push to `main`).
2. In the Vercel project, open **Storage** → **Create Database** → **Upstash for Redis** (free plan) and connect it to
   this project. That adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` env vars for you.
3. In **Settings → Environment Variables**, add:
   - `APP_PASSCODE` = any word you both know (optional, but stops strangers adding scores)
4. Redeploy (Deployments → ⋯ → Redeploy) so the new env vars take effect.

## Running it on your computer

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # share-text parser tests
```

Without the Redis env vars, results are saved to `.data/results.json`.

## Adding or fixing a game

Games live in `lib/games.ts`. Any game not listed still works: the parser finds scores like `4/6`, and you can type the
name in by hand. For a game with an unusual share format, add a parser in `lib/parse.ts` and a test in `lib/parse.test.ts`.
