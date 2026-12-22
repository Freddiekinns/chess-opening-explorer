# Move explorer: play a move, and the page follows

**Status:** draft for the owner, 2026-12-22, issue #304. Screens are not
designed yet; the prototypes in step 1 settle them. **Evidence:**
`docs/reviews/2026-12-22-move-explorer-research.md`. **Builds on:**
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

- No engine evaluation, no free piece placement, no drilling or courses.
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

### What leads and what folds away

The biggest risk is showing everything at once. The starting point for the
prototypes, on a phone:

```
┌──────────────────────────┐
│          board           │  stays in view
├──────────────────────────┤
│ 1.e4 c6 2.d4 d5     ‹  › │
│ Caro-Kann Defense        │
│ One sentence on the idea │
├────────┬────────┬────────┤
│ Moves  │ Learn  │ Watch  │  one panel at a time
├────────┴────────┴────────┤
│ 3.e5    you 31%  exp 44% │
│ 3.exd5  you 28%  exp 15% │
└──────────────────────────┘
```

(Those percentages are placeholders. Prototypes use real ones.)

- **Moves** opens first: one line per move with its result, at the visitor's
  level beside experts (2200+). The expert column is our own data, so it is
  instant. Rare moves collapse into one "Other" line.
- **Learn** holds the overview, plans, style tags and the link to the full page.
- **Watch** holds the matched videos. They are matched to an opening, not a
  move, so they change when the opening changes.
- **Who plays it** comes from the master games lookup. It loads only when asked
  for, because that lookup shares a limit of 25 requests a minute.
- On a desktop the board sits left and the panels right, with more open at once.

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

## Data and technical limits

- **Choosing the positions.** Take a sample of one month's games, keep every
  position reached by at least 1 game in 20,000 in the first 20 half-moves, and
  add those to the list the monthly job counts.
- **Getting the counts.** Raw files are deleted after each run and the summaries
  hold named positions only, so older months can't be topped up without a 29 GB
  download each. The cheapest route is to let the next monthly run count the
  longer list, label those positions as one month of data, and let the
  three-month window fill up behind it.
- **Size.** The served data is 101 MB today, 25 MB of it per-position stats. Use
  a slimmer record for unnamed positions, and check the deployed size before
  committing the files.
- **One small response per position**, with every level in it, so changing level
  costs nothing. Overview and videos load when their panel opens. Cached like
  other `api/data/` routes.
- **Position graph** keyed on the board, as in the August proposal, so different
  move orders meet.
- **Crawlers.** The bare page can be indexed; every address carrying a line is
  disallowed and points back to it. Read the `seo-crawl-graph` skill first.

## Order of work

1. **Prototypes.** Two or three clickable versions, phone and desktop, with real
   data. The owner picks one on a real phone.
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

1. The name and place in the menu. "Explore" sits oddly beside "Discover", and
   the phone menu has three tabs on purpose.
2. Whether 16,000 extra positions is the right start.

## Left to the builder

Component structure, file format for the new stats, how the board handles
dragging against tapping, and where a visitor's games are kept in the browser.
