# Spike 24 — can the data answer "how do I beat X?" (night 13, idea 33 / direction D)

**Demand is real.** Google's public suggestions (`suggestqueries.google.com`,
2026-12-02): "how to play against the…" completes to a chess opening 8 times in
10 (Sicilian, Scandinavian, London, Scotch, French, Caro-Kann, Queen's Gambit);
"how to beat the london" to "…london system", "…as black", "…with the king's
indian"; "how to beat the caro" to "…caro kann", "…as white". Volume is unknown
(Search Console is `[local]`).

**The test:** the riskiest assumption of D is that our stats can say something a
learner can act on: "at your level, answer the London with X; it scores better".
`beat.js`: at the position where the learner first answers 15 common systems,
per band, the most played reply against the best-scoring one with 2,000+ games,
"clear" at a 3-point gap (`beat-out.txt`). `engine.js`: Stockfish 16, depth 18,
one thread, centipawns each clear reply loses against the engine's best
(`engine-out.txt`; small negative numbers are search noise).

## Result

- **No clear gap at all** for 6 of 15 systems in most bands: Caro-Kann,
  Sicilian, Vienna, Scotch, Englund, Scandinavian. Every common reply scores
  within 3 points; there is no "this beats it" in the data.
- **Where there is a gap, the best-scoring reply is usually unsound** (critic,
  night 13, re-ran at depth 22: the losses reproduce; about half are outright
  traps, the rest respectable but second-rate lines such as 2...Bg4 against the
  London; and a rare move's score is confounded by who chooses it): 18 distinct
  clear replies; **11 lose more than 30 cp** to the engine. Italian: Nd4 (the
  Blackburne Shilling, 116 cp) and f5 (101); Stafford: Nxf7 (326), Nf3 (141), d4
  (64), while the sound Nxc6 scores worse at three levels; Scandinavian d3 (80);
  Queen's Gambit Bf5 (57), e5 (46). Rare moves scoring well are often traps that
  work on players who don't know them (night 9: score is not soundness).
- **7 survive** (≤30 cp): ...c5 against the London (both move orders and the
  Jobava), ...c6 against the Queen's Gambit at Beginner, and d5 / Nf6 / g6
  against the Alapin. Each is well-known theory that the site already has as a
  named line.

## What it means for D

The data cannot be the answer to "how do I beat X": a third of systems have no
signal, and the signal elsewhere points to traps two times in three. An honest
page would be the engine-checked replies at your level with their scores, and
for most systems that says "they all score about the same; pick one and learn
it", which is the play-through on an existing named line. So D is a door into
the play-through from Google (a new crawlable page type, which touches the SEO
crawl graph and needs the owner's yes), not a feature of its own. It stays
behind B (the tree) in `gates/directions.md`.
