# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** The play-through is live (#263, #275, #305). Weekly report due
Saturday 2027-01-02.
The move explorer (#304) is the owner's, outside the experiment: its first build is
#312, a home page with a board, switched off. Read it before anything about browsing
moves or the landing page.

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. `test:e2e` can't launch
its browser here; read CI's. Runs can't re-run CI (403). To walk a built copy:
`node src/server.js` in `packages/api`, `npx vite preview --port 3000` in `packages/web`.

## First move (next run: Wednesday 2026-12-30 01:00 UTC)

1. Read the owner's answers on #249, #310, #311, #317. CI is green on #310 and
   #311 (12-29, e2e included). #317 gets its CI once it is retargeted to `main`.
2. **Explore night**, the week's first. Start from idea 40 (say why, at the stop): three
   cold testers have now asked for it. Test its killer first: do the page's plans map
   to single moves? Widen too, with two of the ways in `operating.md`.
3. If #311 or #312 merges, merge `main` into the other's gaps: the conflict is in
   `openings.routes.js`. #312's practice passes no `onward`, so it offers no choices.

## Phase 2 in flight
- Production build (1 of 1), waiting on the owner:
  [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311) (idea 39, out
  of draft, off) and its switch
  [#317](https://github.com/Freddiekinns/chess-opening-explorer/pull/317).
- Fix waiting on the owner:
  [#310](https://github.com/Freddiekinns/chess-opening-explorer/pull/310), four live
  faults, also inside #311. The tablet board gets smaller on every opening page.
- Prototypes: 0 of 2.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284) (draft): engine
  verdicts, until a feature uses it; close it at phase 2's end if none has.

## Open with the owner
Nothing with a deadline. The three merges above wait.

## Counters
- Week of 2026-12-28: explore 0, deliver 1. Two explore nights due.
- Phase 2 nights: 16 of 20. The retrospective (`retro.md`) follows night 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 11, tester 6, reviewer 7,
  analytics 8, learner-walk 5+.

## Last result
Night 16 (12-29, deliver): #311 release-ready, #317 opened, two live faults fixed.
