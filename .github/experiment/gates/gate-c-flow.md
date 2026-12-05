# Gate C: how Practice fits the opening page

Night 15 (2026-12-05), answering the owner on PR #263 (12-03): "As a prototype
this works well. but we need to work out how to work it into the actual user
flow … I suspect they will click practice and they can play it out on the board
on the page … Maybe we also have a separate button for puzzles? unsure.
Investigate and try different approaches."

## The learner and the problem

Someone on an opening page presses Practice. Today on openingbook.xyz that turns
the page's own board into a practice board, with a small bar under it (W/B,
Move 1/5, Hint, Exit; `spikes/29` 02). PR #263 replaced that with a full-screen
dialog: a separate screen with its own title, board and steps, over the page
(03). It works, but you leave the page to use it, and on desktop it covers
everything the page shows. The question is where the steps go.

## Four placements, measured

Each was built in the real app (local only, `spikes/29/spike.diff`), opened on
the French Exchange at 390×844, 375×667 and 1280×800, and measured: does every
step's button land on screen, above the phone's fixed tab bar?

| | What it is | Result |
| --- | --- | --- |
| A | The practice card replaces the board card; steps under the board | **Killed.** Desktop: Play at 822 px on an 800 px screen, and the explorer beside it describes a different position. 375×667: Continue under the tab bar |
| B | An Explore / Practise switch under the title; Practise takes both columns | Works, but it is the dialog with the site header; the title scrolls away and the switch is one more thing to learn |
| C | A, plus a Puzzles button beside Practice | Works mechanically; the button exists on ~8% of pages (985 of 12,377 at Intermediate) and drops you into a test of a line you have not played |
| **D** | **The board stays where it is; the steps take the right column on desktop and sit under the board on a phone** | **Every button on screen at all three sizes, and on a 768 px tablet** |

D on a phone keeps the page's title in view where it fits (07), and on desktop
the title, the board and the column stay where they were (09). Two things D
needed, found by measuring rather than looking: on a 667 px phone the tab bar
covered the step's button, so it steps aside while practising; and scrolling the
card to the top on open pushed the title away even when it fit, so D scrolls
only as far as each step needs.

**The separate Puzzles button:** I'd not add one. It would appear on about one
page in twelve, and a learner who wants only the test is one tap away anyway: in
D the step names are buttons, so **3. Test yourself** jumps straight to the
surprises and puzzles (10), and is greyed out where a line has none.

## What I built

Branch **`feat/exp-pt-in-page`**, one commit on top of #263, no PR (I said I
would not change #263 until you pick). Preview: _PREVIEW_. The play-through
tests pass with three new ones (jump to the test, no test step, steps in the
right column); full checks _CHECKS_. A scripted learner walked whole sessions on
it at 390, 375, 768 and 1280 px, with misses and wrong answers, the next line and
Back: no button off screen at any step.

## What is still uncertain

- **A puzzle on the page's board is a different position under the opening's
  title.** The panel says which game it came from. You said in November the
  board must clearly still be the opening; this is no worse than the dialog, but
  no better.
- **On a phone, D is close to the dialog.** The difference is continuity: the
  same board in the same place, the title above it, the page below it. If that
  does not feel different in your hand, B or the dialog are as good.
- **Desktop has empty space under the steps.** It could show the line's moves
  with your progress; not built.
- Today's Practice bar (W/B, Hint, Exit) is gone on the flagged path: the
  play-through replaces it there, as on #263.

## The question

**Try `feat/exp-pt-in-page`'s preview next to #263's on your phone. Is D the
way Practice should work on the page?** If yes, I'll move the commit onto #263
(or you merge the branch into it). If no, which of A–C, or the dialog, and why.
