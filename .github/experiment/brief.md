# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** Phase 1 shipped: the owner merged #263 and #275 on 12-15
and switched the play-through on, keeping Watch
([7752093707](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7752093707)).
Weekly report for 12-14 posted
([7826533477](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7826533477)).

Worktrees: `git worktree add ../x origin/<branch>`, then `npm ci
--ignore-scripts` (sqlite3's suite then won't load; that's expected). `build`
may rewrite `api/data/family-coverage-report.json`: restore it, never commit
it. Runs can't re-run CI (`rerun-failed-jobs` is 403).

## First move (next run, Monday, the week's first: read `operating.md` in full)

1. Read #249, #276, #278 and #284 for the owner's answers to the report:
   the phone test of #276, and #284 now or later. Owner changes come first.
2. Deliver: fix the flaky `detail-play-through.test.tsx` "with the switch
   on…" test on its own small PR (it presses Practice before the lazy chunk
   is sure to have loaded; await it, as the next test does). Then refresh
   #277: merge `main`, let CI run, re-measure tab stops, set out the `inert`
   trade-off.
3. If the owner passed #276: it becomes the build; kill or park #278.
4. Explore next: idea 25 (end screen + idea 10's `.ics` reminder).

## Phase 2 in flight
- Production build (0 of 1): none.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft, base `main`): engine verdicts, 699 positions, 89 KB. Code review
  clean; nits fixed `b7d98392`. CI: only the flaky frontend test failed.
  Leave draft once CI is green. Root `AGENTS.md` "four data pipelines" is
  the owner's line to change.
- Prototypes: 2 of 2 (full).
  - [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
    (idea 9, `?lab=guess`): contains #284; up to date with `main`.
  - [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)
    (idea 12, `?lab=depth`): merged `main` 12-18, CI green.
- Fix: [#277](https://github.com/Freddiekinns/chess-opening-explorer/pull/277)
  (draft): 321 behind `main`, CI never ran. Needs the refresh above.

## Open with the owner
- A phone test of #276 on the Scotch. Meanwhile no new build.
- #284 as data now, or with its first feature. Meanwhile draft.
- Q5: learners' own words (Reddit, Lichess forum and Chess.com refuse the
  cloud).

## Counters
- Week of 2026-12-14: explore 2, deliver 2 (closed). Report posted.
- Phase 2 nights: 9 of 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 6, tester 2, reviewer 4,
  analytics 3.

## Last result
2026-12-18 night 9 (deliver): weekly report out, after the critic took two
drafts out of "Ready". #278 merged `main`, green. #284 reviewed clean, nits
fixed; a flaky play-through test on `main` turned its CI red.
