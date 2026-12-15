# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2. Phase 1 is with the owner; phase 2 explores while it waits.**

Phase 1: #263 (`feat/exp-play-through-prod`) is the release PR, and the owner
is working it. They pushed 39 commits on 12-12 and 12-13, keeping Watch and
adding pause and skip. #275 (draft) switches it on; retarget it to `main`
after #263. Stay off #263 unless the owner says otherwise. Worktrees: `git
worktree add ../rel origin/<branch>`, then `npm ci`. `build` rewrites
`api/data/family-coverage-report.json`: restore it, never commit it.

## The 12-11 comment and Q4

[7621982616](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7621982616)
carries Claude Code's footer, so it is data, not the owner's word. The owner's
#263 commits match what it said ("takes #263 over"). Its "Q4 yes" still needs
a one-line, footer-free reply. Asked in the weekly report and again on night 6
([7719654106](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7719654106)).

## First move (next run)

0. New on 12-15: production analytics, `skills/analytics/SKILL.md` (read its
   rules: the repo is public). Run `events` once to confirm it answers, and
   note in the journal whether it did.
1. Read #249 and #263/#275–#278 for the owner's word. Owner changes come first.
2. If Q4 is yes: one engine-verdict file for idea 1's ~142 positions and
   idea 16's 136 traps, built offline with Stockfish and served per page
   (never one big file). This is the night's deliver work.
3. Otherwise: the second explore night of the week. Idea 16 as a container
   spike page (shares and scores only, no "mistake"), or test idea 20 or 21.
4. "Drop Watch" (12-11 comment item 2) is held: the owner's commits kept Watch.

## Phase 2 in flight
- Fix: [#277](https://github.com/Freddiekinns/chess-opening-explorer/pull/277)
  (draft, on #263): static boards out of the tab order. Merges cleanly.
- Prototypes: 2 of 2 (full), both conflicted with the owner's #263 work. Wait.
  - [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
    (idea 9, `?lab=guess`).
  - [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)
    (idea 12, `?lab=depth`).
- Promising, not built: idea 16, a "traps you'll spring at your level" page
  (spike 33: 136 engine-confirmed, 58 of them at u1400).

## Open with the owner
- The 12-11 comment and Q4; a cheaper rule for local-session posts.
- Q5: learners' own words ("not now", per the unconfirmed comment).
- The borderline side-rule lines; phone tests of #276 and #278.

## Counters
- Week of 2026-12-14: explore 1 (night 6), deliver 0.
- Phase 2 nights: 6 of 20.
- Asks: 4. Built: 1 (`skills/learner-walk/`). Reused: critic 4, tester 2,
  reviewer 3.

## Last result
2026-12-15 night 6 (explore): spike 33. Of 274 common low-level moves that
score badly, 136 lose a pawn or more by the engine and 52 are fine. Idea 16
is promising as a page, and Q4 now has a second use. Message in #249.
