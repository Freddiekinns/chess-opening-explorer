# Spike 18 — your own games against the book (night 12, ideas 4 and 29)

The owner's starting point: "linking a learner's own games to that book could be
unique". The deviation-trainer PRD (slice 2, never built) rests on one
assumption: a club player keeps **leaving** the line at the same place, so the
site can say "here is where you go wrong; drill the line". Tested on real games.

## Data

One shard of the Lichess CC0 game database on Hugging Face
(`Lichess/standard-chess-games`, 2025-09, shard 30, 1.4M games, downloaded into
the container only). The first 400,000 rows (a few hours of play), rated blitz
and rapid, players rated 1000–1800 with 20+ games: **330 players**; the first
300 read, median 23 games each. No names are kept; aggregates only.

"The book" is every position along every named line in `api/data/eco` (many
intermediate positions are not named themselves; the first run missed that and
counted 1.e4 c6 2.Nf3 d5 as leaving the book). "Popular lines" are the 2,340
lines of `spikes/17` (3+ ply, 5,000+ games at 1400). `leave.mjs`.

## Results

- **Leaving the book is early and it is a habit.** 211 of 300 players leave the
  book at the same position in 2+ games. Median: ply 4. But in **302 of 361**
  such positions the player played the **same move every time**: 1.e4 e6 2.Nc3
  c6, 1.d4 Nf6 2.Nc3 e6 seven times out of seven. That is a repertoire choice,
  not a forgotten line. "You keep going wrong here" would be false for most of
  them, and "your move scores worse" needs the engine (night 9: score is not
  soundness).
- **Their games do reach the site's lines.** A median **84%** of a player's
  games pass the end of a popular line, mostly short ones (3–5 ply). A 6+ ply
  line recurs in 2+ of their ~23 games for **168 of 300** players, in 3+ for
  67. Examples: Scandinavian Valencian 4 times in 30 games; King's Gambit 2...d6
  3.Nf3 Nc6 3 times in 27; London twice and the Dragon twice in 20.

## What it means

- **Not supported: "the line you keep forgetting".** The repeated move is the
  same move, not a varying slip, so whatever it is, it is not forgetting.
  Whether it is a fair choice or a misconception the data cannot tell (the
  critic, same night): "you keep going wrong here" would need the engine's
  verdict on the player's move, and night 9 showed score is not soundness. The
  sample is also biased to binge blitz players (20+ games in a few hours), and
  "the book" is the whole ECO tree, not the player's intended line. 59 of 361
  positions (16%) did vary.
- **Holds (idea 29): "your lines".** From a player's own games, the lines
  they actually reach most, each opening the play-through. The Analyse page
  already fetches up to 500 games by username and links each opening to its
  page; with 500 games instead of 23, a 6+ ply line recurring is the norm, not
  half. The join is a link that exists today (Analyse row → page → Practice).
  The risk is not data but traffic: `/analyse` had 24 views in a month.
