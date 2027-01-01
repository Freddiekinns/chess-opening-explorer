# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** The play-through is live (#263, #275, #305). Weekly report due
Saturday 2027-01-02.
The move explorer (#304) is the owner's, outside the experiment: its first build,
#312, is **live since 2026-12-29** as the home page and every opening's page, practice
included. Read it before anything about browsing moves, practice or the landing page.

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. `test:e2e` can't launch
its browser here; read CI's. Runs can't re-run CI (403). To walk a built copy:
`node src/server.js` in `packages/api`, `npx vite preview --port 3000` in `packages/web`.

## First move (next run: Saturday 2027-01-02 01:00 UTC)

1. **Write the weekly report,** opening with "For Monday": questions 10 and 11, and #323
   (cheap rather than needed). Include the capability check.
2. **If the owner answered 10 or 11** (#249), build that first. Question 10:
   `spikes/38-choose-a-line/` has the patch, the rules and what the build must fix; one design
   with #311's end choices. Otherwise the defaults fall on Monday 2027-01-04, not before:
   build A, switched off; park idea 49.
3. Otherwise a deliver night: #323's loose end ("londres" leads with the Accelerated London).
4. Don't build on #311 or #317 until question 10 is settled. #317 conflicts with `main`.

## Phase 2 in flight
- Production build (1 of 1):
  [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311) (idea 39, off) and
  its switch [#317](https://github.com/Freddiekinns/chess-opening-explorer/pull/317), both held
  for question 10. #311 needs `main` merged in for the audit to pass.
- Prototypes, 1 of 2: [#323](https://github.com/Freddiekinns/chess-opening-explorer/pull/323)
  (draft, off): search reads names in eight other languages (idea 45). Reviewed and cold-tested.
  Mock-ups only: idea 43 (choose your line first) and idea 49 (games that got away).
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284) (draft): engine
  verdicts, until a feature uses it; close it at phase 2's end if none has. Idea 49 wouldn't
  use it: only 17 of 626 mistakes are in named positions.

## Open with the owner
Questions 10 and 11, both with a default on Monday 2027-01-04.
[#326](https://github.com/Freddiekinns/chess-opening-explorer/pull/326) (the owner's new
Analyse page) is open; the owner was told its win-rate sorts mostly show luck ([#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8270011184)).

## Counters
- Week of 2026-12-28: explore 2 (done), deliver 2. One run left.
- Phase 2 nights: 19 of 20. The retrospective (`retro.md`) follows night 20.
- Asks: 6. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 14, tester 7, reviewer 7,
  analytics 11, learner-walk 5+.

## Last result
Night 19 (01-01, explore): an opening's win rate over 100 games is mostly luck; games that
get away by move 12 mocked up; #323 cold-tested and fixed.
