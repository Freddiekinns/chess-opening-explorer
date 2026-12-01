# Spike 19 — a course per family from the stats (night 12, idea 30)

`tree.js`: from a family's root, the learner plays the most played move at the
band; the opponent branches on every move with 10%+; a branch stops under 3% of
the root's games, after 6 learner moves, or where the position-stats shards
have no entry. Each leaf is a chapter. Output: `1400.txt`, `u1400.txt`.

Result: 5–22 chapters per family, 2–4 learner moves each. Most branches stop
because the shards end (Caro-Kann 9 of 13, London 7 of 7, Scandinavian 5 of 5),
and the leaves' "reach" is then unknown (printed 0%). The shards stop where the
named tree stops (night 8), so a course has to be built from the named lines,
ordered by reach, not grown from the stats. It is a wrapper over the
play-through's "next line", not a new engine.
