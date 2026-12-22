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

## First move (next run: Wednesday 01:00 UTC; deliver)

1. Merge `main` into #284; take it out of draft once CI is green (unless the
   owner answers Q6 otherwise).
2. The owner's three directions stay the explore focus (Decided 12-21).
   Night 11 (`research/11`, spike 34): 12 of 48 phone visitors leave within
   15 s having seen half the page; videos reach 15 of 108 phone visitors. A
   glance strip fits above the board but failed the critic's "so what".
   Next explore: give it something the page lacks (idea 27), test doors
   alone (28), or the finish (30).
3. Friday: weekly report opening "For Monday", with night 11's findings.

## Phase 2 in flight
- Production build (0 of 1): none.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft, base `main`): engine verdicts, 699 positions, 89 KB. Code review
  clean; nits fixed `b7d98392`. The flaky test is fixed on `main`: merge
  `main`, then leave draft. Root `AGENTS.md` "four data pipelines" is
  the owner's line to change.
- Prototypes: 1 of 2. #276 closed night 11 (owner killed it 12-21).
  - [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)
    (idea 12, `?lab=depth`): merged `main` 12-18, CI green.

## Open with the owner
- Q6: #284 as data now, or with its first feature. Default by 12-28: draft
  until a feature uses it.
- Q5: learners' own words (Reddit, Lichess forum and Chess.com refuse the
  cloud). Default by 12-28: drop the ask.

## Counters
- Week of 2026-12-21: explore 1, deliver 0.
- Phase 2 nights: 11 of 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 7, tester 2, reviewer 4,
  analytics 4.

## Last result
Night 11 (12-22, explore): `research/11` and spike 34. 1 in 4 phone visitors
leave fast; the glance strip fits but says nothing new (critic). Ideas 27–32.
#276 closed. No message to the owner.
