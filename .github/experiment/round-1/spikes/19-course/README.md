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

## The Caro-Kann tree at 1400, read (`print-tree.js`, `caro-tree-1400.txt`)

It is real theory: 2...d5; 3...Bf5 and 4...e6 against the Advance; 3...cxd5 and
4...Nc6 in the Exchange; 3...dxe4 and 4...Bf5 against 3.Nc3. The learner's move
is the most played one, and here it is also the book move. **Where it breaks:**
opponent moves with no answer, because the shards end there: the Panov (4.c4,
16% after the Exchange), 4.Bd3 against the Advance (22%) and in the Exchange,
and the whole 2.Nf3 branch after 2...d5 (30% of games). A drill would leave the
learner facing a move it never taught. Filling those holes needs the named
lines' moves where the stats stop (the ECO tree has the Panov), or the explorer.

## Holes across ten families (`holes.js`, `holes-1400.txt`)

A hole: an opponent move of 10%+ in the tree where the shards give the learner
no answer. At 1400: Caro-Kann 8 positions known, 8 holes; French 12/7; QGD 15/4;
KID 21/10; Italian 7/3; London 2/6; Najdorf 6/5. The named lines fill only 0–2
per family (the Panov is one): the holes are mostly unnamed positions one move
past the named tree. So the tree's edge is ragged everywhere, at 3–4 learner
moves deep. A drill on it must either stop honestly at the edge ("your book
ends here") or fill the holes from the explorer: about 10 calls a family per
level, ~1,200 for 30 families × 4 levels, 48 minutes of the proxy's 25/min —
a data run, which needs the owner's yes.
