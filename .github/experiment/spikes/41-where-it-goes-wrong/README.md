# Spike 41: where a player's own games go wrong (2027-01-01)

Asked because "where it goes wrong" is the owner's next design question for the new
`/analyse` ([#326](https://github.com/Freddiekinns/chess-opening-explorer/pull/326)). Ideas 47 to 51.

**Data.** The newest rated games (300 to 400 each) of 72 ordinary chess.com players, picked
at random from eight countries' public lists. Totals only; no names or games are kept here.
**Most are beginners:** middle rating 823, and only 6 of 72 are over 1300. Engine: Stockfish 16.

## 1. An opening's win rate over 100 games is mostly luck

For each player and side: the opening family with the lowest win rate in 100 games (3+
games, as the page's "Lowest win rate" sort does; its default is Most played), then the same opening in the next 200.

| | In the 100 games | In the next 200 (95% range) |
| --- | --- | --- |
| Lowest win rate, against the player's other openings | 28 points below | 2 above (2 below to 5 above) |
| Highest win rate | 32 points above | 1 above (2 below to 4 above) |

**Little or nothing carries over.** The critic rebuilt this four other ways (wins only, games
interleaved, adjusted for opponents, looking back instead of forward): the lowest opening came
out between 3 below and 3 above.

The lowest one was below the player's average again 45% of the time: a coin toss. Asking for
5 or 10 games first changes nothing clear. Other signals per opening are weak too: correlation with
the later win rate is 0.04 for the win rate, 0.17 for the engine's score after 12 moves,
0.18 for how the line does at that level (`signal.py`).

## 2. The same mistake, made again and again: real, but small

- In their last 100 games 62 of 72 players made the same inferior move 3+ times (5+ points
  of winning chance, by engine), usually by move 3. A low win rate doesn't point to them.
- They are often choices, such as 1.e4 e5 2.Qh5. Putting them all right is worth about
  0.1 points per 100 games (middle player; most 1.3), by how the better move scores at the level.

## 3. Games that get away by move 12: common, and they cost

| After 12 moves the player is | Share of games | They score |
| --- | --- | --- |
| 3+ pawns behind | 17% | 27% |
| level, within a pawn | 33% | 51% |
| 3+ pawns ahead | 18% | 75% |

- The middle player has 15 such games in 100; 70 of 72 have five or more.
- **It is not most losses.** About a quarter of losses were 3+ pawns down by move 12; over half were
  level or better. Opponents slip just as often (18% ahead against 17% behind).
- Not explained by stronger opponents (9 rating points higher on average), and all 72 players
  scored worse in these games than in their level ones. Still an association: it isn't what
  fixing the move would earn.
- Looking at each player's newest 12 (864 games), in 626 (72%) one move took the game from
  playable to clearly worse (the last such move, if several). These get more common with every
  move up to 12, where we stopped looking.
- **Only 17 of the 626 were in a position the site has a name for.** So opening pages and
  level stats can't show this; it needs an engine on the player's own games.
- Rechecked deeper, 89 of 90 are still mistakes (10+ points); on the full rule, 64 of 70 (critic).

## 4. A browser can find them

A small Stockfish (the `stockfish` npm package's lite single-threaded build, 1.8 MB, fetched
only when asked for) went through one player's last 100 games in 4 seconds here. Another's
took 7, so perhaps 30 on a slow phone: that is an estimate, not a phone test. It is a **new dependency with a GPL-3
licence,** so it needs the owner's yes.

## 5. The clock: no

Time per move falls with practice (a pause in 4.8% of first meetings, 1.0% after ten), but the
move of the first pause says nothing about results (0.05), and only 18 of 72 players have a
position where they regularly stop.

## The mock-up

`phone.png`, `computer.png`: the #326 page with a real, unnamed player's last 100 games
(rated 924). `mockup.patch` is the code. Tapping the board doesn't answer yet.

## What the critic said against it

- It answers a different question: one-off tactics, not the opening someone struggles in. A
  better version opens from an opening's row ("Scandinavian: 5 of these 14").
- Lichess's "Learn from your mistakes" (free) and chess.com's Game Review do this one game at
  a time. Going across 100 games, openings only, is the difference.
- Several moves are often about as good, so a build must accept any of them.
- "Study this opening" is a weak exit, as the opening's page won't have the position.

## Not shown

Whether trying your own lost positions again makes anyone better, whether anyone would
(6 people ran `/analyse` in 90 days), and stronger players.

**Run it:** `fetch.py`, `parse.mjs`, `m12.py`, `engine.py`, `collapse.py`, then the rest.
