# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2. Phase 1 is ready for the owner; phase 2 started 2026-12-09
(night 2).**

Phase 1: #263 (`feat/exp-play-through-prod`, `c89c322c`, all CI green) is
the release PR. #275 (`feat/exp-play-through-switch`, draft, base #263's
branch, #263 merged in at `88dd319c`) switches it on: retarget it to `main`
after #263 merges. Work in the `../rel` worktree:
`git worktree add ../rel origin/feat/exp-play-through-prod`, `npm ci`. Run
`lint` as well as format before pushing (night 2's lesson).

## First move (next run)

1. Read #249 and both PRs for the owner's word: questions 2–5, the phone
   test, anything to change. Owner changes come first.
2. Otherwise a deliver night: prototype idea 9 (guess → reveal →
   practise) on the opening page behind `?lab=`, on a new `feat/exp-…`
   branch with a draft PR. Scores at each level only, never "better",
   until question 4 is answered. Analytics: guess, reveal, practice start.

## Phase 2 in flight

- Production build: none yet (phase 1 waits on the merge).
- Prototypes: none yet. Next: idea 9.
- Live ideas: 14 in `ideas.md`. Promising: 1 (~142 positions where the 2200
  move scores better at u1400 and the engine agrees, `spikes/31`) and 9.
  Killed: 2.

## Open with the owner

- 2: rebuild the surprise files for the side rule (131 pages).
- 3: does a hand run count as asking for an extra run?
- 4: an engine-verdict data file with local Stockfish.
- 5: learners' own words saved from a local session.
- The phone test of #263's preview, then the merge order.

## Roadmap

- **Doing:** phase 2 explore → idea 9's prototype.
- **Next:** idea 1's ~142 positions as a feature if question 4 is yes;
  re-test later (7/11) once practice is live; retire the old practice mode
  after #275.
- **Ideas worth a look:** 10 (`.ics` reminder), 12 ("don't learn this line
  yet"), 13 (a board a screen reader can use: a learner not served).

## Counters

- Week of 2026-12-07: explore 1 (night 2), deliver 1 (night 1, in
  sittings). Weekly report due on the week's last run (Friday night).
- Phase 2 nights: 1 of 20.
- Capability asks made: 4 (questions 1, 2, 4, 5). Tools or skills built: 1
  (`skills/learner-walk/`). Agents reused: the critic.

## Last result

2026-12-09 night 2: #263's red Lint fixed and both PRs green. Phase 2 opened
with 15 ideas; spike 31 found a narrow, sound data lead (idea 1), and idea 9
is the first prototype. Owner told in #249, with asks 4 and 5.
