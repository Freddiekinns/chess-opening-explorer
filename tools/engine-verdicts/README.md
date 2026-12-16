# Engine verdicts

`api/data/engine-verdicts.json` holds Stockfish's verdict on a few moves in a
few hundred positions: the engine's best move, and how many centipawns each
judged move gives away against it, from the mover's side. The site may call a
move better, or a mistake, only where this file agrees. Nothing runs an engine
at request time: the page endpoint serves one position's entry as `engine`, null
on every other page (`services/engine-verdicts-service.js`).

## Run

Needs a local Stockfish, which is not a dependency of the repo (on Debian,
`apt-get install stockfish`). Free, no network, a few minutes on four cores.

```bash
STOCKFISH=/usr/games/stockfish node tools/engine-verdicts/build.js
```

Four engines run side by side, one thread each, depth 16, so a rerun on the same
stats gives the same file. Rerun it after `api/data/position-stats/` changes,
and commit the file.

## Which positions

Read from the position-stats shards. The low band is u1400, else 1400, with 300
or more games.

- **Stronger players' move** (experiment spike 31): the 2200 band's most played
  move is not the low band's, has 50+ games at the low band, and scores 4+
  points better there. Both moves are judged.
- **A common mistake** (spike 33): a move with 10%+ of a low band's games
  (100+), after which the mover scores 45% or less and 8+ points below the
  position's average. That move is judged.

2026-12-16, Stockfish 16: 699 positions, 1,226 moves, 78 KB. 185 moves give away
a pawn or more; 754 are within 0.3 of a pawn of the best.

## Size

One entry is at most 135 bytes, and only those 699 pages carry one. The server
reads the file once per instance.
