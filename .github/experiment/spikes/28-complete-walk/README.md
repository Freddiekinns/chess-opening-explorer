# Spike 28: walking the play-through like a learner (night 14)

The owner (2026-12-02): "be thorough with the ux and ui experience for a learner
don't settle for 'it probably works'". `walk.js` plays a whole session through
Playwright as a learner would — Watch, From memory (with a deliberate miss in
the parts pass), every surprise and puzzle (optionally wrong first, `WRONG=1`),
the finish screen and the next line (`NEXT=1`) — logging every panel text and
flagging any button below the fold. `integ3.js` checks the dialog itself: Back,
×, Escape, Forward, reload, focus, scroll lock and the skip link.

Runs: French Exchange (Black) at 390×844 and 375×667; Najdorf at 375×667;
Italian Center Attack (White) at 390×844 and at 1280×800 on Expert, with wrong
answers; King's Gambit Accepted (no test step).

Found on the #252 prototype, fixed on `feat/exp-play-through-prod`:

| Problem                                                                | Screenshot |
| ---------------------------------------------------------------------- | ---------- |
| Back on a phone left the opening page instead of closing               | —          |
| Escape did nothing; focus stayed on the page behind                    | —          |
| The page scrolled behind the overlay (300 → 900 px)                    | —          |
| Continue below the fold on a 667 px phone (bars wrapped to 2 rows)     | 2 → 3      |
| "Play through · prototype" label                                       | 1          |
| Desktop stacked the panel under a 480 px board                         | 5          |
| No next step at the end; the next line flipped Black to White          | 4 → 6      |
| Old practice unreachable: replaced by "skip to playing it from memory" | —          |

Not changed, noted: puzzle feedback after two misses shows the move and marks
"worth another look later"; King's Gambit Accepted defaults to Black from its
name; a reload with the dialog open reopens it (it is a history entry).
