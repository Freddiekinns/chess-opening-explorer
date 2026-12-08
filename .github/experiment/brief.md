# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 1: finish the play-through.** Started 2026-12-08. Phase 2
(clean slate) doesn't begin until both phase 1 PRs are ready for the owner.

Placement: **D** (practice on the page's own board), the team's call
(`gates/gate-c-flow.md`). The owner can veto it until the release PR merges.

## First move (night 1 of round 2)

1. Fast-forward #263's branch `feat/exp-play-through-prod` to
   `feat/exp-pt-in-page`. That is a push, not a force-push, and #263 becomes
   the release PR. If it isn't a fast-forward, merge, don't rebase.
   Night 1 may use three Vercel builds (this push and two state pushes).
2. Tell the owner in #249, in two or three lines: round 2 started, D chosen
   and why, how to veto, and the target for the release candidate.
3. Work through the checklist below.

## Production-ready checklist (charter, phase 1)

- [ ] `format:check`, `test:all`, `build`, `build:vercel` green; `test:e2e`
      green in CI's `test-e2e` job (read its check run via REST; don't
      download Playwright's browser)
- [ ] Code review clean (`superpowers:requesting-code-review`, `REVIEW.md`)
- [ ] Cold tester's walk at 375×667, 390×844, 768 and 1280×800: nothing off
      screen, no dead end (write `skills/learner-walk/` here)
- [ ] Accessibility: keyboard use, focus order, contrast against the design
      system
- [ ] Weight: the JS and data the feature adds per page load, measured
- [ ] Analytics: an event for each step, so we can see where a learner stops
      (`practice_abandon` misses most exits; `research/06`). Read
      `packages/web/AGENTS.md` before touching `trackEvent`
- [ ] Docs in the same PR: scoped `AGENTS.md`, `.github/memory-bank/`
- [ ] Switch PR: a one-line change to the flag's default, as a draft
- [ ] The owner has a release candidate to try on a phone, and a message
      saying what to look at

## Roadmap

- **Doing:** phase 1.
- **Next:** phase 2 starts from an empty `ideas.md`.
- **Round 1 leftovers, as phase 2 seeds, not owner questions:**
  - the opening as a tree, filled from CC0 games (`round-1/spikes/22`, 26,
    27);
  - "how do I beat X" (killed once, in `round-1/spikes/24`);
  - a re-test a few days later (round 1's question 16, against the
    2026-11-10 "no trainer" decision).

## Counters

- Week of 2026-12-07: explore 0, deliver 0.
- Phase 2 nights: 0 of 20.
- Capability asks made: 0. Tools or skills built: 0.

## Last result

2026-12-08, local session: round 2 approved, round 1 archived, PostHog read
(`research/06`). `feat/exp-pt-in-page` was merged with `main` on 12-08 and
passes its checks (`round-1/spikes/30-merge-main`).
