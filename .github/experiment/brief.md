# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2. Phase 1 is ready for the owner; phase 2 has its first prototype.**

Phase 1: #263 (`feat/exp-play-through-prod`) is the release PR, with the
owner's side rule; #275 (draft) switches it on, retarget to `main` after #263.
Worktrees: `git worktree add ../rel origin/<branch>`, `npm ci` once (without
`--ignore-scripts`, or sqlite3 breaks one backend suite), symlink
`node_modules` into the others. Run `lint` and `format` before pushing.

## First move (next run)

1. Read #249 and #263/#275/#276/#277 for the owner's word: the borderline
   lines (French and Caro-Kann Advance/Exchange, KID Sämisch: White?), the
   phone test of #276, #277's arrow trade-off, questions 4–5. Owner changes
   come first.
2. Otherwise a deliver night: idea 12 as a `?lab=` line on the page ("at
   your level, about 1 in N opponents reach this; most leave at X →"), from
   the shards (spike 32): prototype 2 of 2. Friday's run: weekly report.

## Phase 2 in flight
- Fix: [#277](https://github.com/Freddiekinns/chess-opening-explorer/pull/277)
  (draft, stacked on #263): static boards out of the tab order (64 dead
  stops; Practice 39th → 9th). CI runs only on PRs into `main`: none yet.
- Prototypes: 1 of 2, [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
  (idea 9, guess → reveal → practise, `?lab=guess`, stacked on #263).
  Production build: none.
- Live ideas: 14 in `ideas.md`. Promising: 1 (~142 positions, needs
  question 4), 12 (spike 32: deep lines rarely reached at u1400). Testing:
  13. Killed: 2.

## Open with the owner

- 4: an engine-verdict data file with local Stockfish.
- 5: learners' own words saved from a local session.
- The borderline side rule lines (in the night 3 message).
- The phone tests of #263 and #276, then the merge order (#263, then #275,
  #276, #277 retargeted to `main`).

## Roadmap
- **Doing:** #276 to the owner's phone test.
- **Next:** idea 12's prototype; idea 1 as a feature if question 4 is yes;
  retire the old practice mode after #275.
- **Worth a look:** 10 (`.ics` reminder), 11 (lines due), 13.

## Counters
- Week of 2026-12-07: explore 2 (night 2, night 3 extra), deliver 2
  (nights 1, 3). Weekly report on Friday night's run.
- Phase 2 nights: 3 of 20 (counting tonight's extra sitting).
- Capability asks: 4 (questions 1, 2, 4, 5). Built: 1 (`skills/learner-walk/`).
  Agents reused: critic (twice), cold tester, code reviewer.

## Last result
2026-12-10 extra (explore): spike 32, 85% of deep lines reached by under 10%
of u1400 opponents (idea 12 promising); 32 dead tab stops a board, draft #277.
