# Spike 38: asking which line, when an opening is short (2026-12-30)

**Question.** The owner, on the Sicilian: practice goes into a line nobody chose
(`questions.md`, 2026-12-29). Can the site offer the lines people know by name,
and what should asking look like?

**How often it happens.** Of the 300 most played pages from both sides (600), 545
are shorter than four of the learner's own moves, so practice carries them on
without saying so.

**Finding the lines (`line-choices-service.js` in `spike.patch`).** The most
played named lines under the opening, less the names other lines pass through
("Old Sicilian", "Modern Variations"), names with a number or a comma, and, for
the learner's own side, lines tagged Dubious. In two groups, by who makes the
move that names the line. For the Sicilian as Black: Najdorf, Hyperaccelerated
Dragon, Löwenthal, Taimanov, Accelerated Dragon; and against you: Bowdler,
Closed, Smith-Morra, Alapin.

| Check | Result |
| ----- | ------ |
| Short page-sides with two or more lines to offer (`cov.js`) | 255 of 545, 78% by games |
| With one, or none | 106, 184: these can only say that they carry on |
| Lines whose naming move, by the learner, loses a pawn or more (`sf.js`, Stockfish 16, 180 ms a search) | 24 of 482, before leaving out Dubious ones |
| Lines giving under three of your own moves after picking (`picks.js`, level All) | 44 of about 1,065 |

The coverage and engine counts are from before Dubious lines were left out.

**Limits.** 180 ms a search is shallow; the scripts expect the spike's worktree at
`/home/user/ob`. `spike.patch` applies to `feat/exp-line-end` at `517ab665` and is
mock-up code: `?ask=a|b|c` picks the version. Not pushed as a branch.
