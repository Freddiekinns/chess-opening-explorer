# Retrospective (draft)

**Draft by night 14 (2026-12-03). Night 15 finishes it** with its own night, the
owner's verdict on PR #263, and the final usage figure. Facts are in
`retro-facts.md`. This page is the judgement.

## What the experiment tested

Can Claude take a feature from an open question to a production-ready PR, with
the owner only answering questions, approving gates and testing?

## What it built

- A practice mode for any opening page: watch the line, play it from memory in
  parts, then a test (surprises off the line, and Lichess puzzles), ending on
  the next line. Draft PR #263, behind the flag. It passes every check and an
  independent review, and survived a scripted learner walk at three screen
  sizes. **Night 15:** merged / tested / not yet?
- Along the way: 28 spikes, 39 ideas (most killed with a reason), and four gate
  documents.

## Did it work? (draft answer: partly, and it got better)

**What worked**

- **Gates.** Every gate decision came from the owner, in a few lines. The gate
  structure (direction, prototype, ship) kept anything unreviewed off
  production.
- **Testing ideas where they break.** From week 2 on this killed the trap set,
  "how often this line happens", "how do I beat X" and the three-PR plan before
  the owner had to.
- **An independent critic each night.** It changed the outcome most nights:
  wrong figures, scope, and one rule breach.
- **Phone tests drove the revisions.** Each of the owner's two tests produced a
  concrete revision within a night.

**What did not**

- **Week 1 was shallow.** Desk research and an idea the owner punctured in ten
  seconds (no fitting video per line). It took the owner rewriting the method on
  11-25 to fix. The experiment's own rules (ceilings everywhere, no design
  before Gate A) caused it.
- **"It works" meant "its tests pass".** Until night 14 nobody walked the
  prototype as a learner. When someone did, it failed on Back, the fold, Escape
  and side. The owner had asked for exactly this check; the runs should have
  done it from night 10.
- **The owner still did hands-on work.** A local session fixed the blank preview
  (d616d3d), and the owner ran every phone test. Phone testing is meant to be
  the owner's; the preview fix was not.
- **Usage.** About 4–5% of the week a night once runs went deep (owner's
  figures: ~4% on night 9, 18% for the week after night 10). That is inside the
  8% ceiling, but most of it was the main context growing, not the work.

## Keep running this way?

Draft recommendation: **yes, with three changes.**

1. A scripted learner walk (`spikes/28/walk.js`) is part of "done" for anything
   a learner touches, from the first prototype on.
2. Start the method as rewritten on 11-25, not as week 1 ran.
3. Keep the main session lean from the start: delegate long outputs and engine
   runs, and commit as you go.

**Night 15:** confirm or change this with the owner's verdict on #263 and the
usage figure.
