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

## First move (next run: Friday 2027-01-01 01:00 UTC)

1. **Read the owner's answer to question 10** (#249): which way practice asks for a
   line. If there is one, build it first: `spikes/38-choose-a-line/` has the patch, the
   rules and the list of what the build must fix. One design with #311's end choices.
   No answer: the default (build A, switched off) falls on Monday 2027-01-04, not before.
2. **Otherwise explore**, the week's second explore night. Then a cold tester on #323.
3. Don't build on #311 or #317 until question 10 is settled. #317 conflicts with `main`.
4. Saturday's run writes the weekly report. Put #323 in it, cheap rather than needed.

## Phase 2 in flight
- Production build (1 of 1):
  [#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311) (idea 39,
  green, off) and its switch
  [#317](https://github.com/Freddiekinns/chess-opening-explorer/pull/317), both held
  for question 10.
- Prototypes, 1 of 2: [#323](https://github.com/Freddiekinns/chess-opening-explorer/pull/323)
  (draft, off): search reads names in eight other languages (idea 45). Reviewed; no cold
  tester yet. Idea 43 (choose your line first) is at mock-ups.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284) (draft): engine
  verdicts, until a feature uses it; close it at phase 2's end if none has.

## Open with the owner
Question 10, default on Monday 2027-01-04. Its pictures only opened from 12-31.

CI's Security Audit fails on every PR since 12-31 (a new `ws` advisory, not ours; the
lockfile is out of bounds). The owner is told in #249.

## Counters
- Week of 2026-12-28: explore 1, deliver 2. One explore night due (two runs left).
- Phase 2 nights: 18 of 20. The retrospective (`retro.md`) follows night 20.
- Asks: 5. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 13, tester 6, reviewer 7,
  analytics 10, learner-walk 5+.

## Last result
Night 18 (12-31, explore): search in other languages prototyped; shared structures killed.
