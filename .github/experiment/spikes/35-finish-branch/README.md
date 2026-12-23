# Spike 35 — a door at the finish: the branch your line doesn't meet (2026-12-23)

The play-through's finish offers "the line most players go into from here". On
a page with no named line further on it offers only "Back to the page".

`node branch.js <worktree with npm ci> <landed.txt>` over the 231 distinct
opening pages Google sent people to in 90 days (PostHog; the list is not
committed). The learner's side is the page's default. A branch is an opponent
move from the second move on, played in 10%+ of the level's games from there
(500+ games), that leads to a named page.

| Level | Pages | Have a next line | None | Branch with a named reply | of the "none" pages |
| ----- | ----- | ---------------- | ---- | ------------------------- | ------------------- |
| u1400 | 231   | 133              | 98   | 142                       | 66                  |
| 1400  | 231   | 133              | 98   | 145                       | 68                  |
| 1800  | 231   | 133              | 98   | 169                       | 74                  |
| 2200  | 231   | 133              | 98   | 171                       | 77                  |

`TREE_ONLY=1`: only branches named in the tree the page already loads. Median
share 26%. **98 of 231 pages (42%) end practice with nowhere to go, and the
branch door fixes about two thirds of them.** Pages, not visits. The branch
is the most-met one that has a page, so the screen never calls it "the most
common". The reply is the most played named one, not a recommendation.

## The rule that shipped in #306

The table above counts any named reply. The critic failed that: many doors
taught a move just played. `strict.js` tested a tighter rule offline;
`measure.mjs` runs the shipped code against a running API:

| Level | Pages | Dead ends | Doors | Dead ends with a door |
| ----- | ----- | --------- | ----- | --------------------- |
| u1400 | 231   | 97        | 131   | 61                    |
| 1400  | 231   | 97        | 141   | 63                    |
| 1800  | 231   | 97        | 151   | 68                    |
| 2200  | 231   | 97        | 143   | 66                    |
