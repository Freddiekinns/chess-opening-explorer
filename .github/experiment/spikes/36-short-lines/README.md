# Spike 36 — why people stop in practice: most of the lines are over at once (2026-12-24)

Question: half the people who start a play-through finish it. Why do the rest
stop? Production PostHog, `$REAL`, 12-15 to 12-23, totals only.

## Finishing meant playing one or two moves

| Page's line | Sessions of practice | Finished | Stopped in Watch | in memory | in the test |
| ----------- | -------------------- | -------- | ---------------- | --------- | ----------- |
| 1–3 plies   | 12                   | 5        | 4                | 3         | 0           |
| 4–6 plies   | 7                    | 1        | 0                | 6         | 0           |
| 7+ plies    | 4                    | 1        | 0                | 2         | 1           |

23 sessions from 12 people; one person made 5 or more of them, so read this as
a direction, not a rate. The five short finishes took 2 to 10 seconds in the
memory step. So `playthrough_complete` mostly counted practice that was over
before it began, and "half finish" (night 11, the brief) was the wrong comfort.

"Stopped in memory" can't be read either: a learner who plays the whole line
and presses "Back to the page" sends the same abandon as one who gives up. The
prototype adds `playthrough_played`.

## It is a regression, and ours

The old practice mode played short lines on ("the 'Move 1 of 1' problem", up to
six plies). The play-through was given the page's named moves only, so the
extension went when it was switched on, 12-15. The reviews missed it: the
walks named in the journal used longer lines.

Over 90 days, 210 of 365 opening pages viewed are under 8 plies, with 54 of the
74 practice starts counted by person and page.

## Which moves to add (`rules.mjs`, Stockfish 16, depth 16, level 1400)

| Rule                                          | Pages extended | Added moves | Lose 100+ cp | 50–99 cp |
| --------------------------------------------- | -------------- | ----------- | ------------ | -------- |
| Old: most games in the named tree             | 130 of 209     | 432         | 6            | 22       |
| **The learner's level's most played, named**  | 115 of 209     | 382         | 1            | 6        |
| Expert's most played, named                   | 117 of 209     | 458         | 0            | 7        |

A move counts from 15% of 500+ games. The old rule took 2.Nf3 to 5.Bxf7+ in the
Noa Gambit; the level's rule goes to the Italian at 1400 and the Ruy Lopez at
2200. The level's rule was picked because it is what the learner will meet.
94 of 209 pages stay as they are: nothing named and common follows.

The table is before the critic's fixes. The prototype also needs two added moves,
so either side has one to play: 88 of the 209 pages get a longer line at 1400
(78, 95 and 97 at the other levels). Pages with a test go from 58 to 86 at 1400
(57 to 76, 56 to 77, 53 to 75), and no side loses one. The rest stay as they
are: nothing named and common follows. The Bishop's Opening is one of them.

`extend.mjs` counts the old rule; both take the page list from the analytics
skill, which isn't committed.
