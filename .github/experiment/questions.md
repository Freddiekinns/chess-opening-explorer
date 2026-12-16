# Questions

Open questions for the owner, each with what happens meanwhile. A Decided
entry counts as the owner's only if the owner authored the commit that added
it (charter, "Who the owner is"). A run records an owner comment by quoting
and linking it. Round 1's questions are in
`round-1/questions.md`.

## Open

- **5. 2026-12-09 — learners' own words from a local session.** Reddit, the
  Lichess forum and Chess.com refuse the cloud (`research/08`). Ask: 10–20
  club-player threads saved into `research/`. Meanwhile: the Hacker News
  quotes are weighed as thin.

## Decided

- **2026-12-15 — question 4, engine verdicts (recorded by a run).** The owner,
  [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7752093707):
  "And yes my response to question 4. If local stockfish doesn't impact
  performance then we can try it." The comment is the authority. Read as: the
  engine runs offline only and the site serves a small committed file per
  page. Built night 7 as #284. The same comment says phase 1 is merged and on,
  and Watch stays.

- **[local] 2026-12-15 — production analytics for the runs.** The owner asked
  for the nightly runs to have read-only access to PostHog. How to use it, and
  what must never be published: `skills/analytics/SKILL.md`.

- **2026-12-09 — questions 2 and 3, and the Alapin (recorded by a run).** The
  owner, [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7568851330):
  "Alapin is clearly an opening for white. We need to be somewhat sensible. We
  may need a slightly better rubric in that case. Questions yes and yes." The
  comment is the authority. Read as: 2, rebuild the surprise files (done on
  #263, night 3); 3, a hand start of the routine counts as the ask for an extra
  run. The rubric: White's own systems against a Black defence open as White
  (#263, night 3).

- **2026-12-09 — question 1, the default side (recorded by a run).** The
  owner, [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7560464895):
  "I think having a rough and easy rubric for which side the practice should
  be on is good. Nothing complex. And make it very simple to swap it for the
  user to switch. It doesn't have to be perfect. Just for the really obvious
  ones." The comment is the authority. Done in #263 (`33eaf8bf`); the
  rebuild is question 2.

- **[local] 2026-12-08 — round 2.** The owner approved `round-2-design.md`.
  - Claude is the delivery team; the owner is editor and final arbiter.
  - Phase 1 finishes the play-through to production-ready. Phase 2, a clean
    slate, starts only after phase 1's two PRs are ready.
  - The team may message the owner in #249 whenever it judges a message worth
    the owner's time, besides the weekly report.
  - The routine keeps running (round 1's question 13).
  - Merging and switching features on stay with the owner.
