# Ideas — round 2, phase 2

Each idea has these fields:

- a number and a one-line name;
- the learner it serves and the moment it serves them in;
- what it rests on, and the assumption that would kill it;
- a status: `untested`, `testing`, `promising`, `building`, `shipped` or
  `killed`;
- a short log of what was tried and what it showed.

Keep at least ten live ideas while exploring. Round 1's ideas are in
`round-1/ideas.md`; borrow from them on purpose, not by default.

Started 2026-12-09 (night 2), from an empty file. Sources: the site's own data
(`spikes/31`), learners' words (`research/08`), outside chess (`research/09`),
and the brief's seeds.

## From the site's own data

**1. "What stronger players play here."** A learner on a named line, at the
moment they ask "what do I play now?". In 1,622 named positions the most
played move under 1400 is not the 2200 move. Show the move the 2200s choose,
and what it scores at the learner's own level.
Rests on: the 2200 move also scoring better at low levels, and that not being
only because stronger players within the band choose it.
Kill: an engine says the low-band move is as good. Status: `promising`.
Log: 12-09, 486 positions where the 2200 move scores ≥4 points better at the
low band itself, with ≥50 games (`spikes/31`). Stockfish 16, depth 18: the
2200 move is ≥30 cp better in 223, level in 247, worse in 16. Survives, in
two kinds: "sounder and scores better" and "scores better at your level".
The critic: popular moves often score below some alternative (1,765 of
4,538 positions), so part of the gap is who plays the move. With duplicates
removed, a z-test and the engine, about 142 positions survive. Small, but
sound. Say "better" only where the engine agrees; engine verdicts on the site need
a committed data file (an owner ask). Without it, the honest claim is the
score at your level, which the page already has.
12-16: the owner said yes (Q4). [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
holds Stockfish 16's verdicts on 699 positions, depth 18. Each position's
listed moves are scored in one MultiPV search. First shown in #276's reveal.

**2. "What you'll face": the three replies to prepare.** A learner choosing or
checking a line, before their next game. Your opponent's top three replies at
your level cover a median of 79% of games (p25: 71%). So "learn these three"
is a finite, honest promise on any page.
Rests on: three answers being few enough to study, and the answers existing
on the site. Kill: the three replies lead to pages with nothing to learn.
Status: `killed` (as a page feature).
Log: 12-09, only 375 of 4,538 positions (8%) have all three top replies land
on a named page with stats; 2,639 (58%) have at least one. The answers to
most replies are off the named tree, so they would come from the live
explorer (25 req/min). Revive only as part of the tree idea (5).

**3. Daily "guess what they play".** A returning visitor, once a day, for
30 seconds. Show a position and ask what players at a level play most. The
answer is real stats, and the result can be shared without a login.
Rests on: the answer being uncertain enough to be a game. Kill: the top move
is obvious. 12-09: the top move has under 50% of games in 61% of positions
(median 44%), so it is not obvious (`spikes/31`). Next kill: is guessing the
crowd's move worth learning? Status: `untested`.

**Coverage limit on 1 and 3** (12-09, `spikes/31`): of 8,724 named pages at
4–15 ply, where Google lands learners, 3,939 (45%) have 300+ games under 1800.
Anything built on band stats reaches under half the landing pages.

## From outside chess (`research/09`) and learners (`research/08`)

**9. Guess before you see.** A Google lander on an opening page, in their
first ten seconds. Before the stats show, one tap: "What would you play
here?" Then reveal what your level plays and what scores. Lab studies with
word pairs suggest guessing first helps recall, even when wrong (Kornell
2009, abstract not read; `research/09`). It joins
ideas 1 and 3 into one page element.
Rests on: landers being willing to guess before they get their answer.
Kill: they skip it, or it hides what they came for. Only a prototype tests
that. Status: `killed` by the owner, 2026-12-21 (#276).
Log: 12-09, the data holds up. The crowd's move is uncertain enough to
guess (idea 3), and in 486 positions the reveal has a lesson in it (idea 1).
Reaches 45% of named pages at the depths Google lands on (u1400 data); the
rest would show nothing. The critic: a guess alone is not a study session,
and the page must ask the learner's level. So the prototype is guess →
reveal → "practise this line" into the play-through, and the measure is how
many guessers start practice. The crowd's move is worth learning only as a
"what you'll meet" fact; the lesson is in the ~142 positions of idea 1.
12-10: prototype, draft [#276](https://github.com/Freddiekinns/chess-opening-explorer/pull/276)
behind `?lab=guess`, stacked on #263. Up to four moves at the learner's level
(5%+), alphabetical; the reveal gives share and score at the level and the
Expert share, then practice. Status: `prototype`. Next: a cold tester's walk,
then the owner's phone test. Open: on a phone it sits under the Overview,
below the fold.
12-16: merged with `main` after #263 and with #284. The reveal ranks every
shown move by the engine on 722 pages ("Nf6, Qf6 and Bc5 are about equal;
Nxd4 is about half a pawn worse"), or says nothing. The critic's catch: a
first version named only some moves, often leaving out the learner's pick.

**10. A calendar reminder instead of an account.** After a practice session:
"Re-test this on Friday", downloading an `.ics` file. An if-then plan has a
medium effect on follow-through (Gollwitzer and Sheeran, d=0.65,
`research/09`). No email, no login. Looks wrong; that's why it is here.
Kill: nobody taps it (needs analytics). Status: `untested`, now the
lead return idea.
Log: 12-17, with in-site memory dead (`research/10`), this is the only
return idea that doesn't need the site to remember the learner. The
reminder carries the line's URL with side and level, so it works on any
device. Untested: whether anyone taps it.

**11. Lines due today, in localStorage.** The home page shows "2 lines due"
for a returning visitor who practised before. Spacing works (Cepeda 2006),
but almost no one finishes a review queue (Zwischenzug, `research/08`), so
it shows at most three, never a backlog. Merges with 7.
Kill: too few people return for the list to show. About 13% of sessions
are multi-page; return rate unknown (needs PostHog). Status: `killed`.
Log: 12-17, `research/10`: 19 of 405 people (4.7%) came back on another day
in 90 days, and 4 of 50 practisers. PostHog keeps its id in `localStorage`,
the same store this list would use, so the list would show for about 4
practisers a quarter. Revive if returns grow past ~1 in 5.

**12. "Don't learn this line yet."** A beginner under 1200, landing on a
deep line. Say honestly how rarely their opponents reach it, and what to
learn instead (the first branch point). One 1,000-rated learner won more
with the colour they never studied (`research/08`). Looks wrong for an
opening site. Round 1 measured a 9+ ply named line is reached in ~1.3% of
low-rated games. Kill: it sends people away with nothing to do.
Status: `killed` 12-23 ([#278](https://github.com/Freddiekinns/chess-opening-explorer/pull/278), `?lab=depth`).
Log: 12-10, spike 32 (`spikes/32-reach/`). Of u1400 opponents who enter the
opening, a 9-ply named line is reached in a median 5.4%, 11-ply 2.6%,
15-ply 0.8% (upper bounds: unnamed plies count as followed). 85% of the
5,352 deep lines are reached by under 10%. The kill fails: where opponents
leave, their most common move lands on a named page in 97%, so "learn this
first" always has a page. Ruy Lopez Closed (W): 0.5%, most leave at 3…a6
(19%) or 3…Nf6. Depth is level-dependent: at 2200 deep lines are reached two
to four times as often, so the honest framing is "how deep to learn at your
level", not "don't". Untested: whether deep-page landers are beginners, and
whether they follow the link. Next: a prototype line on the page ("At your
level, about 1 in 20 opponents reach this; most leave at 3…Nf6 →") behind
`?lab=`; the numbers come from the shards, no new data.
12-11, prototype #278 (stacked on #263, client-only from `/line-bands`).
Real pages at u1400: Ruy Lopez Closed 1 in 220 (most leave at 3…Nf6 →
Berlin), Caro-Kann Advance Short 1 in 5, Najdorf English Attack 1 in 6; at
2200, 3 in 10, 1 in 10, 6 in 10. Untested: whether learners follow the link
(`depth_follow`).
12-23, killed: the critic's first "so what" check. Practice already shows the
shares; the link went to a page, not to practice. The useful half is idea 33.

**13. A board a screen reader can use.** Blind and visually impaired
players: screen readers don't say where the pieces are (ChessBase,
`research/08`). A text walk of the line ("White knight to f3; the knight
now attacks e5") and a square-by-square readout. A learner the site doesn't
serve. Kill: audience too small to find us; the board must stay usable for
everyone else. Status: `testing`.
Log: 12-10, hands-on with Playwright's accessibility tree on the Scotch page.
The page reads well as text: moves, stats and the next-move links all have
full names. The board does not: react-chessboard gives each of its 32 pieces
`role=button`, `tabIndex=0` and `aria-disabled` even with dragging off, so a
keyboard user tabs through 32 unnamed stops per board (64 on #263, with the
plans diagram) and Practice is the 39th stop. That also hurts phase 1's
criterion 4 (keyboard use, focus order), which no run had measured. Fixed
with `inert` on the static boards, stacked on #263: Practice is now the
9th stop. The rest of the idea (a spoken position, a text walk of the line)
stays untested; the audience size is still unknown.

**14. Mixed review across openings.** Interleaving beats blocks in maths
and motor skills (`research/09`). Practise three lines from different
openings in one session, not one line three times. Looks wrong to a
learner. Kill: needs several practised lines (accounts or localStorage
history). Status: `untested` (reframed).
Log: 12-17, across visits it is dead for the same reason as 11
(`research/10`). Within one visit it needs no memory: after a completed
line, "two more from other openings, 10 minutes". 13 of 52 practice
sessions already start practice more than once. See idea 24.

**15. Weakest part first.** Keybr drills the letter you miss most. Practice
restarts at the move you missed last time. Kill: the play-through already
repeats a slip, so this adds little. Status: `killed`.
Log: 12-17, needs the last visit's slip, so it reaches the ~1 in 20 who
return (`research/10`). Within a visit the play-through already repeats a
slip.

## Night 6 (2026-12-15): from the data, ideas that look wrong, and a learner not served

**16. "The traps you'll actually spring, at your level."** A learner between
games who wants quick wins they can use tonight. Some opponent moves are
common at low levels, score badly, and the engine confirms they are bad. Show
these as one destination page, not a box on every page. Looks wrong for a
serious study site: it teaches cheap tricks. It belongs here because real
stats make the "how often" honest.
Rests on: the mistakes being frequent, real (engine-checked) and in lines
learners play. Kill: too few, or only the score says "mistake".
Status: `promising` (as a destination); `killed` (as an element on every page).
Log: 12-15, spike 33 (`spikes/33-common-mistakes/`). At u1400, 117 positions
(2.6%) have a move played by 10%+ that scores 45% or less and 8+ points below
the position's average. On landing pages, one appears within 4 plies on only
3.9% (strict rule 1.3%), so the per-page box dies. Stockfish 16 at depth 16,
274 candidates from both low bands: 136 lose 100+ cp (58 at u1400, 78 only at
1400–1800), 86 lose 30–99 cp, and 52 under 30 cp. The score alone would have
called all of them mistakes. So the page needs question
4's engine-verdict file. Examples (shares of the band's games in the position): Blackburne–Kostić
4.Nxe5? (u1400 30%, scores 26%), Fried Liver 7…Ke8? (u1400 39%, 18%), the
Rousseau's 4.exf5? (1400–1800 34%, 39%). 116 of the 129 positions have
creators' videos on their page, about the opening rather than the trap. Untested: whether landers want a trap page, and
whether it leads into practice (the play-through could drill the punishing
line).
12-17, demand (`research/10`): of 132 Google visits to named pages in 90
days, 1 landed on a confirmed trap position. Creators put "trap" in 73 of
1,418 video titles, so learners want traps, but they don't find this site
through them. A trap page would need search to find it (sitemaps are out
of bounds) or a link from pages learners do land on. Stays `promising`,
weaker: build it only with a way in.

**17. "Don't fall for it": the same data, from the victim's side.** A learner
the site doesn't serve: someone who keeps losing to the same trick, and the
parent teaching a child. Quotes: "they walk into the same trap the next week"
and "would still lose to people who would play into the gambit"
(`research/08` #35, #9; Hacker News, thin). For each confirmed trap, the
safe move and how often players at your level miss it. Rests on: spike 33's
136. Kill: the safe move is the page's own top move, so nothing is new.
Status: `killed` as its own feature; folded into 16 as the victim's side.
Log: 12-15, of the 136 confirmed, the mistake is the band's most-played move
in 11 of 58 at u1400 (19%) and 9 of 101 at 1400–1800; it is second in about
half. So the page's top move is usually already the safe one. The 11 where
the page's top u1400 move is a confirmed mistake are worth a line on idea
16's page, and are a reason never to call a top move "recommended".

**18. A printable line sheet.** A club player before an over-the-board event:
one page with the line, the two or three moments that matter (ideas 1 and 16)
and the shares at their level. Looks wrong in 2026. Kill: nobody prints it
(needs analytics). Status: `untested`.

**19. A coach's link.** A coach or parent sends one link that opens a line on
the right side and level, ready to practise (URL state, no account). A
learner the site doesn't serve. Kill: no coaches find the site. Status:
`untested`.

**20. A finite repertoire: "these N lines cover 80% of your games".** A
learner choosing what to learn next. Rests on: band stats along the tree.
Known risk: stats exist only for named positions, the rock idea 2 broke on.
Status: `untested`.

**21. Practise the other side.** Music students learn the accompaniment to
understand the melody. Playing the opponent's moves shows what they want.
Looks wrong. Kill: learners won't spend practice on a side they never play.
Status: `untested`.

**22. A line by ear.** A learner on a commute, with no board or screen
attention: the line read aloud, pausing for the learner to say the next move.
Joins idea 13's text walk. Kill: recall without a board doesn't carry over to
the board. Status: `untested`.

## Seeds carried from the brief

**4. Practice joined to the page's plans and continuations** (the owner,
12-08). Status: `untested`.

**5. The opening as a tree from CC0 games** (`round-1/spikes/22`, 26, 27).
Largely covered by the owner's move explorer (#304), outside the experiment.
Status: `untested`.

**6. "How do I beat X".** Status: `untested`.

**7. Re-test a few days later** (localStorage, no account). Status:
`killed` as an in-site queue, 12-17 (`research/10`, as idea 11). The
carry-away form is idea 10.

**8. Retire the old practice mode after the switch.** Housekeeping, not an
idea; it waits for #275. Status: `untested`.

## Night 8 (2026-12-17): one visit is all we get

Ways to diverge: the data (`research/10`), outside chess (a lesson as a
fixed short unit; a recipe card you take to the kitchen), and ideas that
look wrong. Starting fact: about 19 in 20 people come once.

**23. Take the line with you.** A learner who has just practised, at the end
of the visit. One tap copies the line as PGN or opens it in a Lichess study
import (a plain link with the moves, no API call). Their own tool remembers
it, so the site doesn't need to. Kill: nobody copies (one event). Status:
`untested`.

**24. A session that ends.** A Google lander with ten minutes. A fixed
three-line lesson: this line, the reply your opponents play most at your
level (idea 12's branch), and one line from another opening (idea 14), each
practised once, then a clear "done". Language-app lessons are a fixed short
unit, not an open feed. Rests on: the play-through's `playthrough_next`.
Kill: almost nobody finishes one line (22 of 52 practice sessions had a
complete, so the floor is there). Status: `untested`.

**25. The end screen as the product.** Looks wrong: put effort into the
moment a learner leaves. After a completed line: what you learnt in one
sentence, the one move to remember, and three ways to come back that need
no account (calendar, copy, share link). Joins 10, 19 and 23. Kill: few
reach the end (19 people completed practice in 90 days). Status: `untested`.

**26. Answer the search, then stop.** Looks wrong for engagement: the Google
lander came with one question ("what is the Monte Carlo French?"). Answer it
in the first screen in two sentences and one board, and measure the share
who leave satisfied rather than bounce (under 5 s). 90 of 177 Google
landings on opening pages left in under 5 seconds (90 days,
`skills/analytics` landings). Kill: the under-5s share doesn't move. Status:
`untested`.


## Night 11 (2026-12-22): the owner's three directions

Ways to diverge: the data (`research/11`) and outside chess: a reference
page that gives the facts before the prose (an encyclopedia's infobox, a
film site's rating-genre-runtime row, a recipe site's "jump to recipe").
Starting fact: 2 in 5 phone visitors leave within ~15 s having seen half
the page or less, and the phone's first screen says nothing about who plays
the opening, how it scores, or its idea.

**27. The glance strip (at a glance).** A phone lander, first screen. Above
the board, one or two lines: side, games, results, the idea for that side,
and the most-played reply, all from the payload. Rests on: the data exists
(93% of landed pages, tested) and the gist fits above the board without
pushing the board out of the first screen (fits at 375×667 only with an
idea cut to ~8 words, spike 34). Critic: it fails the "so what" check, the
same facts a scroll sooner, and no evidence the missing gist is why people
leave (12 of 48 phone visitors left within 15 s having seen half the page or
less). To pass it needs something the page lacks, e.g. the reply you'll
face most at your level with a door into practising it. Joins 26. Status:
`testing`; not promoted.

**28. Doors on the first screen (discoverability).** Same lander. A row of
chips under the strip: Practise · Plans · N videos · N studies, each
scrolling to its section. Only 15 of 108 phone visitors ever had videos on
screen. Kill: chips get no taps in the lab, or tapping them doesn't lead to
video clicks or practice starts. Status: `promising`; build with 27.

**29. A smaller board on arrival.** Looks wrong: shrink the board on a phone
until the visitor touches it, so the gist and doors fit in the first screen.
Kill: the board under ~280 px is hard to read on a 375 px screen. Status:
`untested`; an alternative layout for 27.

**30. The finish leads somewhere (practice).** A learner who has just
finished a play-through. 2 of 5 finishers opened another line. The end
offers the doors from 28 for this opening (its plans, its best video, the
line one level deeper) as well as the next line. Overlaps 25. Kill:
completions stay too few to measure (5 a week). Status: `untested`.

**31. Plans you can practise (practice).** Common plans, half-way down the
page, become a short play-through: the plan sentence and the moves that
carry it out. Kill: plan sentences don't map onto concrete moves for most
positions (check 20 by hand). Status: `untested`.

**32. A one-page card to print or share (learner not served: a coach or a
parent teaching a child).** The glance strip as a printable sheet: board,
idea, the main line, the most common reply at each level. Kill: no share or
print use (needs an event). Status: `untested`.

## Night 12 (2026-12-23)

**33. The branch door: practise what your line doesn't answer.** A learner who
has just finished a play-through. The finish names an opponent's move played
in 10%+ of games at their level that leaves the line, and opens a named line
that answers it. Joins 12 and 30. Rests on: the branch line teaching something
new and sound. Kill: finishers don't press it (`playthrough_branch` against
`playthrough_complete`, about 5 a week, so slow to read), or the owner sees no
"so what". Status: `merged into 39`
([#306](https://github.com/Freddiekinns/chess-opening-explorer/pull/306), closed).
Log: 12-23, spike 35. The most played reply alone fails; with the strict rule,
61–68 of 97 dead-end pages get a door. #284's verdicts could replace the score
test where they exist.

## Night 13 (2026-12-24): why people stop

Ways to diverge: the data (`spikes/36-short-lines`), outside chess (a music
teacher sets a phrase, never one note), and an idea that looks wrong (37).

**34. A short line plays on.** Anyone who opens a main opening (King's Pawn,
Sicilian, Caro-Kann) and presses Practice, today over in one or two moves. It
goes on with the moves their level plays most, up to six, and tests that line.
Rests on: the added moves being sound and named. Kill: more than a few lose a
pawn (1 of 382 does), or finishers of longer lines fall away
(`playthrough_played` against `playthrough_start`). Status: `merged into 39`
([#309](https://github.com/Freddiekinns/chess-opening-explorer/pull/309), closed).
Open: when the top named move dead-ends after one, try the next (Bishop's
Opening, critic).

**35. A ladder up one opening.** The finish's next line starts where this one
ended, so "next" three times is a repertoire line learned in phrases. 34 offers
the fork first instead, as one move on is often only the opponent's; a ladder
would need whole phrases. Kill: nobody presses next twice in a visit. Status: `untested`.

**36. Pick your reply first.** On 1.e4 as Black, ask "which defence do you want
to learn?" (three, with shares) and practise that one. 34 picks for them. Kill:
the choice stops people before they start. Status: `untested`.

**37. Skip Watch.** Looks wrong: start in memory, with the first miss showing
the move. 4 of 12 short sessions ended in Watch. Kill: beginners miss every move
and leave sooner. Status: `untested`.

**38. "Got it" counts.** Playing the line from memory ends practice; the test is
an extra, offered. Kill: `playthrough_played` shows people do go on to the test.
Needs two weeks of the new event. Status: `untested`.

## Night 14 (2026-12-25): the end of the line

**39. The end of the line asks where next.** Practice stops at the end of the
page's own line and offers named lines that go on, a common move it doesn't
answer, the puzzles, or the page. Joins 33, 34 and 36. Rests on: learners wanting
a second line (24 of 29 practised one opening only, `research/12`). Log: 12-26, code review and
spike 37 (3 of 908 learner moves lost a pawn; removed). Open: the London ends after one
step. Kill:
`playthrough_next` stays rare against `playthrough_played` two to four weeks after
switch-on, or the owner doesn't want to press a choice. 12-29: second cold test and
code review passed. Status: `building`, waiting on the owner to merge
([#311](https://github.com/Freddiekinns/chess-opening-explorer/pull/311), `?lab=lineend`;
switch [#317](https://github.com/Freddiekinns/chess-opening-explorer/pull/317)).

**40. Say why, at the stop.** Both cold testers this week: "nothing explains why
any move is played". One sentence from the page's plans at a Watch stop. Kill:
the plans don't map to single moves. Status: `killed` as built from the plans.
Log: 12-30, spike 38: plans mention at most 24% of 2,207 moves, and most of a
sample of 24 only named the square. Three testers have asked for it, so the need
stands; it would take written reasons, which is an ask (LLM spend or a data run).

**41. Play the chain back.** After two or three ways on, replay the whole route
from move 1, or offer it on the next visit. Rests on people reaching a second
line first (39). Status: `untested`.

**42. A one-move page skips the ceremony.** On 1.e4, watching and recalling one
move is pointless (cold tester); open on "where next?" instead. Kill: it hides
what practice is. Status: `untested`.

## Night 17 (2026-12-30): the owner's feedback on the start of practice

**43. Choose your line before practice.** Anyone who presses Practice on an opening
shorter than four of their own moves. It offers the lines people know by name, the
learner's own and the other side's, instead of picking one unasked. Joins 36 and
39: the same choice at the start and the end. Rests on: the lines being ones
players recognise and sound. Kill: people close practice at the choice
(`playthrough_start` against a pick) more than they leave Watch today. Status:
`promising`; three mock-ups with the owner (question 10, `spikes/38-choose-a-line`).

## Night 18 (2026-12-31): two ideas from outside, one for a learner not served

Ways to diverge: the site's own data (pawn centres), and a learner the site doesn't
serve (45).

**44. One structure, several openings.** A learner who wants plans, not moves: "this
centre also comes from these openings". Kill: the centre is only the opening's name
again. Status: `killed` as a page feature.
Log: 12-31, spike 39: 15% of 7,984 settled positions are in a centre three families
share, and most matches on the popular pages are too general to teach anything. About
eight real ones exist; a hand-written page of those is still possible.

**45. Search in your own language.** Someone who knows the Sicilian as "Sizilianische
Verteidigung" or "Defensa siciliana". Rests on: such people being here (76 of 205
people from Google in 90 days have a non-English browser) and search failing them. Kill:
nobody types those names (`search_no_results` among non-English browsers doesn't move;
2 of 12 searchers today, so slow to read). Status: `prototype`,
draft [#323](https://github.com/Freddiekinns/chess-opening-explorer/pull/323), off.
Log: 12-31, spike 40. On names never used to improve the list, right first goes from 88 to
125 of 331. The critic: cheap rather than needed; the page it opens is in English and
nothing says why the name changed. 2027-01-01: cold-tested; half-typed names fixed. 01-02: "Sistema de
Londres" leads with the London System; the owner was asked if they want it.

**46. The opening's local name on its page.** "Also called: Sizilianische Verteidigung,
Defensa siciliana". Tells a visitor they are in the right place. Kill: the names we have
(Wikidata) cover too few of the pages people land on. It may also change what Google
shows the page for, so it is the owner's call. Status: `untested`.

## Night 19 (2027-01-01): a player's own games

Ways to diverge: the data (72 ordinary players' public games, `spikes/41`), outside chess
(Keybr times every key to find the weak one), and an idea that looks wrong (50). 49 is for a
learner the site doesn't serve: one who already plays and wants to know what to fix.
The site's moat in `docs/backlog.md` is joining a player's own games to what to learn.

**47. The mistakes you repeat.** On `/analyse`: the move you keep playing that the engine and
your level's results both call worse. Kill: too few, or not worth much. Status: `killed` as a
feature of its own. Log: 01-01, 62 of 72 players have one in 100 games, but fixing all of them is
worth about 0.1 points per 100 games, and many are choices (2.Qh5). Could be a mark on a row.

**48. Which opening really lets you down.** Replace the win rate with a signal that lasts.
Kill: none does. Status: `killed`. Log: 01-01, over 100 games none tried says much (best
correlation with later results 0.18). The finding itself matters for #326's "Lowest win rate".

**49. The games that got away.** Find the games where one early move left you about three pawns
down, and put you back in front of that position to try again. Rests on: there being enough
(middle player 15 in 100), a browser finding them (seconds), and people wanting to. Kill: the owner
doesn't want the engine (1.8 MB when asked for, GPL-3), or people try one and stop. Status:
`testing`, mocked up on #326's page; question 11. The critic: one-off tactics, close to what
Lichess does per game, and about a quarter of losses. It should open from an opening's row.

**50. "Your openings are fine."** Looks wrong for an opening site: tell a player that their
opening choice isn't what costs them games. Status: `untested`; the honest line for 48's finding.

**51. Your clock shows where you stop knowing.** The first long think marks the edge of what
you know; practise from there. Status: `killed`. Log: 01-01, thinking does fall with
practice, but the first pause says nothing about results, and 18 of 72 have a regular one.
