# Spike 31 — where low-rated and 2200 players part ways (2026-12-09)

Container only. Reads the committed `position-stats` shards and ECO names;
Stockfish 16 (apt, container only) at depth 18. Scripts here, run from the
repo root (`engine.js` takes the scratch folder holding `bands.json`).

## Results

- **4,538 named positions** have 300+ games in the lowest band with data
  (u1400, else 1400).
- **The crowd's move is not obvious.** The most played move has a median
  44% of games (p25 34%, p75 61%); in 61% of positions it has under half.
- **Three replies cover most games:** median 79% (p25 71%). But only 375 of
  those positions (8%) have all three replies landing on a named page with
  stats; 2,639 (58%) have at least one. The rest are off the named tree.
- **Coverage:** of 8,724 named pages at 4–15 ply (where Google lands), 3,939
  (45%) have 300+ low-band games.
- **The 2200 move differs** from the low-band top move in 1,622 positions.
  In **486**, the 2200 move also scores ≥4 points better *at the low band*
  (≥50 games on it).
- **Engine check of the 486** (cp from the mover's side, 2200 move minus
  low-band move): ≥30 cp better in 223; within 30 cp in 247; ≥30 cp worse in
  16. Median +26 cp; 40 are ≥100 cp. So about half are sounder *and* score
  better; most of the rest score better for practical reasons (Vienna 3.f4
  scores 60% at the low band, engine −37 cp).

## The critic's corrections (Opus, same night; `c1.js`, `c2.js`)

- **Duplicates:** 12,377 ECO rows are 12,106 unique positions. Deduplicated:
  4,538 → 4,400; 486 → 467; engine buckets 223/247/16 → 212/239/16.
- **Placebo:** in 1,765 of the 4,538 positions, *some* other move with 50+
  low-band games scores ≥4 points above the most played one. A popular move
  scoring below an alternative is normal, so "the 2200 move scores better"
  is weaker evidence than it looks; part of it is who plays it.
- **Sample:** 190 of the 486 have under 200 games on the 2200 move at the low
  band (SE ~4–5 points). About 274 pass z ≥ 2.6; about **142 unique
  positions** pass that *and* are ≥30 cp better by the engine. That is the
  set a feature could honestly use.
- Holds: the engine sign, the side the score is for, the Scotch numbers
  (u1400: Nxd4 55% of games, scores 43.7%; Nf6 50.6%), and 484 of 486 are
  the true u1400 band (median avg rating ~1,220). In the 1800 band the 2200
  move also scores better in 444 of 479.
- In the 486 the low-band top move has under half the games in 382 (median
  38%): "most low-rated players play X" is false; "the most common move" is
  right.

## Examples (most played first)

| Position | Low band plays | 2200 plays | Score at low band | Engine |
| --- | --- | --- | --- | --- |
| Scotch Game | 4…Nxd4 (56%) | 4…Nf6 | 44 → 51 | +56 cp |
| Petrov's Defence | 3…Nxe4 (37%) | 3…d6 | 37 → 48 | +44 cp |
| Two Knights, Knight Attack | 5…Nxd5 (57%) | 5…Na5 | 37 → 53 | +70 cp |
| Three Knights 3…Bc5 | 4.Bc4 (46%) | 4.Nxe5 | 47 → 61 | +49 cp |
| Damiano Defence | 3.Bc4 (39%) | 3.Nxe5 | 58 → 70 | +14 cp |
| London with …d5 | 3…Nc6 (31%) | 3…c5 | 45 → 51 | +30 cp |
| Vienna, Falkbeer | 3.Nf3 (44%) | 3.f4 | 52 → 60 | −37 cp |

## Caveats

- Within a band, stronger players may pick the 2200 move, so part of the
  score gap is the player, not the move. The engine check is the control for
  soundness, not for practical score.
- Duplicate rows exist where a FEN appears with different move counters.
- Showing engine verdicts on the site needs a committed data file built
  with local Stockfish: a data run, so an owner ask.
