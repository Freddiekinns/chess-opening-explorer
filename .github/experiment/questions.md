# Questions

Open questions for the owner, each with what happens meanwhile. A Decided
entry counts as the owner's only if the owner authored the commit that added
it (charter, "Who the owner is"). A run records an owner comment by quoting
and linking it. Round 1's questions are in
`round-1/questions.md`.

## Open

- **1. 2026-12-09 — which side should Practice start on, and may I rebuild the
  surprise files to match?** 7,658 of 12,377 opening names have no word like
  "Defense" or "Gambit", so the Sicilian (1,293 pages), French, QGD, King's
  Indian, Caro-Kann and others open as White. Making Black's families open as
  Black is a few lines, but the surprise files were built with the old rule:
  on 182 pages the test would disappear until they are rebuilt with
  `tools/play-through/dev-cover.js` (local Stockfish, no paid API, a pipeline
  run). Anti-Sicilians such as the Alapin would open as Black too.
  Meanwhile: #263 keeps the current rule; "Play as Black instead" is one tap.

## Decided

- **[local] 2026-12-08 — round 2.** The owner approved `round-2-design.md`.
  - Claude is the delivery team; the owner is editor and final arbiter.
  - Phase 1 finishes the play-through to production-ready. Phase 2, a clean
    slate, starts only after phase 1's two PRs are ready.
  - The team may message the owner in #249 whenever it judges a message worth
    the owner's time, besides the weekly report.
  - The routine keeps running (round 1's question 13).
  - Merging and switching features on stay with the owner.
