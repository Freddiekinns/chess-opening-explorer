# User Journeys and Core Functionality

The main journeys, for judging completeness and planning E2E tests.

## 1. Find an Opening (Home)

One page, `BoardHomePage`, is home and every opening, so the board and the way
back stay put between them.

- **Home**: search, three openings of a kind (yours first, once saved), Analyse
  and every opening. The board is beside them; on a phone it has its own button.
- **By playing**: move the pieces, or pick a next move, and the page names what
  you have reached. Past the last named position it says so and lists the moves
  that lead back to the book.
- **By searching**: names, moves, ECO codes, or an idea ("aggressive gambit for
  white"). Before two characters are typed the box offers recent openings, the
  repertoire (up to 5) and Surprise me (on home, one of the hand-picked lines).
  On a phone the top bar's search opens over the page. One search box shows at a
  time.
- **By browsing**: "All openings", most played first, narrowed by rating, style
  and family; with a level saved, ranked by that level's games. All rated
  Lichess players, not masters.

### Repertoire

- Star an opening to save it in this browser. Home shows the last three and See
  all; `/repertoire` lists, opens and removes them.

---

## 2. Learn an Opening

Any way in opens `/opening/<fen>`. A phone reads it as one scroll, with a bar to
jump between sections once the board has gone; a computer has tabs beside the
board. Start again goes home.

- **What it is**: name, the moves that reach it, the idea in a few lines, and
  the openings it comes from.
- **How it scores**: White, draw and Black for the chosen rating, or masters.
- **Next moves**: the most played replies with how often and how they score;
  hover draws one on the board, a click plays it. Arrow keys and the move strip
  step through the line, and Back is where you were before it.
- **Common plans**: White, Black, both sides. Moves, squares, pieces and
  castling words that pass a legality check are buttons that draw on the board;
  ones that fail stay text (`plan-check.js`). A phone keeps a second board in
  view above them.
- **Videos, studies and master games** for the exact position, three of each
  first, with searches to find more.
- **Share**: a link that opens on the same side, moves and tab; FEN and Lichess
  analysis are beside it.
- **Practice** takes over the page's board in place, from either side:
  - **Watch**: the line plays itself, pausing where players at your level part.
    A short opening is carried on to your fourth move.
  - **From memory**: play your side in parts of two moves; a part with a miss
    repeats until clean, then the whole line once. Can be started directly.
  - **Test** (about 7% of openings, hidden on the rest): surprise replies common
    at your level, then Lichess puzzles from games that began in this line.
  - **Finish**: back to the opening, or on to the line most players enter next.
    Back, × and Escape close it.
- **Report a mistake**: "Help make Opening Book better" in the footer.

---

## 3. Analyse Games Page (Personal Explorer)

Connect your real-game performance with the opening database.

### Data Integration

- **Personal History Import**: One-click import from Chess.com or Lichess.
- **Smart Filtering**: Automatically identifies Rated Rapid, Blitz, and
  Classical games (excluding Bullet and variants).

### On the board (since 2026-12-31)

The results are your games on the home page's board, one side at a time (As
White / As Black cards above it; the first 24 plies of each matched game).

- **From each position**: arrows and "Your moves" or "Moves you face": how often
  each was played, won and lost per move, and the opening it leads to. A
  position only one game reached says so rather than showing a split.
- **Your openings**: families by default, or openings one by one; Most played,
  Highest or Lowest win rate (under 3 games after the rest). Families met once
  share a closing "Played once" row. A row puts its position on the board.
- **Weak spots**: up to three positions, from 4 or more games, that went 15 or
  more points under your usual score for that side, lowest score first. A spot
  puts its position on the board and shows Next moves from it, with "Back to
  weak spots". No spots says so.
- **Layout**: a phone is one scroll (cards, name, board, moves, list), with a
  Next moves / Weak spots switch over the moves. A computer has the opening
  page's layout, with Next moves, Your openings and Weak spots as tabs beside
  the board; the board column and the head of the right column stay pinned while
  the list scrolls.

### Improvement Loop

- **Contextual Study**: "Study this opening" beside the name goes to the
  opening's page, on your side, to practise the main line.
- **Deep Historical Search**: Direct links back to the original platform to see
  all your games in a specific line.
