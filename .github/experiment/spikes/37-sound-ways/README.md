# Spike 37: are the moves practice offers any good? (2026-12-26)

**Question.** The critic said #311 still asks the learner for unsound moves,
because it only compares win rates. How many?

**Method.** `run.cjs` takes every way on from the 300 most played pages (both
sides, four levels), and has Stockfish 16 (depth 14) score each move the learner
would have to play against the engine's own choice. About 70 s on 3 cores:
`node run.cjs 300 14 70 | grep -vE '^(🚀|🔄|✅)'`. Needs a local Stockfish and a
checkout of `feat/exp-line-end`.

**Result.** 908 different learner moves in 3,685 ways:

| Loses at least | Moves |
| -------------- | ----- |
| 0.3 of a pawn  | 113   |
| 0.5            | 42    |
| 1.0            | 3     |

The three: the Stafford (1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6), 1.e4 Nf6 2.e5 Ne4, and
4.Nc3 Nxe4 5.Bxf7+ in the Two Knights. #311 now leaves them out by name.
2...dxc4 3.e4 b5, which the critic also doubted, was judged and isn't one of them.

**Limits.** Top 300 pages only; ways that reach a page by another move order were
skipped; the "what if" offers were not judged; depth 14 is shallow. #284's file
already holds a verdict on 88 of the 908, so it would need a wider build to do
this job.
