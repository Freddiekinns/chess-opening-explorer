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

One page, in one order at every size. The board stays in view throughout: on the
left on a desktop, on top on a phone. Everything else is one column beside or
under it. This came out of the playtest
(`docs/reviews/2026-12-23-move-explorer-playtest.md`), which has the evidence.

1. **Name and result.** What this is, who wins from here, and one sentence on
   the move just played: how often it is played and how it does against the
   average.
2. **The map of next moves.** A branch per move, thicker the more it is played,
   with the move and its opening name written beside it. Each move shows
   **Played** (share and number of games) and **White wins** or **Black wins**,
   and can be sorted by either. When the most played and the most winning moves
   differ clearly, a line says so. On a desktop the likely replies branch off
   again; on a phone they are a line of text under each move.
3. **The idea**, then **Plans** for White and Black. Moves named in a plan are
   underlined, and pointing at or tapping one draws it on the board. The site's
   plan reader (`planReferences.ts`) already does the hard part: 1,493 of the
   1,505 openings in the prototype have a plan it can draw.
4. **Videos**, with pictures, playing on the page beside the board.
5. **Where it can lead**: up to four named openings a few moves ahead, as small
   boards. This is what gives a browsing visitor a reason to click again.
6. **Who plays it**, where master games are available, and the full page link.

- **Links to each part** stay in view, so plans and videos are one tap away.
- **The start** offers well-known openings and a search, for people with no move
  in mind. Choosing one plays it out on the board.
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

1. **Prototype.** Built and playtested. The owner approves it on a real phone.
2. **Data.** Position graph, longer position list, the new response.
3. **The explorer**, with links from home, opening pages and Analyse.
4. **Your games.**
5. **Decide about the home page**, once there is evidence people use it.

The data work can start before the screens are settled. Launch waits for both.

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

1. Whether the playtested page is the one to build.
2. The name and place in the menu. "Explore" sits oddly beside "Discover", and
   the phone menu has three tabs on purpose.
3. Whether 16,000 extra positions is the right start.

## Left to the builder

Component structure, file format for the new stats, how the board handles
dragging against tapping, and where a visitor's games are kept in the browser.
