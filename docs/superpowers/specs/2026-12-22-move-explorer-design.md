# Move explorer: play a move, and the page follows

**Status:** draft for the owner, 2026-12-22, issue #304. A clickable prototype
exists, redesigned on 2026-12-23 after a design review. The owner has not
approved it yet. **Evidence:**
`docs/reviews/2026-12-22-move-explorer-research.md` and
`docs/reviews/2026-12-23-move-explorer-design-review.md`. **Builds on:**
`docs/proposals/2026-08-16-board-search-prd.md`, whose position graph, URL and
crawler rules still stand. This replaces its scope: that document left out
results by level, videos and the visitor's own games.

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
- The one-page structure led by the map is the right direction (2026-12-23).
  Three columns were too much and the board was too small: he wants a big board.
- Changing tab must not scroll the page. He leans towards tabs over one scroll,
  but has not made the final call.
- Plans are drawn on the actual board, and look and work as Common plans does on
  the opening pages, with single moves shown as well as the whole plan.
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

| State            | What the visitor sees                                                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Named**        | The opening's name, two sentences on what it is, next moves, plans, videos, studies, master games, and a link to the full page                                 |
| **Common**       | Results and next moves for this exact position. The text and videos stay with the last named opening and say so: "From 2...d6, the last move here with a name" |
| **Off our data** | What was unusual ("3.h4 is rare here. Most players choose 3.d4."), the usual plans the side to move can still start, a way back and a link to Lichess          |

- **The board never locks.** "Stop" means our content stops. Taking the pieces
  away punishes curiosity. _(My call.)_
- **Named openings ahead are signposted**, so a position without a name still
  says where it can lead.
- **Moves can be played on the board or tapped in the list.** Back undoes one
  move. The address holds the line, so a position can be shared.

### Practising a line

"Practice" sits beside the move list from four half-moves on, named or not, and
is left out once a line goes past our numbers: nobody should memorise 3.h4. The
pieces go back to the start and the visitor plays their own side from memory
while the other side replies. A wrong move is refused; a second wrong try shows
the right one. It ends with the moves to go over, "Go again" and "Back to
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
(phone). `docs/prototypes/move-explorer/` is the clickable version, and
`docs/reviews/2026-12-23-move-explorer-design-review.md` says why each part is
as it is.

**On a computer the board stays put and everything else is in tabs beside it:**
Moves, Plans, Videos, Studies, the same four as on a phone. The title, two
sentences and the result bar sit above the tabs and don't change with them. The
board is as large as the window allows, about 625px on a 1366x768 screen against
about 430px on today's opening page. Changing tab never scrolls the page. If a
tab holds more than fits, only that side scrolls. The tab you chose stays open
as you play, so you can play on with the plans in view.

The other version in the prototype puts plans, videos and studies underneath in
one scroll, with a bar that sticks to the top and a second, smaller board beside
the plans, because the large one has scrolled away.

**Plans work as they do on the opening pages:** "Common plans", then White,
Black and Both sides, with each move, route, square or piece underlined.
Pointing at an underlined move draws only that move on the main board, with any
move it follows drawn fainter, and says it in words. Pointing at the rest of the
line draws the whole plan. A click keeps it there and Escape clears it. The
build should reuse `parsePlan` and the opening page's reference styles, not
write new ones.

**Pointing at a next move, or a reply to it, draws it on the main board.**

**On a phone:** board, move list, then four parts one at a time: Moves, Plans,
Videos, Studies. They never change place, and an empty one is dimmed. Moves
opens with one sentence saying what the opening is.

#### The branches

- **A branch is as thick as the move is popular**, all the way along, and a
  popular move gets a taller row. The spare height holds the usual replies.
- **Two numbers per move:** played, and wins for the side to move. Either
  heading sorts the list. Bold marks a move that scores best outright and at
  least 3 points above the most played one.
- **"often ..."** names the opening a nameless move leads to, only when more
  than half of games get there.
- One line underneath says how many rated Lichess games it comes from. The level
  menu gives the rating ranges, and holds "Compare levels".
- No win rate under 100 games.

#### When a move is played

- The chosen row goes back towards the board and its replies take its place.
  Stepping back runs the other way. With reduced motion it simply changes.
- The result bar under the board slides to its new value. A sentence appears
  only when the move changed the result by 3 points or more.
- The reading changes only when the opening does, and keeps your place in it.
- Nothing reacts to a resting pointer until it moves.
- The address holds the line and which side is at the bottom. It replaces the
  last entry, so the browser's Back leaves the page and does not step through
  every move.

#### Plans

- Your own side first. One sentence each, with moves you can see.
- Pointing at or tapping a plan draws all its moves, the other side's fainter.
  On a phone the board follows the plan being read.

#### The start

Twelve openings as a plain list in the three groups a repertoire needs: as
White, as Black against 1.e4, as Black against 1.d4. Choosing one plays it out,
and the Black ones turn the board. Practice also picks the side that named the
opening, and turns the board back afterwards.

### The writing

77% of today's 1,505 overviews say who the opening is perfect for, or something
close to it. The page shows two or three sentences and no more, so each has to
say what the move does and what kind of game follows. Rules for the text:

- Nothing that would be equally true of another opening.
- No "perfect for", "ideal for", "one of the most".
- A plan is one sentence with a move in it.
- British spelling in the prose, opening names as Lichess has them.
- A strong player checks it before it ships.

`copy-samples.json` holds 32 examples, written from the sourced notes in
`tools/data/style-briefs/` (about 1,400 openings).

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
   the layout.
2. **Choose the positions and count them.** A script picks the common positions
   from a sample month, and `tools/analysis/` counts them in its monthly run.
   This has the longest wait, so it should start first.
3. **One small response per position**: name, results by level, next moves with
   their names, and which opening the text comes from. A new API route over the
   files from step 2, plus today's named openings. It never calls Lichess.
4. **The page, without the extras.** Board, map, move list, address and the "our
   numbers stop here" state, behind a switch and out of the menu.
5. **The content.** Summary, plans, videos, studies and master games, reusing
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

## Done when (steps 1 to 7)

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

1. Where plans, videos and studies go on a computer: tabs beside the board
   (recommended, and where the owner is leaning), or underneath in one scroll.
2. Whether to rewrite the opening text from the researched notes, as in the 32
   samples. It decides how good this page feels more than the layout does.
3. The name and place in the menu. "Explore" sits oddly beside "Discover", and
   the phone menu has three tabs on purpose.
4. Whether 16,000 extra positions is the right start.

5. **What the explorer is to the opening pages.** Raised by the owner on
   2026-12-23 and undecided: does it give snippets and lead people into the full
   page, or replace it? Suggested for the first build: the useful part of
   everything, with a link to the full page. The opening pages stay as they are,
   because search engines index them and most visitors land there. How many
   people click through to the full page is the evidence for deciding whether
   the two should later become one design.

## Left to the builder

Component structure, file format for the new stats, how the board handles
dragging against tapping, and where a visitor's games are kept in the browser.
