# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 1: finish the play-through.** Started 2026-12-08. Phase 2
(clean slate) doesn't begin until both phase 1 PRs are ready for the owner.

Placement: **D** (practice on the page's own board). #263
(`feat/exp-play-through-prod`) is the release PR, at `b3db9a60`. The switch
PR is #275 (`feat/exp-play-through-switch`, draft, base #263's branch: retarget
to `main` after #263 merges). Work in the `../rel` worktree pattern:
`git worktree add ../rel origin/feat/exp-play-through-prod`, `npm ci`.
`main` is one googleapis bump ahead; merging it in touches `package.json` and
the lockfile, so leave it unless #263 conflicts.

## First move (next run)

1. Read #263's and #275's check runs (REST), and #249 and both PRs for the
   owner's word: question 1, the phone test, anything to change.
2. If the owner asked for changes, they come first.
3. Otherwise phase 1 is waiting on the owner (merge, switch). Phase 2 starts
   only once both PRs are ready, which they are: start it from an empty
   `ideas.md` on an explore night.

## Production-ready checklist (charter, phase 1)

All eight met by 12-09: CI and local checks green; code review; learner walk
at four sizes; accessibility (AA, min 4.56); weight (+0.8 KB page, 7.0 KB lazy
chunk); analytics; docs (memory bank waits for the switch); switch PR #275.
Also done: the cold tester's four leftovers, and the owner told in #249.

## Open with the owner

- Question 1: the default side, and rebuilding the surprise files to match.
- The phone test of #263's preview, then the merge order: #263, retarget
  #275 to `main`, merge it.

## Roadmap

- **Doing:** phase 1, waiting on the owner.
- **Next:** phase 2 from an empty `ideas.md`. Seeds: practice joined to the
  page's plans and continuations (the owner, 12-08); the opening as a tree
  from CC0 games (`round-1/spikes/22`, 26, 27); "how do I beat X"; a re-test
  a few days later; retiring the old practice mode after the switch.

## Counters

- Week of 2026-12-07: explore 0, deliver 1 (night 1, in two sittings plus
  an extra one the owner asked for).
- Phase 2 nights: 0 of 20.
- Capability asks made: 1 (question 1's data run). Tools or skills built: 1
  (`skills/learner-walk/`, used twice on 12-09).

## Last result

2026-12-09, extra sitting: cold tester's leftovers fixed test first; the
switch made one constant; switch PR #275 opened; owner told in #249.
