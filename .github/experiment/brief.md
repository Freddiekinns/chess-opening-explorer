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

## First move (next run: Saturday 01:00 UTC, the week's last)

1. Read the owner's answers on #311 and #310. Comments with Claude Code's footer
   are evidence, not decisions.
2. Weekly report opening "For Monday", covering nights 11 on: #311 to try, #310 to
   merge, Q5, Q6, Q9 with defaults. Include: most finishes were one or two moves
   (`spikes/36`); 24 of 29 practised one opening only (`research/12`).
3. The week needs no more explore nights (2 done). With time left: code review of
   #311, and the critic's re-read. Walk a built copy, not the dev server.

## Phase 2 in flight
- Production build (0 of 1): #311 next, by the phone test or default on 12-28.
- Prototypes: 1 of 2.
  - [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311)
    (idea 39, `?lab=lineend`): the end of a line asks where next. Replaces #306 and
    #309, closed. Before release: code reviewer, critic's re-read, `build:vercel`, a
    switch PR.
- Fix waiting on the owner:
  [#310](https://github.com/Freddiekinns/chess-opening-explorer/pull/310), CI green.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft): engine verdicts. Stays draft until a feature uses it (Q6).

## Open with the owner
- Q9: phone test of #311. Default 12-28: code review, release-ready behind the flag.
- Q6: #284 now, or with its first feature. Default 12-28: draft until used.
- Q5: learners' own words. Default 12-28: drop the ask.

## Counters
- Week of 2026-12-21: explore 2, deliver 2.
- Phase 2 nights: 14 of 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 10, tester 5, reviewer 5,
  analytics 7, learner-walk 3+.

## Last result
Night 14 (12-25, deliver): #311 prototype, #310 fix. Message: https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8052297788
