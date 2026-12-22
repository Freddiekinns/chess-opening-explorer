# Move explorer: does it already exist, and can we feed it?

2026-12-22. The evidence behind
`docs/superpowers/specs/2026-12-22-move-explorer-design.md`. It adds to the
October competitive review and corrects it in two places.

## The answer

**The parts exist. We did not find the whole.** Results by level, a tree of your
own games, words that follow the board and videos that follow the board are each
available somewhere. We found nothing that puts them together, and nothing that
adds a proper overview, plans and studies.

- **Closest on the idea: WhyThisMove**, a beta. It has a free board on the
  phone, a sentence on each move and how often your level plays it, with no
  login.
- **Closest on the data: Lichess.** But results by level now need an account.
- **Most copied: a tree of your own games.** At least six tools offer one free.

So a board with statistics would be a copy, and so would a board with your own
games. What would be ours is the content we already have, following the
position, free and without a login.

**The weak spot is demand.** We found nobody asking for this combination.

## The products that matter

"Tried" means used in a browser at phone size on 2026-12-22. The rest comes from
the product's own pages or code unless marked.

| Product                                                                                       | Follows the board                                                | Missing next to our idea                                                                   | Login                                 |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------- |
| [WhyThisMove](https://whythismove.com/openings) (tried)                                       | A sentence per move, engine score, how often your level plays it | Win rates, videos, studies, your own games on the board. Written guides cover six openings | No, for the board                     |
| [Lichess](https://lichess.org/analysis) (tried)                                               | Results; Wikibooks text on wide screens                          | Plans, videos                                                                              | Yes, for results by level and players |
| [OpeningTree](https://www.openingtree.com) (tried)                                            | Your games beside Lichess results                                | Any words, plans or videos                                                                 | Yes, for the Lichess results          |
| [Chessvision.ai](https://apps.apple.com/us/app/chessvision-ai-chess-scanner/id1574933453)     | YouTube videos matching the position                             | Results, overview, plans                                                                   | $5.99 a month without limits          |
| [chess-memory.com](https://chess-memory.com/)                                                 | Move results and timestamped videos                              | One streamer's games only                                                                  | No                                    |
| [Chessbook](https://chessbook.com/)                                                           | Results at your rating, plans, mistakes from your games          | Videos. It is a repertoire trainer                                                         | Free to 200 moves                     |
| [Chess.com Explorer](https://support.chess.com/en/articles/8615183-what-is-the-game-explorer) | Moves, win rates, notable games, your own games                  | Words, videos                                                                              | Limits for free members not confirmed |

### WhyThisMove, in use

At 1400-1599, 1.e4 e5 gave ten candidate moves, each with a short reason, an
engine score and, for most, a frequency. The board stays put while the moves
scroll under it. It is good.

Then an ordinary Italian Game: 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.d3 Nf6 5.a3 O-O.
The name became "Position to explore" and the explanations were "unavailable for
this position right now". Only numbers were left. That may have been a passing
fault, but the same thing happened after 1.a4 e5. A language model writes its
answers, according to its own pages.

Only about one move fits on a phone screen, because each has a sentence, tags
and a source line, with a coach bar fixed beneath.

### OpeningTree: how it gets round the limit

It doesn't meet a shared limit, because it has no server fetching the data.

- **Your games** are downloaded from Lichess or Chess.com by your own browser,
  which builds the tree in memory. Nothing is kept: a common complaint.
- **Lichess results** are looked up from your browser with your own Lichess
  login. Logged out, the panel says "Please login to Lichess".
- **On a phone** it runs, but the page is 31px wider than a 375px screen and the
  board is cut off at the right edge.

It is alive, with commits in May 2026. The October review called it
discontinued; that is wrong. That review also links an App Store app of the same
name, which appears to be unrelated.

## What players say

Counts are small. Reddit could not be searched and Lichess forums were readable
only as search snippets, so treat this as a hint.

| What they want                                            | Separate voices            |
| --------------------------------------------------------- | -------------------------- |
| See my own games by position and where I lose             | 6-7                        |
| Know why a move is played, and what to do if they deviate | about 4                    |
| Use it comfortably on a phone                             | 4-6, mostly app developers |
| Know whether to trust the numbers                         | 2, plus forum threads      |
| Browse without a Lichess login                            | at least 2-3               |
| Statistics, explanation and video together                | **none found**             |

- "I need to know the why to remember"
  ([Hacker News](https://news.ycombinator.com/item?id=50793778)).
- Against: some say players under about 1200 should study tactics instead.
- An unreviewed study of November 2026 Lichess games puts the median point of
  leaving book at
  [move 3 under 1000 and move 4 from 1000 to 1999](https://github.com/TristanBonnal/caissio-site/pull/32).

## Can we feed it?

**We have not lost the data.** The raw Lichess files are deleted after each
monthly run, but the summaries are kept: results and next moves at every level
for all 12,377 named openings, from 170 million games between July and
September. No Lichess lookup is needed to use them.

**The gap is unnamed positions.** We count named openings only, and real games
leave them fast. This is the share of real games still on a position we have
numbers for.

| Level      | Positions counted   | 2 moves each | 3 moves each | 4 moves each | 5 moves each |
| ---------- | ------------------- | ------------ | ------------ | ------------ | ------------ |
| Under 1400 | Named only (12,106) | 58%          | 25%          | 9%           | 2%           |
|            | Plus about 16,000   | 87%          | 61%          | 32%          | 13%          |
| 1400-1800  | Named only          | 69%          | 35%          | 14%          | 4%           |
|            | Plus about 16,000   | 94%          | 75%          | 47%          | 22%          |
|            | Plus about 50,000   | 96%          | 82%          | 57%          | 32%          |
| 1800-2200  | Named only          | 75%          | 44%          | 21%          | 9%           |
|            | Plus about 16,000   | 95%          | 80%          | 54%          | 29%          |

**How it was measured.** 354,000 rated blitz, rapid and classical games from the
start of the August 2021 Lichess file, a partial copy of which was still on
disk. Half chose the common positions: those reached by at least 1 game in
20,000, or 1 in 50,000. The other half measured the coverage. The named-only
rows were also worked out from our current 2026 statistics and agree within a
point. The size of the 50,000 set is less certain, as it rests on positions seen
only four times.

**What it means.** The guess that most openings have some depth holds for famous
lines and not for typical games. Counting 16,000 more positions roughly doubles
coverage after three moves each. A position at the 1 in 20,000 mark has about
8,500 games behind it over three months, enough to split by level.

## What to borrow, and what to avoid

**Borrow**

1. **The board stays, one panel changes under it.** Lichess and WhyThisMove both
   do this on a phone. Developers of the Lichess app name scrolling as the
   problem to solve.
2. **One line per move, detail on tap.**
   [Hooktheory](https://www.hooktheory.com/trends) does this for chords: about
   six likely next steps, sized by how common they are, and the rest as "Other
   45%".
3. **Compare levels in words.** WhyThisMove reports that after 1.e4 e5 2.Nf3
   Nc6, 42% of 1200-1399 players choose Bc4, while half of 2500+ players choose
   Bb5. We hold the same kind of data and saw nobody set two levels side by side
   on the board.
4. **Keep the last opening's content, and say so**: "From the Italian Game, two
   moves back". Everyone else goes blank or falls back to numbers.

**Avoid**

- **Writing text live for any position.** A
  [critic of Take Take Take](https://intermediatemoves.substack.com/p/taketaketake-game-review-is-a-slop)
  found impossible moves and invented reasons.
- **A popular move with no warning that it is bad.** Popularity is not advice,
  and the wording has to say so.
- **Next steps that lead nowhere.** Chess.com offers "No Courses in this
  position" after 1.e4.
- **Long reading in a pop-up sheet.** Send people to the full page.

## Not checked

- Real phones. Everything was an emulated 375px screen.
- Chessbook, Chessly, Chessable and Chessvision.ai in use, and Chess.com's
  current free limits.
- Reddit and Product Hunt, so a recent launch could be missing.
- Whether exploring like this helps anyone play better. Nobody publishes that.
