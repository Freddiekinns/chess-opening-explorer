# Spike 27 — the tree with the holes filled and "pick your line" (night 13, idea 35)

Spike 21's throwaway page (`tree2.html`, served from the container, not the
real app), now on the Scandinavian at Intermediate, the family with the most
holes and the most split answers. `export2.js` builds the tree from the shards,
fills the gaps from spike 22's two Lichess CC0 game files (30+ games), and keeps
every split: where your level's most played move has under 40% (and no
10-point lead), each move with 20%+ is an option. `walk2.js` clicks through at
390 px: picks the first option at every split, misses once, then plays every
round until clean.

The tree: 14 of your positions, **6 of them splits**, all real choices:

- 3.Nc3: 3...Qd8 (38%) or 3...Qa5 (35%). The Scandinavian's main fork.
- 3.Nf3: 3...Bg4 (30%) or 3...Qd8 (21%).
- Qd8 Bc4: ...Nf6 (36%) or ...e6 (28%); Qa5 Nf3: ...Nf6 (35%) or ...Bg4 (26%).
- After 2.e5 d4: two thin side lines (3.f4, 3.Bc4), each a 26/25 or 32/24
  split.

What clicking through showed (`1-pick.png`, `2-pick.png`, `3-miss.png`,
`4-round-end.png`, `5-clean.png`):

- **The pick reads as the point, not a nuisance.** "Players at your level split
  here. Pick your line: Qd8 · 38% / Qa5 · 35%" is the moment a learner makes
  the opening theirs, and after it the dots count only their own line. With
  every first option picked: **11 positions, 5 picks, clean after 14 rounds**
  with one miss. Spike 21's version ended most rounds at "your book ends here";
  this one never did.
- **Some picks are noise.** The two splits after 2.e5 d4 sit on side lines
  under 3% of games, where a pick asks the learner to choose between moves
  they will rarely see. A real build should offer a pick only on lines with
  enough games, and take the top move elsewhere.
- **Nothing here is engine-checked.** Spike 22 found 3 of 42 filled answers
  unsound; every option would pass Stockfish before reaching a learner.
- Spike-only fault: the page throws "Invalid move" when its timer races a new
  round (as in spike 21).

## Engine check of every option (`engine-opts.js`, `engine-out.txt`)

Stockfish 16, depth 18, one thread, on all 20 learner options in the tree. **1
loses more than 50 cp:** 3...c5 after 2.e5 d4 3.f4 (63), on one of the thin
side lines that shouldn't offer a pick anyway. Both main forks are sound
(3...Qd8 and 3...Qa5 within 5 cp of each other). Borderline: 3...Qd8 against
3.Nf3 (48) and both options after 4.Bc4 (32–35). A build would drop options
over 50 cp and say nothing about the borderline ones.
