# 22 - tree holes (night 13, idea 35)

Idea 35 drills "your opening as a tree": the learner plays the most played move,
the opponent branches on every move with 10%+ share, the learner answers each.
Night 12 found the site's position-stats shards end early, leaving "holes"
(learner to move, shards have no moves). Can Lichess CC0 games fill them,
soundly?

## Method

- `walk.js`: night 12's walk (same 10 families, band 1400 = both players
  averaging 1400-1799; the shards' bands cut on the pair's average). Records
  each hole: line, FEN, opponent move share. Reproduces night 12 (95 know, 56
  holes).
- `count.mjs`: Lichess 2025-09 shards 30 and 31 (parquet, ~2.0 GB, 2.8M games).
  Rated Blitz/Rapid only, BOTH players inside the band (1400-1799, or under
  1400), first 26 plies, every position keyed on the first 3 FEN fields (as `k4`
  in 18-your-games). 598,331 games in band 1400, 483,747 in u1400.
- `analyse.mjs`: filled = 30+ games reach the hole and the top move has 40%+, or
  25%+ with a 10-point lead. One level deeper = the opponent's replies with 10%+
  of 30+ games, each reply's position judged the same way.
- `sf.mjs`: Stockfish 16, depth 18, centipawn loss of each filled top move (mate
  capped at 1000). Sound = 50cp or less.
- `agree.mjs`: check against the site's own data. `report.mjs` writes the txt
  files.

## Results, band 1400 (two shards)

| family       | know | holes | filled | median games | unsound | deeper: new pos / filled / new holes |
| ------------ | ---- | ----- | ------ | ------------ | ------- | ------------------------------------ |
| Caro-Kann    | 8    | 8     | 6      | 556          | 0       | 17 / 14 / 3                          |
| Italian      | 7    | 3     | 2      | 413          | 0       | 2 / 2 / 0                            |
| London       | 2    | 6     | 6      | 2595         | 0       | 18 / 13 / 5                          |
| French       | 12   | 7     | 7      | 346          | 1       | 15 / 13 / 2                          |
| Scandinavian | 4    | 3     | 2      | 1693         | 0       | 4 / 2 / 2                            |
| QGD          | 15   | 4     | 2      | 229          | 0       | 4 / 2 / 2                            |
| Najdorf      | 6    | 5     | 4      | 48           | 0       | 8 / 3 / 5                            |
| KID          | 21   | 10    | 4      | 176          | 0       | 10 / 5 / 5                           |
| Ruy Lopez    | 9    | 5     | 4      | 128          | 1       | 12 / 7 / 5                           |
| Vienna       | 11   | 5     | 5      | 245          | 1       | 12 / 7 / 5                           |
| total        | 95   | 56    | 42     | 245          | 3       | 102 / 68 / 34                        |

56 holes are 49 distinct positions (KID, QGD, Najdorf transpose); 39 of those
are filled, 8 are flat (no move reaches 40%, or 25% with a 10-point lead) and 2
are thin (21 and 26 games). Under 1400 (Caro-Kann, London, Italian only): 13
holes, 12 filled, 0 unsound; deeper 36 new positions, 25 filled, 11 new holes.

## What it means for idea 35

- One shard is nearly enough: shard 30 alone fills 43 of 56 holes (two shards:
  42, because more games turn three lucky 40% leads into flat). Only Najdorf and
  KID need more; their holes see 21-141 games. A third shard would help those,
  not the main lines.
- Filled answers are the same answer the site gives elsewhere: at 94 "know"
  positions the games' top move equals the shard top move in 92 (KID Bg4 vs
  Nbd7; Ruy Lopez Bxc6+ vs d4). u1400: 75 of 75.
- Soundness is good (39 of 42 within 50cp) but a "most played move" drill will
  sometimes teach a 70-90cp slip: French Bb5+ Nc6 (70), Vienna Bg4 dxe5 (74),
  Ruy Nf6 O-O a6 Ba4 (87). Cheap fix: show the engine best beside it, or skip a
  hole whose top move loses 50+.
- A full tree needs a "no clear move" rule: 8 of 49 positions are flat; a drill
  should accept any of the top two.
- Each filled hole grows 1-3 more learner positions, a third of them new holes;
  the tree does not close in one level (34 new holes from 68 filled, 19 of them
  thin). It needs a depth cap or a "you're out of book" end.

## Caveats

About one day, not one month (critic, night 13: the shards' `UTCDate` run from
2025-09-15 15:38 to 2025-09-16 14:39 UTC, a year older than the site's
July–September 2026 window). Two shards that are two slices of the same month's
file order, not a random sample; blitz+rapid only (the site's bands also include
classical); "both in range" is stricter than the site's average-rating bands;
first 26 plies; en-passant and move-counter dropped from keys, so transpositions
merge as on the site. Depth-18 Stockfish has about 10-15cp noise (a Bg4 "best"
line showed 12cp loss). Shares are of games reaching the position, which include
players who then left the book. Hole counts are small (56), so percentages are
rough. No player names are read or stored.
