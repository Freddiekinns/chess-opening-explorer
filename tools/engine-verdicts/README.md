# Engine verdicts

`api/data/engine-verdicts.json` holds Stockfish's verdict on a few moves in a
few hundred positions: the engine's best move, and how many centipawns each
judged move scores below it, from the mover's side. The site may call a move
better, or a mistake, only where this file agrees. Nothing runs an engine at
request time: the page endpoint serves one position's entry as `engine`, null on
every other page (`services/engine-verdicts-service.js`).

## Run

Needs a local Stockfish, which is not a dependency of the repo (on Debian,
`apt-get install stockfish`). Free, no network, about 10 minutes on four cores.

```bash
STOCKFISH=/usr/games/stockfish node tools/engine-verdicts/build.js
```

Four engines run side by side, one thread each, at depth 18, so a rerun on the
same stats gives the same file. In each position the judged moves and the
engine's own choice are scored together in one MultiPV search, so they compare
fairly: separate searches differ by 10–15 cp on their own. Rerun it after
`api/data/position-stats/` changes, and commit the file.

## Which positions

Read from the position-stats shards. The low band is u1400, else 1400, with 300
or more games.

- **Stronger players' move** (experiment spike 31): the 2200 band's most played
  move is not the low band's, has 50+ games at the low band, and scores 4+
  points better there. Both moves are judged.
- **A common mistake** (spike 33): a move with 10%+ of a low band's games
  (100+), after which the mover scores 45% or less and 8+ points below the
  position's average. That move is judged.
- **Every move a page lists there:** the top four with 5%+ of the games at
  u1400, 1400, 1800 or 2200, so a page that ranks its moves leaves none out.

2026-12-16, Stockfish 16, depth 18: 699 positions, 3,206 moves, 89 KB, about 10
minutes on four cores. Of the 2,530 moves that are not the engine's choice,
1,152 are within 0.3 of a pawn of it, 353 are a pawn or more worse, and 6 allow
a forced mate.

## Size

One entry is at most about 150 bytes in the response, and only the pages of
those 699 positions carry one. The server reads and parses the file once per
instance, in about 2 ms.
