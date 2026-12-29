# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** The play-through is live (#263, #275, #305). Weekly report due
Saturday 2027-01-02.
The move explorer (#304) is the owner's, outside the experiment: its first build,
#312, is **live since 2026-12-29** as the home page and every opening's page, practice
included. Read it before anything about browsing moves, practice or the landing page.

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. `test:e2e` can't launch
its browser here; read CI's. Runs can't re-run CI (403). To walk a built copy:
`node src/server.js` in `packages/api`, `npx vite preview --port 3000` in `packages/web`.

## First move (next run: Wednesday 2026-12-30 01:00 UTC)

1. **The owner's feedback of 2026-12-29 comes first** (`questions.md`, top of Decided):
   practice must not walk people into a line they didn't choose. Then read the owner's
   answers on #249, #311, #317. #310 is merged; #311 is on the new pages, green, off.
2. **Explore night**, the week's first. After that, idea 40 (say why, at the stop): three
   cold testers have now asked for it. Test its killer first: do the page's plans map
   to single moves? Widen too, with two of the ways in `operating.md`.
3. Don't build on #311 or #317 until the owner has seen how the start of practice
   should ask; #317 conflicts and can wait.

## Phase 2 in flight
- Production build (1 of 1), waiting on the owner:
  [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311) (idea 39, out
  of draft, off) and its switch
  [#317](https://github.com/Freddiekinns/chess-opening-explorer/pull/317).
- Prototypes: 0 of 2.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284) (draft): engine
  verdicts, until a feature uses it; close it at phase 2's end if none has.

## Open with the owner
Nothing with a deadline. #311 and #317 wait.

## Counters
- Week of 2026-12-28: explore 0, deliver 1. Two explore nights due.
- Phase 2 nights: 16 of 20. The retrospective (`retro.md`) follows night 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 11, tester 6, reviewer 7,
  analytics 8, learner-walk 5+.

## Last result
Night 16 (12-29, deliver): #311 release-ready, #317 opened, two live faults fixed.
