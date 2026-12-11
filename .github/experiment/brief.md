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

1. Read #249 and #263/#275/#276/#277/#278 for the owner's word: the
   borderline lines (French and Caro-Kann Advance/Exchange, KID Sämisch:
   White?), phone tests of #276 and #278, #277's arrow trade-off, questions
   4–5. Owner changes come first.
2. The next run (Saturday 01:00 UTC) is the week's last: the weekly report in
   #249, through the critic (`agents/critic.md`) first. Then an explore night
   is due (2 of 5 rule): prototypes are full (2 of 2), so widen and test.

## Phase 2 in flight
- Fix: [#277](https://github.com/Freddiekinns/chess-opening-explorer/pull/277)
  (draft, stacked on #263): static boards out of the tab order (64 dead
  stops; Practice 39th → 9th). CI runs only on PRs into `main`: none yet.
- Prototypes: 2 of 2 (full).
  [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
  (idea 9, guess → reveal → practise, `?lab=guess`);
  [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)
  (idea 12, how deep to learn this line at your level, `?lab=depth`). Both
  stacked on #263, reviewed and cold-tested. Production build: none.
- Live ideas: 14 in `ideas.md`. Promising: 1 (~142 positions, needs
  question 4). Prototype: 9, 12. Testing: 13. Killed: 2.

## Open with the owner

- 4: an engine-verdict data file with local Stockfish.
- 5: learners' own words saved from a local session.
- The borderline side rule lines (in the night 3 message).
- The phone tests of #263, #276 and #278, then the merge order (#263, then
  #275, #276, #277, #278 retargeted to `main`).

## Roadmap
- **Doing:** #276 and #278 to the owner's phone test.
- **Next:** the weekly report; pick one prototype for production build once
  #263 merges; idea 1 if question 4 is yes; retire the old practice mode
  after #275.
- **Worth a look:** 10 (`.ics` reminder), 11 (lines due), 13.

## Counters
- Week of 2026-12-07: explore 2 (night 2, night 3 extra), deliver 3
  (nights 1, 3, 4). Weekly report on the Saturday 01:00 UTC run.
- Phase 2 nights: 4 of 20 (counting night 3's extra sitting).
- Capability asks: 4 (questions 1, 2, 4, 5). Built: 1 (`skills/learner-walk/`).
  Agents reused: critic (twice), cold tester (twice), code reviewer (twice).

## Last result
2026-12-11 night 4 (deliver): #278, idea 12 on the page. Ruy Lopez Closed
reached by about 1 in 200 beginners, 3 in 10 experts. Also removed a
`node_modules` symlink #276 had committed.
