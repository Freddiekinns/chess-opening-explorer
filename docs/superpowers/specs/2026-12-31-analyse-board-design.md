# Analyse on the board — design

Status: approved by Fred on 2026-12-31, after eight rounds of mock-ups with real
games (Hikaru's and plumthemaster's last 100 chess.com games).

- Mock-up: the claude.ai artifact "Analyse on the board", round 8.
- Owner's decisions: the memory notes `analyse-board-redesign` and this doc.

## Why

Today's `/analyse` is a table: a record card, best and worst cards, and a list
per side. Its job, in Fred's words: **"see where I'm doing it, then go into the
ones I'm struggling in"**. The table shows _which_ openings, but not _where in
them_ things go wrong, and it looks nothing like the board pages that launched
on 2026-12-29.

The redesign puts the player's own games on the board that the home and opening
pages use. Every position shows:

- the moves you played and the moves you faced;
- how often each was played;
- how each went for you.

From there you go to the opening's page to study it, or back to your list.

## Goals

- A board of your own games: arrows and percentages for the moves from each
  position, and a table of those moves with won/lost per move, named with the
  opening each leads to.
- Your openings list (families by default, or openings one by one; sorted by
  most played or win rate), one side at a time. A row puts its position on the
  board.
- One side choice for the whole page.
- It should feel like the opening page:
  - the same board, move strip and controls;
  - the name with a fixed-height box, so nothing jumps;
  - Study where Save sits.
- Keep what today's page has that still earns its place:
  - the landing form, its note and the sample reports;
  - progress, errors and cancel;
  - "Analyse another player";
  - the family grouping, and the sort labels.

## Non-goals

- No engine evaluation and no "what to play instead" yet. The "where it goes
  wrong" step is the next design, not this build.
- No new API route. The games fetch is unchanged; the tree is built in the
  browser from the PGNs already downloaded.
- No change to the board pages themselves.

## Anti-goals

These would make it a failure even if it works:

- Numbers that are not the player's real games. Never fabricate; a position no
  game reached shows an explicit empty state.
- Counting a game twice in the list: rows must add up to the games they claim.
- The page jumping as you play moves or switch views.
- A board that waits on the network after the analysis has finished.

## Decisions (Fred's, from the mock-up rounds)

- **Phone: board first, list below.** On phone and narrow screens, one scroll:
  - the side cards ("As White" / "As Black", won on the left, lost on the right,
    draws as the grey part of the bar);
  - the name, in a fixed two-line box, with the record and Study in one row
    under it;
  - the board, then the move strip (one line, starting "Start"), then back,
    forward and reset;
  - the moves table: "Your moves" or "Moves you face", Move · Games · Won/Lost,
    top five, then "Show all N moves";
  - "Your openings": an As White / As Black switch (the same state as the
    cards), Families/Openings, and the sort.
- **Desktop: the opening page's layout** (≥ 768 px, the site's `useIsMobile`
  breakpoint).
  - Left column: the side cards above the board, then the strip and controls
    (back, forward, "Start again").
  - Right column: the name with "Study this opening" beside it, the record as a
    full-width bar with won / drawn / lost under it, then two tabs.
    - **Next moves** is first and opens by default. Fred: how you did against
      what's on the board matters more than your openings list.
    - **Your openings** is second.
  - **The page scrolls as one, but the site bar, the board column and the right
    column's head (name, record, tabs, and on the Your openings tab its controls
    and column heads) stay pinned.** Scrolling anywhere moves only the tab's
    content. Changing tab, grouping or sort starts the list at its top.
  - A list row sets the board in place: no scrolling, the row is highlighted.
    The family containing the board's position is highlighted too.
  - The board is sized to the window's height (at most 560 px), so the whole
    left column fits under the site bar.
- **Families by default, every visit.** Openings is the other view. Neither is
  remembered.
- **Families seen in only one game** group into a closing "Played once" row (two
  or more such families; a lone one stays a family row).
- **Sort labels**: the site's own — Most played, Highest win rate, Lowest win
  rate. Rows with fewer than 3 games sort after the rest, with a footnote.
- **Colours**: the personal-performance tokens (`--color-perf-win/draw/loss`).
  - The bar's parts are separated by a 3px gap and rounded, so green and red
    don't clash.
  - Words teach the colours on the side cards and record; elsewhere it's numbers
    either side of the bar, under a Won/Lost column head.
- **One-game rows are quieter, not faded**: secondary text colour, bar at half
  opacity, with a footnote "Quieter rows were played in only one game".
- **Study** is an orange outline button like Practice. It opens the opening page
  in the same tab, with today's `?ref=personal&platform&username` link.
  - It keeps its place, hidden, when the position has no named opening.
