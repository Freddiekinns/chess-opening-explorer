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
- 52 lose under 30 cp. They score badly only because of who plays them.

So the score alone would mislabel one in five. Saying "mistake" on the site
needs the engine's verdict in a committed file: question 4's data file again.

Biggest by games, confirmed:

- Rousseau Gambit, 4.exf5?: 34% of u1400 play it, scoring 39%.
- Blackburne–Kostić, Nxe5?: 30%, scoring 26%.
- Fried Liver, Ke8?: 39%, scoring 18%.
- Pirc, …e5?: 13%.
- Kennedy Linksspringer, …Nd4?: 13%.
- Scholar's Mate, …g6?: 20%.
- Caro-Kann Advance Tal, …e6?: 21%.
- Stafford, Bg5?: 21%.

They cluster in the Italian, the Two Knights, the King's Gambit and the
Sicilian, which are popular beginner lines.

## What it means

- **As an element on every page: killed.** One appears on 1–6% of landing pages.
- **As a destination, "the traps you'll actually spring, at your level": promising.**
  About 136 verified entries in lines beginners play, each with a real share
  and score, on a page of its own.

`traps.json` holds every candidate with its engine loss.
