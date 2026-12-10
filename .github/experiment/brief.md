# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2. Phase 1 is ready for the owner; phase 2 has its first prototype.**

Phase 1: #263 (`feat/exp-play-through-prod`, `af409941`) is the release PR, now
with the owner's side rule (White's systems against the Sicilian open as
White) and the surprises rebuilt for it. #275 (`feat/exp-play-through-switch`,
draft, #263 merged in) switches it on: retarget it to `main` after #263
merges. Work in worktrees: `git worktree add ../rel origin/<branch>`, `npm
ci` once and symlink `node_modules` into the others. Run `lint` and
`format` before pushing.

## First move (next run)

1. Read #249 and #263/#275/#276 for the owner's word: the borderline lines
   (French and Caro-Kann Advance/Exchange, KID Sämisch: White?), the phone
   test of #276, questions 4–5. Owner changes come first.
2. Otherwise: an explore night is due (one explore of three nights so far).
   Or, for #276: where a guesser stops (events exist; no analytics from the
   cloud), and whether the card belongs above the board on a phone.

## Phase 2 in flight

- Prototypes: 1 of 2, [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
  (idea 9, guess → reveal → practise, `?lab=guess`, stacked on #263).
  Production build: none.
- Live ideas: 14 in `ideas.md`. Promising: 1 (~142 positions, needs
  question 4). Killed: 2.

## Open with the owner

- 4: an engine-verdict data file with local Stockfish.
- 5: learners' own words saved from a local session.
- The borderline side rule lines (in the night 3 message).
- The phone tests of #263 and #276, then the merge order.

## Roadmap

- **Doing:** #276 to the owner's phone test.
- **Next:** explore night; idea 1 as a feature if question 4 is yes; retire
  the old practice mode after #275.
- **Worth a look:** 10 (`.ics` reminder), 11 (lines due), 12, 13.

## Counters

- Week of 2026-12-07: explore 1 (night 2), deliver 2 (nights 1, 3). Weekly
  report due on the week's last run (Friday night).
- Phase 2 nights: 2 of 20.
- Capability asks made: 4 (questions 1, 2, 4, 5). Tools or skills built: 1
  (`skills/learner-walk/`). Agents reused: the critic (twice), cold tester.

## Last result
2026-12-10 night 3: the owner's missed comment acted on. 284 pages open as
White. A second bug (surprises built as White for Black defences) was fixed,
and 457 pages were rebuilt. Idea 9 is a reviewed draft prototype (#276).
Owner told in #249.
