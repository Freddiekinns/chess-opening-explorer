# Retrospective

Written on night 15 (2026-12-05), the last working night. Facts and sources are
in `retro-facts.md`; this page is the judgement. The owner's verdict on the
final question (`gates/gate-c-flow.md`) is still to come, so "shipped" below
means "ready for the owner to merge", not live.

## What the experiment tested

Can Claude take a feature from an open question to a production-ready PR, with
the owner only answering questions, approving gates and testing?

**Answer: mostly, not fully.** It got from "make the site more useful to
learners" to a production-quality PR behind a flag (#263) that passes every
check, an independent review and a scripted learner walk. It did not get through
Gate C inside 15 nights: the owner's first look at #263 as a product found the
practice ran as a separate screen over the page, a gap 14 nights had not
looked at. Night 15 answered it with a measured comparison and an in-page
version on its own branch, for the owner to try.

## What it built

- **The play-through**, for any opening page: watch the line with pauses where
  players at your level split, play it from memory in parts (a miss sends you
  back to that part), then a test of surprises off the line and Lichess puzzles
  at your level, ending on the next line, same side. Draft PR #263 (dialog) and
  branch `feat/exp-pt-in-page` (on the page's own board), both behind
  `?lab=playthrough`. Nothing changes on openingbook.xyz until the owner merges
  and then merges a one-line switch.
- Along the way: 29 spikes, 39 ideas (most killed with a reason), five gate
  documents, and generators in `tools/play-through/` so the data can be rebuilt.

## What worked

- **Gates.** Every decision came from the owner in a few lines, and nothing
  unreviewed reached production. Direction, prototype and ship were the right
  three questions.
- **Testing ideas where they break**, once the method was rewritten (11-25). It
  killed the trap set (the engine), "how often this line happens", "how do I
  beat X" (best-scoring replies are mostly traps) and the three-PR plan, each
  before the owner had to.
- **An independent critic before the owner.** It changed the outcome most
  nights: wrong figures, the scope of Gate C, one rule breach.
- **Phone tests drove revisions.** Each of the owner's three tests produced a
  concrete revision within a night.
- **Measuring the UI instead of eyeballing it** (nights 14–15). Scripted walks
  found Back leaving the page, a button under the fold, a side flip, and the tab
  bar covering the step's button: none of which a screenshot or a unit test
  showed.

## What did not

- **Week 1 was shallow.** Desk research, and an idea the owner punctured in ten
  seconds (no fitting video exists per line). The experiment's own rules, with
  ceilings everywhere and no design before Gate A, caused it; the owner had to
  rewrite the method on 11-25.
- **The prototype was built where it was easy, not where it would live.** From
  night 10 the play-through was a full-screen overlay because that kept it out
  of the page's code. So Gates B and C judged the feature in isolation, and how
  it fits the page, which is the first thing a product review asks, came up
  only at Gate C, on the second-last day. That cost the experiment its finish.
- **"It works" meant "its tests pass"** until night 14. The owner had asked for
  a learner's-eye check on 12-02; runs should have walked every prototype from
  night 10.
- **The owner still did hands-on work.** A local session fixed the blank preview
  (d616d3d). Phone testing is meant to be the owner's; that fix was not.
- **A night went missing unnoticed.** The 12-04 run left no commit and no
  journal entry; nothing told the owner. Night 15 found the gap only by reading
  the journal.
- **Usage.** Once runs went deep, about 4–5% of the week a night (owner's
  figures: ~4% on night 9, 18% for the week after night 10; none since). Inside
  the 8% ceiling, but most of it was the main context growing, not the work.

## The owner's time

About nine comments on GitHub (eight in #249, one on #263), decisions in a few
local sessions, three phone tests (two on #252, one on #263), and one hands-on
fix. Eleven numbered questions; two still open (10: the tree or "how do I beat
X", and the data run; 11: a re-test in a few days), plus tonight's.

## Keep running this way?

**Yes, with five changes.**

1. **Prototype in the page it will live in**, from Gate B. Integration is a
   design question to answer at the prototype, not a polish step after it.
2. **A scripted learner walk is part of "done"** for anything a learner
   touches, at 375×667, 390×844 and desktop, measured against the fold.
3. **Start from the method as rewritten on 11-25**, not as week 1 ran.
4. **Keep the main session lean** from the start: long outputs to files, broad
   sweeps and checks to cheaper subagents, commits as you go.
5. **Make a missed run visible**: a run that starts on a day after a gap says
   so to the owner, so a silent failure costs one night, not the finish.
