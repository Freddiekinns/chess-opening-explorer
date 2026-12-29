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
- **By pasting a game**: on the Analyse page.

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

### Performance Insights

- **Color-Based Performance**: Compare your winning percentages as White vs.
  Black (side-by-side columns on desktop, an As White / As Black switch on
  mobile).
- **Family Rollups**: Group openings by family (e.g. Sicilian, Vienna, French)
  to see an aggregate W/D/L distribution per family, then expand a family to its
  per-variation breakdown. Each side has its own `Group by family` toggle
  (default on) and `Sort` control (most played / highest / lowest win rate);
  uncategorised openings collapse into a single footnote line.
- **Strengths & Weaknesses**: Identification of "Top-performing" openings vs.
  those "Needing Work" (based on personal history). Only a line with 3+ games
  can headline, stated as "won X of Y"; "Needs work" ranks by games lost. With
  no such line the cards are replaced by one line saying so.
- **Distribution Bars**: Every row shows a win/draw/loss distribution bar with
  counts and percentages — the same graph in both the family and all-openings
  views.

### Improvement Loop

- **Contextual Study**: Click any opening in your personal stats to go straight
  to its page to practise the main line.
- **Deep Historical Search**: Direct links back to the original platform to see
  all your games in a specific line.
