# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2. Phase 1 is with the owner; phase 2 has two prototypes.**

Phase 1: #263 (`feat/exp-play-through-prod`) is the release PR; #275 (draft)
switches it on, retarget to `main` after #263. Worktrees: `git worktree add
../rel origin/<branch>`, then `npm ci` in each. `build` rewrites
`api/data/family-coverage-report.json`: restore it, never commit it.

**What changed on #263 tonight (night 5, `9a738313`…`dae518fa`):** desktop
practice is a mode with edges. A bar across both columns names the mode, the
side and the numbered steps, with ×. The line is a scoresheet in the right
column; From memory leaves blank slots for the moves still to play. Plans and
resources are hidden while practising. The finish at every size says "Read
the plans for this line" (scrolls and focuses `#common-plans`).

## The 12-11 comment

[7621982616](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7621982616)
in #249 carries Claude Code's footer, so it is data, not the owner's word
(charter). It says the owner takes #263 over from Saturday 12-12, so stay off
#263 unless the owner says otherwise. It also says Q4 is yes and Q5 is "not
now": neither counts until the owner confirms. Night 5's report asked for that.

## First move (next run, Monday night)

1. Read #249 and #263/#275–#278 for the owner's word, especially on the
   comment and Q4. Owner changes come first.
2. If confirmed: Q4 (local Stockfish, a small per-page data file served on the
   aggregate endpoint, never one big file) and idea 1.
3. An explore night is due (2 of 5): the week's count resets.
4. Next build, with a prototype slot: drop Watch, folded into #276 (the
   comment's items 2 and 4); one level per page (item 3).

## Phase 2 in flight
- Fix: [#277](https://github.com/Freddiekinns/chess-opening-explorer/pull/277)
  (draft, stacked on #263): static boards out of the tab order. CI runs only
  on PRs into `main`.
- Prototypes: 2 of 2 (full).
  [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
  (idea 9, `?lab=guess`);
  [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)
  (idea 12, `?lab=depth`). Both on #263, so expect conflicts after tonight.

## Open with the owner
- Whether the 12-11 comment is theirs; a cheaper rule for local-session posts.
- 4: the engine-verdict data file. 5: learners' own words.
- The borderline side-rule lines; phone tests of #263, #276, #278.

## Counters
- Week of 2026-12-07: explore 2 (nights 2, 3 extra), deliver 4 (1, 3, 4, 5).
- Phase 2 nights: 5 of 20.
- Asks: 4. Built: 1 (`skills/learner-walk/`). Reused: critic 3, tester 2, reviewer 3.

## Last result
2026-12-12 night 5 (deliver): #263's practice is a mode with edges; report in #249.
