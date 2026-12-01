# Spike 21 — the opening as a tree you drill (night 12, idea 35)

A throwaway page (`tree.html`, served from the container; `export.js` writes its
`tree.json` from the position stats at 1400; `walk.js` clicks through it at 390
px). Not the real app and not on any branch.

The Caro-Kann at Intermediate: **8 positions to know**, shown as 8 dots. Each
round starts after 1.e4 c6; White plays its moves as often as Intermediate
players do, leaning towards branches with positions you haven't got clean yet;
you answer. A miss shows the move and its share, turns that dot red, and it
comes back in a later round. Done when all 8 are clean.

What clicking through showed (`0-miss.png`, `1–3-round-end.png`, `4-clean.png`):

- **It works as an interaction and feels different from the play-through:** you
  never see the whole line first; the opponent decides where you go, which is
  what a game is like. The dots make progress visible in a way the play-through
  doesn't.
- **12 rounds to clear 8 positions** with one miss: each round teaches only 2–3
  of your moves, because the tree is shallow. Short, but repetitive.
- **The edge shows on most rounds:** "Your book ends here: we have no answer for
  this yet" (the holes, `spikes/19`). That is the thing that would disappoint
  first, and the reason idea 35 needs the explorer data run before it's worth
  building.
- Rough edges of a spike: the page threw "Invalid move" three times in 12 rounds
  (a timer racing a new round). Irrelevant to the question.
