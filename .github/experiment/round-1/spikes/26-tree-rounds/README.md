# Spike 26 — do drill rounds still end at a hole? (night 13, idea 35)

Spike 21's complaint: most rounds of the tree drill ended at "your book ends
here". `rounds.js` simulates 2,000 rounds per family at Intermediate, the
opponent playing its 10%+ moves in proportion, the learner the most played
move, on the tree as spike 21 built it (shards only) and with spike 22's two
Lichess CC0 game files filling the shards' gaps (`out.txt`).

| | Shards only | With the games |
| --- | --- | --- |
| Rounds ending at a hole | 14–88% (London 88%, Scandinavian 72%) | **0–1%**, except the Najdorf 38% |
| Positions to know | 2–20 (London 2) | 11–32 (Caro-Kann 25, London 32) |
| Your moves per round | 0.4–3.6 | 2.0–4.2 |
| Your moves that come from the games | 0% | 6–82% (London 82%) |

Every round now ends where the opponent's position gets rare (under 3% of the
family's games), which is an honest end of book, not a gap in our data. The
Najdorf stays holey: its holes see 21–141 games in two months; a third file
would help.

**New problem found: the right answer is often split.** A round "has a split
answer" when it passes a position where the learner's most played move has
under 40% (and no 10-point lead). That is 100% of rounds for the Italian,
Scandinavian and Vienna even on the shards alone (3.d3 / c3 / O-O; 3...Qa5 /
Qd8 / Qd6), and 26–64% elsewhere. A drill that accepts only the top move would
mark sound, common theory wrong. So at a split, **the learner picks once** ("Qa5
or Qd6? Pick your line") and the tree keeps their choice: the tree becomes their
repertoire, which is the free-chess-book idea in the learner's own shape. Every
pick still needs the engine check (spike 22: 3 of 42 fills unsound).
