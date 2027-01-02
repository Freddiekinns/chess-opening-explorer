# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2's 20 nights are done (`retro.md`), and the nights go on:** the owner said so on
2027-01-02 (`questions.md`, Decided). Build, test and measure what the owner has chosen, explore
about one night a week, and run regular health checks (`operating.md`, "Health checks").
The last weekly report is [in #249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8295377645).
The owner's own builds, outside the experiment: the new home and opening pages (#312, live) and
the Analyse page ([#326](https://github.com/Freddiekinns/chess-opening-explorer/pull/326), open).

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. `test:e2e` can't launch
its browser here; read CI's. Runs can't re-run CI (403). To walk a built copy:
`node src/server.js` in `packages/api`, `npx vite preview --port 3000` in `packages/web`.

## First move (next run: Tuesday 2027-01-05 01:00 UTC)

1. **Read the owner's answers** in `questions.md`, newest Decided entries first (two on
   01-02), then #249 and the PRs. Re-read `operating.md`: it changed.
2. **Build A for practice, switched off:** ask which line before it starts, with one line already
   suggested. `spikes/38-choose-a-line/` has the patch, the rules and what the build must fix. One
   design with #311's end choices; give 1.e4 its Practice button back. #311 needs `main` merged
   in, and #317 conflicts. Send the owner a picture of the suggested line.
3. **Plan the week's first health check.** Features first: walk practice and the new pages.
4. **#284:** with no answer by Monday 2027-01-04, close it with a comment and keep its branch.
5. Idea 49 is parked by the owner: mark it in `ideas.md`, and add no engine.

## In flight
- [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311) (idea 39, off) and its
  switch [#317](https://github.com/Freddiekinns/chess-opening-explorer/pull/317): part of A, above.
- [#323](https://github.com/Freddiekinns/chess-opening-explorer/pull/323) (draft, off): search in
  eight other languages (idea 45). Does the owner want it? Before a release the `search-ranking`
  skill needs a line, which is out of bounds for runs.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284) (draft): engine verdicts;
  closes on Monday unless the owner wants it.

## Open with the owner
#323 (no default) and #284 (Monday 2027-01-04). Asked for: Search Console data, a week's usage %.

## Last result
Night 20 (01-02): weekly report and retrospective; "Sistema de Londres" fixed in #323.
