# Where this could go — compare and contrast (night 12, 2026-12-01)

You asked for other ideas to compare with the play-through, "not necessarily in
one area". These are the ones that survived a first test tonight, and the ones
that didn't. Each was tested where it was most likely to break.

## One constraint first: where the people are

In a month (`baseline.md`): opening pages 117 people, `/analyse` 15,
`/repertoire` 5. **13 of the 117 pressed Practice.** Anything that doesn't start
on an opening page reaches almost nobody. That's why the play-through now sits
behind Practice rather than on a page of its own.

## The directions

| Direction                                        | Who, when                                                                       | Tested tonight                                                                      | Verdict                                                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **A. Play-through behind Practice** (Gate B)     | Anyone on an opening page who wants to learn the line                           | Your two phone tests; Revision 2 (`gate-b.md`)                                      | **Pick.** Ready to plan Gate C                                                               |
| **B. Your opening as a tree** (idea 35)          | Someone who has picked an opening: "the Caro-Kann at your level is 8 positions" | Built from the stats for 10 families (`spikes/19`); a clickable spike (`spikes/21`) | **Promising, next.** Holes fill from CC0 games (`spikes/22`)                                 |
| C. Your lines (idea 29)                          | A player who links their Lichess or Chess.com name                              | 300 real club players' games (`spikes/18`)                                          | Small: a link from Analyse, later                                                            |
| D. "How do I beat the London?" (idea 33)         | After a loss                                                                    | Site search on the local API (`ideas.md`, 33)                                       | Real gap, but it is search and Google, not a new feature                                     |
| E. Course in chapters (idea 30)                  | The "free chess book"                                                           | Named lines as chapters                                                             | **Killed**, became B                                                                         |
| F. The line you keep leaving (deviation trainer) | Same as C                                                                       | Same 300 players                                                                    | **Not supported**: a habit or a misconception, not forgetting; needs the engine to say which |

## What the tests showed

**B. The opening as a tree.** A course of chapters (E) failed on the data: in
order of how often your level reaches them, a family's named lines teach about
**one new move each**. In the Sicilian, the Bowdler, Morra, Closed, Alapin and
McDonnell are each zero new moves for Black: only White's move differs. What a
learner really has to know is a small tree: your one move at each position,
against the moves your opponents actually play. At Intermediate that is **8
positions for the Caro-Kann**, 12 for the French, 15 for the QGD, 7 for the
Italian. Read for the Caro-Kann, it is proper theory: 2...d5, 3...Bf5 against
the Advance, 3...cxd5 and 4...Nc6 in the Exchange, 3...dxe4 and 4...Bf5 against
3.Nc3. A session would have your opponents play their moves as often as your
level does, until every position is clean. It reuses the play-through's board,
drill and level.

_Where it breaks:_ the edge. Our stats stop one move past the named lines, so
the tree has about as many unanswered opponent moves as answers (Caro-Kann 8 and
8: 4.Bd3 against the Advance, the whole 2.Nf3 branch). The named lines fill only
0–2 a family. Filling them needs the Lichess explorer through our proxy: about
1,200 calls for 30 families at four levels, ~50 minutes of its 25 a minute. That
is a data run, so it is your call.

_Night 13 (`spikes/22`): no explorer needed._ Two files of Lichess's own CC0
game database (2.8M games, about one day of September 2025, free from Hugging
Face) fill 42 of the 56 holes across ten families at Intermediate, and 12 of 13
at Beginner. The rest are positions where two moves are equally common (11) or
too rare (3). The filled answers are real theory (5...Bxd3 against the Advance's
5.Bd3; 5...Bg4 in the Exchange with 4.Nf3); Stockfish rejects 3 of 42, so the
engine filter stays. One move deeper, two thirds of the new positions fill too.
So B needs no calls against our Lichess token: it is a generator under `tools/`
next to the puzzles'. Running it is still a data run, so it still needs your
yes.

**C and F. Your own games.** The deviation trainer we planned in July assumes a
player keeps _forgetting_ a line at the same place. In ~3 hours of real Lichess
games, 300 club players (1000–1800, about 23 games each): 211 do leave the book
at the same place twice or more, at a median of move 2. But in 302 of 361 cases
they play **the same move every time**: 1.d4 Nf6 2.Nc3 e6, seven games out of
seven. Whatever that is, it isn't forgetting a line. It may be a fair choice or
a misconception, and only an engine check on their move could say which, so "you
keep going wrong here" can't be said from the games alone. What does hold: 84%
of their games reach the end of one of our popular lines, and for 168 of 300 a
6+ move line comes up at least twice. So "your lines, each one a play-through"
works, from the Analyse page that already fetches 500 games. It's a link, and 15
people a month use that page.

**D. "How do I beat the London?"** Our search returns nothing for "how to beat
the london" or "how to play against caro kann", and "against london system" puts
the Modern Defense second. The page and "Play as Black instead" already answer
the question once you're there. Whether people search like this on Google is a
Search Console question (`[local]`).

_Night 13 (`spikes/24`):_ people do search like this: Google completes "how to
play against the…" to a chess opening 8 times in 10. But our stats can't be the
answer. For 6 of 15 common systems every reply scores within 3 points at most
levels; where one scores clearly better, 11 of 18 lose 30+ cp at depth 18, and
about half of those are outright traps (the Blackburne Shilling against the
Italian, Nxf7 against the Stafford); the rest are respectable but second-rate
(2...Bg4 against the London). And a rare move's score is confounded by who
chooses it. The 7 sound ones (...c5 against the London, d5 against the Alapin)
are theory the site already has as named lines. So D is a door from Google into
A, which means a new kind of crawlable page and the owner's yes on the crawl
graph, not a feature of its own.

## My recommendation

1. **A now:** plan Gate C for the play-through behind Practice, as three small
   PRs behind the flag.
2. **B next,** once A is in: the tree drill, starting with the edge handled
   honestly ("your book ends here; here's what players do next") and asking you
   about the explorer data run separately.
3. C as one link from Analyse when A ships. D goes to the search backlog.

## What I'm still unsure of

- Whether B is better learning than A or just a bigger drill. A throwaway spike
  (`spikes/21`, screenshots there) says the interaction works and feels like a
  game, since the opponent decides where you go and dots show what's left. But
  it took 12 short rounds to clear the Caro-Kann's 8 positions, and most rounds
  ended on "your book ends here". So it's worth building only after the holes
  are filled.
- Whether learners want the tree at all, or arrive to look up one line. Search
  Console would say (`[local]`).
