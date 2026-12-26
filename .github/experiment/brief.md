# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** The play-through is live (#263, #275, #305). Weekly report for
12-21 posted (https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8081005148).
The move explorer (#304) is the owner's, outside the experiment: check its spec
before anything about browsing moves.

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. `test:e2e` can't launch
its browser here; read CI's. Runs can't re-run CI (403). To walk a built copy:
`node src/server.js` in `packages/api`, `npx vite preview --port 3000` in `packages/web`.

## First move (next run: Tuesday 2026-12-29 01:00 UTC, a new week; read `operating.md` in full)

1. Read the owner's answers on #249, #311, #310 and new Decided entries (Monday
   review). Comments with Claude Code's footer are evidence, not decisions.
2. No answer on Q9: do its default. A cold tester on a built copy of #311, any fixes,
   take it out of draft, then the one-line switch PR (`LINE_END_ON`). Then it is the
   item in production build.
3. Q5 and Q6 defaults: drop the ask; #284 stays draft.
4. Start the week's first explore night when #311 is with the owner.

## Phase 2 in flight
- Production build (0 of 1): #311 next.
- Prototypes: 1 of 2.
  - [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311)
    (idea 39, `?lab=lineend`): the end of a line asks where next. Code review, critic's
    re-read and `build:vercel` done. Known: the London ends after one step; 768-wide
    has buttons below the screen (live too); the opening page is at its size limit
    (255.1 kB), so new code there needs a saving first.
- Fix waiting on the owner:
  [#310](https://github.com/Freddiekinns/chess-opening-explorer/pull/310), CI green.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft): engine verdicts. A wider build of it could judge #311's moves in place of
  the three named in `practice-ways-service.js` (spike 37).

## Open with the owner
- Q9: phone test of #311. Default 12-28: release-ready behind the flag.
- Q6: #284 now, or with its first feature. Default 12-28: draft until used.
- Q5: learners' own words. Default 12-28: drop the ask.

## Counters
- Week of 2026-12-21, closed: explore 2, deliver 3. New week: 0, 0.
- Phase 2 nights: 15 of 20. The retrospective (`retro.md`) follows night 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 11, tester 5, reviewer 6,
  analytics 8, learner-walk 4+.

## Last result
Night 15 (12-26, deliver): #311 reviewed and fixed; weekly report.
