# Annotated board prototype

A clickable mock-up of the move explorer (#304), and the owner's favourite of
the two so far. It is for deciding how the page should look and work. None of
this code ships: the real page is built from the site's own components.

**The build plan (2026-12-25) is on issue #304:**
https://github.com/Freddiekinns/chess-opening-explorer/issues/304#issuecomment-8079233607

It started as a fresh look at the earlier prototype in `../move-explorer/`,
which has the research, the design document and the playtests behind it. Where
the two disagree, this one is newer.

## Carry on from anywhere

The newest version is on the branch `claude/funny-tesla-ldltap`;
`docs/annotated-board` is older. In a cloud session, pick this repository and
that branch, then:

```bash
npm ci
npx playwright install chromium                      # only if it is missing
python docs/prototypes/annotated-board/build-thumbs.py  # video pictures, needs Pillow
node docs/prototypes/annotated-board/check.mjs       # under a minute
```

`check.mjs` uses the page like a visitor at computer and phone sizes, prints
what failed and saves pictures to `shots/`. Look at the pictures too: a layout
can pass every check and still look wrong. If the cloud can't download Chromium,
set `PLAYTEST_BROWSER` to one already installed. To click through it on a
computer, add `--serve` and open the address it prints.

**Showing it to the owner.** They play with it through a private Claude artifact
called "Opening Book, annotated board". After a change:

1. Find it by title in the artifact list and read its current version.
2. Update that same artifact, naming the version you read. It holds
   `index.html`, `app.css`, `app.js`, `positions.json`, `words.json`,
   `pieces.json` and `browse.json`, plus `thumbs.json` and its `thumbs-*.jpg`
   sheets, which Git ignores; send only the files you changed.
3. Commit the same change here, so this folder and the artifact never differ.

If the session can't update the artifact, send the owner the pictures. Leave the
"Move explorer prototype" artifact alone; it belongs to the earlier prototype.

## Where it stands (2026-12-23)

### Decided by the owner

- **Keep the board design:** popular next moves are arrows on the board, thicker
  the more they are played, with the percentage on the square.
- **No reasons beside the moves.** A sentence per move was tried and removed.
- Beside the board: the name, a short overview that opens up, the results bar,
  then "What White plays next" with play rate and win rate, both sortable.
- Practice sits with the board controls, not in the page.
- Bricolage Grotesque stays. Libre Franklin was tried and looked worse.
- Say **"most popular moves"** and **"alternatives"**, never "usual moves" or
  "rare". A move we have no numbers for is "Out of book".
- A reset button.
- **On a phone (2026-12-25):** the filters are boxes like the site's own, not
  underlined words, and Practice shows as soon as there is a move to remember.
- "Opening Book" stays in sight on every screen, and the home page asks about
  openings, not games (2026-12-25).
- Search on a phone is a box, not a magnifying glass (2026-12-25).
- The phone (2026-12-25): the board first, with openings by kind under it. Home
  3, a smaller board with openings to swipe through, was tried and dropped. The
  bar and board stay at the top; an opening's name and a few lines come straight
  under them, on every size of phone, and the rest scrolls. On the home page the
  board scrolls away, so there is room to browse. "Surprise me" shows without
  scrolling.
- After a critique (2026-12-25, the owner left the calls to Claude): with an
  opening up, the site's bottom bar hides and the opening's name is pinned, so
  the replies always show under it. Results come after the moves on a phone.
  "Surprise me" picks from the openings on the home page. Practice always ends
  with a way on.
- Plans and videos are tabs beside the board. Studies go on the opening's own
  page, behind a button; Options has the other arrangements.
- The home rows by kind of game ("Attack from the start", "Keep it solid"...)
  stay. The King's Gambit is too wild for "Attack from the start", so it is
  under "Risk a pawn".
- Plans, videos and studies must not be stacked under the moves.

### Waiting for the owner

- [ ] **Which home page on a computer.** Home 1: the board is the home page,
      with openings beside it. Home 2: browse first, and the board opens when
      you choose. Suggested: Home 1, to match the phone.
- [ ] **The copy**, rewritten 2026-12-25 to sound like a club coach.
- [ ] **The phone layout on a real phone.** First look 2026-12-25: the filters
      and the missing Practice button, both changed since. Look again.
- [ ] **Video pictures.** Shown by default; Options hides them to compare.
      Suggested: keep them.
- [ ] **The end of a practice line** (2026-12-25, the idea in PR #311). It says
      the line has ended and offers up to three named lines: popular moves from
      here, as arrows too, and one move they might have played instead. Choosing
      one plays its new moves, then asks for the whole line from memory. No
      puzzles here: the owner asked for practice to be separate from them in
      some way.
- [ ] Whether this replaces the current home page. They raised it and like it;
      #304 had left that for later, once people use the explorer.

### How the site would fit together

| Page          | What it is for                                         |
| ------------- | ------------------------------------------------------ |
| Discover      | Find an opening and play through it. The new home page |
| Opening pages | Study one opening in depth; where Google sends people  |
| Repertoire    | Starred openings                                       |
| Analyse       | The visitor's own games, unchanged                     |

## Before building it for real

- Build from `main`, on a new branch, not from this one. Agree the plan with the
  owner first.
- **Google.** The home page links to the opening pages, and those links and the
  text a crawler sees must survive. Read the `seo-crawl-graph` skill first.
- **Data size.** `positions.json` is 5 MB and is loaded at once. That is fine
  here and not on the site: see "Never fetch large payloads on mount" in the
  root `AGENTS.md`. The real page needs a small response per position.
- **Reuse what exists:** `/api/openings/browse` for the filters, the search
  hook, the repertoire store, `PGNInputModal`, `BottomTabBar`, and the opening
  pages' play-through for Practice.
- The prototype filters 682 named openings; the site has about 12,400.
- Stars are forgotten on refresh here, and the game search is by name only.
- The writing in `words.json` has not been read by a strong player.

## Files

| File                | What it is                                                              |
| ------------------- | ----------------------------------------------------------------------- |
| `index.html`        | The page, plus the prototype switches in the header                     |
| `app.js`, `app.css` | The mock-up. Phone rules are under `.phone`, near the end of the CSS    |
| `positions.json`    | 2,886 positions: moves, results by rating, plans, videos, studies       |
| `browse.json`       | Family, style tags and side for the filters. Made by `build-browse.py`  |
| `words.json`        | Overviews and plans written for 26 main openings; others use the site's |
| `build-thumbs.py`   | Fetches the video pictures. YouTube's can't load inside an artifact     |
| `pieces.json`       | The pieces                                                              |
| `check.mjs`         | The checks, and `--serve`                                               |

`positions.json` is committed because no single script rebuilds it: it came from
the earlier prototype's `build-data.mjs` and then gained the longer overviews.

The address holds the position, for example `#e4-c6-d4-d5-black`.
