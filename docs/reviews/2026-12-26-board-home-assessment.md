# Today's home page against the board prototype

2026-12-26, before building. Part of #304. It asks which page is better at each
job, and says what gets built. Where it differs from the build plan on #304,
this is newer.

## What the numbers say

PostHog, 42 days to 2026-12-26, visits that included the home page. Small
numbers, and they may include our own visits.

| Device  | Visits | Left within 5 s, no opening | Reached an opening | Of those, by search |
| ------- | -----: | --------------------------: | -----------------: | ------------------: |
| Desktop |    200 |                         149 |                 29 |                  11 |
| Phone   |     55 |                          12 |                 30 |                  13 |

- **The case for the redesign was overstated.** "31 of 188 computer visitors
  reach an opening" counts 149 visits that end within five seconds with nothing
  clicked, mostly direct visits in Chrome on Windows. They look automated. Leave
  those out and today's page gets a bit over half of its visitors to an opening
  on both devices.
- **More people reach an opening without search than with it**, so today's cards
  do real work.

## Job by job

| Job                        | Better           | Why                                                                                                           |
| -------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------- |
| See what the site is for   | Prototype        | A board you can play on, not a logo, a slogan and an empty box                                                |
| "What should I play?"      | Prototype        | Picks by style, for White, against 1.e4 and against 1.d4. Today leads with King's Pawn Game, twice            |
| Follow a line move by move | Prototype        | Today it takes a page load per move                                                                           |
| Browse everything          | **Today**        | 12,377 openings, level, style, family, sort, results and a star on each card. The prototype filters 682       |
| Find an opening by name    | **Today**        | Real search: misspellings, ECO codes, abbreviations                                                           |
| Pick up where you left off | **Today**, just  | Repertoire above the cards. But a computer has no link to the repertoire page                                 |
| Study one opening          | The opening page | Variation tree, master games, puzzles                                                                         |
| Load fast                  | **Today**        | No chess code until it is needed                                                                              |
| Copy                       | Neither          | Today: "every style of play, from classic variations to hypermodern". Prototype: "Yours won't be safe either" |

## What gets built

**The prototype's board and picks, with today's browsing kept whole
underneath.**

1. Board first, then the picks, then the full set of cards with every filter it
   has today. "See all" on a kind filters those cards.
2. Search stays the site's own, everywhere it is now.
3. **Everything chosen on the home page opens on the board**: picks, cards,
   search, the repertoire, Surprise me, a pasted game. A new tab, and crawlers,
   still get the opening's page.
4. **Studies come back as a fourth tab.** Sending people to another page for
   them made the board the poorer place to be.
5. Practice is the opening page's own play-through, not a second one. It already
   takes everything it needs as props.
6. An unnamed position is not a dead end: it lists the named openings one move
   away.
7. Copy rewritten in plain words. It says when a gambit doesn't hold up.

Left out on purpose: master games (they need a Lichess lookup per position), and
the extra 16,000 positions from step 1 of the plan, which need the owner's PC.

## Decisions

- Off for visitors. On with `?lab=home` and on Vercel previews.
- One breakpoint, the site's own 767px.
- The address is the state: `/#e4-c5-black`. Choosing an opening adds a history
  entry, stepping through moves replaces it.
- Results at a level with under 100 games fall back to all ratings, and say so.
