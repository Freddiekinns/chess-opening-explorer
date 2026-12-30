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
| Lines giving under three of your own moves after picking (`picks.js`, level All) | 55 of 1,241, on the final rules |

The coverage and engine counts leave Dubious lines in; the engine run was on the
first version of the rules (five lines a group, not eight).

**Three ways to ask** (`phone-a-b-c.png`, `computer-a.png`, `computer-b-c.png`, and
two other openings in `phone-a-others.png`): **A** asks before anything moves; **B**
plays the opening, stops where it ends and asks; **C** starts as today, but says
what it goes on with and why, with a link to the list.

**The critic picked A.** B plays two moves to reach the same list; C still picks for
you. It found, and the mock-ups now fix: "the most common moves" was false (the
learner's moves are the 2200+ players'), "Open 10%" was false, the Italian lacked
the Giuoco Piano, and the order ignored the level.

**For the build, not done here:** after a pick from low in the list a phone's board
is scrolled away; "we go on with…" can flash past before a short pick's first stop;
a way back to the choice after a line; leave out lines under three moves and the 24
the engine faults; odd names (the English offers White the "King's Indian
Defence"); 1.e4 has no Practice button at all on the new pages.

**Idea 40's killer test (`idea-40-why.js`).** Over 2,207 moves on 300 pages, the
page's own plans name the move in 237, and plans anywhere along the line in 532
(24%). Of 24 read by eye, most only name the square (every 1.e4 matches "the
e4-pawn"); few say why the move is played.

**Limits.** 180 ms a search is shallow; the scripts expect the spike's worktree at
`/home/user/ob`. `spike.patch` applies to `feat/exp-line-end` at `517ab665` and is
mock-up code: `?ask=a|b|c` picks the version. Not pushed as a branch.
