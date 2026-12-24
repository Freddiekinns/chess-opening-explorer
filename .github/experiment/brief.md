# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** The play-through is live (#263, #275). Weekly report for
12-14 posted
([7826533477](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7826533477)).
The move explorer (#304) is the owner's, outside the experiment: check its spec
before anything about browsing moves.

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. `test:e2e` can't launch
its browser here; read CI's. Runs can't re-run CI (403).

## First move (next run: Friday 01:00 UTC, then Saturday 01:00 UTC)

1. Read the owner's answers on #305, #306 and #309, and #309's CI.
2. Deliver night, small live fixes the cold tester found (one PR, failing tests
   first): "Watch the line" below the screen at 768 wide; "solved 0 of 3 puzzles"
   after "Solved, with the hint"; a rejected typed move stays in the box.
3. Saturday 01:00's run is the week's last: weekly report opening "For Monday",
   covering nights 11 on. Include: finishes were mostly one or two moves.

## Phase 2 in flight
- Production build (0 of 1): #309 first, by the phone test or default on 12-28,
  then #306.
- Prototypes: 2 of 2 (start no other).
  - [#309](https://github.com/Freddiekinns/chess-opening-explorer/pull/309)
    (idea 34, `?lab=longer`): a short line plays on. Before release: code
    reviewer, cold tester on the rebuild, the Bishop's Opening case, and drop the
    old extension walk in `OpeningDetailPage` once it is switched on.
  - [#306](https://github.com/Freddiekinns/chess-opening-explorer/pull/306)
    (idea 33, `?lab=branch`): the finish offers the opponent's move the line
    doesn't answer. Overlaps #309's finish: merge one into the other first.
- Fix waiting on the owner:
  [#305](https://github.com/Freddiekinns/chess-opening-explorer/pull/305), CI
  green.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft): engine verdicts. Stays draft until a feature uses it (Q6).

## Open with the owner
- Q8: phone test of #309. Default 12-28: release-ready behind the flag.
- Q7: phone test of #306. Default 12-28: the same, after #309.
- Q6: #284 now, or with its first feature. Default 12-28: draft until used.
- Q5: learners' own words. Default 12-28: drop the ask.

## Counters
- Week of 2026-12-21: explore 2, deliver 1.
- Phase 2 nights: 13 of 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 9, tester 4, reviewer 5,
  analytics 6, learner-walk 2+.

## Last result
Night 13 (12-24, explore): spike 36, #309 prototype. Message: https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8016073984