- **Opening names stay as Lichess gives them** (never normalise
  Defense/Defence).
- **Paste a game is removed** from `/analyse`. Fred, 2026-12-31: it was there
  because three visits used it in ten weeks, and it now lives nowhere. The
  component stays in the repo until a separate clean-up.
- **"Analyse another player"** (a smaller button with an icon; "Another player"
  on phone) opens today's form in a sheet.

## How it works

### Data: a position tree beside today's lists

`analyseGames` (`packages/shared/src/utils/personal-analysis.ts`) gains a `tree`
per side.

- For each classified game, the first 24 plies are replayed with chess.js.
  - Each position (keyed by its 4-part FEN) counts games, wins, draws and
    losses.
  - Each move from it counts the same, with its SAN, from and to squares, and
    the position it leads to.
- A position that is a named opening in the openings map carries its name, ECO
  and family id.
- To keep the cache and fixtures small, positions reached by only one game keep
  their counts, but not their own moves. A move whose next position had one game
  still shows, quieter.
- `DashboardData.asWhite`/`asBlack` and the family rollups stay exactly as they
  are: each game counted once at its deepest named opening. The list uses them,
  so rows add up (this fixes the mock's double counting in Openings).
- The sessionStorage cache key moves to `v5`; a v4 snapshot without a tree is
  re-analysed rather than drawn without a board.
- The sample fixtures are regenerated with `npm run sample:generate`, the same
  `analyseGames`, as `tools/sample-reports/README.md` requires.
  - They grow (the tree), so check each stays under a couple of hundred KB. If
    one doesn't, lower its game limit.

### The page

- `PersonalOpeningStats` keeps its states (landing, progress, error, result) and
  the form. The result view is replaced by `AnalyseBoard`, a new component in
  `components/personal/`. It takes the dashboard, the player and the platform,
  and owns side, line, tab, grouping, sort and expanded families.
- **The board is `ExplorerBoard`**, the home page's board.
  - Its `arrows` are the moves from the position: up to five, each at least 5%.
  - `legal` allows only moves that some game played from this position, so
    tapping or dragging a piece plays a real move from your games.
  - Its own move strip (`MoveStrip`) and controls are reused where their props
    fit. Where they don't, the parts are copied into `components/personal/` with
    the same CSS tokens, not bent to two callers.
- **The list rows** reuse today's family aggregation (`useFamilyRollups`,
  `familyAggregation.ts`), drawn in the new row style. A row's opening has
  `moves`; the board replays them with chess.js to put that position up. Any
  move order reaches the same FEN-keyed node.
- **Layout**: CSS Modules, design tokens only. Phone vs desktop is the site's
  `useIsMobile`. The desktop pinning is `position: sticky` (the top bar, the
  left column, the right head), with `overflow: clip`, not `hidden`, on any
  ancestor (see `packages/web/AGENTS.md`).

### Analytics

Following "whatever a visitor can press sends an event", a new `analyse_action`
with `{ what }` covers:

- `move`, `side`, `tab`, `group`, `sort`, `family`, `line`, `study`, `another`,
  `show_all`;
- `analyse_run` and the existing events stay as they are.

It is never sent with a username or a move list.

## Done when

1. `/analyse` with results shows the board, the moves table and Your openings as
   above, on a phone (390 × 844 and 360 × 740) and a computer (1440 × 900 and
   1280 × 800). Checked with screenshots by a reviewer that did not build it,
   who answers: what does the learner now know, and where do they go next?
2. Playing five moves and going back to the start moves neither the board nor
   the controls (measured).
3. Switching Families/Openings, side or sort keeps the list where it was on
   phone, and starts it at its top under the pinned head on a computer.
4. Every row's games add up to the side's matched games.
5. Study goes to the opening page, in the same tab, with the existing
   `ref=personal` link.
6. The landing form, sample reports, progress, cancel and errors work as today.
   The sample reports render the board from regenerated fixtures.
7. `npm run test:all`, `npm run build`, `npm run test:e2e` and
   `npm run build:vercel` pass. `analysis.spec.ts` is updated for the new
   headings.
8. Bundle size: the board view loads with the result, not on the landing screen.
   The page's first-load size stays within `bundle-limits.json`.

## Left to the builder

- Exact component split inside `components/personal/`. Copy, don't
  over-abstract: no shared component for a single caller.
- Whether `MoveStrip` and the home page's controls take the new caller as-is.
- The precise copy of empty states. Reuse the mock's: "Only one of your games
  reached this position, so there is nothing to compare yet." / "Your games
  split up here: each one went a different way."
