# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 3, from 2027-01-02.** The charter is new: read it in full. The run is now a
coordinator with a programme for each night (`operating.md`, "The week"), and may merge
dependency updates and fixes for GitHub's alerts. Round 2 is in `retro.md`.
The last weekly report is [in #249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8295377645).
The owner's own builds, outside the experiment: the new home and opening pages (#312, live) and
the Analyse page ([#326](https://github.com/Freddiekinns/chess-opening-explorer/pull/326), open).

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. `test:e2e` can't launch
its browser here; read CI's. Runs can't re-run CI (403). To walk a built copy:
`node src/server.js` in `packages/api`, `npx vite preview --port 3000` in `packages/web`.

## First move (next run: Tuesday 2027-01-05 01:00 UTC)

1. **Read** `questions.md` (three Decided entries from 01-02), then #249 and the PRs, and
   `operating.md` in full: it changed a lot.
2. **Build A for practice, switched off:** ask which line before it starts, with one line already
   suggested. `spikes/38-choose-a-line/` has the patch, the rules and what the build must fix. One
   design with #311's end choices; give 1.e4 its Practice button back. #311 needs `main` merged
   in, and #317 conflicts. Send the owner a picture of the suggested line.
3. **Upkeep, beside it, and the first test of the new permissions.** Can this run read the alerts,
   and merge? Start with #328 (`tqdm`, offline tools only), then #329 (`zstandard`), once each
   release is seven days old. #315
   (TypeScript 7) is a major: leave it. On 01-02 there were 35 open alerts, all in development
   tools: 29 `tar`, 3 `glob`, 2 `minimatch`, 1 `js-yaml`. Say in the final message what was refused.
4. **#284:** with no answer by Monday 2027-01-04, close it with a comment and keep its branch.
5. Idea 49 is parked by the owner: mark it in `ideas.md`, and add no engine.

## Queue (needs nobody's answer)
- Thursday's health check: **features** (walk practice, home, opening and Analyse as a learner)
  and **performance** (record the first figures). Bugs and security the week after.
- "Press Tab to type the move" takes two Tabs (found night 16, live).
- Cold-test #323 in Portuguese, Italian, Polish and Vietnamese (left from night 19).

## In flight
- [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311) (idea 39, off) and its
  switch [#317](https://github.com/Freddiekinns/chess-opening-explorer/pull/317): part of A, above.
- [#323](https://github.com/Freddiekinns/chess-opening-explorer/pull/323) (draft, off): search in
  eight other languages (idea 45). Does the owner want it? Before a release the `search-ranking`
  skill needs a line, which is out of bounds for runs.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284) (draft): engine verdicts;
  closes on Monday unless the owner wants it.

## Open with the owner
#323 (no default) and #284 (Monday 2027-01-04). Asked for: Search Console data.
Usage: 73% of the week at 2027-01-02 16:15 UTC, the owner's own sessions and the content routines
included, so it doesn't show the nights' share.

## Last result
Night 20 (01-02): weekly report and retrospective; "Sistema de Londres" fixed in #323.
