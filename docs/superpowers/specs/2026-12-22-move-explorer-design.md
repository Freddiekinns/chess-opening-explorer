# Move explorer: play a move, and the page follows

**Status:** draft for the owner, 2026-12-22, issue #304. A clickable prototype
exists, chosen by playtest over three earlier ones. The owner has not approved
it yet. **Evidence:** `docs/reviews/2026-12-22-move-explorer-research.md`.
**Builds on:** `docs/proposals/2026-08-16-board-search-prd.md`, whose position
graph, URL and crawler rules still stand. This replaces its scope: that document
left out results by level, videos and the visitor's own games.

## Why

People come to the site in three ways. Some know the name and search. Some like
browsing families. Some think in moves: they want to play a few on a board and
see what they have reached. Nothing serves the third group.

The opening pages are good but static. The owner wants a place to explore the
same content by moving through it, and later to see their own games in it: what
they play, what wins, what loses and what to look at next.

**What makes it ours.** Every part of this exists somewhere, and a tree of your
own games is a crowded field. The closest rival, WhyThisMove, already explains
each move and shows how often your level plays it, free and with no login. It
has no win rates, videos or studies on the board, and written guides for six
openings. Five moves into an ordinary Italian Game it lost the opening's name
and its explanations.

So the content has to lead, and it has to keep going where others go blank. A
board with a table of percentages would be a copy.

## Goals

- Any visitor can play moves, on a phone or a desktop, and always know what the
  position is, what people play next and where to read or watch more.
- Results compare levels: what beginners play against what experts play.
- It works without an account and never waits on Lichess for a move.
- Every position offers a next step. A guess-the-move test was dropped in
  December because nothing came after it.

## Not goals

- No engine evaluation, no free piece placement, no courses, no scheduled
  drilling. Practising the line on the board is in: see below.
- No "you should have played X". Our opening names can't support that claim: a
  November test found about half the top "leaks" were gaps in our catalogue.
- No new indexable pages. Google dropped thousands of thin pages here once.

**It has failed even if it works when** it reads as a worse Lichess, the phone
screen is a long scroll of panels, or the content runs out while the visitor is
still in a normal opening.

## Decided by the owner

- It is its own page, and a main part of the site. Home, opening pages and
  Analyse link into it at the right position.
- No live Lichess lookups as people move. Show what we have data for, let people
  go a little off book, then stop.
- The visitor's own games can be a separate, later build.
- Video, and practising a line until you can reach the position from memory, are
  main parts of it. The aim is the opening pages' content in a moving form.
- Every move shows how often it is played and how often it wins, side by side
  and labelled. After a move, the page says in words what it means.
- Comparing levels is there when asked for, never the default view.
- The one-page structure led by the map is the right direction (2026-12-23). The
  map's columns, and one column against tabs, are still his to settle.
- It must not look or feel vibe-coded. He likes WhyThisMove's idea and not its
  finish.

## Approaches to the data

Our stats cover named openings only. Real games leave those quickly.

| At 1400-1800, games still covered after | 2 moves each | 3 moves each | 4 moves each | 5 moves each |
| --------------------------------------- | ------------ | ------------ | ------------ | ------------ |
| A. Named openings only (today)          | 69%          | 35%          | 14%          | 4%           |
| B. Plus about 16,000 common positions   | 94%          | 75%          | 47%          | 22%          |
| B+. Plus about 50,000                   | 96%          | 82%          | 57%          | 32%          |

- **A. Named openings only.** Nothing to build in the pipeline. But two games in
  three run out by move three, so the page would feel broken.
- **B. Count the common unnamed positions too (recommended).** The monthly job
  already reads every game; it would keep more positions. No Lichess limit
  applies, because the numbers ship with the site.
- **C. Do what OpeningTree does.** The visitor signs in to Lichess and their own
  account makes the lookups. It goes as deep as Lichess does, but puts a login
  in front of a site whose advantage is having none.

**Picked:** B, as the reading of "only show it where we have data, plus a little
off book". For the owner to confirm. Start with 16,000: it brings most of the
gain, and the file size stays manageable.

### What B costs

Measured on 798 positions from today's stats files.

|                                            | Per position | 16,000 more | 50,000 more |
| ------------------------------------------ | ------------ | ----------- | ----------- |
| Today's format                             | 1,898 bytes  | 30 MB       | 95 MB       |
| Slim: one list of 8 moves, counts by level | 393 bytes    | 6 MB        | 20 MB       |
| Slim, zipped                               | 147 bytes    | 2 MB        | 7 MB        |

The served data is 101 MB today, so 16,000 positions in the slim format add
about 6%. A visitor downloads one position at a time, well under 1 KB each.

## How it behaves

Every position is in one of three states.

| State            | What the visitor sees                                                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Named**        | The opening's name, a one-sentence summary, next moves, overview, plans, videos, who plays it, and a link to the full page                          |
| **Common**       | Results and next moves for this exact position. The text and videos stay with the last named opening and say so: "From the Caro-Kann, one move ago" |
| **Off our data** | The result of the move just played, if we have it, then "Our data stops here", with a way back and a link to Lichess                                |

