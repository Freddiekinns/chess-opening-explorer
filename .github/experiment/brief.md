# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 1: finish the play-through.** Started 2026-12-08. Phase 2
(clean slate) doesn't begin until both phase 1 PRs are ready for the owner.

Placement: **D** (practice on the page's own board). #263
(`feat/exp-play-through-prod`) is the release PR, at `c0b35d7d`, merged with
`main` on 12-09 and conflict-free. Work in the `../rel` worktree pattern:
`git worktree add ../rel origin/feat/exp-play-through-prod`, `npm ci`.

## First move (next run)

1. Read #263's check runs on its head (REST) if it moved; green at `c0b35d7d`.
2. Read #249 for the owner's answer to question 1 (the default side).
3. Open the switch PR: branch `feat/exp-play-through-switch` off #263's head,
   one line making `labPlayThrough` true, draft, base #263's branch. Say it
   must be retargeted to `main` after #263 merges.
4. Then the cold tester's leftovers below, smallest first.

## Production-ready checklist (charter, phase 1)

- [x] CI green on `c0b35d7d` (12-09): Build, Test E2E, Frontend, Backend,
      Type Check, Lint, Audit, Coverage; local verifier green too
- [x] Code review: one Important (the side rule) dropped, nits fixed (12-09)
- [x] Learner walk at 375×667, 390×844, 768, 1280×800: nothing off screen,
      no dead end (Najdorf, French Exchange; `skills/learner-walk/`)
- [x] Accessibility: typed moves, focus order, Escape; contrast AA (min 4.56)
- [x] Weight: +0.8 KB page chunk; 7.0 KB lazy chunk with the flag; ≤3.4 KB
      test data per page
- [x] Analytics: `playthrough_step` per step reached, abandon with stage
- [x] Docs: scoped `AGENTS.md` (web, api), `tools/play-through/README.md`;
      memory bank not yet
- [ ] Switch PR (draft)
- [ ] The owner has a release candidate to try on a phone, and a message

## Cold tester leftovers (12-09), not yet done

- The memory step doesn't say you can tap, drag or type a move.
- "Nice work. You learned the line." is a big claim after three moves.
- The level picker sits beside Finish even when no level has a test.
- Reopening after Back forgets "Play as Black".

## Open with the owner

- Question 1: the default side, and rebuilding the surprise files to match.

## Roadmap

- **Doing:** phase 1.
- **Next:** phase 2 from an empty `ideas.md`. Seeds: practice joined to the
  page's plans and continuations (the owner, 12-08); the opening as a tree
  from CC0 games (`round-1/spikes/22`, 26, 27); "how do I beat X"; a re-test
  a few days later.

## Counters

- Week of 2026-12-07: explore 0, deliver 1.
- Phase 2 nights: 0 of 20.
- Capability asks made: 1 (question 1's data run). Tools or skills built: 1
  (`skills/learner-walk/`, used twice on 12-09).

## Last result

2026-12-09: the owner's 12-08 asks built into #263; `main` merged in; review
and cold-test fixes. The 01:00 run was cut off; the owner re-ran it by hand.
