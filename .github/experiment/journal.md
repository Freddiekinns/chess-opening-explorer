# Journal — round 2

Newest first. The template is in `operating.md`. Round 1's journal is in
`round-1/journal.md`.

## Night 20 — 2027-01-02 — round 2's last night: weekly report and retrospective
Tag: deliver
Plan: no owner comment since 12-15, and questions 10 and 11 run to Monday, so the weekly report,
#323's loose end, and the retrospective tonight rather than next run, so that Monday's review
has it. Would change my mind: the critic finding the verdicts wrong.
Did:
- **#323:** "Sistema de Londres" now leads with the London System (failing test first; 201 search
  tests pass, CI green bar Phone Speed, still running when read). "londres" alone ranks as "london"
  does on the live site, so it was left.
- **`retro.md`.** The round shipped and repaired well, but no new idea is live.
- **The critic** corrected both documents before they went out. I had blamed our testers for
  practice on the Sicilian, which we never tested; called the owner's time "probably met" when 42 of
  #263's commits are in the owner's name; and set a default that ran past the 20 nights. I checked
  the main ones myself and took them all.
Killed / promoted: 9 marked killed (the owner did it on 12-21; the file still said promising).
Decided: question 10's default changes from "build A" to "wait", as building is night 21.
Asked / told the owner: [weekly report](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8295377645), with question 12, #323 and #284.
Next: see `brief.md`.
Stopped because: the 20 nights are done and the rest waits for the owner.
Installed in the container: npm ci --ignore-scripts in `../ob`.
Cost: from 01:00 UTC, main calls ~20; subagents 1 (~136 k tokens, Opus critic); builds 1.

## Night 19 — 2027-01-01 — an opening's win rate is mostly luck; where games do go wrong
Tag: explore
Plan: no owner answer on question 10 (default Monday). Explore what a learner's own games
can say about where they go wrong, as #326 names it as the owner's next design question.
Would change my mind: win rates that last; under half of players repeating a mistake;
pauses that don't shrink with practice. Then a cold tester on #323.
Did:
- **Spike 41** (`spikes/41-where-it-goes-wrong`), on 72 ordinary chess.com players, mostly
  beginners. The opening with the lowest win rate in 100 games does as well as the rest in the next
  200. Repeated mistakes are real but worth about 0.1 points per 100 games. In 15 games in 100
  the middle player is 3+ pawns down by move 12, usually through one move, almost never in a
  position the site names. A browser engine finds them in seconds.
- **Mock-up** of trying those positions again, on #326's page (container only, patch kept).
- **The critic** rebuilt the luck finding and it held. It cut my other claims back: "around move
  9" only came from stopping at 12, these are a quarter of losses, Lichess has something close,
  and the mock-up said one false thing. All fixed in the write-up before the owner saw it.
- **#323:** merged `main` (the audit passes again); cold tester; half-typed names now found,
  failing test first. Left: "londres" leads with the Accelerated London.
Killed / promoted: 47, 48 and 51 killed; 49 testing (question 11); 50 added.
Decided: no prototype of 49 without the owner, as it needs a dependency.
Asked / told the owner: [the luck finding and question 11](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8270011184).
Next: see `brief.md`.
Stopped because: 49 and the practice choice both wait for the owner until Monday, and both
explore nights are done.
Not done: Portuguese, Italian, Polish and Vietnamese weren't cold-tested; no phone timing.
Installed in the container: Stockfish 16 (apt); `stockfish` 19.0.2 (npm) in the scratch folder;
npm ci --ignore-scripts in three worktrees. Player data stayed in the container.
Cost: from 01:00 UTC, main calls ~50; subagents 2 (~190 k tokens: Opus critic, Sonnet
tester); builds 2.

## Night 18 — 2026-12-31 — search in other languages, as a prototype; question 10's pictures fixed
Tag: explore
Plan: no owner answer on question 10, so explore: one idea from the site's own data
(pawn structures), one for a learner the site doesn't serve (names in other languages).
Would change my mind: the structures being only family names again; search already coping.
Did:
- **Fixed question 10's message.** Its picture links had been broken since it was posted
  (links ending in `.png` get wrapped in code). They now go to the folder. Nobody had
  read the posted comment back; `operating.md` now says to.
- **Idea 44, one structure from several openings** (`spikes/39-same-structure`): killed as
  a page feature. 15% of settled positions are in a centre three families share.
- **Idea 45, search in your own language** (`spikes/40-other-languages`): 76 of 205 people
  from Google have a non-English browser, and practise as much as the rest. Of the 40 best
  known openings' names, 29 of 227 found the right one first, 121 nothing.
