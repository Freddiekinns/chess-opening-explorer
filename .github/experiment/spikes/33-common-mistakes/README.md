# Spike 33 — the mistakes your opponents make (2026-12-15)

Container only. Tests idea 16: "the mistake opponents at your level make
here, and how to punish it". Reads the committed ECO names and
`position-stats` shards. Stockfish 16 (apt) and chess.js 1.0.0 (scratchpad
install) were used for `engine.js`. Neither is committed. Run from the repo root:

- `node .github/experiment/spikes/33-common-mistakes/mistakes.js` lists the mistakes per band;
- `RULE=0.10,0.45,0.08 BAND=u1400 node …/ahead.js` counts landing pages with one ahead;
- `node …/engine.js <chess.js dir> <out.json>` gives the engine's verdict.

## Rule

A **common mistake** at a band: a move with at least 10% of the band's games
(at least 100 games, in a position with 300 or more), after which the mover
scores 45% or less, and at least 8 points below the position's average for the
mover. The strict rule (15%, 40%, 10 points) is also reported.

## Results

| | u1400 | 1400–1800 |
| --- | --- | --- |
| Positions with 300+ games | 4,469 | 6,318 |
| With a mistake (strict / loose) | 36 / 117 | 60 / 178 |
| Landing pages (named, 4–15 ply, 8,724) with one within 4 plies (strict / loose) | 1.3% / 3.9% | 2.1% / 5.8% |

Landing-page counts are lower bounds, because they match by move order and
miss transpositions.

**Engine (depth 16, mover's view, best move against the mistake), 274
candidates from both bands:**
- 136 lose 100 cp or more, 80 of them 200 cp or more;
- 86 lose 30–99 cp;
- 52 lose under 30 cp: the score is low, but the engine says the move is fine
  (a Sicilian …Nc6 is the engine's top move, yet scores 39% against 48%).

So the score alone is not enough: only half the candidates lose a pawn.
Saying "mistake" on the site needs the engine's verdict in a committed file:
question 4's data file again.

The critic re-checked four at depth 20, within 15 cp. Of the 136, 58 qualify
at u1400 and the other 78 only at 1400–1800. They cover 129 positions, 116 of
which have creators' videos on their page. The videos are about the opening,
not necessarily the trap.

Shares are of the band's games in that position. Biggest by games, confirmed,
with full move orders:

- u1400: Blackburne–Kostić 4.Nxe5? (after 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4): 30%,
  White scores 26%.
- u1400: Fried Liver 7…Ke8?: 39%, Black scores 18%.
- u1400: Stafford 6.Bg5? (after 5.d3 Bc5): 21%, White scores 25%.
- u1400: 1.e4 e5 2.Bc4 Bc5 3.Qh5 g6?? (4.Qxe5+ forks king and rook): 20%.
- 1400–1800: Rousseau Gambit 4.exf5? (1.e4 e5 2.Nf3 Nc6 3.Bc4 f5): 34%,
  White scores 39%. At u1400 it is 42% of games, but it misses the 8-point rule.
- Pirc 3.e5? (White's move): 13%.

They cluster in the Italian, the Two Knights, the King's Gambit and the
Sicilian.

## What it means

- **As an element on every page: killed.** One appears on 1–6% of landing pages.
- **As a destination, "the traps you'll actually spring, at your level": promising.**
  About 136 verified entries (58 at u1400, 78 at 1400–1800), each with a real share
  and score, on a page of its own.

`traps.json` holds every candidate with its engine loss.