- **The board never locks.** "Stop" means our content stops. Taking the pieces
  away punishes curiosity. _(My call.)_
- **Named openings ahead are signposted**, so a position without a name still
  says where it can lead.
- **Moves can be played on the board or tapped in the list.** Back undoes one
  move. The address holds the line, so a position can be shared.

### Practising a line

"Practise" sits beside the move list and works on the line just played, named or
not. The pieces go back to the start and the visitor plays their own side from
memory while the other side replies. A wrong move is refused; a second wrong try
shows the right one. It ends with the moves to go over, "Go again" and "Back to
exploring". It follows the owner's rules for the existing play-through: the
board never moves or resizes, and it ends by leading back. Build it on that
play-through, not beside it.

### How it avoids looking generated

- **One screen, one job.** The board and one panel. No cards inside cards, no
  dashboard of tiles, no badges, icons or decoration that carry no information.
- **Every sentence is true of this position.** Text is either written for the
  opening or worked out from the counts. No filler where we know nothing.
- **It says where its knowledge ends**, and keeps the last opening's content
  labelled with the move it belongs to.
- **The site's own look**: its board, type, colours and wording, with orange
  only where the design rules allow it.
- **The details hold up on a phone**: dragging and tapping both work, nothing
  jumps, long names and long lines fit.
- **A reviewer who did not build it** checks both sizes before the owner does.

### The page

The board stays put and everything else moves beside it (computer) or under it
(phone). `docs/reviews/2026-12-23-move-explorer-playtest.md` has the evidence,
and `docs/prototypes/move-explorer/` the clickable version.

| Order | Part             | What it holds                                                              |
| ----- | ---------------- | -------------------------------------------------------------------------- |
| 1     | **Moves**        | The map: what is played next, how often, and how often it wins             |
| 2     | **Overview**     | What the opening is, and who it suits                                      |
| 3     | **Common plans** | White and Black side by side; a move named in a plan is drawn on the board |
| 4     | **Videos**       | Pictures, playing on the page beside the board                             |
| 5     | **Studies**      | Lichess studies that cover this position                                   |
| 6     | **Master games** | Where we have them                                                         |
| End   | Full page        | A link to the opening's own page                                           |

The names match the opening page. A part with nothing in it is left out.

**No "Leads to".** An earlier version ended with openings a few moves ahead. The
map already does that, so it went. A next move without a name of its own now
says where it usually ends up ("leads to Main Line").

#### The map

- **Reads left to right in the order people ask.** Branch, how often it is
  played, the move and its name, how often it wins. "Played" sits against the
  branch because the branch's thickness is that number. The win rate has a small
  White, draw and Black bar under it and lines up down the right edge.
- **Next move, then its replies (recommended for a computer).** One move is
  always open, the most played at first, and shows up to five replies with their
  names. Pointing at another move opens that one instead. Clicking a reply plays
  both moves.
- **Next move only (recommended for a phone).** Two columns leave no room for
  names at 375px, and the names are what make the map readable.
- **Not two replies to every move.** It puts 75 pieces of text on the first
  screen against 64, shows only two replies for each move, and most of them have
  no name.
- **Not three steps.** A third column would leave about 150px each, too little
  for names. One click moves the whole map along instead.
- **The winner is never hidden.** If the move that wins most would fall under
  "more moves", it takes the last row.

#### Scrolling

| Over the 60 most played openings     | Computer, 1366x820 | Phone, 375x660 |
| ------------------------------------ | ------------------ | -------------- |
| One column, in screens of the panel  | 2.6                | 9.4            |
| How much of the panel one part fills | 25% to 63%         | 105% to 273%   |

- **A computer gets one column.** A tab would leave a third to three quarters of
  the panel empty. The links at the top show where you are and jump to a part.
- **A phone gets one part at a time.** The same links become tabs, so nine
  screens become one to three. The live opening page shows the risk of a long
  scroll: only 15 of 108 phone visitors ever had its videos on screen (nightly
  experiment, 2026-12-22).
- **Your place is kept.** Play a move while reading plans and you are still at
  the plans, now for the new position.
- **The next moves follow you.** Once the map is out of sight, a line of the
  most played moves sits above what you are reading.
- **The result of the last move sits under the board** on a computer, in space
  that was empty, so the map starts higher.

#### The rest

- **The start** offers six openings as small boards and a search, for people
  with no move in mind. Choosing one plays it out on the board.
- **All levels is the default.** The level can be changed, and the branches
  swell or shrink. "Compare levels" swaps the map for a table of the four
  levels.
- **White sits at the bottom** unless the visitor turns the board. Practice
  picks the side that named the opening, and turns the board back afterwards.
- **Game counts matter.** No win rate under 100 games, and "wins most" needs at
  least 3% of games and a lead of 1.5 points. The builder should test these
  against real counts.