- **Built it**, server only and off: draft
  [#323](https://github.com/Freddiekinns/chess-opening-explorer/pull/323). Now 186 of 227;
  on names never used to improve the list, 88 to 125 of 331.
- **The critic** found wrong answers for unknown Russian names, "Defensa inglesa" losing
  its "defence", a level word switching it off, and three claims of mine that went too
  far. Fixed, each with a failing test first, except: a first word half typed still finds
  nothing, and nothing says why the name changed.
Killed / promoted: 44 killed; 45 to prototype; 46 (the local name on the page) added.
Decided: prototype 45 without asking, as it is off and small.
Asked / told the owner: [the pictures work now](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8240463524).
Next: see `brief.md`.
Stopped because: 45 needs a cold tester and the owner's view, and the production slot is
#311's until question 10 is settled.
Not done: a cold tester; the web suite and build ran before the review's fixes, which only
touch the API. `.claude/skills/search-ranking` would need a line before a release.
Installed in the container: npm ci --ignore-scripts in `../ob`.
Cost: from 01:00 UTC, main calls ~45; subagents 3 (~140 k tokens: Opus critic, Haiku
verifier twice); builds 1.

## Night 17 — 2026-12-30 — three ways for practice to ask which line, with the owner
Tag: deliver
Plan: the owner's feedback of 12-29 comes ahead of new ideas: practice must not walk
people into a line they didn't choose. Find out if the site can name the lines people
know, then mock up two or three ways of asking, in the real app. Would change my mind:
the names coming out unrecognisable.
Did (`spikes/38-choose-a-line/`):
- **It is most of practice.** 545 of 600 page-sides (top 300 openings) are carried on
  unasked. The two most practised pages in the last 28 days are 1.e4 (5 people) and
  the Sicilian (3).
- **A plain rule finds the lines:** the Sicilian as Black gives the Najdorf, Taimanov
  and Accelerated Dragon the owner named, among others. 255 of the 545 have two or
  more lines to offer (78% by games); the rest can only say that they carry on.
- **Stockfish:** 24 of 482 of the learner's naming moves lose a pawn or more; the
  build leaves them out.
- **Mock-ups A, B and C** on the real pages. The critic picked A, and found two false
  claims and a missing main reply. Fixed before the owner saw them.
- **Idea 40 tested and killed** in its cheap form: the plans don't explain single moves.
Found: 1.e4 has no Practice button on the new pages, though it was the page most
people practised from. Not changed.
Killed / promoted: 40 killed (from plans); 43 promising.
Decided: nothing goes on #311 or #317 until the choice is made.
Asked / told the owner: question 10, in #249.
Next: see `brief.md`.
Stopped because: building the choice waits on the owner's pick; exploring gets its own
night tomorrow.
Not done: no cold tester (nothing is built yet), and nothing pushed to a feature branch.
Installed in the container: Stockfish 16 (apt); npm ci --ignore-scripts in `../ob`.
Cost: from 01:00 UTC, main calls ~35; subagents 1 (~108 k tokens, Opus critic); builds 0.

## Night 16 — 2026-12-29 — #311 ready to merge, with its switch (#317); two live faults fixed in #310
Tag: deliver
Plan: no owner answer by Monday, so do the defaults of Q5, Q6 and Q9: a cold tester on
a built copy of #311, fixes, out of draft, the switch PR. Would change my mind: the
tester not seeing that the line had ended.
Did:
- **Cold tester** (built copy, four sizes): the end and the choices are clear; practice
  never jumped back to Watch. It found two faults that are **live today**:
  - on wide screens keyboard focus fell to the page at every Watch stop, because the
    panel holding it is empty and hidden there. Failing test first, then fixed;
  - at 768 wide "Watch the line" was below the screen. Both boards now stop at 560 px
    under 1024 wide. A mid-line stop can still need a short scroll.
- Both went into **#310**, merged into #311 too, so the order doesn't matter.
- That put the opening page over its size limit, so #311's choices load on demand:
  253.9 kB, from 255.1.
- **Code review** of tonight's diff: no product fault; the on-demand load made the
  end-of-line tests a race. Fixed. `build:vercel`, web (1,050) and backend suites pass,
  except the sqlite3 suite.
- **#317** switches it on; the web suite passes with it on.
- Checked **#312** (owner's new home page, #304): conflicts with #311 only in
  `openings.routes.js`. Its practice passes no `onward`, so it won't offer the choices.
Found, not fixed: "press Tab to type the move" takes two Tabs (the first is the side
switch); the same 3...Nf6 leads to different lines from two Italian pages; of the 300
most played short pages, 37 (White) and 28 (Black) have no way on, 89 and 116 only one.
Killed / promoted: 39 to production build. Q5's ask dropped.
Decided: the tablet board is smaller on every opening page, on merging #310.
Mistake: committed a `node_modules` link to #317's branch; a second commit removes it.
Asked / told the owner: [message](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8170558463).
Next: see `brief.md`.
Stopped because: what is left on 39 is the owner's; exploring gets its own night.
Installed in the container: npm ci --ignore-scripts in `../ob`, nothing committed.
Cost: from 01:00 UTC, main calls ~35; subagents 4 (~240 k tokens: Sonnet tester, Opus
reviewer, Haiku verifier twice); builds 4 (#310, #311, #317 twice), over the usual two.

## Night 15 — 2026-12-26 — #311 reviewed: a false line fixed, three losing moves out; weekly report
Tag: deliver
Plan: no owner comment since 12-25. Code review and the critic's re-read of #311,
walk a built copy, `build:vercel`, the weekly report. Would change my mind: the
review finding the design wrong, not only its details.
Did:
- **Code review** (no crash, race or production regression) and **critic** both found
  the note "has no named line to practise yet" often untrue (18 of 37 showings on the
  top 300 pages). Reworded. Going on now says into what before any stop; a one-move
  way says when its page starts in another order. Failing tests first; when I settled
  the note's final wording I updated its test to match.
- **Spike 37:** Stockfish judged all 908 learner moves offered from the top 300 pages.
  113 lose 0.3 of a pawn or more, 3 lose a whole one (the Stafford, 1.e4 Nf6 2.e5 Ne4,
  5.Bxf7+ in the Two Knights). Those three are left out by name.
- `build:vercel`, web and backend suites pass, except the sqlite3 suite. Walks of the
  built copy: 1280 clean; phones reach every step by scrolling; 768 still has buttons
  below the screen. King's Pawn at four sizes, Caro-Kann at two.
- The jump back to Watch (night 14): the reviewer found nothing in the code that does
  it. A reload does, as practice reopens at Watch.
- `skills/learner-walk` hung at wide sizes on Watch's stops; fixed.
Not done: the London still ends after one step (its next moves have no page). Kept two
things the critic would drop, one-move ways and repeated names: dropping them makes
more dead ends, and the first move tells them apart. No cold tester on the final build.
Opening page is at its size limit exactly (255.1 kB).
Killed / promoted: nothing.
Decided: #311 stays draft and a prototype until Q9's deadline.
Asked / told the owner: [weekly report](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8081005148).
Next: see `brief.md`.
Stopped because: #311's next step waits on the phone test or Monday's default.
Installed in the container: Stockfish 16 (apt); npm ci --ignore-scripts in `../ob`.
Cost: from 01:00 UTC, main calls ~40; subagents 3 (~315 k tokens: Opus reviewer, Opus
critic, Haiku verifier); builds 1 (#311).

## Night 14 — 2026-12-25 — practice stops at the end of the line and asks where next (#311)
Tag: deliver
Plan: #305 merged by the owner. Feedback on #306 and #309 came on 12-24 through
Claude Code (its footer is on every comment), so it is evidence, not an owner
decision. It fits what the pages do: #309 carries on unnoticed, #306's offer sits
behind the puzzles. Build one end-of-line screen that replaces both; fix the live
faults from night 13. Would change my mind: people not finding practice at all.
Did:
- **`research/12`:** 29 of 104 people on opening pages pressed Practice in 28
  days; 24 of them practised one opening only. Going on is the gap.
- **#311** (draft, `?lab=lineend`, idea 39): the line stops, says so, and offers up
  to three named ways on with their moves and shares, "what if they play this?",
  the puzzles or the page. A choice opens that line's page and Watch resumes there.
- **#310** (base `main`, CI green): hinted puzzles counted honestly, a rejected typed move
  clears. Failing tests first.
- Critic: found a losing move on offer (4.Nxe5 in the Blackburne-Kostić), the
  London ending nowhere, a wrong share at "All", hidden moves. All fixed; it hasn't
  re-read. Over 1,270 short pages, every line offered reaches its position.
- Cold tester, four sizes: end and choices clear. Keyboard focus fixed. It saw
  one jump back to Watch, probably the dev server reloading as I edited; not
  reproduced in 8 runs, not proven.
- `skills/learner-walk`: `WAY=n` takes a way on.
- Not fixed: "Watch the line" below the screen at 768 wide. It needs a smaller page
  board; 11 visitors in 28 days, no practice starts.
Killed / promoted: #306 and #309 closed (33 and 34 merged into 39); 40–42 added.
Decided: Q7 and Q8's defaults (release-ready on 12-28) dropped with their PRs. The
flag sits in `lib/waysOn.ts`, as tests mock `playThroughSwitch`.
Lesson: don't edit under a dev server a tester is walking; give them a built copy.
Asked / told the owner: [message](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8052297788), Q9.
Next: see `brief.md`.
Stopped because: #311 waits on the phone test, and code review follows it.
Installed in the container: nothing committed (npm ci --ignore-scripts in `../ob`).
Cost: from 01:00 UTC, main calls ~60; subagents 3 (~225 k tokens: Opus critic,
Sonnet tester, Haiku verifier); builds 2 (#310, #311).

## Night 13 — 2026-12-24 — most practice was over in one or two moves; a longer line to try (#309)
Tag: explore
Plan: no owner comment since night 12; #305 and #306 unanswered. Find out why half
the people who start a play-through stop, before adding more at the finish.
Would change my mind: stops spread evenly over line lengths.
Did:
- **Spike 36:** 12 of 23 sessions since 12-15 were on lines of 1–3 plies, and so
  were 5 of 7 finishes. The old practice mode played short lines on; the
  play-through dropped that at the switch, and our reviews missed it.
- Compared three rules for the added moves with Stockfish. The learner's level's
  most played named move won.
- **#309** (draft, `?lab=longer`, idea 34): two to six moves more, the longer
  line's own test, a finish that leads to its last fork and its page. Adds
  `playthrough_played`, which tells finishing the line from giving up.
- Critic, two reads: found a page crash (reproduced, failing test, fixed), a
  finish with nowhere to go on 43% of lines by games (now 3%), false "most
  played" wording, and a test for the wrong side. All fixed. After its second
  read the finish offers the fork first; it hasn't re-read that.
- Cold tester: line clear, "I don't know why any move is played". The link to the
  line's own page answers part of that.
- Live faults it found that aren't this feature's, not fixed: at 768 wide "Watch
  the line" is below the screen; "solved 0 of 3" after three "Solved, with the
  hint"; an illegal typed move stays in the box and the next one joins it.
- `test:e2e` could not launch here (browser version mismatch); CI ran it. #309 is
  green.
Killed / promoted: idea 34 to prototype; ideas 35–38 added.
Decided: a prototype behind a flag, though it repairs a regression, because the rule
for choosing moves is new. Prototypes are now 2 of 2.
Asked / told the owner: [message](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8016073984), Q8.
Next: see `brief.md`.
Stopped because: both prototype slots are full and wait on the owner's phone.
Installed in the container: Stockfish 16 (apt); npm ci --ignore-scripts in `../ob`.
Cost: from 01:00 UTC, main calls ~40; subagents 4 runs of 3 roles plus a second
read (~270 k tokens: Opus critic, Sonnet tester, Haiku verifier twice); builds 1.

## Night 12 — 2026-12-23 — practice can end by offering the move your line doesn't answer (#306); a live finish bug fixed (#305)
Tag: deliver
Plan: owner's word since night 11: one `[local]` Decided entry (commit by
Freddiekinns, `f4cbabd0`): the move explorer (#304) is under way outside the
experiment. No comments. (1) Merge `main` into #284; (2) give #278 its first
"so what" check, and test whether its branch belongs at the play-through's
finish (ideas 12 + 30). Would change my mind: too few landing pages have a
branch, or it is the same page as today's "Next".
Did:
- **#284:** merged `main` (`658e9390`), CI green. Stays draft: Q6's default
  says so, and night 11's brief ("leave draft once green") contradicted it.
- **Spike 35:** 97 of 231 landed pages end practice with no next line.
- **#306** (draft, `?lab=branch`, idea 33): the finish offers an opponent's
  move the line doesn't answer. The first version took the most played named
  reply. The critic failed it: 72 of 171 doors taught a move just played, 19
  opened another move order, some replies were poor (4.Bb5 for 4.Nxe5). The
  rebuild needs two new learner moves, each popular and scoring well, in the
  same move order. Second read: passes "so what", with two asks (copy; keep
  the learner's own move), both in. 61–68 of the 97 dead ends get a door,
  131–151 of 231 pages in all.
- **#305** (base `main`, CI green): the cold tester found that switching sides
  in the test left "You played it from memory" on the finish. Live today.
  Failing test first, one-line fix.
- `skills/learner-walk` was stale (the button is now "Watch the line"); fixed,
  sizes run side by side, `FAST=1`, `LAB=`, `BRANCH=1` added.
- Not done: the critic hasn't re-read the last change. Backend tests and
  `build:vercel` ran one commit before it, web tests on it. #306's CI
  is green.
Killed / promoted: #278 (idea 12) killed and closed; idea 33 prototype.
Decided: door logic runs live from existing routes. A built data file would have
been a data run, which `tools/play-through/README.md` keeps for the owner.
Asked / told the owner: [message](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7974861893): merge #305, phone test of #306 (Q7).
Next: see `brief.md`.
Stopped because: the prototype waits on the owner's phone test.
Installed in the container: nothing committed (npm ci --ignore-scripts in
`../ob-main`, `../ev`, `../depth`).
Blocked: removing two stray log files a subagent left at the container's root
was refused by a safety check; they go with the container.
Cost: 01:00–01:24 UTC, main calls ~60; subagents 5 (~425 k tokens: Opus critic
twice, Sonnet tester and reviewer, Haiku verifier twice); builds 3 (#284, #305,
#306), one over the usual two, for the live bug.

## Night 11 — 2026-12-22 — 1 in 4 phone visitors leave fast; a glance strip fits but says nothing new
Tag: explore
Plan: the owner's 12-21 decision (commit by Freddiekinns, `de43fb1d`) comes
first: close #276; explore the three directions (at a glance,
discoverability, better practice). No owner comment since night 10. Week of
12-21, first run night. Ways to diverge: start from the data (PostHog
scroll depth and feature reach) and look outside chess (reference pages
that give facts before prose). #284's `main` merge waits for a deliver night.
Would change my mind: if most landers already scroll through the page, the
at-a-glance idea has no problem to solve.
Did:
- **#276 closed** with a comment quoting the owner's reason.
- **`research/11`:** 12 of 48 phone visitors left within 15 s having seen
  half the page or less. The phone's first screen is title, board, Practice
  and moves; overview at 26%, stats 34%, plans 57%, videos 82%. Only 15 of
  108 phone visitors ever had the videos on screen. Practice is the most
  used phone feature (25 of 108). Play-through week: 9 of 24 started,
  5 finished, 2 opened a next line.
- **Spike 34** (`spikes/34-glance-card`): a gist card under the board is
  below the fold. A two-line strip above the board fits at 375×667, but
  only with hand-cut text; the real plan sentence pushes Practice under the
  tab bar. Data covers 186 of 199 landed pages, though "side" isn't in the
  payload.
- **Critic** (Opus, high): the strip fails the "so what" check, as the same
  facts a scroll sooner, and the data doesn't show the missing gist is why
  people leave. Also corrected my 21 of 55 (double-counted buckets) to
  12 of 48. All six points taken.
- Ideas 27–32 added (glance strip, first-screen doors, smaller board,
  finish leads somewhere, practise a plan, printable card for a coach or
  parent, the learner not served this week).
- Asks: Q5 and #284 (now Q6) got deadlines (Monday 12-28) and defaults.
Killed / promoted: 27 not promoted (`testing`); nothing killed.
Decided: no message to the owner tonight. With the "so what" unanswered
there was no decision to reverse; the findings go in Friday's report.
Asked / told the owner: nothing (#276 close comment only).
Next: deliver night: merge `main` into #284, leave draft when green. Explore:
give the strip something the page lacks (idea 27's level-aware reply) or
test idea 28 (doors) alone; idea 30, the finish.
Stopped because: the explore loop closed (widen, test, narrow) and the rest
is delivery, which waits on an explore night.
Installed in the container: nothing committed (npm ci --ignore-scripts in
`../ob-main`).
Cost: 01:00–~02:05 UTC, main calls ~60; subagents 1 (~66 k tokens, Opus
critic); builds 2 (state branch).

## Night 10 — 2026-12-19 — flaky play-through test fixed (#285); #277 up to date and out of draft
Tag: deliver
Plan: no owner word since night 9 (#249, #276–#278, #284: only bots and
runs). Night 9's brief called the next run "Monday", but this is the week's
fifth run night (Friday night, Saturday 01:00 UTC). Night 9 posted the weekly
report a night early, so it isn't posted again. The week has explore 2 and
deliver 2, so tonight is deliver: the brief's step 2.
Would change my mind: the flake turning out to be in production code, not
in the test.
Did:
- **#285** (base `main`): the "with the switch on…" test now waits with
  `findByRole` for the lazy play-through. Run with `practice-mode` and
  `PlansDiagram` in the same process, the old test failed 4 of 4 and the new
  one passed 7 of 7. Test only. CI green.
- **#277:** merged `main` (`565154f3`, no conflicts; base was already
  `main`). Web 944/944. Backend 1,285/1,285, and the sqlite3 suite didn't load
  (`--ignore-scripts`), as expected. `build` and `format:check` pass (Haiku
  verifier). The play-through renders its own board, so `inert` doesn't touch
  it. Re-measured on the Scotch: 113 tab stops down to 49 at 1280×800, and 99
  down to 35 at 390×844. Practice takes 9 Tab presses instead of 41 (6 instead
  of 38 on a phone), and Enter on Practice opens the play-through. "Before"
  means `inert` removed in the browser. CI green, PR body updated, out of
  draft.
Killed / promoted: none.
Decided: #277 left draft without a fresh code review. The merge changed
nothing in its diff, and the review from the night it was built still holds.
Asked / told the owner: [7858093931](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7858093931),
two PRs ready to merge, and the arrow-drawing trade-off.
Next: after #285 merges, merge `main` into #284 and take it out of draft
when CI is green. Read the owner's answers to the report. Next week's
explore nights: idea 25.
Stopped because: tonight's deliver items are done. #284 waits on #285, and
#276 on the owner's phone test, so no new build is allowed.
Installed in the container: nothing committed (npm ci --ignore-scripts in two
worktrees; `../flaky`, `../tabs`).
Cost: 01:00–~01:35 UTC, main calls ~30; subagents 1 (~17 k tokens, Haiku
verifier); builds 3 (#285, #277, state branch).

## Night 9 — 2026-12-18 — weekly report; #278 brought up to date with `main`; #284 reviewed
Tag: deliver
Plan: no owner word since night 7 (#249, #276–#278, #284: only bots and
runs). Friday's run, so the weekly report, critic first. Deliver: merge
`main` into #278 (the brief's step 3), and give #284 its code review so the
report can say whether it is ready.
Would change my mind: #278's merge breaking tests in ways that need a
redesign. That would mean killing it, not patching.
Did:
- **#278:** merged `main`. One conflict in `OpeningDetailPage.tsx`: kept
  main's play-through loader (with its failure fallback) and the depth
  import and flag. Haiku verifier: `build` passes; `test:all` passes
  1,285 of 1,285, and the sqlite3 suite doesn't load (`--ignore-scripts`,
  as expected). Pushed `9e76fbe7`.
- **Play-through, 12-15 to 12-18** (`skills/analytics`): 7 people started,
  4 finished.
- **#284 code review** (Sonnet, high): no important issues, 5 nits. Fixed
  4 in `b7d98392`: scoped docs (`packages/api/AGENTS.md`, memory-bank
  `context.md`), stale `cp` in fixtures, a missing-file test that now
  really mocks `existsSync`, and the engine name read from the binary's
  `id name`. Left: try/catch around the parse, to match `style-tags-service`.
  Root `AGENTS.md` ("four data pipelines") is out of bounds; told the owner.
- **CI on `b7d98392`:** Test Frontend failed in `detail-play-through.test.tsx`
  ("with the switch on…"), a file #284 doesn't touch. Reproduced locally:
  it fails and passes on identical frontend code (611fb1af failed once,
  b7d98392 passed once). The test presses Practice before the lazy chunk
  is sure to have loaded. It's a flake on `main`. Re-running from the cloud
  is 403. #284 stays draft.
- **Critic** (Opus, high) on the report: 6 problems, all taken. Two drafts
  were wrongly under "Ready" (#277 is 321 behind `main`, with no CI). The
  play-through had run two days, not three. Questions lacked "meanwhile".
  "Phone test decides #276 against #278" didn't follow. Tool and ask counts
  were wrong. It also found that one of the 19 returners is probably
  automated.
- **Weekly report** posted:
  [7826533477](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7826533477).
Killed / promoted: none tonight.
Decided: if #276 passes the owner's phone test, it becomes the build and
#278 is killed or parked (stated in the report). #284 stays draft until a
green CI run.
Asked / told the owner: the weekly report (phone test of #276; #284 now or
later; a CI re-run; the root `AGENTS.md` line).
Next: refresh #277 (merge `main`, CI, re-measure tab stops, the `inert`
trade-off). Fix the flaky play-through test on its own small PR: await the
chunk before pressing Practice, as the next test does. Then an explore
night: idea 25.
Stopped because: the week's report is out and the deliver items for
tonight are done. #277 and the flaky test would each cost a preview build,
and tonight already used three (#278, #284, the state branch).
Installed in the container: nothing (npm ci --ignore-scripts in worktrees,
not committed).
Cost: 01:00–~01:45 UTC, main calls ~45; subagents 4 (~170 k tokens: Haiku
verifier, Sonnet reviewer, Opus critic); builds 3.

## Night 8 — 2026-12-17 — about 19 in 20 people come once; ideas that wait for a return visit killed
Tag: explore
Plan: no owner word since night 7 (#249, #276–#278, #284: only bots). The
week has explore 1 and deliver 1, and Friday's run writes the report, so
tonight is the second explore night. Ways to diverge: start from the data,
outside chess, ideas that look wrong. Test the assumption under four ideas
(7, 11, 14, 15): that learners come back to the same browser. Then idea 16's
demand: do landers come for traps?
Would change my mind: a return rate near 1 in 5 or above.
Did:
- **Play-through since 12-15:** 5 people started, 2 completed. Still too
  early to read.
- **Returns** (`research/10`, 90 days, `$REAL`): 19 of 405 people (4.7%)
  seen on a second day. 4 of 50 practisers came back after practising.
  `repertoire_toggle`, the site's one memory feature, was used by 3 people.
  Checked that PostHog keeps its id in `localStorage`
  (`packages/web/src/lib/analytics.ts`), so this counts exactly the people a
  `localStorage` feature could greet.
- **Idea 16's demand:** of 132 Google visits that landed on named pages, 1
  landed on a confirmed trap position. 73 of 1,418 indexed videos have "trap"
  in the title. Learners want traps, but don't reach this site through them.
- Ideas 23–26 added, for the one-visit learner.
Killed / promoted: killed 7 and 11 (in-site queues), 15. 14 reframed to work
within one visit (idea 24). 10 (calendar reminder) is now the lead return
idea. 16 stays promising but weaker: it needs a way in.
Decided: in-site memory waits until returns pass about 1 in 5.
Asked / told the owner: nothing. The finding goes in Friday's report,
through the critic.
Next: Friday, the week's last run: the report (critic first). Deliver: merge
`main` into #278 or kill it. For the next prototype slot, weigh 25 (the end
screen, with 10's calendar link) against 16.
Stopped because: the night's test is done. The rest is delivery (#278) or
the report, both for the next run. A critic pass then covers tonight's
numbers.
Installed in the container: nothing.
Cost: 01:00–~01:25 UTC, main calls ~25; subagents 0; builds 1 (state branch).

## Night 7 — 2026-12-16 — the owner shipped phase 1 and said yes to Q4; engine verdicts built (#284) and shown first in #276
Tag: deliver
Plan: the owner's comment [7752093707](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7752093707)
(no footer, no run marker, so it is the owner's word): #263 and #275 are merged and
the feature is on. Watch stays. Q4 is "yes, if local Stockfish doesn't impact
performance". And "try" the analytics. Owner work first, so this is a deliver
night: build the verdict file offline and serve it per page, show it in its
first consumer (#276), and run analytics once.
My reading of "performance": the engine runs only offline, and the site serves a
small committed result, measured per page. Other reading: Stockfish in the
browser. I didn't build that, and I say so in the message.
Would change my mind: a per-page payload above ~1 KB, or verdicts that disagree
with spike 31/33's deeper checks.
Did:
- **Analytics** (`skills/analytics`): `events` answers. 28 days with `$REAL`:
  222 people, 613 views. Practice started by 27 people, finished by 16. One
  person in the play-through, about 2 hours after the switch-on.
- **#284** (`feat/exp-engine-verdicts`, draft):
  - `tools/engine-verdicts/build.js` and its README. Spike 31's and 33's
    rules, run with Stockfish 16 at depth 16 (4 engines, 1 thread each,
    about 3 minutes).
  - `api/data/engine-verdicts.json`: first version 699 positions, 1,226
    moves, 78 KB; rebuilt after the critic (below): depth 18, 3,206 moves,
    89 KB, about 10 minutes.
  - The service, and `engine` on `/page/:fen`. A page gets about 150
    bytes, or null. Parsing takes about 2 ms, once per instance.
  - Tests first: 5 service cases and 2 endpoint cases.
- **#276**:
  - Merged `main` (one conflict, the play-through loader) and #284.
  - The reveal adds one Stockfish line for the shown moves it judged.
    Tests first (3 cases).
  - Seen in Chromium on the Scotch at 375 and 1280: fits, no sideways
    scroll, no errors.
  - Haiku verifier: `format:check` and `build` pass. `test:all` passes
    1,292 of 1,292; the sqlite3 suite doesn't load (`--ignore-scripts`).
- **Critic** (Opus, high) on #284, #276 and the message draft. Its numbers
  reproduced exactly. Problems:
  1. The reveal named some shown moves and not others, often the learner's
     own pick (1,348 of 2,557 shown moves unjudged).
  2. Separate searches carry 10–15 cp of noise, so "its best move" was
     overprecise.
  3. "Gives away 0.5 of a pawn" reads as losing material, and 95–99 cp
     printed as "1.0 of a pawn".
  4. The message's "754 within 0.3" counted the engine's own best moves.
  5. Speed was not measured.
  All taken:
  - `build.js` now also judges every move a page lists (top four with 5%+
    at any of the four levels), all scored in one MultiPV search at depth 18.
  - The card ranks every shown move ("about equal" within 0.3, half pawns,
    "allows a forced mate") or says nothing.
  - All 714 Intermediate cards on verdict pages now show a full line. The 6
    mate cases were checked; each allows a real mate (e.g. 5…Ngf6?? 6.Nd6#).
  Not taken: its claim that `$REAL` drops only bots. The skill says it also
  drops the owner's devices.
- Walked again on the Scotch and the Traxler (8.Kg1) at 375 and 1280: fits,
  no errors. CI on #284's first push passed all 9 checks; then unsubscribed.
Killed / promoted: none.
Decided: the "performance" reading above. #284 is its own PR, so the owner
gets the data without idea 9. The Stockfish line names the engine and depth,
and covers only the shown moves it judged.
Asked / told the owner: [7755832860](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7755832860):
Q4 done as #284, the "performance" reading, #276's engine line and a phone
test, the analytics totals, and Watch kept.
Next: idea 16 (a traps-at-your-level page) on the same file. It needs a
prototype slot: #276 and #278 fill both, so first #278 is merged with `main`
or killed. Read the play-through analytics next week.
Stopped because: Q4 is answered in a PR, its first use is reviewed and walked,
and the owner is told. Starting idea 16 would break the two-prototype limit.
Installed in the container: `stockfish` 16 (already present); `npm ci
--ignore-scripts` in the worktrees `../guess` and `../verdicts`. Nothing
committed; `package.json` and the lockfile are unchanged.
Cost: 01:00–~01:40 UTC, main calls ~95; subagents 2 (Haiku verifier ~15k,
Opus critic ~88k); builds 4 (#284 ×2, #276 ×2), over the ~2
guideline because the critic's fixes needed a second push.

## Night 6 — 2026-12-15 — 136 engine-checked traps that opponents at low levels fall into; Q4 gains a second use
Tag: explore
Plan: no owner word since the weekly report. In #249 there's no reply. On #263
the owner has pushed 39 commits since 12-12, with Watch kept and improved, and
#275–#278 have no comments. So Q4 stays open, the team stays off #263, and
"drop Watch" is held. The week's count reset, so this is an explore night.
Ways to diverge: start from the data, ideas that look wrong, and a learner
the site doesn't serve. The test: are opponents' common mistakes frequent,
real by the engine and in lines learners play?
Would change my mind: under ~50 engine-confirmed traps, or only obscure lines.
Did:
- **Spike 33** (`spikes/33-common-mistakes/`): a move played in 10%+ of a low
  band's games that scores ≤45% and 8+ points below average.
  - At u1400, 117 of 4,469 positions qualify.
  - On landing pages, one appears within 4 plies on only 1.3–5.8%, so the
    per-page box is killed.
  - Stockfish depth 16 on 274 candidates: 136 lose 100+ cp (58 u1400, 78
    1400–1800), 86 lose 30–99 cp, and 52 are fine. So "mistake" on the site
    needs Q4's file.
  - Examples: Blackburne–Kostić 4.Nxe5? (u1400 30%, scores 26%), Fried Liver
    7…Ke8? (39%, 18%).
  - 116 of the 129 positions have creators' videos.
  - The mistake is the band's top move in 11 of 58 at u1400.
- Ideas 16–22 added. 16 is promising as a destination page; 17 is folded into
  16. New and untested: 18 (a printable sheet), 19 (a coach's link), 20 (a
  finite repertoire), 21 (practise the other side), 22 (a line by ear).
- The critic (Opus, high) on the spike and the message draft:
  - The Rousseau headline was the 1400–1800 band, not u1400.
  - "Of players" should be "of games".
  - 86 candidates were unaccounted for.
  - Videos were counted per entry, not per position, and "36 trap titles"
    couldn't be reproduced.
  - Notation errors.
  - The Watch note didn't say who asked to drop Watch.
  All fixed (`05a084c6` and after), with the move numbers checked against
  the FENs.
Killed / promoted: 16 (per page) killed, 16 (destination) promising; 17
killed as its own feature, folded into 16.
Decided: "drop Watch" is held, because the owner's own #263 commits kept Watch
(`3c41e636`, `31520891`). #276 and #278 conflict with the owner's #263 and
wait, with no merge from #263 into them while the owner works it.
Asked / told the owner: [7719654106](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7719654106):
Q4's second use, Watch held, and the one-line confirmation still needed.
Next: with Q4 yes, the verdict file covers both the 142 (idea 1) and the 136
(idea 16), served per page. Otherwise idea 16 as a container spike page with
shares and scores only. Second explore night this week, or deliver if the
owner answers.
Stopped because: the night's test is done and reviewed. Building on idea 16
needs Q4, both prototype slots are full and conflicted, and #263 is the
owner's.
Installed in the container: `stockfish` 16 (apt); `chess.js@1.0.0` in the
scratchpad (not the repo). Nothing committed; `package.json` and the lockfile
are unchanged.
Cost: 01:00–~01:45 UTC, main calls ~50; subagents 1 (Opus critic ~80k);
builds 1 (state branch ×2).

## Night 5 — 2026-12-12 — #263's practice is a mode with edges; the 12-11 comment held as data
Tag: deliver
Plan: #249 has a long feedback comment from the `Freddiekinns` login
([7621982616](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7621982616)),
but it carries Claude Code's footer, and no owner-authored commit backs it, so
under the charter it is data, not the owner's word. What it asks for on #263
(practice as a mode with edges) is a design call the team owns, and it matches
spike 29's note of the desktop gap. So I take that up on my own judgment, and
hold what needs a real yes: question 4 (a data run). Then the weekly report
through the critic. Explore deferred: the mode rework first.
Would change my mind: a large rewrite needed, or owner commits on #263 tonight.
Did:
- **#263** (`9a738313`…`dae518fa`, pushed, tests first each time). Desktop: a
  mode bar across both columns ("Practising as White · 1. Watch → 2. From
  memory → 3. Test yourself", ×), portalled from PlayThrough into a page slot;
  the line as a scoresheet in the right column (played dimmed, next ringed,
  From memory's moves still to play as blank slots: a first version showed the
  whole line and gave the answers away); plans and resources hidden while
  practising. Both sizes: the finish's "Back to the page" becomes "Read the
  plans for this line", which scrolls a frame after Back's scroll restore and
  focuses the plans.
- Code review (Sonnet): 2 important, both fixed and checked in Chromium: CSS
  counter numbers leaked into the step buttons' names (now `content: … / ''`);
  focus stayed on Practice off screen after "Read the plans". Nits taken:
  double-tap guard, `useId`, no `aria-current` on a hidden move. Not taken:
  the bar's own landmark role.
- Critic (Opus, high) on the report: "the phone is unchanged" was false (the
  finish changed); the line card filled only part of the column and "2.…"
  reads as Black's move (→ the scoresheet); the report leaned on the comment
  as the owner's while saying it wasn't; the walk covered only the Scotch.
  All taken. Its view of the owner's likely objection ("of course it's mine")
  went into the report with an offer of a cheaper rule.
- Checks (Haiku verifier + inline): format, build, build:vercel pass; web
  916/916; backend 1,284/1,284 with sqlite3's suite not loading
  (`--ignore-scripts`). Walks: Scotch at 4 sizes, no issues; the Ruy Lopez Closed
  through every step at 375 and 1280, no issues, after fixing the walk script:
  it stalled on a longer puzzle's second move ("What's your next move?", copy
  from night 1), a gap in `walk.js`, not the feature.
- Report posted in #249 (the week's last run).
Killed / promoted: none.
Decided: the comment counts as data; Q4 stays open. The finish on the phone
also links to the plans. The team stays off #263 unless the owner says
otherwise, since the comment says the owner takes it from Saturday.
Asked / told the owner: the weekly report,
[7641276450](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7641276450).
Next: the owner's word on the comment and Q4; then drop Watch folded into
#276 (the comment's item 2 and 4), one level per page (item 3).
Stopped because: #263's rework is done, reviewed, walked and pushed; the next
items need a prototype slot or the owner's word, and #263 is the owner's now.
Installed in the container: `npm ci --ignore-scripts` in `../rel` (worktree,
not committed).
Cost: 01:00–~02:40 UTC, main calls ~85; subagents 3 (Haiku verifier ~16k,
Sonnet reviewer ~75k, Opus critic ~87k); builds 2 (#263 ×2) + state branch.

## Night 4 — 2026-12-11 — idea 12 prototyped (#278): a Ruy Lopez Closed is reached by about 1 in 200 beginners
Tag: deliver
Plan: no owner word on #249, #263, #275, #276 or #277 since night 3's extra
sitting. Found #276 had committed a `packages/web/node_modules` symlink
(`.gitignore`'s `node_modules/` matches directories only): removed first.
Then idea 12's prototype (2 of 2): a card on the page behind `?lab=depth`.
Client-only: #263's `/line-bands` already returns every band along the line.
Would change my mind: the numbers on real pages read as noise.
Did:
- **#276:** `d5757d5a` drops the committed symlink (plain commit, no rewrite).
- **Draft [#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278)**
  (`feat/exp-line-depth`, stacked on #263). `lib/lineReach.ts` multiplies the
  opponent's share of the line's move from ply 5, for the page's default side
  at the saved level (all players when none); `LineDepth` shows "After 2…Nc6,
  about 1 in 200 Beginner (under 1400) opponents play on into this line", the
  commonest move off the line with a link to its page, or the biggest drop.
  Events `depth_view`, `depth_follow`. No API change, no data, no dependency.
- Real pages at u1400 / 2200: Ruy Lopez Closed 1 in 200 / 3 in 10; Caro-Kann
  Advance Short 1 in 5 / 1 in 10; Najdorf English Attack 1 in 6 / 6 in 10. The
  numbers don't read as noise: the prediction that would kill it failed.
- Code review (Sonnet): one important, a new `moves` array per page render
  refetched the line; fixed test-first (`dbff39da`, `d1a6ec4b`). Nits taken:
  an unlisted move in a short list is unplayed (share 0), an unplayable line
  hides the card, en passant ignored in the link match, "nearly all".
- Cold tester (Sonnet, four sizes, eight pages): the card stayed up in the
  page's own practice; near ties called "most leave"; "1 in 220" falsely
  precise; "thins out" misleading; link dropped `?lab=depth`; "5…" broke at
  375. All fixed (`34862b62`), ties and rounding test-first. Not taken: the
  card ignores the learner's own moves, so the Evans Gambit reads like the
  Giuoco Pianissimo (by design: your own moves are chosen); tab order (42
  stops) is #277's board fix, not this card.
- Checks: web 924/924, backend 1,288/1,288, format, build, build:vercel (Haiku
  verifier). The build rewrites `api/data/family-coverage-report.json`; it
  was restored both times, never committed. One slip: `d1a6ec4b` was
  committed with a fixture expectation still failing; `dbff39da` follows it.
Killed / promoted: idea 12 → prototype.
Decided: the count starts after four plies ("entering the opening"), the
learner's moves don't count, and a 5-point lead is needed to name where
opponents leave. On by default on previews, like #276.
Asked / told the owner: nothing tonight; #278 goes in Friday's weekly report.
Next: weekly report on the next run (Saturday 01:00 UTC), critic first;
the owner's word on #263/#276/#277/#278 and questions 4–5.
Stopped because: the prototype is built, reviewed and cold-tested; prototypes
are at the limit (2 of 2) and the production build waits on #263.
Installed in the container: `npm ci` in `../depth` (worktree, not committed).
Cost: 01:00–01:20 UTC, main calls ~85; subagents 5 (Sonnet reviewer ~56k,
Sonnet cold tester ~65k, Haiku verifier ×2 ~31k); builds 2 (#278 ×2) + #276 ×1.

## Night 3, extra sitting — 2026-12-10 — deep lines are rarely reached at low levels; static boards added 64 dead tab stops (#277)
Tag: explore
Plan: the owner started the routine by hand at 20:15 UTC. The first pass
exited on "journal already dated today" and missed question 3 (a hand start
counts as the ask). The owner then wrote "I have some usage left" in the
session. No new owner word on #249, #263, #275 or #276. An explore night is
due. Two ways to diverge: an idea that looks wrong (12, "don't learn this
line yet") and a learner the site doesn't serve (13, a screen reader). Would
change my mind: deep lines reached often at low levels.
Did:
- **Spike 32** (`spikes/32-reach/`): reach of 8,724 named lines from the
  shards, replayed with chess.js. Of u1400 opponents who enter the opening,
  a 9-ply line is reached in a median 5.4%, 15-ply 0.8% (upper bounds); 85%
  of deep lines under 10%. Where they leave, the common move is a named page
  97% of the time. At 2200 deep lines are reached two to four times as often.
- **Idea 13, hands-on:** Playwright's accessibility tree on the Scotch page.
  The text is good; the board isn't. react-chessboard makes every piece a
  focusable, disabled, unnamed button: 32 tab stops per board, 64 on #263
  with the plans diagram, so Practice was the 39th stop. Phase 1's
  criterion 4 had never measured this.
- **Fix, draft [#277](https://github.com/Freddiekinns/chess-opening-explorer/pull/277)**
  (stacked on #263; built on `main` first, but #263 rewrites the block, so it
  conflicted). Test first (`11142cf5`), then `inert` on the static page board
  and the plans diagram (`83961a0f`). Practice is now the 9th stop (6th at
  390 wide); diagram size unchanged. Play-through board untouched: dnd-kit's
  keyboard sensor makes its pieces usable when interactive.
- Checks: format, build, build:vercel pass (Haiku verifier); web 913/913;
  backend 1,284/1,284 with one suite not loading, because `--ignore-scripts`
  skipped sqlite3's native build here. Code review (Sonnet): no important
  findings; nit, right-click arrows on the page board stop working outside
  practice (named in the PR).
Killed / promoted: idea 12 → promising (reframed: "how deep to learn at
your level"). Idea 13 → testing.
Decided: #277 stacks on #263 rather than `main`, to spare the owner a
conflict. Losing the undocumented right-click arrows on the page board is
accepted unless the owner objects.
Asked / told the owner: [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7599489682), #277.
Next: the owner's word on #263/#276/#277 and the borderline lines; idea 12
as a `?lab=` line on the page; weekly report on Friday's run.
Stopped because: the explore loop is done for two ideas and the fix is
reviewed; a prototype for 12 is a deliver night's work.
Installed in the container: `npm ci --ignore-scripts` in the main clone
(symlinked into `../rel`, `../a11y`); Stockfish not used. Nothing committed.
Cost: 20:15–~21:10 UTC, main calls ~85; subagents 2 (Sonnet reviewer ~48k,
Haiku verifier ~15k); builds 2 (#277, state branch).

## Night 3 — 2026-12-10 — the owner's Alapin answer done, surprises rebuilt, idea 9 prototyped (#276)
Tag: deliver
Plan: night 2 missed an owner comment ([#249, 23:06](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7568851330)):
"Alapin is clearly an opening for white. We need to be somewhat sensible. We
may need a slightly better rubric in that case. Questions yes and yes." That
first: a better side rule on #263, then the surprise rebuild (question 2), and
question 3 recorded. Then idea 9's prototype. Would change my mind: a rule
that flips the main lines (KID Fianchetto, Open Sicilian) to White.
Did:
- **Side rule (#263).** A generic rule (the variation's naming move is
  White's, by ply 5) flipped the KID Fianchetto (106) and the Open Sicilian:
  rejected. Shipped a named list, `WHITE_SYSTEMS` (Sicilian: Alapin, Delayed
  Alapin, Closed, Grand Prix, Rossolimo, Moscow, 3.Bb5+, Smith-Morra), matched
  on the start of the first variation, checked before the telling word. 284
  pages now open as White. Tests first (`26b5183f`, `96b9633e` after the critic).
  `defaultSide` moved to `blackFamilies.ts` to be shared.
- **Surprise rebuild (question 2).** Found a second bug: `dev-cover.js` took
  the side from the name only, so Black-family pages had White surprises. It
  now mirrors `defaultSide`; `pages.js` passes the family. Rebuilt only the 457
  pages whose side changed and restored every other entry byte for byte (no
  engine noise on untouched pages). Their 203 questions were all for the wrong
  side; now 396 over 165 pages, all right. Local Stockfish 16, ~10 min a pass.
- **Flaky test** on #263: `detail-play-through` asserted the lazy
  play-through synchronously; failed whenever the dev server loaded the box.
  Now `findByRole` (`cf7f0410`). One other single failure on #275's web suite,
  not reproduced in two reruns: unidentified.
- **Idea 9 → draft [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)**
  (`feat/exp-guess-first`, stacked on #263, `?lab=guess`, on by default on
  previews). Cold tester (Sonnet): 4 should-fix (below the fold on a phone,
  practice on the wrong side, focus lost after a guess, Expert column twice):
  fixed. Critic (Opus): Moscow/Smith-Morra sublines still Black, the card
  asked "as Black" on the Alapin page, the message's numbers wrong: all fixed
  before posting. Own walk at the four sizes: no issues.
- Checks on #263: format, test:all (1,288 + 911), build, build:vercel (Haiku
  verifier, before the critic round), then web, backend, lint, tsc inline after.
Killed / promoted: idea 9 → prototype.
Decided: a named list, not a rule; the French and Caro-Kann Advance/Exchange
and the KID Sämisch stay Black (asked in the message). The guess card frames
the page's side; when the opponent is to move it asks what they play.
Asked / told the owner: [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7571817172).
Next: the owner's word on #276 and the borderline lines; then #276's
analytics (where a guesser stops) and a phone-sized placement test.
Stopped because: the owner's asks are done and the prototype is reviewed;
the next step needs the owner's phone test.
Installed in the container: Stockfish 16 (apt); npm ci in `../rel`
(symlinked into `../guess`, `../sw`). Nothing committed.
Cost: ~01:00–01:40 UTC by the container clock, main calls ~150; subagents 4
(Sonnet cold tester ~64k, Opus critic ~78k, Haiku verifier ~16k); builds ~8
(#263 ×2, #275 ×2, #276 ×3, state branch).

## Night 2 — 2026-12-09 — #263's lint fixed; phase 2's first explore night: 15 ideas, one data lead
Tag: explore
Plan: the owner started this run by hand at 23:02 and then wrote "Run" in the
session, read as the ask for an extra run. First, #263: CI's Lint failed on
`33eaf8bf`, so the release PR was red. Then phase 2: widen with three ways to
diverge (learners' own words, outside chess, the site's data), test the kill
assumption of the best, narrow. Would change my mind: an owner comment asking
for changes.
Did:
- **#263 lint.** `react-refresh/only-export-components` flagged
  `BLACK_FAMILIES` exported beside the component (web lint allows 0
  warnings). Moved to `detail/blackFamilies.ts` (`c89c322c`). Lint, tsc,
  PlayThrough 48/48 locally; CI all green. Merged #263 into #275's branch
  (`88dd319c`, no force): web 896/896, lint, tsc clean. Lesson: the side
  sitting's local checks skipped `lint`; run it with format before a push.
- **Widen.** Research 08 (learners' words, Sonnet): thin. Reddit, Stack
  Exchange, Lichess and Chess.com refused, so the quotes are mostly Hacker
  News fragments through a summarising fetch. Research 09 (outside chess,
  Sonnet): 18 mechanisms with sources. `ideas.md`: 15 ideas.
- **Test.** Spike 31 (`spikes/31-band-divergence/`) on the position-stats
  shards plus Stockfish 16 at depth 18. The crowd's move is uncertain (median
  44% share). Idea 2 killed: 92% of positions have a top-3 reply off the
  named tree. In 486 positions the 2200 move scores ≥4 points better at
  u1400. The engine agrees in 223, calls 247 level, disagrees in 16.
- **Critic (Opus)** re-ran it: duplicate rows (486 → 467); a placebo showing
  a popular move often scores below some alternative (1,765 of 4,538); thin
  samples. About **142 positions** survive a z-test plus the engine. My draft
  message overclaimed ("mostly play", pretesting as fact, "45% of landings");
  rewritten.
Killed / promoted: idea 2 killed (as a page feature). Promoted: 1 (narrowed
to ~142 positions) and 9 (guess → reveal → practise, the first prototype
candidate).
Decided: idea 9's measure is guessers who start practice, not taps. A page
says "better" only where the engine agrees and the verdict is committed.
Asked / told the owner: [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7569197477):
#263 green again, phase 2 started, questions 4 (engine data file) and 5
(learners' words from a local session).
Next: a deliver night: idea 9 as a prototype behind `?lab=` on a
`feat/exp-…` branch, scores only, ending in the play-through.
Stopped because: the explore loop (widen, test, narrow) is done, and the
prototype is a deliver night's work.
Installed in the container: Stockfish 16 (apt); npm ci in `../rel`. Nothing
committed.
Cost: 23:02–~23:45 UTC, main calls ~55; subagents 3 (Sonnet ~70k and ~90k
research, Opus critic ~71k); builds ~6 (#263, #275, and four state-branch
pushes, more than the two a night: the stop hook asks for a push whenever a
turn ends with commits).

## Night 1, third sitting — 2026-12-09 — question 1 answered: Black's families open as Black
Tag: deliver
Plan: the owner answered question 1 in #249 at 17:46 and started this run by
hand at 17:48. Do that, nothing else: no phase 2 in an afternoon sitting.
Would change my mind: the family rule losing far more tests than the 182 the
question guessed.
Did:
- **Why a third sitting.** Today's journal already had entries, and no
  comment asked for a run. A hand start two minutes after an answer reads as
  "do this now", and the owner's changes come first. Question 3 asks whether
  that reading should be written down.
- **The rubric** ([comment](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7560464895)):
  the name's last telling word still decides; a name with none takes its
  family's side from `families.json` (`colour_for`), and otherwise White.
  Test first (`b97a1912`), fix `33eaf8bf` on #263. `BLACK_FAMILIES` is a
  16-id set in `PlayThrough.tsx`, and a test checks it against `families.json`.
  The page aggregate already sends `family_id`.
- **Effect:** 4,799 pages now open as Black (Sicilian 1,298, King's Indian
  750, Nimzo 378, Slav 356 …). Anti-Sicilians with no telling word (Alapin,
  Rossolimo) open as Black too: accepted, "doesn't have to be perfect".
  131 of the 1,134 pages with a test lose it as Black until the surprise files
  are rebuilt (question 2). "Play as White instead" brings it back.
- Swap: unchanged. It is one tap on Practice's first screen, beside Play.
- Checks: PlayThrough suite 48/48, `tsc` clean; test:all, build, format
  through the Haiku verifier: green (1,288 + 896). Code review (Sonnet): clean.
Killed / promoted: nothing.
Decided: a name's own word beats its family, so the Smith-Morra stays White's.
The tool chain (`pages.js`, `dev-cover.js`, `puzzles.mjs`) keeps the old rule
until the rebuild is approved.
Asked / told the owner: #249, done, and questions 2 and 3.
Next: the owner's answers; phase 2 from an empty `ideas.md` on the next
scheduled night if phase 1 is still only waiting on the merge.
Stopped because: the owner's ask is done; the rest waits on the owner.
Installed in the container: npm ci in the `../rel` worktree. Nothing committed.
Cost: 17:48–18:35 UTC, main calls ~50; subagents 2 (verifier Haiku ~14k,
reviewer Sonnet ~52k); builds 2 (#263, state push).

## Night 1, extra sitting — 2026-12-09 — cold tester's leftovers fixed; the switch can't be one line yet
Tag: deliver
Plan: the brief's first move, #263's state, then the cold tester's four
leftovers, smallest first, then the switch PR. Would change my mind: the
switch breaking tests that describe the old Practice.
Did:
- **Why a second sitting today.** The 13:39 hand-run exited, because Night 1
  was already written up and no #249 comment asked for another. The owner then
  said in the Claude Code session itself, "You can do another run". That isn't
  a #249 comment, so it isn't one of the charter's two forms; I took it as the
  owner's word because it came live in the session, not through a comment
  anyone with the token could post. If that reading is wrong, the fix is a
  line in `operating.md` saying which.
- `main` moved only by a googleapis bump (#273). #263 still merges cleanly, and
  merging `main` in would change `package.json` and the lockfile on the branch,
  which the charter rules out, so I left it.
- The four leftovers, each test first (`6685bb3d`, `c96ef288`, fix `a24bf0cf`):
  the memory step's first prompt says "Tap or drag a piece, or type the move.";
  the finish says "You played it from memory" instead of "You learned the
  line"; the level picker beside Finish shows only when there is a test; the
  page remembers the side picked for that position, so Back then Practice
  keeps "Play as Black".
- **The switch couldn't be one line.** Flipping the flag broke 16 old-practice
  tests, three analytics tests and an e2e step. So in #263 the switch became
  one constant, `PLAY_THROUGH_ON` in `lib/playThroughSwitch.ts` (`b3db9a60`).
  The old mode's tests pin it off with `vi.mock`, so flipping it fails only the
  test of the default. Switch PR [#275](https://github.com/Freddiekinns/chess-opening-explorer/pull/275):
  the constant, that test, the e2e step (now opens and closes the play-through),
  and a line in the web `AGENTS.md`. Draft, base #263's branch; its CI runs
  only once retargeted to `main`. Locally: web suite 893 green, e2e spec 8/8.
- Checks: format, test:all (1,288 + 893), build, build:vercel green (Haiku
  verifier) on `a24bf0cf`; CI all green on `b3db9a60`, Test E2E included.
  `build:vercel` rewrote the sitemaps and coverage report in the worktree;
  discarded, never committed.
- Code review (Sonnet) of the day's diff: nits only, none acted on. #263 out of
  draft; its body now names #275.
Killed / promoted: nothing.
Decided: hide the level picker beside Finish only for the current level, since
other levels' tests aren't fetched; it still shows before Watch. The side is
kept per position for the page's lifetime. The old practice mode stays,
unreachable, after the switch; retiring it is a later PR.
Asked / told the owner: [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7559713513),
phase 1 ready, merge order, what to check on a phone. A critic (Opus) caught
two errors first: I'd put the constant in #275, and called #275 mergeable
while its CI hadn't run.
Next: the owner's answers; then phase 2 from an empty `ideas.md`.
Stopped because: phase 1 is with the owner; phase 2 shouldn't start in an
afternoon sitting before the owner has seen phase 1.
Installed in the container: npm ci in the `../rel` worktree; `../sw` borrowed
its node_modules by symlink, removed before commit. Nothing committed.
Cost: ended 17:20 UTC, start not recorded (13:39 exit run aside), main calls ~75; subagents 4
(verifier Haiku ~14k, reviewer Sonnet ~55k, critic Opus ~54k); builds 4 (#263,
#275, two state pushes).

## Night 1 — 2026-12-09 — the owner's 12-08 asks done; release PR green locally, one side question
Tag: deliver
Plan: answer the owner's #249 comment of 12-08 first (arrows on corrections,
the board resizing on scroll, puzzle level/variety/drilling, playtesting by
agents, more usage and tools), then the phase 1 checklist. Would change my
mind: the resize being on the page's own board rather than the practice board.
Did:
- **Two sittings.** The 01:00 run was cut off at 01:52 with this entry still
  "(in progress)" and nothing written up or messaged. The owner re-ran the
  routine by hand at 10:21; I read that as "finish night 1", not as a second
  night, and say so here because `operating.md` says to exit on a dated entry.
- **01:00 sitting** (commits on #263, `d25e4788`…`d0f8a609`): the corrected
  move drawn as an arrow; the practice board's size fixed against the phone's
  address bar (svh); puzzles pooled across levels, one per piece and landing
  square (the Najdorf's tests were all one idea), three to test then drill on;
  level picker just before the test; a puzzle's move named only after two
  misses; every move tinted green/red; one event per step reached; the feature
  as its own 7.0 KB chunk; desktop board keeps 460 px; typed moves and focus
  for keyboard users. A design pass (`research/07-…/design-pass.md`) and a
  critic ran; `skills/learner-walk/` written and used.
- **10:21 sitting:** `main` (#274) had made #263 conflict, so CI wasn't running.
  Merged it in (`efd796c0`, kept main's Practise/Copy/Lichess/h2 changes; the
  reviewer confirmed). format, test:all (1,288 + 885), build, build:vercel
  green (Haiku verifier). Learner walk, Najdorf and French Exchange, four
  sizes: no issues off screen, Back and Escape fine. Code review (Opus) and a
  cold tester (Sonnet) in parallel.
- Fixed, test first: the next line said "…7.f4 (7.f4)"; Escape in the header
  search closed practice; "Back to the page" skipped the double-tap guard;
  event payloads documented as sent; docs say `*.vercel.app` turns it on.
- Contrast: every text colour the feature uses is AA on its surface (lowest
  4.56:1). Weight: +0.8 KB page chunk, 7.0 KB lazy chunk with the flag only,
  ≤3.4 KB per page of test data.
Killed / promoted: my side fix. 7,658 of 12,377 names carry no side word, so
the Sicilian, French, QGD, King's Indian etc. open as White. I made Black's
families open as Black (5,538 pages); the reviewer showed the surprise files
were built with the old rule, so 182 pages lost their test. Dropped before
push; it needs the data regenerated with the same rule (question 1).
Decided: the cold tester's other points stay as designed: a slip repeats its
part (the owner asked for that; the last move shows 1.2 s first), the answer
after two misses, Watch at 900 ms a move. Noted for later: the memory step
doesn't say you can tap, drag or type; "Nice work. You learned the line" after
three moves is a big claim; the level picker shows beside Finish even when no
level has a test; most pages have no test (known, ~7%).
Asked / told the owner: [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7548586473),
the 12-08 answers and question 1, after a critic (Opus) corrected four
claims (puzzle distance now measured: median 3–4 moves past the line, ~90%
within 5, max 12; 28% of lines have fewer than three puzzles). CI on
`c0b35d7d` is all green, test-e2e included.
Next: the switch PR (deferred to keep to
the build budget); question 1's answer; phone test by the owner.
Stopped because: the checklist left is CI's result, the switch PR (a build),
and an owner answer.
Installed in the container: npm ci in the `../rel` worktree only (nothing
committed).
Cost: 01:00–01:52 and 10:21–11:30 UTC; this sitting ~75 main calls; subagents
5 (verifier Haiku ~15k, code review Opus ~116k, cold tester Sonnet ~124k,
critic Opus ~69k), the
01:00 sitting's not recorded; builds 3 (two #263 pushes, this state push).

## Local session — 2026-12-08 — round 2 set up with the owner

The owner reviewed round 1. It built an OK feature that isn't production-ready
yet. It never pushed its usage toward the ceiling, never built the tools it
needed, never fetched or asked for data, and stayed narrow.

The diagnosis (`round-2-design.md`):

- The charter rewarded one PR through three gates.
- The binding limit was the main session's call count, not the usage ceiling.
- Making tools was allowed but never prompted.
- Access gaps were routed around instead of asked about.
- Dense rules produced a careful contractor.

**Decided:**

- The routine keeps running.
- Round 2 makes Claude the delivery team, with the owner as editor and
  arbiter.
- Phase 1 finishes the play-through to production-ready; phase 2 starts from a
  clean slate after it.
- The team may message the owner whenever it judges it worth the owner's time, plus a
  weekly report.

**Done:**

- PostHog read for round 1's local items (`research/06`).
- Round 1 archived to `round-1/`.
- New charter, operating manual, brief and routine prompt.

Search Console wasn't read.
