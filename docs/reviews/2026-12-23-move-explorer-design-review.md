# Move explorer: design review and the way forward

**Date:** 2026-12-23. **Issue:** #304. **Outcome:** clickable in
`docs/prototypes/move-explorer/`. The layout below was replaced the same day:
see "After the owner tried it".

## Method

- A design critique of the playtested prototype by a reviewer who did not make
  it, and a second pass by the session that did. The reviewer scored it 23 out
  of 40 and would not have shipped it.
- A rebuild from what that found, then the scripted visitors at four screen
  sizes.
- A second reviewer, new to the page, on the result: 26 out of 40, "yes, after
  these fixes". All but two of its 25 points were then dealt with, and the page
  has not been scored again since.
- A separate check of the chess in the new writing.

Reviewers and visitors here are all simulated. Nobody has used it on a real
phone.

## What was wrong

| What a visitor met                          | Evidence                                                                                  |
| ------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Statistics first, ideas below the fold      | At 1366x768 the overview started under the map                                            |
| The same win rate said six ways             | A labelled bar, a sentence, a figure per row, a small bar per row, bold type, "Wins most" |
| A sentence that said nothing                | "About average for this point in the game" on 125 of 149 pages                            |
| Branches that didn't mean anything          | Thickness was capped, so 45% and 27% arrived the same width                               |
| A move that didn't feel like a step         | Everything on the right changed at once; a resting pointer then picked the next move      |
| A dead end when an opponent went off script | "Too few games reach this position", and two ways out                                     |
| Next moves in three designs                 | A table, a row of pills and a grid                                                        |
| Text that sounds generated                  | 77% of the 1,505 overviews say who the opening is "perfect for", or near enough           |

## Decisions, idea by idea

- **Board, branches, page.** On a computer the next moves sit beside the board
  and the reading has its own column. Moves are how you steer, so they are
  always there; reading is what you came for, so it never gets pushed down by
  them.
- **The branches tell the truth.** They grow out of the board, are as thick at
  the end as at the start, and a popular move gets a taller row. The spare
  height holds the usual replies.
- **One number each.** How often it is played, how often it wins. Bold marks a
  move that scores best outright and at least 3 points above the most played
  one. One line says how many Lichess games it all comes from.
- **A move is a step.** The chosen move goes back towards the board and its
  replies take its place. Stepping back runs the other way. The result bar
  slides to its new value. The page ignores the pointer until it moves.
- **The reading only changes when the opening does.** Play past the last named
  move and the text stays still, with one line saying where it comes from.
- **Summary, then plans.** Two sentences sit under the title and the "Overview"
  heading is gone. On a phone the first sentence also opens Moves. "Common
  plans", "White" and "Black" became "White's plans" and "Black's plans", with
  your own side first.
- **The whole plan is the target.** Point at a plan and all its moves are drawn.
  On a phone the board follows the plan you are reading. This replaces
  underlined words and the instruction to point at them.
- **Off script gets an answer.** "3.h4 is rare here. Most players choose 3.d4."
  Then the usual plans the side to move can still start. They are checked for
  being possible, not for being best.
- **The start is an index, not cards.** Twelve openings in the three groups a
  repertoire needs: as White, against 1.e4, against 1.d4. The last two turn the
  board round.
- **A phone gets four parts:** Moves, Plans, Videos, Studies. They never change
  place, and an empty one is dimmed. The site menu slides away while you read.
- **Words only when they add something.** The owner asked for a sentence on what
  each move means. It said "about average" five times in six, so it now appears
  only when a move changes the result by 3 points or more. The bar always shows.
- **Practice** starts from four half-moves, stops at the edge of our numbers,
  says "That's the line" rather than praising, and always turns the board back
  afterwards.

## The two options

|                                        | Side by side (recommended)         | One column                                      |
| -------------------------------------- | ---------------------------------- | ----------------------------------------------- |
| Layout                                 | Board, moves, reading, all in view | Board, then one page: summary, moves, plans     |
| Best at                                | Playing on while you read          | Seeing the replies to a move before you play it |
| Gives up                               | The replies to less common moves   | The moves scroll away when you read             |
| Next moves in view while reading plans | Always                             | No                                              |

Narrower computer windows (under 1240px) always get one column, and phones are
the same in both.

## After the owner tried it

He found three columns too much content at once and the board too small, and
suggested putting the content under the board and the explorer. That is better:

- The board grows from about 505px to about 585px on a 1366x768 screen.
- Side by side had put the reading in 400px. Now it has the full width.
- It is the shape of the opening pages, which people already know.

What it costs: the next moves are no longer in view while you read. The bar that
sticks to the top carries the name, back and forward, and a way back to the
board. Side by side and one column are both gone from the prototype. What is
left to compare is one scroll against tabs for the content.

A third reviewer, new to the page, would put this version in front of users
after a few fixes, and preferred the scroll: each part is short, so tabs hide
little and leave half a screen empty. The fixes are in. Two points were not
taken as given:

- **Shrink the board by 50px to hint at the content below.** The bar says "More
  on the Caro-Kann" with an arrow instead, which costs no height.
- **Link each master game and name the event.** The prototype's sample has
  neither. The real page needs both.

## Second try: tabs beside the board

The owner still wasn't sure about scrolling, asked why tabs were being argued
against, wanted plan arrows on the actual board, and wanted plans to work as
they do on the opening pages, with single moves shown as well as whole plans.

The case against tabs had been about tabs underneath the board, which still make
you scroll to reach them. Beside the board they don't, so the recommendation
changed:

- Every part is one click away on the first screen. On the opening page only 15
  of 108 phone visitors ever had the videos on screen.
- The large board is always there, so plans draw on it and need no second board.
- There is no jump bar to make room for, so the board grows again.
- Computer and phone now share one structure.

What it costs: next moves and plans are not on screen together.

It also turned up a fault from the round before. Arrows on the main board were
drawn tiny in one corner, and no check caught it because none pointed at
anything. The playtest now does.

## Suggested and turned down

- **A bigger board on a phone.** It would push the next moves off the first
  screen. Worth another look on a real phone.
- **Practice from two half-moves**, by carrying on down the most played line. It
  would test a line the visitor never chose.

## The writing

This matters more than the layout. The site's overviews follow one formula: the
opening "is one of the most", then adjectives, then who it is perfect for. The
prototype shows the alternative for 32 well-known positions: what the move does,
what kind of game follows, then plans of one sentence each with a move you can
see. They are written from the researched, sourced notes that already exist in
`tools/data/style-briefs/` for about 1,400 openings and are not used as text
anywhere on the site. Everything else in the prototype is today's text with the
filler cut by rule, which removes the worst of it and does not make it good.

The samples are in `copy-samples.json`. A strong player should check them before
any of it reaches the site.
