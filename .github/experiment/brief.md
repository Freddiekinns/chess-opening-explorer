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

1. Read #249, #276, #277, #278, #284 and #285 for the owner's word: the
   report's asks (#276 phone test, #284 now or later) and night 10's message.
   Owner changes come first.
2. If #285 is merged: merge `main` into #284; take it out of draft once CI is
   green.
3. If the owner passed #276: it becomes the build; kill or park #278.
4. Explore: idea 25 (end screen + idea 10's `.ics` reminder).

## Phase 2 in flight
- Production build (0 of 1): none.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft, base `main`): engine verdicts, 699 positions, 89 KB. Code review
  clean; nits fixed `b7d98392`. CI: only the flaky test (#285) failed.
  After #285 merges: merge `main`, then leave draft. Root `AGENTS.md` "four data pipelines" is
  the owner's line to change.
- Prototypes: 2 of 2 (full).
  - [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
    (idea 9, `?lab=guess`): contains #284; up to date with `main`.
  - [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)
    (idea 12, `?lab=depth`): merged `main` 12-18, CI green.
- Ready for the owner, CI green:
  [#277](https://github.com/Freddiekinns/chess-opening-explorer/pull/277)
  (static boards out of the tab order; up to date 12-19) and
  [#285](https://github.com/Freddiekinns/chess-opening-explorer/pull/285)
  (flaky play-through test, test only).

## Open with the owner
- A phone test of #276 on the Scotch. Meanwhile no new build.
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
2026-12-19 night 10 (deliver): #285 fixes the flaky test (4 of 4 failures
before, 7 of 7 passes after). #277 is up to date and out of draft: 9 Tab
presses to Practice instead of 41. Both green; owner told in #249.
