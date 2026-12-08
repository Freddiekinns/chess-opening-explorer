# Gate C: how Practice fits the opening page

Night 15 (2026-12-05), answering the owner on PR #263 (12-03): "As a prototype
this works well. but we need to work out how to work it into the actual user
flow … I suspect they will click practice and they can play it out on the board
on the page … Maybe we also have a separate button for puzzles? unsure.
Investigate and try different approaches."

## The learner and the problem

Someone on an opening page presses Practice. Today on openingbook.xyz that turns
the page's own board into a practice board, with a small bar under it (W/B,
Move 1/5, Hint, Exit; `round-1/spikes/29` 02). PR #263 replaced that with a full-screen
dialog: a separate screen with its own title, board and steps, over the page
(03). It works, but you leave the page to use it, and on desktop it covers
everything the page shows. The question is where the steps go.

## Four placements, measured

Each was built in the real app (local only, `round-1/spikes/29/spike.diff`), opened on
the French Exchange at 390×844, 375×667 and 1280×800, and measured: does every
step's button land on screen, above the phone's fixed tab bar?

| | What it is | Result |
| --- | --- | --- |
| A | The practice card replaces the board card; steps under the board | **Killed.** Desktop: Play at 822 px on an 800 px screen, and the explorer beside it describes a different position. 375×667: Continue under the tab bar |
| B | An Explore / Practise switch under the title; Practise takes both columns | Works, but it is the dialog with the site header; the title scrolls away and the switch is one more thing to learn |
| C | A, plus a Puzzles button beside Practice | Works mechanically (the button fits the phone's bar); see below |
| **D** | **The board stays where it is; the steps take the right column on desktop and sit under the board on a phone** | **Every button on screen at all three sizes, and on a 768 px tablet** |

D on a phone keeps the page's title in view where it fits (07), and on desktop
the title, the board and the column stay where they were (09). Two things D
needed, found by measuring rather than looking: on a 667 px phone the tab bar
covered the step's button, so it steps aside while practising; and scrolling the
card to the top on open pushed the title away even when it fit, so D scrolls
only as far as each step needs.

**The separate Puzzles button: your call, with numbers.** A test (surprises or
puzzles) exists on 985 of 12,377 pages at Intermediate, 8%. But by how often
positions are played it is about a third: 72 of the 200 most-played positions
and 343 of the top 1,000 have one (the critic's count, re-run). So a Puzzles
entry would show on many of the pages learners actually visit. In D the step
names are buttons, so **Test yourself** is one tap from Practice and greyed out
where there is none (10). That is a shortcut inside Practice, not a front door:
if you want puzzles findable without opening Practice, a "Test yourself · 2
surprises, 3 puzzles" card on pages that have one is a small addition. Either
way a learner can test a line they have not played; the finish then says "Test
done", not "you learned the line".

## What I built

Branch **`feat/exp-pt-in-page`**, two commits on top of #263, no PR (I said I
would not change #263 until you pick). Preview: https://openingbook-git-feat-exp-pt-in-page-fred-wildis-projects.vercel.app (open any opening, press Practice; #263's is https://openingbook-git-feat-exp-play-through-prod-fred-wildis-projects.vercel.app). The play-through
tests pass with four new ones (jump to the test, its honest finish, no test
step, steps in the right column); `format:check`, `test:all`, `build` and
`build:vercel` pass. A scripted learner walked whole sessions on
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
- **Not tried: the page's own board and move list driving the steps.** D puts
  the play-through's board in the board's place; the page's arrows and move list
  go away while practising. Keeping the move list would help Watch but give the
  answers away in From memory, which is why D hides it. An independent critic
  argued this is closer to "play it out on the board on the page"; it is a
  bigger change to the page's board code, and the one I'd try next if D feels
  like the dialog in your hand.
- **Not covered:** how a learner arrives at Practice other than the button
  (search, the Repertoire tab), and coming back to practise again.

## Found by the critic and fixed before the push

Jumping to the test ended with "Nice work. You learned the line" when nothing had
been played; the step names looked like labels, not buttons; on a phone the
explorer below the board described the page's position during practice. All
fixed on the branch (second commit).

## The question

**Try `feat/exp-pt-in-page`'s preview next to #263's on your phone. Is D the
way Practice should work on the page?** If yes, #263's branch can
fast-forward to it (two commits on top). If no, which of A–C, the dialog, or the
untried move-list version, and why. And: a Puzzles entry on the page, or the
step inside Practice?
