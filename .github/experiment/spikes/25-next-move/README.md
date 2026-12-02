# Spike 25 — is there a next move to ask about? (night 13, idea 37)

`next.js` over all 12,377 named positions: at Intermediate (1400), a "clear"
next move has 100+ games and a top move with 40%+ of them (`out.txt`).

| Games at the position (1400) | Positions | Clear next move |
| ---------------------------- | --------- | --------------- |
| under 100 (2,956 have none)  | 4,681     | 0               |
| 100–1,000                    | 2,995     | 69%             |
| 1,000–10,000                 | 2,665     | 65%             |
| 10,000+                      | 2,036     | 62%             |

So "what does White play next here?" exists on **5,067 of 12,377 pages (41%)**,
and on none of the 4,681 rarest (true by construction: the rule needs 100
games), which are the obscure named lines Google sends people to
(`baseline.md`). Even popular positions split too evenly a third of the time.
Idea 37 only works for everyone if it asks about the line's **own** moves ("this
position came from 7.Nf3; play the line"), which needs no stats and is the
play-through's memory step shrunk to one move.
