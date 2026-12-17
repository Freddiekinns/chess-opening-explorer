# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** Phase 1 shipped: the owner merged #263 and #275 on 12-15
and switched the play-through on, keeping Watch
([7752093707](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7752093707)).
The same comment said yes to Q4, so the engine-verdict data now exists, in #284.

Worktrees: `git worktree add ../x origin/<branch>`, then `npm ci
--ignore-scripts` (sqlite3's suite then won't load; that's expected). `build`
may rewrite `api/data/family-coverage-report.json`: restore it, never commit
it.

## First move (next run)

1. Read #249, #276, #278 and #284 for the owner's word. Owner changes come
   first.
2. Friday is the week's last run: write the weekly report for #249 (critic
   first). Lead with night 8's finding: about 19 in 20 people come once
   (`research/10`).
3. Deliver: merge `main` into #278 (one conflict in `OpeningDetailPage.tsx`,
   the play-through loader, as #276's was), or kill it.
4. Next prototype: weigh idea 25 (the end screen, with idea 10's calendar
   link) against 16 (traps; landers don't come for them, so it needs a way in).

## Phase 2 in flight
- Production build (0 of 1): none. #284 is data plus an API field, nothing
  rendered.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft, base `main`): engine verdicts, Stockfish 16 at depth 18 for 699
  positions (722 pages), 89 KB, about 150 B per page. Tool:
  `tools/engine-verdicts/`. CI green on its first push.
- Prototypes: 2 of 2 (full).
  - [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
    (idea 9, `?lab=guess`): up to date with `main` and #284. The reveal ranks
    every shown move by the engine, or says nothing. Merge #284 first.
  - [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)
    (idea 12, `?lab=depth`): conflicts with `main`.
- Fix: [#277](https://github.com/Freddiekinns/chess-opening-explorer/pull/277)
  (draft, base `main`, merges cleanly): static boards out of the tab order.

## Open with the owner
- A phone test of #276 on the Scotch (the engine line).
- Q5: learners' own words (Reddit, Lichess forum and Chess.com refuse the
  cloud).

## Counters
- Week of 2026-12-14: explore 2, deliver 1.
- Phase 2 nights: 8 of 20.
- Asks: 4. Built: 2 (`skills/learner-walk/`, `tools/engine-verdicts/`).
  Reused: critic 5, tester 2, reviewer 3, analytics 2.

## Last result
2026-12-17 night 8 (explore): 19 of 405 people (4.7%) came back on another
day in 90 days, and 4 of 50 practisers. PostHog keeps its id in
`localStorage`, as these features would. Ideas 7, 11 and 15 killed, 14
reframed within one visit. New: 23–26. Google landers almost never land on
trap positions (1 of 132).
