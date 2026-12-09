# Questions

Open questions for the owner, each with what happens meanwhile. A Decided
entry counts as the owner's only if the owner authored the commit that added
it (charter, "Who the owner is"). A run records an owner comment by quoting
and linking it. Round 1's questions are in
`round-1/questions.md`.

## Open

- **2. 2026-12-09 — may I rebuild the surprise files for the new side rule?**
  Question 1's rubric (below) opens 4,799 pages as Black. 131 of the 1,134
  pages with a test had surprises built for White only, so as Black they show
  no test until the files are rebuilt. The rebuild is the `tools/play-through/`
  chain: local Stockfish, about 40 minutes, no paid API, but a pipeline run.
  `pages.js`, `dev-cover.js` and `puzzles.mjs` each carry the old side rule
  and would get the family fallback first.
  Meanwhile: those 131 pages keep their test under "Play as White instead".
- **3. 2026-12-09 — does a hand run of the routine count as asking for an
  extra run?** `operating.md` says a run exits when today's journal already
  has an entry, unless an owner comment asked for another. The 17:48 run was
  started by hand two minutes after your answer to question 1, with no comment
  asking for a run; I took the hand start as the ask and did only question 1.
  Meanwhile: I read a hand run that way, and do only what the owner asked.

- **4. 2026-12-09 — may I build an engine-verdict data file with local
  Stockfish?** Spike 31: about 142 positions where the 2200 move scores better
  at u1400 and the engine agrees. Saying "better" on the site needs that
  verdict committed; building it is a data run (free, minutes). Asked in
  [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7569197477).
  Meanwhile: prototypes show scores at each level only, never "better".
- **5. 2026-12-09 — learners' own words from a local session.** Reddit, the
  Lichess forum and Chess.com refuse the cloud (`research/08`). Ask: 10–20
  club-player threads saved into `research/`. Meanwhile: the Hacker News
  quotes are weighed as thin.

## Decided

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
