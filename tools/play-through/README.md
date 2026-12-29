# Play-through data

Generators for the files the Play Through feature reads from
`api/data/play-through/`, all minified JSON:

| File                                    | Shape                                                                                        |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| `puzzles-{u1400,1400,1800,2200}.json`   | `{ [pageFen]: { white: Puzzle[], black: Puzzle[] } }`, `Puzzle = {id, fen, moves, rating}`   |
| `surprises-{u1400,1400,1800,2200}.json` | `{ [pageFen]: { side, items: [{ply, dev, devShare, reply, replyShare, common, top, ok}] } }` |

**Running these regenerates production data. It is a data run and needs the
owner's yes before you start.** Nothing here is wired into `package.json` or CI.

## Scripts

| Script          | Makes                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `pages.js`      | The popular lines. `MINPLY=3` gives 2,340 lines (puzzles); the default 6 gives 1,592 (surprises) |
| `puzzles.mjs`   | `puzzles-<level>.json`, all four levels in one pass (near puzzles)                               |
| `dev-cover.js`  | For one band (`BAND=`), each opponent move off the line with 10%+ of games and 500+ games        |
| `dev-refine.js` | Keeps those from ply 4 on, in the same family or unnamed                                         |
| `engine.js`     | Stockfish 16 depth 16, MultiPV 5: is the clear reply within 50 cp of best                        |
| `engine-cp.js`  | Stockfish 16 depth 14, every legal reply: `ok` (within 50 cp) and each move's loss `cp`          |
| `surprises.js`  | `surprises-<level>.json` for one level                                                           |

## Inputs

- **Lichess puzzle database** (CC0, Hugging Face, parquet), saved as
  `p0.parquet`, `p1.parquet`, `p2.parquet` in one directory. About 5.6M puzzles.
- **Lichess game database** (CC0, Hugging Face): the source of the position
  statistics already in `api/data/` (`position-stats-service` reads them). The
  scripts here read those shards, not the raw games.
- **Stockfish 16** binary. Point `STOCKFISH=/path/to/stockfish`; it defaults to
  `stockfish` on the PATH. Both engine scripts run it with 4 threads.
- `api/data/eco/` for line names and moves.

## Dependencies outside `package.json`

`chess.js` is already in the repo. Two things are not, and **must not be added
to `package.json` or the lockfile**. Install them in a scratch directory outside
the repo:

```bash
mkdir /tmp/scratch && cd /tmp/scratch && npm init -y && npm install hyparquet
```

Pass that directory to `puzzles.mjs`. Stockfish is a downloaded binary.

## Order

```bash
node tools/play-through/pages.js > pages.json                 # 6+ ply, for surprises
MINPLY=3 node tools/play-through/pages.js > pages-all.json    # 3+ ply, for puzzles

# Puzzles (writes all four puzzles-<level>.json)
node tools/play-through/puzzles.mjs /tmp/scratch /path/to/pq pages-all.json

# Surprises: per band, then one engine pass over all bands, then per band
for b in u1400 1400 1800 2200; do
  BAND=$b node tools/play-through/dev-cover.js pages.json > devs-$b.json
  node tools/play-through/dev-refine.js devs-$b.json devs2-$b.json
done
node tools/play-through/clear-replies.js devs2-u1400.json devs2-1400.json devs2-1800.json devs2-2200.json > clear.json
node tools/play-through/engine.js clear.json clear-sf.json
node tools/play-through/engine-cp.js clear-sf.json > cp.json
for b in u1400 1400 1800 2200; do
  node tools/play-through/surprises.js devs2-$b.json clear-sf.json cp.json pages.json cp.json $b
done
```

Run from the repo root. Intermediate files go in a scratch directory, not in
`api/data/`. Time: about 40 minutes, nearly all of it the two engine passes.

## Reconstructed step

`clear-replies.js` (devs2 files to `clear.json`) has no spike script behind it:
the spike flattened the clear replies by hand. It follows the shape spike 16
records — each `kept` item with `clear` true gives
`{ fen, reply: replies[0][0] }`, de-duplicated on `fen|reply` across the four
levels, 474 replies over 440 positions — so check that count on the first run.

## Thresholds

**Puzzles** (spike 15, 17). A puzzle must share the line's variation tag, not be
in the line, and be reachable from the line's end (pawns not moved back, no
castling right returning, developed minors not home, last move still standing,
no position twice). Fit, lenient (shipped): moved pieces kept at least 0.66 and
board kept at least 0.7. Strict, for comparison only: 0.75 and 0.8. Up to 3 per
solving side, ordered by moved kept, board kept, then popularity.

| Level               | Puzzle rating |
| ------------------- | ------------- |
| Beginner (u1400)    | 800-1500      |
| Intermediate (1400) | 1500-1900     |
| Advanced (1800)     | 1900-2300     |
| Expert (2200)       | 2300+         |

Windows do not overlap. A line with fewer than three puzzles borrows from the
level below. The page sets its three easiest first, and leaves one 300 or more
above the level's window (`TOO_HARD` in `PlayThrough.tsx`) for "more puzzles".
Lines are named positions of 3+ ply with 5,000+ games at 1400.

**Surprises** (spike 16). Opponent move off the line: 10%+ of games at the band,
500+ games, from ply 4, same family or unnamed; the position after it needs 300+
games. Clear reply: 45%+ of games and 1.5x the next move. Sound: within 50 cp of
Stockfish's best (depth 16, MultiPV 5). `ok`: every reply within 50 cp (depth
14). `top`: within 15 cp of best. `common`: other replies 10%+ of players choose
that are in `ok`. Easy questions are dropped: one acceptable move, 90%+
agreement, a reply the learner already plays in the line, castling, or a
recapture on the square the opponent just took. Up to 3 per page, one per ply.

**Side.** A page's surprises are for the side the page opens as, so
`dev-cover.js` carries the page's rule (`defaultSide` in `PlayThrough.tsx`):
White's own systems against a Black family (`WHITE_SYSTEMS`, kept in step with
`blackFamilies.ts`), then the name's last telling word, then the family's side
in `families.json`. Change one, change both, and rebuild the pages whose side
moved (below).

**Rebuilding after a side change.** Run the chain on only the pages whose side
moved (filter `pages.json`), back up the four surprises files first, then put
the old entries back for every other page. That keeps the engine's
non-determinism (below) off pages the change didn't touch. Done this way on
2026-12-10: 457 pages (439 Black-defence pages that `dev-cover.js` had built as
White, and 18 White systems); their 203 questions were all for the wrong side,
and they now have 396, all for the page's side.

## Reproducibility

Stockfish with 4 threads is not deterministic. In spike 16, two runs on the same
15 positions disagreed on 9. Of the 309 questions at 1400, 304 recurred with the
same reply, ply, deviation and share on a rerun, but `ok` and `top` differ on
borderline moves. A regeneration will not reproduce the committed surprises
files byte for byte. The puzzle files do not use the engine.
