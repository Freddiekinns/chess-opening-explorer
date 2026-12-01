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

## From the named lines (`chapters.js`, `chapters-1400.txt`)

A family's top named lines by games at 1400, deeper lines absorbing their
prefixes, as chapters in order. Per chapter, the learner's **new** moves beyond
what earlier chapters taught: mostly **0–2**, median about 1. Sicilian:
Bowdler, Smith-Morra, Closed, Alapin and McDonnell are each +0 for Black (only
White's move differs). French: Paulsen, Queen's Knight, La Bourdonnais +0.

So a course of separate chapters would replay the same trunk again and again to
teach one move. What a learner of an opening actually has to know is a small
**tree**: one move of their own at each position, against the opponent's real
choices. `tree.js` counted it at 1400: Caro-Kann 8 positions, French 12, QGD
15, KID 21, Italian 7 (as deep as the shards go). That points to idea 35, not
to chapters.
