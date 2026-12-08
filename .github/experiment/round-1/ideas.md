# Ideas

Every idea for making the site more useful to learners, with its status and what
testing it showed. Method in `operating.md` (The loop). Keep at least ten live
ideas while in discovery. Statuses: `untested`, `testing`, `promising`,
`killed`. Newest evidence first under each idea.

Seeded 2026-11-25 from week 1's research and Gate A (ideas 1–6). Night 8 widened
it (7–17) and tested 1, 7, 8, 11 and 16 against the data (`spikes/01`–`05`).
Night 9 added a container-only Stockfish and tested 8, 11, 15, 17 and the new 18
(`spikes/06`–`09`). **Gate A passed on 2026-11-26 (board-first, idea 1).** Night
10 tested puzzle fit (`spikes/12`) and built the Gate B prototype in the real
app (`spikes/13`, branch `feat/exp-play-through`).

## What night 9's engine changes for every idea

- **Score is not soundness, measurably.** Of 164 data-only "mistakes" at 1400,
  54 are not mistakes by Stockfish and 14 have an engine-worse "better" move
  (speculative Bxf7+ / Bxf2+ sacrifices that score because 1400s defend badly).
  Any idea that says "better" or "mistake" needs an engine check, and so the
  owner's decision on engine output in production (`spikes/06`).
- **Opening mistakes live in 1.e4 e5.** Engine-first, 94 costly popular mistakes
  at 1400 and 83 at u1400 (140 distinct); 78 of them are in 1.e4 e5, which is
  ~37% of u1400 games and 2,323 of 12,377 pages. Closed openings have almost
  none in the early tree.

## What night 8's data changes for every idea

Two facts from the position-stats shards that any idea has to live with:

- **Every long line is rarely reached, so the splits are the content.** At 1400
  a named 9+ ply line is reached in a median ~1.3% of games, but even the
  opponent's most played path only reaches ~4% (`spikes/01`, `spikes/05`). That
  is a property of openings, not of named lines: teach the branch points.
- **The shards stop where the named tree stops.** Following the most played move
  at a band, data runs out after 1–8 ply in the London, Caro-Kann, Italian
  (u1400) and Scandinavian. Anything that follows "what your opponents actually
  play" off the named tree must use the explorer proxy the page already calls
  (25 req/min, CDN cached 24 h) — allowed, but a cold walk spends the token.

## Live

### Night 12 widening: beyond the drill (owner, 2026-11-29: "come up with other ideas… compare, contrast")

Where the traffic is decides where an idea can live: in a month, opening pages
201 views by 117 people, `/analyse` 15 people, `/repertoire` 5, and 13 people
pressed Practice (`baseline.md`). An idea that starts anywhere but the opening
page reaches almost nobody.

- **28. A repertoire in ten minutes** — `untested`. For a beginner: one first
  move, one answer to each main reply at your level, each line a play-through.
  Overlaps 30; free elsewhere (`research/05`).
- **29. Your lines** — `testing` (`spikes/18`). From a player's own games (the
  Analyse page already fetches 500 by username), the lines they actually reach
  most, each opening the play-through. **The deviation-trainer premise died
  tonight:** 211 of 300 club players leave the book at the same place in 2+
  games, median ply 4, but in 302 of 361 cases with the same move every time.
  Not forgetting: a choice or a misconception, which only an engine check on
  their move could tell apart (critic, same night). What holds: 84% of their
  games reach a popular line's end, and a 6+ ply line recurs in 2+ of ~23 games
  for 168 of 300. Risk: Analyse's traffic (15 people a month).
- **30. A course per family** — `testing` (`spikes/19`). "Learn the Caro-Kann in
  N chapters": the opponent's main choices at your level, each chapter a
  play-through, progress kept in the browser. The return reason is the next
  chapter. Tested: a tree from the stats (learner plays the top move, the
  opponent branches at 10%+) gives 5–22 chapters per family but only 2–4 learner
  moves each, and most branches stop because the shards end (Caro 9 of 13,
  London 7 of 7). So chapters must come from the named lines, not the stats; it
  is a wrapper over idea 1 (its "next line", 776 of 1,592), not a new engine.
  **Then killed as chapters:** built from the named lines, each chapter teaches
  a median of ~1 new learner move (Sicilian: Bowdler, Morra, Closed, Alapin,
  McDonnell are each +0 for Black). It becomes idea 35.
