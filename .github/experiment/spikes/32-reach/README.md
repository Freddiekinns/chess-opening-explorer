# Spike 32 — how often a low-rated opponent lets you reach a named line (2026-12-10)

Container only. Reads the committed ECO names and `position-stats` shards;
`chess.js` from `npm ci` replays each line. Run from the repo root:
`node .github/experiment/spikes/32-reach/reach.js` (`BAND=1800|2200`,
`SIDE=w|b`, `GREP=<name regex>` for examples). Tests idea 12's two
assumptions: deep lines are rarely reached, and there is somewhere better to
send the learner.

## Method

For each of the 8,724 named lines of 4–15 ply, multiply the band's share of
the line's move at every **opponent** ply (the learner's own moves are
chosen). Stats exist only for named positions, so 23% of opponent plies have
none and count as always followed: every reach here is an **upper bound**.
The side is the one with the higher reach (conservative against the idea);
examples use the real side. "Conditional" starts at ply 5, so it reads as
"of opponents who enter the opening, how many follow to here".

## Results (5,352 lines of 9–15 ply)

| Ply | u1400 | 1800 | 2200 |
| --- | --- | --- | --- |
| 9 | 5.4% | 9.9% | 14.7% |
| 11 | 2.6% | 5.7% | 9.4% |
| 13 | 1.3% | 2.8% | 5.4% |
| 15 | 0.8% | 1.6% | 3.1% |

Median conditional reach (from ply 5), upper bound.

- At u1400, **85%** (4,527) of the deep lines are reached by under 10% of
  the opponents who enter the opening; 122 by over half.
- Where opponents leave a line (the first ply after 4 where the line's move
  has under half the games), the most common move there leads to a **named
  page in 97%** (4,963 of 5,118). So "learn this first" always has a page.
- Deep lines are reached two to four times as often at 2200 as under 1400.
  Depth advice should depend on the learner's level.

## Examples (u1400, real side)

| Line (side) | Of those who enter, reach | Where most leave |
| --- | --- | --- |
| Ruy Lopez: Closed, 10 ply (W) | 0.5% | 3…a6 has 19%; 3…Nf6 26% |
| Italian: Giuoco Pianissimo, 11 ply (W) | 4.3% | 3…Nf6 37% |
| London Pyramid, 9 ply (W) | 7.0% | …d5 39% |
| Najdorf 6.Be3 e5 7.Nb3, 13 ply (W) | 8.4% | 4…Nf6 49% |
| Caro-Kann Advance 5.Be2 c5 6.Be3, 11 ply (B) | 0.1% | 4.Nf3 39% |

## Caveats

- Rated Lichess games, all players in the band; not master games.
- Unnamed plies counted as followed, so true reach is lower still.
- Says nothing about whether a lander on a deep page is a beginner, or
  whether they would follow the advice. That needs a prototype and events.
