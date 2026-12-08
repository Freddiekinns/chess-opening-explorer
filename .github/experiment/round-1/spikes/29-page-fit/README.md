# Spike 29: where the play-through sits on the opening page (night 15)

The owner on PR #263 (2026-12-03): the dialog "works well" as a prototype, but
design how it fits the page: "I suspect they will click practice and they can
play it out on the board on the page … Maybe we also have a separate button for
puzzles? unsure. Investigate and try different approaches."

Built locally on a throwaway branch from `feat/exp-play-through-prod`
(`spike.diff`; never pushed). `?lab=playthrough&fit=a|b|c|d` picks the
placement. `fit.js` opens each one on the French Exchange (Black; 2 surprises,
3 puzzles at Intermediate) at 390×844, 375×667 and 1280×800 and measures where
the buttons land against the fold (the viewport, or the top of the phone's
fixed tab bar). `walk-d.js` is spike 28's learner walk pointed at D: every step,
a deliberate miss, every surprise and puzzle (wrong first at 1280), the finish,
the next line and Back.

| Placement                                                                                                      | 390×844                         | 375×667                                                                         | 1280×800                                                                                                | Verdict                                          |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Dialog (PR #263 today)                                                                                         | fits                            | fits                                                                            | fits                                                                                                    | works, but is a separate screen over the page    |
| **A** card in the board's place, panel under the board                                                         | fits                            | Play and Continue under the tab bar (607 px); the browser scrolls the board off | panel under the board: Play at 822, below the fold; the explorer beside it describes another position   | killed                                           |
| **B** Practise as a page mode (Explore / Practise toggle; board and panel replace both columns)                | fits, title scrolls off         | Continue at 626, under the tab bar                                              | fits; looks like the dialog with the site header                                                        | works, adds a toggle and is barely the page      |
| **C** A plus a separate Puzzles button by Practice (only where a test exists)                                  | button fits in the bar          | as A                                                                            | as A                                                                                                    | the button shows on ~8% of pages (985 of 12,377), but on about a third of the most-played (72 of the top 200; critic) |
| **D** board in place, panel in the right column (desktop) or under the board (phone), steps tappable, tab bar steps aside while practising | fits, **title stays in view** | fits (scrolls 88 px, title just off)                                           | fits; **title, board and column stay where they were**                                                   | **pick**                                         |

D's walk: complete sessions at all three sizes, no button below the fold at
any step, Back closes practice and stays on the page, the next line opens in
practice on the same side, Back from it returns to the first page closed.

Two fixes D needed, found by measuring rather than looking:

- On a 667 px phone the fixed tab bar (60 px) covered Play and Continue
  (A, B and first D). While practising the tab bar hides; the board keeps the
  dialog's height clamp (`100dvh − 380px`).
- Scrolling the card to the top at open pushed the page title away even where
  it fits. D now scrolls only as far as each step needs, never past the card's
  top: the title stays on a 390×844 phone.

The separate Puzzles button (C) works mechanically, but it shows on about 8% of
pages at Intermediate (985 positions have a surprise or a puzzle; 943–1,034
across levels) and drops a learner into a test of a line they have not played.
D instead makes the step names tappable: "3. Test yourself" is one tap from
Practice, on the pages that have one.

Not solved, noted for the owner: a puzzle on the page's own board is a
different position under the opening's title (the panel names the game it
came from); the desktop right column is empty under the panel; Escape does
nothing in D (there is no dialog to close; × and Back do).

| Screenshot | Shows |
| --- | --- |
| 01, 02, 03 | today's page, today's Practice bar, the PR #263 dialog (390) |
| 04 | A on desktop: the step's buttons below the fold |
| 05 | B on desktop |
| 06 | C: Practice and Puzzles side by side (390) |
| 07, 08 | D at a pause, 390×844 (title in view) and 375×667 |
| 09, 10 | D on desktop: a pause, and "Test yourself" tapped straight from Watch |
| 11, 12 | D: a puzzle at 375; the finish on desktop |

## Critic (Opus, night 15) and what changed

An independent critic walked D on five pages (French Exchange, Grob, Amar
Gambit, King's Indian Attack: French, a 17-ply Yugoslav) at three sizes. Its
findings, and what the production branch `feat/exp-pt-in-page` did with them:

- Jumping to "Test yourself" ended on "You learned the line" with nothing
  played → the finish says "Test done" unless the memory step was passed.
- The step was tappable on pages with no test → disabled once known, and a tap
  while loading does nothing there.
- The step names did not look tappable → pills.
- On a phone the explorer below the board described another position during
  practice → hidden while practising, as on desktop.
- At ≥900 px the spike never cleared `data-practising` or sent
  `playthrough_abandon` → a spike-only bug; the production effect always cleans
  up (unit test).
- The 8% coverage figure was used to make the wrong point: by games played a
  test exists on about a third of the most-played positions → the gate
  document now asks the owner rather than arguing against a Puzzles entry.
- Not tried: the page's own board and move list driving the steps → recorded
  as the next thing to try if D feels like the dialog.
