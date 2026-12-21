# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** Phase 1 shipped: the owner merged #263 and #275 on 12-15
and switched the play-through on, keeping Watch
([7752093707](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7752093707)).
Weekly report for 12-14 posted
([7826533477](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7826533477)).

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). Restore `api/data/family-coverage-report.json`
if `build` rewrites it. Runs can't re-run CI (403).

## First move (next run: Tuesday 01:00 UTC, the week's first; read `operating.md` in full)

1. Read `questions.md` Decided, 2026-12-21 [local]: the owner killed #276
   (no "so what" after the guess) and set three directions to investigate:
   an at-a-glance view, discoverability (what's found, used, completed,
   sticky; possible landing-page redesign), and better practice.
2. Close or park #276. #277 merged and #285 closed (main had its fix) on
   12-21. Merge `main` into #284; take it out of draft once CI is green.
3. Explore: the owner's three directions come first.
4. New rules from the owner (charter, 12-21): every ask gets a deadline and a
   default, so add them to the two open asks; the weekly report opens with
   "For Monday", the agenda for the owner's Monday review; prototypes pass the
   "so what" check before the owner tests them.

## Phase 2 in flight
- Production build (0 of 1): none.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft, base `main`): engine verdicts, 699 positions, 89 KB. Code review
  clean; nits fixed `b7d98392`. The flaky test is fixed on `main`: merge
  `main`, then leave draft. Root `AGENTS.md` "four data pipelines" is
  the owner's line to change.
- Prototypes: 2 of 2 (full).
  - [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
    (idea 9, `?lab=guess`): killed by the owner 12-21; close or park.
  - [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)
    (idea 12, `?lab=depth`): merged `main` 12-18, CI green.

## Open with the owner
- #284 as data now, or with its first feature. Meanwhile draft.
- Q5: learners' own words (Reddit, Lichess forum and Chess.com refuse the
  cloud).

## Counters
- Week of 2026-12-14: explore 2, deliver 3 (closed). Report posted night 9.
- Phase 2 nights: 10 of 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 6, tester 2, reviewer 4,
  analytics 3.

## Last result
Night 10 (12-19, deliver): #285 fixes the flaky test (failed 4/4 before, passed 7/7
after); #277 out of draft, 9 Tabs to Practice, not 41. Both green; owner told.