The prototype holds 1,505 named openings with current figures and 1,380 unnamed
positions counted from 400,000 games of August 2021. Those older figures are for
the prototype only, and it runs out of moves sooner than the real page would.
Video pictures are missing because the private page blocks them.

## Your games, as a second build

- Load games as Analyse does, up to 500. The visitor's browser builds the tree,
  so nothing personal is stored on our side.
- Each move then also shows how often you play it and how you score, beside
  players at your level.
- "Where you lose most" lists the positions reached often enough to mean
  something, worst first. Each leads to its overview and a video.
- Small samples say so. The least number of games is set from real accounts
  before it ships.
- Analyse opens the explorer at a position. The explorer works fully without it.
- **The other way round** (raised by the owner, kept as an option): ask for the
  games first, then explore them on the board with your play and win rates
  beside everyone else's. Most people's games thin out after a few moves, so the
  general figures would carry most positions. For now the general explorer comes
  first. Comparing levels and comparing with yourself use the same view, so
  either order can be built without redesigning the page.

## Data and technical limits

- **Choosing the positions.** Take a sample of one month's games, keep every
  position reached by at least 1 game in 20,000 in the first 20 half-moves, and
  add those to the list the monthly job counts.
- **Getting the counts.** Raw files are deleted after each run and the summaries
  hold named positions only, so older months can't be topped up without a 29 GB
  download each. The cheapest route is to let the next monthly run count the
  longer list, label those positions as one month of data, and let the
  three-month window fill up behind it.
- **Size.** Use the slim record above for unnamed positions, and check the
  deployed size before committing the files.
- **One small response per position**, with every level in it, so changing level
  costs nothing. Overview and videos load when their panel opens. Cached like
  other `api/data/` routes.
- **Position graph** keyed on the board, as in the August proposal, so different
  move orders meet.
- **Crawlers.** The bare page can be indexed; every address carrying a line is
  disallowed and points back to it. Read the `seo-crawl-graph` skill first.

## Order of work

An outline, not yet a plan: a detailed one follows once the owner approves this
document. Each step is its own pull request and can be stopped after.

1. **Settle the page.** The owner tries the prototype on a real phone and picks
   the map and the layout.
2. **Choose the positions and count them.** A script picks the common positions
   from a sample month, and `tools/analysis/` counts them in its monthly run.
   This has the longest wait, so it should start first.
3. **One small response per position**: name, results by level, next moves with
   their names, and which opening the text comes from. A new API route over the
   files from step 2, plus today's named openings. It never calls Lichess.
4. **The page, without the extras.** Board, map, move list, address and the "our
   numbers stop here" state, behind a switch and out of the menu.
5. **The content.** Overview, plans, videos, studies and master games, reusing
   `PlansWithDiagram`, `VideoGallery`, `StudiesGallery` and `MasterGamesCard`,
   loaded when their part opens.
6. **Practice**, taken from `PlayThrough.tsx`. That file is about 1,500 lines
   and tied to the opening page, so expect to pull the shared part out first.
7. **Open the doors.** The menu, home, opening pages and Analyse link in; search
   engines are told what to leave alone; the measures below are switched on.
8. **Your games.** Its own issue.
9. **Decide about the home page**, once there is evidence people use it.

Steps 2 and 4 can run side by side: the page can start on named openings alone.
Launch waits for both.

## Done when (steps 1 to 3)

- At 1400-1800, at least 70% of real games are still covered after three moves
  each, measured on games not used to choose the positions.
- No move played on the board calls Lichess.
- Every state, including "off our data", offers a next step.
- On a 375px phone the board and the panel are usable together without scrolling
  the page, and nothing runs off the side.
- Missing numbers are left out, never shown as zero.
- No address carrying a line can be indexed.
- We can see how many visitors play four or more moves, which panels they open,
  how often they run off our data and how often they go on to a full page.

## Risks

- **WhyThisMove is moving fast.** It could add win rates or videos. Our depth of
  written content on named openings is the harder part to copy.
- **Popular is not the same as good.** The list ranks what people play, so its
  wording must not read as advice.
- **No proven demand.** We found people asking for "why" and for their own
  games, and nobody asking for this combination or for video beside a board. The
  prototype and the measures above are the test.
- **People have to find it.** The site has few visitors and most land on one
  page. The links in matter as much as the page.
- **Overlap.** Issue #197 (moves your level plays far more than masters) and
  #209 (unnamed moves are dead ends) cover ground this would absorb. Decide
  whether to build them on the opening page first or fold them in.

## Open for the owner

1. The map on a computer: next move and its replies (recommended), or next move
   only.
2. One column on a computer and tabs on a phone (recommended), or the same on
   both.
3. The name and place in the menu. "Explore" sits oddly beside "Discover", and
   the phone menu has three tabs on purpose.
4. Whether 16,000 extra positions is the right start.

## Left to the builder

Component structure, file format for the new stats, how the board handles
dragging against tapping, and where a visitor's games are kept in the browser.
