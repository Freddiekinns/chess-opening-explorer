# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2 is over: 20 of 20 nights, and `retro.md` is written.** More nights need the owner's yes
(charter, "Length"). The last weekly report is [in #249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8295377645).
The owner's own builds, outside the experiment: the new home and opening pages (#312, live) and
the Analyse page ([#326](https://github.com/Freddiekinns/chess-opening-explorer/pull/326), open).

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. `test:e2e` can't launch
its browser here; read CI's. Runs can't re-run CI (403). To walk a built copy:
`node src/server.js` in `packages/api`, `npx vite preview --port 3000` in `packages/web`.

## First move (next run: Tuesday 2027-01-05 01:00 UTC)

1. **Read the owner's answers** in #249, on the PRs and in `questions.md` (Monday's review).
   New 01-02: the 12-24 feedback on #309 and #306 is confirmed as the owner's (Decided).
2. **Do what the owner chose.** On "A" (or B or C) for question 10: `spikes/38-choose-a-line/` has
   the patch, the rules and what the build must fix; one design with #311's end choices; give
   1.e4 its Practice button back. #311 needs `main` merged in, and #317 conflicts.
3. **With no answer,** do the defaults and nothing else: park idea 49, leave question 10 waiting,
   close #284 with a comment (keep its branch), record it in `questions.md`. Don't build A.
4. **If that is done and there is still no answer, exit at once.** No journal entry, no message.

## In flight, all held for the owner
- [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311) (idea 39, off) and its
  switch [#317](https://github.com/Freddiekinns/chess-opening-explorer/pull/317): question 10.
- [#323](https://github.com/Freddiekinns/chess-opening-explorer/pull/323) (draft, off): search in
  eight other languages (idea 45). Does the owner want it? Before a release the `search-ranking`
  skill needs a line, which is out of bounds for runs.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284) (draft): engine verdicts;
  closes on Monday unless the owner wants it.

## Open with the owner
Questions 10, 11 and 12, all to Monday 2027-01-04. Asked for: Search Console data, a week's usage %.

## Last result
Night 20 (01-02): weekly report and retrospective; "Sistema de Londres" fixed in #323.