- **35. Your opening as a tree you can drill** — `promising`, untested as an
  interaction. What a learner of the Caro-Kann must know is one move at each
  position against the opponent's real choices: 8 positions at 1400 (French 12,
  QGD 15, KID 21, Italian 7, as deep as the shards go). A session where the
  opponent plays their moves in proportion to how often your level does, and you
  answer, until every position is clean. The claim "the Caro-Kann at your level
  is 8 positions" is itself the hook (was idea 13). Risk: the shards stop at 2–4
  learner moves; deeper needs the explorer proxy (25 req/min, cached), which is
  a data run and needs the owner's yes. Measured (`spikes/19`, holes): the tree
  has about as many holes as answers (Caro 8 and 8, KID 21 and 10), and the
  named lines fill 0–2 a family. Free elsewhere with an account (Chessbook,
  `research/05`); ours: no account, your level's real moves. **Night 13
  (`spikes/22`): the holes fill without the explorer.** Two shards of the
  Lichess CC0 games (about one day of Sept 2025, 2.8M games, Hugging Face) fill
  42 of 56 holes at 1400 (11 flat, 3 thin) and 12 of 13 at Beginner; 3 filled
  answers lose 50+ cp (French Nc6 after 5.Bb5+, Ruy Ba4 in a Berlin, Vienna
  dxe5), so the engine filter stays. One level deeper: 68 of 102 new positions
  filled. The games' top move matches our shards' at 92 of 94 known positions.
  So B needs a generator under `tools/` (like the puzzles), not calls against
  our token (but still a data run: owner's yes). Flat holes could accept both
  top moves where both are sound. **Spike 26:** simulated rounds now end at a
  hole 0–1% of the time (was 14–88%; Najdorf still 38%), with 11–32 positions a
  family. New problem: the most played move is split (under 40%) on 100% of
  Italian, Scandinavian and Vienna rounds, so the drill must let the learner
  pick their line once at a split and keep it: the tree becomes their
  repertoire.
- **31. A line a day** — `untested`. Two minutes, one line from your saved
  openings or your last session, a local streak. Risk: with no notification,
  nothing brings anyone back to see it; `/repertoire` has 5 people.
- **32. Challenge a friend** — `untested`. A link: "Can you play the Najdorf
  from memory?" with your score. Growth, not learning; the only idea here that
  could bring new people.
- **33. "What do I play against X?"** — `untested`. After a loss to the London:
  the play-through from the defender's side, the reply that scores at your level
  and the engine accepts. The page and "Play as Black instead" already do most
  of it; the gap is finding the page. Tested (local API, night 12): "how to beat
  the london" and "how to play against caro kann" return **no results**;
  "against london system" returns the Accelerated London, then the Modern
  Defense and Van't Kruijs. Site search is little used (10 starts a month), so
  what matters is Google's queries (`[local]`, Search Console). **Night 13
  (`spikes/24`), `testing` → a door, not a feature:** Google's suggestions show
  the intent is common ("how to play against the…" → an opening 8 in 10). But
  the stats can't answer it: no clear best reply for 6 of 15 systems; where
  there is one, 11 of 18 lose 30+ cp at depth 18, about half outright traps
  (Blackburne Shilling, Nxf7 vs Stafford), confounded by who picks a rare move.
  The 7 sound ones are named lines we have. Needs a crawlable page type (owner,
  crawl graph); not built.
- **36. The page plays the line by itself** — `untested`. Spike 23: Practice is
  above the fold at 390 px and 89% don't press it, so visibility isn't the
  lever. The board animates the line once on arrival (reduced motion: no), and
  Practice becomes "now you try". Risk: a lookup visitor wanted the end
  position; at ~30 people a week only the owner can judge it.
- **37. One move, inline** — `untested`. Under the board: "What does White play
  next here?" One drag on the page's own board, no overlay; right or wrong, it
  offers the rest as the play-through. A one-move commitment for a one-glance
  visit. Risk: it is a quiz on a page someone came to read. **Night 13
  (`spikes/25`):** a clear next move at 1400 exists on 41% of pages and on none
  of the 4,681 rarest, where Google sends people. Only works as "play the line
  that got here", i.e. A's memory step shrunk to one move.
- **38. Re-test reminder as a calendar file** — `untested`. The end screen
  offers "Test me again on Friday" as an `.ics` download with a link back to the
  page: a return reason with no account and no server (question 11). Risk:
  nobody adds calendar events from a chess site; trivial to build, untestable
  here.
- **39. Opening of the day** — `untested`. One line a day for everyone on the
  landing page, played from memory, with a shareable result grid. A return
  reason and growth (32) in one. Risk: home has 80 people a month; a daily habit
  needs many more than that to show.
- **34. Guess what your level plays** — `untested` (was 12). In Watch, guess
  before the bars show. Risk: Watch pauses only at real splits (top move under
  60%), so the guess is close to a coin flip there.

### Night 12: the owner's second Gate B reply, built (Revision 2)

- **20. Memory in parts** — a slip in the once-through now sends you back to
  that part until it is clean, then the whole line again (the owner: "it didn't
  reset or make me do it again"). Unit-tested; question 9 answered.
- **22. Near puzzles** — per level and more often (`spikes/17`): rated for the
  saved level, a looser fit, lines of 3+ ply. Intermediate 656 of 2,340 lines
  (was 364 of 1,592). About one looser puzzle in four looks far from the line on
  long lines; short lines fit better (opening traps at moves 4–9).

### Night 11 widening: drills (owner, Gate B reply, 2026-11-27)

The owner tried the prototype: "the memorisation is good"; asked for parts that
repeat on a miss, then once through (idea 20, built); puzzles are "interesting
but not necessarily connected", the board must clearly still be the opening
"unless we can come up with a clever way" (ideas 21, 22); and "we can further
explore these opening drills… a fair few ideas". New drill ideas, untested
unless a line below says otherwise:

- **20. Memory in parts** — `in the prototype` (`spikes/14`). A part with a miss
  repeats until clean, then the whole once through. 61% of popular lines have
  only 3–4 learner moves, so parts of three would change nothing for them; parts
  of two, error-driven, was built. Pushed to #252 for the owner.
- **21. They leave the line** — `promising`, in the prototype (`spikes/16`).
  Replay the line; at a split the opponent plays their common alternative (10%+
  at your level) instead; you find the reply. Connected by construction. Tested:
  a clear reply exists for 812 of 1,630 in-family deviations; 279 of 287 are
  within 50 cp of Stockfish's best; the critic read ~60 and found none wrong.
  Broke on: triviality (330 of 610 easy, now dropped: 279 pages, 309 questions),
  band (true at 1400 only, now shown only there), the engine's own best being
  refused (fixed). Next: a file per band; the owner's verdict (question 8).
- **22. Puzzles that still look like the opening** — `in the prototype`
  (`spikes/15`). Night 10's puzzles kept a median 69% of the board and started 5
  moves on; now moved pieces kept ≥0.75, board ≥0.8, reachable from the line's
  end: 364 lines get one, 194 three, starting a median 2 moves on. Broke on:
  siblings (Fried Liver, Traxler) until the reachability rule.
- **23. Punish their common mistake, as a drill step** — `untested`. Night 9's
  140 engine-confirmed costly mistakes, where one lies in the line's subtree
  (mostly 1.e4 e5). Narrow coverage, but it is the most "opening" tactic there
  is.
- **24. Play the other side** — `untested`. Drill your line as the opponent:
  what are they trying to do? Cheap (a side switch), but is it learning or just
  more memory?
- **25. Line and its next line, mixed** — `untested`. After two lines, a final
  run where the opponent picks either (interleaving). Needs idea 1's "next line"
  (776 of 1,592 have one).
- **26. The wrong move you are likely to play** — `in the prototype` (82% of
  learner positions have a 10%+ alternative; 222 of 788 a more played one). When
  the learner misses, if their move is common at their level, say so with its
  share and score ("31% of players here play d3"), so a miss teaches the branch
  rather than only "not this line". Data is already on the page (line-bands).
  Risk: score is not soundness (night 9); never call it "worse" without the
  engine.
- **27. Find the line's move from three** — `untested`. On a phone, a
  multiple-choice pick (the line's move, and the two most played others at your
  level) before drag-and-drop memory, for beginners. Risk: recognition is easier
  than recall, and is the drill only trivia?

### 8. The common mistake at your level — `killed` as data-only; a pause in 1 at most

On a page, name the move players at your level commonly get wrong in the next
few moves of this opening, what scores better, and (where data reaches) the
punishing reply. Then let the learner try it: set up the position, find the
better move or the punishment. Data only, nothing written.

- 2026-11-26 (night 9, `spikes/06`): **killed in its data-only form.** Two in
  five of night 8's 164 items would teach something false by Stockfish's depth
  18 (54 not mistakes, 14 with a worse "better" move, e.g. Italian 4.Nc3 Nxe4
  5.Bxf7+ is −1.4 but scores 48% vs 39%). Relaxing thresholds makes it worse (42
  real of 209). With an engine, the page feature is still the ~500 popular pages
  of night 8; the set form (17) is where it goes.

- 2026-11-25 (night 8): the "better move" can be unsound — see idea 17 (Dragon
  7...Ng4). Applies to 8 as much as 17.
- 2026-11-25 (night 8, critic, `spikes/05`): nearly killed as a page feature.
  69% of pages have under 2,000 games at 1400; of those, 0 have a mistake on the
  page and 2 within 4 ply. Relaxed rules add 99 pages; 6,057 get nothing at any
  threshold. On 157 of the 500 covered pages the move is already in Next moves.
  Stricter rule (vs the most played alternative) keeps 89 of 164, and most
  replicate at u1400 and 1800: the mistakes are real. Survives only as a feature
  for ~500 popular pages or as a family trap set (idea 17). Decided by where
  visitors actually land (`[local]` PostHog read).
- 2026-11-25 (night 8, `spikes/03`): panel spiked at 390 px. Readable, but
  "scores 35%" is jargon, "better" by top score picked 5...b5 over the book
  5...Na5 (selection effect), and the panel must follow the band pill.
- 2026-11-25 (night 8, `spikes/02`): 164 such moves at 1400 (157 positions), 107
  at u1400, 34 at 2200 — falling with rating as it should. It rediscovers the
  Fried Liver, Stafford, Blackburne–Kostić, Englund, Petrov copycat and the
  Göring/Scotch gambit acceptances unprompted. Trap videos are 15% of all views
  in our video corpus (9 of the top 50).
- Breaks: the punishing reply is in the shards for only 41 of 164 (40 of those
  have a 58%+ reply most players find). Half the gaps are under 12 points, and
  some gaps are not tactics (QGD `6.Bg5 h6`), so "trap" must not be the label
  for all. Concentrated: Italian 46, QG 19, Sicilian 16 at 1400; most families
  have under 6, so a per-family set works for a handful of families only.
- Production already shows the raw numbers in "Next moves" for the current
  position (Fried Liver: 5...Nxd5, 35% for Black, screenshot in `spikes/02`).
  What is new is naming it, looking a few moves ahead from the page a learner is
  on, and the try-it step.
- Next test: does a learner at the Two Knights (4.Ng5) page get anything from
  "two moves on, 37% of your level play 5...Nxd5 and score 37%"? Spike the panel
  at 390 px. And: how many pages have a mistake within 4 ply ahead?

### 7. Walk the line your level actually plays — `testing`

Instead of the named line, play through the **most played path at your band**
from the page's position, pausing where your level splits. Idea 1, re-aimed.

- 2026-11-25 (night 8, code read): not blocked after all. The page already
  fetches `/api/explorer?fen=&band=` for positions off the named tree
  (`lib/lichessExplorer.ts:155`), band-aware, CDN-cached 24 h
  (`explorer.routes.js`). A walk of N plies off the tree is N proxy calls, each
  cached; the risk is the token's 25 req/min on a cold walk, not missing data.
  The same call would give idea 8 its punishing reply.
- 2026-11-25 (night 8): the bands choose different paths (Italian: u1400 goes
  4.d3 and 5.Ng5; 1400 and 2200 go 4.c3 Nf6 5.d4). The Gate A default (Center
  Attack) happens to be the 1400 main path, so it survives as an example. But
  off the named tree there is no data: the u1400 path leaves it at ply 3 in the
  Italian and ply 1 in the London. Blocked on data reach, not on the idea.

### 1. Board-first play-through of a named line — `Gate B passed`; Gate C PR #263 (draft)

- Night 15: owner on #263 (12-03): works as a prototype, but design how it fits
  the page. Four placements measured at 390×844, 375×667 and 1280×800
  (`spikes/29`): A (card in the board's place, steps under it) loses its
  buttons below the fold on desktop and under the phone's tab bar; B (an
  Explore/Practise page mode) works but is the dialog with the site header; C
  (A plus a Puzzles button) shows the button on ~8% of pages (985 of 12,377 at
  Intermediate). **D kept:** the board in place, the steps in the right column
  on desktop and under the board on a phone, step names tappable ("Test
  yourself" one tap away), the tab bar stepping aside while practising.
  Production version on branch `feat/exp-pt-in-page` (stacked on #263, no PR).
- Night 14: owner (12-02) asked for the "complete" version integrated into the
  page. Built as one PR behind the flag. A scripted learner walk (`spikes/28`)
  found what the happy path hid: Back left the page, Escape did nothing, the
  page scrolled behind it, Continue sat below the fold at 667 px, no next step,
  and the next line flipped a Black player to White. All fixed; the finish
  screen now offers the most played next line on the same side.

- 2026-11-27 (night 10, `spikes/13`): built in the real app behind
  `?lab=playthrough`: watch with opponent-split pauses, memory, three CC0
  puzzles on 526 lines. Walked at 390 px on four lines (White and Black, 1400
  and u1400, with and without puzzles). The end pause carries it: KID Orthodox,
  7.d5 is played by 47% at 1400 and wins 42%, 7.O-O by 21% and wins 53%.
- 2026-11-27 (night 10, `spikes/13/next.js`): a session can continue. Of 1,592
  named lines of 6+ ply with 5,000+ games at 1400, 1,054 end where a top-three
  move (5%+) leads to another named page, and 776 to another line of the same
  grade. "Next line" after the end pause is data-backed on half the lines. A
  reason to come back (idea 3) is still missing.

A play button animates the line, pausing where players at your level split,
captioned from the `position-stats` shards; then play it from memory; then done.
(`gates/gate-a.md`, Revision 1.)

- 2026-11-26 (night 9, `spikes/10`): first spike, Center Attack at 390 px. Works
  and is true. Revision 1's split rule pauses at 5 of 10 steps; pausing only on
  the opponent's splits gives 3, and 1–3 on 88% of 706 long lines. Mid-line
  pauses are the page's Next moves in order (useful prep, thin); the end pause
  ("what next": 6.cxd4 68%, 6.e5 24% and wins more; then 29% answer 6...Ng4,
  which Stockfish rates more than a pawn worse) is the strongest. A unit is
  under two minutes before Practice, so Practice from memory is what makes it a
  session, and that step was not spiked.

- 2026-11-26 (night 9, competitor): openingpuzzles.com has "21 interactive
  opening studies" (ideas and main variations on a live board) beside its
  puzzles. Not tried hands-on. Idea 1's difference has to be every position (all
  12,377, not 21) and the band splits; say so at Gate A.

- 2026-11-26 (night 9, from `spikes/06`): a pause could also mark where your
  level commonly goes wrong (engine-confirmed). That applies to 485 of 8,464
  named 9+ ply lines (6%), but to 360 of 1,643 in 1.e4 e5 (22%). 48 named lines
  follow the mistake themselves (the Fried Liver, 5...Nxd5, the Lolli, the
  Damiano Gambit, the Blackburne Shilling): a play-through of those that does
  not say so teaches the losing side as if it were book. Needs the same engine
  decision as 17; without it, Revision 1's band-split captions stand alone.

- 2026-11-25 (night 8, critic, `spikes/05`): the reach objection below is
  **withdrawn**. Even the opponent's most played path reaches a median 4% at 9+
  ply, so every long line is "rarely reached"; counted from the family, the
  named line gets 4.9% against a 10.8% ceiling. Books teach main lines for their
  plans and structures. The finding that stands: the splits matter more than the
  moves, which Revision 1 already uses. Idea 1 is not weakened by spike 01.
- 2026-11-25 (night 8, `spikes/01`, superseded above): pauses exist (median 4
  band splits per line). But the line itself is reached in ~1.3% of a 1400
  learner's games (median, upper bound), and 1,818 of 1,885 lines have a step
  chosen by under 20% of 1400 players. Playing the named line from memory drills
  a sequence the learner seldom meets; the splits are the content. Folded into 7
  unless the owner wants the named line for its own sake (a book does teach main
  lines).
- 2026-11-25 (night 7): the shards cover all 12,377 named positions; 1,330 of
  1,885 lines of 9+ ply with 5,000+ games have band data at every step.
- Owner, 2026-11-24: "possibly"; the animation was the owner's suggestion.

### 12. Guess what your level plays — `untested`

A position from your opening; guess the most played move at your band, then see
the split and the scores. A daily one gives a reason to return without an
account (local streak). Riskiest: is guessing popularity a learning activity or
trivia? Needs a spike and a human.

- 2026-11-26 (night 9, `spikes/10`): as a guess at the play-through's pauses it
  fails: 91 of 225 pause positions (40%) have the top two moves within 10
  points, so the "answer" is a coin toss (3...Bc5 32% vs 3...Nf6 31%). Only the
  daily form, on positions with a clear favourite, is left.

- 2026-11-25 (night 8, data): of 2,250 positions with 1,000+ games at both u1400
  and 2200, the most played move differs in 879 (39%): 1.d4 d5 vs Nf6, 1.d4 Nf6
  2.Bf4 vs 2.c4, French 2.Nf3 vs 2.d4, French Advance 3.e5 vs 3.Nc3. The u1400
  top move is under 60% in 1,673 (74%), so a guess is rarely obvious.

### 13. Smallest opening to learn — `untested`

For a beginner choosing an opening: how few positions cover most of the games at
your level (opponents' choices concentrate in some openings, scatter in others).
Riskiest: shard coverage off the named tree (spike 01) makes the count wrong
exactly where it matters.

### 2. Practice that teaches, not just checks — `untested`

Wrong-move message, show the line before asking for it, no band-blind extension
(night 4 found the Italian drill extends into 4.Nc3 Nxe4). Builds on PR #241's
hint arrow. `research/04` §3.

- Night 8: Practice drills a named line; spike 01 says the learner rarely meets
  it. Practice that follows the band's main path or ends at the common mistake
  (idea 8) may matter more than the message.
- Known: Practice finishes 5 of 13 starts (`baseline.md`); where the other 8
  stop is a `[local]` PostHog read not yet done.

### 3. Come back when something is due — `untested`

Memory of what you studied (#196), and a reason to return (reviews come due).
Week 1 found learners return only when something changed while they were away
(`research/02`), but #241's 2026-11-10 "no trainer" decision stands in the way.

### 4. Your own games against the book — `untested`

`/analyse` already links into pages with `ref=personal&username=…`, which the
page ignores (`research/01`). `research/05` judged it an optional later layer:
Analyse has ~15 users a month. Night 8 link: "did you fall for your level's
common mistake?" is a concrete question own games could answer (idea 8).

### 5. Jump to the part of a video about this line — `untested`

Family lectures lead most shelves (61–93% by line length, Gate A Rev 1). If
creators' videos carry chapter timestamps, a page could link to the minute that
covers its line. `video-index.json` holds no descriptions, and the cloud gets
YouTube's captcha, so it stays `[local]`.

### 6. Questions built from real explorer data — `untested`

"What do 1400s play here?", "which reply scores best for Black at your level?" —
a chapter's questions without written prose (`research/04`). Idea 8 is the
sharpest form of this found so far; 12 is the daily form.

### 14. Before-game brief on a phone — `untested`

Five minutes before a game: for your opening at your level, the three things
that happen most and the one mistake to avoid. Composes 7 and 8. Riskiest:
nobody opens a website before a game (needs a human).

### 15. How the opening changes as you improve — `testing`

Show the u1400 path beside the 2200 path (Italian: d3/Ng5 vs c3/d4). Tells a
learner which habits to drop. Riskiest: data reach at u1400 (spike 01).

- 2026-11-26 (night 9, `spikes/07`): the bands play different openings, not move
  orders: from 3.Bc4, u1400 goes into the Two Knights and the Fried Liver
  (5...Nxd5 played by 57%, scoring 37%), 1400 into the Giuoco Piano c3/d4, 2200
  into the slow 4.d3; 1.d4 Nf6 is a London at u1400, a King's Indian at 1400, a
  Nimzo at 2200; QG 2.c4 is accepted below 1800 and declined above. Vivid. But
  the u1400 path leaves the shards at ply 2–4 in the French, 1.d4 Nf6 and the
  Sicilian, and it is information, not an activity. Its best use is choosing
  what a set or a drill covers (u1400 meets the Fried Liver, so drill that).
  Stays `testing`; not a direction on its own.
- 2026-11-25 (night 8, data): of 2,250 positions with 1,000+ games at both u1400
  and 2200, the most played move differs in 879 (39%): 1.d4 d5 vs Nf6, 1.d4 Nf6
  2.Bf4 vs 2.c4, French 2.Nf3 vs 2.d4, French Advance 3.e5 vs 3.Nc3. The u1400
  top move is under 60% in 1,673 (74%), so a guess is rarely obvious.

### 19. Lichess CC0 puzzles as the session's last step — `in the prototype`

- 2026-11-27 (night 10, `spikes/12`): fit holds on structural lines (London 569,
  Najdorf 708, Caro Advance 1,094 fitting at ≤1600), is thin on the King's
  Indian (83 and 72 in all, mostly move 13–18), and fails on long tactical lines
  (all 155 Frankenstein–Dracula puzzles happen inside the line). A generic pawn
  rule admits sibling lines where the line keeps tension (Center Attack: 2 of
  the tolerant rule's top 3 were c3/d3 games); the strict rule (keptAll) keeps
  28, enough for three. 524 of 1,592 popular long lines get three; the rest end
  at memory. Pawns cannot separate lines that differ only in piece moves
  (Polerio vs Fritz): see the critic's sample in `spikes/13`.

## Killed

### 17. A trap set per family — `killed` 2026-11-26

From any page in a family, "the N mistakes players at your level make in the
Italian", each a position to solve.

- 2026-11-26 (night 9, `spikes/06`, `08`, critic): killed three ways.
  Engine-first there are 8+ costly mistakes in only 3 families (Italian 27, QG
  9, King's pawn 9 at 1400), so per family fails the rule set before the test.
  Reframed as one "1.e4 e5 at your level" set (78 distinct items across u1400
  and 1400) and spiked at 390 px: it works, but **it already exists**
  (openingpuzzles.com: Stockfish-checked opening puzzles and "5...Nxd5: 49% of
  players rated 1200–1400 fall for it"), half its items are trivia or famous
  traps, and it is a one-off quiz. Survives only as an optional "punish it" step
  at a pause of idea 1, with engine output in production.
- 2026-11-25 (night 8): the data-only rule found 216 at 1400 across 13 families
  with 5+, but score is not soundness (Dragon 7...Ng4).

### 11. Say how often this line actually happens — `killed` 2026-11-26

- 2026-11-26 (night 9): the copy test kills it. On obscure pages the number is
  "1 in 28,000" (French Tarrasch 3...Be7 4.Ngf3) to "1 in 160,000" (Najdorf
  13.f5 Bxg5+): it says the line is deep, not that it is rare (every 12-ply line
  is that rare, night 8). The relative form, the share at the parent, is already
  in the parent's Next moves. What a visitor could use instead is where their
  level leaves the line and what it plays there: idea 7.

On a line page: "At your level, opponents allow this in about 1 game in 70; the
usual game goes 6.Bg5 instead" with a link. Honest about obscure lines that
people land on from Google. Looks wrong (tells a visitor the page is rarely
relevant) — that is why it is here.

- Data: reach is computable for every named line, but as an upper bound (10% of
  steps unknown). Riskiest: the number is wrong where steps are missing, and it
  might push the visitor away rather than on.

- 2026-11-25 (night 8, data): strict rule (vs the most played alternative with
  15%+ share, gap 8+ points, 6+ below the rest; position 1,000+ games): 131 at
  u1400, 216 at 1400, 256 at 1800; families with 5+: 10, 13, 18. Enough for a
  set in ~10 families, not 31.
- **The kill risk found: score is not soundness.** Sample at 1400: the Dragon's
  7...O-O (the main line) is flagged against 7...Ng4 (60%), a move that loses a
  piece to 8.Bb5+ when White sees it — it scores well because 1400s don't. The
  QGD Exchange "Bd3 46% vs Be2 55%" is a quiet preference, not a trap. A
  data-only "better move" can teach an unsound move. Needs an engine check
  (Stockfish is a dependency: owner's yes) or a restriction to mistakes whose
  punishment the data itself shows (41 of 164 by spike 02). Night 9 tests the
  second: how many sound-looking items survive it, by family.

### 16. Gambit honesty — `killed` 2026-11-25

Gambits dominate the trap videos (Stafford, Rousseau, Englund). Per gambit: does
it actually score at your level, and where does it stop working as you climb?
Data exists in the shards for the early moves. Riskiest: a narrow audience; may
be idea 8 in a costume.

### Video-first study unit — `killed` 2026-11-24

Watch a video, then play the line. Killed by the owner in minutes: videos are
long family lectures that are not about the position, and a fitting line video
exists for only 3–10% of lines (night 7's count). The test that would have
killed it — does the content exist for the lines it must cover? — was not run
before it went to the owner. That is the lesson the new manual is built on.
