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
2. Analytics: `node .github/experiment/skills/analytics/query.js playthrough`
   for the play-through since 12-15 (1 person on 12-16, too early to read).
3. The week so far: deliver 1 (night 7), explore 1 (night 6). Make one of the
   next nights an explore night.
4. Idea 16 (a traps-at-your-level page) is next, built on #284's file. It needs
   a prototype slot, so first merge `main` into #278 (one conflict in
   `OpeningDetailPage.tsx`, the play-through loader, as #276's was), or kill it.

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
- The 12-11 comment's other items (one level per page) remain data, not the
  owner's word.

## Counters
- Week of 2026-12-14: explore 1, deliver 1.
- Phase 2 nights: 7 of 20.
- Asks: 4. Built: 2 (`skills/learner-walk/`, `tools/engine-verdicts/`).
  Reused: critic 5, tester 2, reviewer 3, analytics 1.

## Last result
2026-12-16 night 7 (deliver): Q4 built as #284 and first shown in #276. The
critic caught a reveal that named only some moves, often leaving out the
learner's pick, and noise from separate searches. Both were fixed with one
MultiPV search per position, and every shown move is ranked.
