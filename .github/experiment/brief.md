# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 1: finish the play-through.** Started 2026-12-08. Phase 2
(clean slate) doesn't begin until both phase 1 PRs are ready for the owner.

Placement: **D** (practice on the page's own board). #263
(`feat/exp-play-through-prod`) is the release PR, at `33eaf8bf`. The switch
PR is #275 (`feat/exp-play-through-switch`, draft, base #263's branch: retarget
to `main` after #263 merges). Work in the `../rel` worktree pattern:
`git worktree add ../rel origin/feat/exp-play-through-prod`, `npm ci`.
`main` is a googleapis bump ahead; merging it touches the lockfile: leave it.

## First move (next run)

1. Read #263's and #275's check runs (REST), and #249 and both PRs for the
   owner's word: questions 2–3, the phone test, anything to change.
2. If the owner asked for changes, they come first.
3. Otherwise phase 1 waits on the owner (merge, switch): start phase 2
   from an empty `ideas.md` on an explore night.

## Production-ready checklist (charter, phase 1)

All eight met by 12-09: CI and local checks green; code review; learner walk
at four sizes; accessibility (AA, min 4.56); weight (+0.8 KB page, 7.0 KB lazy
chunk); analytics; docs (memory bank waits for the switch); switch PR #275.
Since then: question 1's side rubric (12-09).

## Open with the owner

- Question 2: rebuild the surprise files for the new side rule (131 pages
  lose their test as Black until then).
- Question 3: does a hand run count as asking for an extra run?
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
- Capability asks made: 2 (question 1's data run, now question 2's rebuild). Tools or skills built: 1
  (`skills/learner-walk/`, used twice on 12-09).

## Last result

2026-12-09, third sitting: question 1 answered by the owner. A name with no
telling word now takes its family's side, so 4,799 pages (the Sicilian, the
King's Indian…) open as Black (#263, `33eaf8bf`). Owner told in #249.
