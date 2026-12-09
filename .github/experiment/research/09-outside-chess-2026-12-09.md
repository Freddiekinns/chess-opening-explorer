# Outside chess: turning one visit into a session, and a return

Date: 2026-12-09. Scope: what other fields do, and what could transfer to an
opening page with no account and `localStorage` only.

## How to read this

- **Read** means I fetched the page and read it. **Search only** means I saw it
  in a search result and did not open the source. I say which for each source.
- Evidence strength: **strong** (replicated experiments or a meta-analysis),
  **moderate** (one good experiment, or a product's own A/B tests),
  **weak** (design write-up, vendor survey, or no outcome data).
- Duolingo's numbers are the company's own relative changes from internal
  A/B tests. Nobody has checked them from outside.
- Stars mark the five transfers I think are most promising.

## Sites that refused or failed

- pubmed.ncbi.nlm.nih.gov: cookie wall. The Kornell abstract was not read.
- nature.com (Ghibellini and Meier, 2025): redirected to a login. Abstract read
  only via an IDEAS mirror, which gave no effect sizes.
- library.kab.ac.ug: HTTP 503.
- Gwern's copy of Rohrer and Taylor (2007), and the Roediger and Karpicke PDF:
  returned as raw PDF. The Roediger PDF I converted locally with `pdftotext`
  and read. The Rohrer PDF I did not read.
- socmot.uni-konstanz.de: page held no abstract.
- Several searches found nothing useful on Yousician, Simply Piano, Monkeytype,
  Anki, memory palace apps or LingQ's own docs. Those are not covered here.

## What this tells us about the site

The site has no push channel. Every mechanism that depends on a notification,
an email or a friend list is out unless it can be faked with a link, a file or
the browser. That leaves four levers: the visit itself (get more done in it),
the share link (bring in someone else), a calendar file (a reminder the user
owns), and what the page shows on a return visit (state from `localStorage`).

---

## The mechanisms

### 1. Daily streak with a freeze (Duolingo)

- **What:** A count of consecutive days with at least one lesson. A "freeze"
  lets one missed day pass without breaking it.
- **Evidence:** Moderate, company data. Streak animations: +1.7% still active at
  day 7. Two equipped freezes: +0.38% daily actives. Learners at a 7-day streak
  are 3.6 times likelier to finish a course, which the post does not say is
  causal. Read: https://blog.duolingo.com/how-duolingo-streak-builds-habit
- **Needs:** A daily habit, and a place to keep the count (an account on
  Duolingo).
- **Transfer:** Count days practised in `localStorage` and show "3 days this
  week" on the practice page.
- **Fails because:** Almost nobody comes twice, so there is no streak to start.
  A count of 1 is a rebuke. It also breaks if the user clears storage or
  switches device. See mechanism 12 for why I would not build it.

### 2. Make the streak cheap: one small lesson counts (Duolingo)

- **What:** Duolingo split the streak from the daily goal. One lesson extended
  the streak. The goal stayed bigger.
- **Evidence:** Moderate, company data. Day-14 retention +3.3%, daily actives
  +1%, daily learners on a streak +10.5% (+19% for new learners). Fewer
  learners hit the full goal. Read: https://blog.duolingo.com/improving-the-streak
- **Needs:** The streak machinery from mechanism 1.
- **Transfer:** Count a visit as "done" after one position drilled, not a whole
  line. Make the first step a single click.
- **Fails because:** It lowers the bar for people who already return. Our
  problem is the first return, not the bar for the second.

### 3. Shared streak with a friend (Duolingo Friend Streak)

- **What:** Up to five friends share a streak. Each needs to practise.
- **Evidence:** Moderate, company data. Learners with one are 22% likelier to do
  their lesson that day. The write-up says the invite was the hardest step in
  the funnel. Read: https://blog.duolingo.com/product-lessons-friend-streak/
- **Needs:** Accounts, a friend graph, a server.
- **Transfer:** A "challenge a friend" link that carries a line in the URL.
  The friend sees the same position and a "beat my score" target.
- **Fails because:** No server means no shared state. The streak cannot be
  shared, only a one-off score. Also, the invite is the weak step, and a chess
  learner has few friends who also study openings.

### 4. One puzzle a day plus a spoiler-free result grid (Wordle) ★

- **What:** One shared puzzle per day, about three minutes. A copy-paste grid of
  coloured squares shows how you did without giving the answer away.
- **Evidence:** Moderate, but observational. Players went from 90 (1 Nov 2021) to
  over 300,000 (2 Jan 2022). About 1.2 million results were shared on Twitter
  from 1 to 13 January. The grid came from players who were already doing it.
  No controlled study of the grid's effect exists. Read:
  https://en.wikipedia.org/wiki/Wordle and
  https://www.buzzfeednews.com/article/stefficao/how-wordle-went-viral-strategy
- **Needs:** Content for one day (cheap). No account. No server if the puzzle
  is picked by date from a fixed list.
- **Transfer:** A "position of the day" picked from the 12,377 by date. The
  user guesses the most popular reply, or the best move, then copies a short
  grid (for example, which rating bands the guess matched) to paste in a group
  chat. The grid carries the page URL.
- **Fails because:** Wordle spread through one friend group in one season. A
  chess grid is less legible than five letters, and the niche is small.
  Colour-only grids also fail colour-blind readers, so add letters or shapes.

### 5. Testing instead of re-reading (retrieval practice) ★

- **What:** Being asked to recall beats studying the same material again, even
  when you get no feedback.
- **Evidence:** Strong. Roediger and Karpicke (2006), Psychological Science.
  After 5 minutes, restudying was better (81% against 75% of idea units). After
  one week the tested group recalled 56% against 42% for restudy (d = 0.83).
  Students predicted the opposite. Karpicke and Blunt (2011, Science) found
  retrieval beat concept mapping; I saw that one in search only. Read (PDF text):
  https://psychology.ecu.edu/wp-content/pv-uploads/sites/216/2019/03/Roediger-Karpicke-2006.pdf
- **Needs:** Nothing but a question the user can answer. No account.
- **Transfer:** Put a "cover the moves" test above the fold on the page. Show
  the position, hide the book reply, ask for it. The practice mode already does
  this deeper in the page. The change is to offer a three-move version at the
  point of landing, before the user scrolls to read.
- **Fails because:** The effect shows at a one-week delay and is worse at five
  minutes. A visitor who tests themselves feels worse and may leave. The users
  who benefit are the ones who return, which is the thing we lack.

### 6. Guess before you are shown (pretesting) ★ counter-intuitive

- **What:** A wrong guess before seeing the answer helps later memory more than
  just reading the answer.
- **Evidence:** Moderate. Kornell, Hays and Bjork (2009), JEPLMC: items
  presented after an unsuccessful guess were recalled better than items simply
  studied. Later work (Grimaldi and Karpicke, 2012) found the benefit vanished
  if a delay separated the guess from the answer. Search only; PubMed refused.
  https://pubmed.ncbi.nlm.nih.gov/19586265/
- **Needs:** Nothing. No account.
- **Transfer:** On a page, ask "What do you think White plays here?" with three
  buttons, then reveal the real win/draw/loss and the popular replies. The
  guess is made while the reveal is one tap away.
- **Fails because:** The delay finding matters. If the reveal is on another
  page or the user scrolls past, the benefit goes. Also, a chess guess at
  move six is often a blind one, and a guess that is too hard is just noise.

### 7. Spacing and an expanding gap (spaced repetition; Anki-style) ★

- **What:** Review an item after a growing gap. The best gap grows with how
  long you want to remember it.
- **Evidence:** Strong. Cepeda et al. (2006), Psychological Bulletin, covered 839
  assessments in 317 experiments and found the best gap depends on the
  retention interval. Search only (PubMed refused):
  https://pubmed.ncbi.nlm.nih.gov/16719566/
- **Needs:** A scheduler and somewhere to store due dates. No server is needed
  for a single device.
- **Transfer:** After a user drills a line, store `{fen, nextDue}` in
  `localStorage`. On their next visit to any page, show "3 lines due today" on
  top. Combine with Keybr's weakest-first idea (mechanism 9): drill the missed
  moves first.
- **Fails because:** It only works after the first return, and nothing
  prompts that return. Pair it with mechanism 10. Storage is per browser, so a
  phone and a laptop will disagree.

### 8. Mix problem types instead of blocking them (interleaving) counter-intuitive

- **What:** Practice that shuffles problem types is worse during practice and
  much better a week later.
- **Evidence:** Moderate. Rohrer and Taylor (2007), Instructional Science. A
  blog summary quotes 63% against 20% on a delayed test. I did not confirm
  those numbers in the paper. A later grade-7 classroom study reports 72%
  against 38% (d = 1.05), also from a search summary. Search only:
  https://digitalcommons.usf.edu/psy_facpub/1767/
- **Needs:** A pool of items. No account.
- **Transfer:** Practice mode mixes positions from several openings the user
  has seen, not one line over and over. "Review mix" button.
- **Fails because:** The effect comes from telling similar problems apart.
  Mixing a French and a Sicilian is not the same as mixing two fractions
  tasks. It also feels worse, and a first-time visitor who gets a mix of
  unfamiliar lines will just leave.

### 9. Drill the weakest item; unlock the next only when ready (Keybr)

- **What:** Per-key stats. Lessons are built around your slowest keys. A new
  letter unlocks only when all current ones hit the target speed.
- **Evidence:** Weak. The project README states the design but gives no
  rationale and no outcome data. A forum user reports it works for them.
  Read: https://github.com/aradzie/keybr.com
- **Needs:** Per-item history. Local storage is enough.
- **Transfer:** Store a miss count per position in `localStorage`. The next
  practice session starts with the most-missed move. Offer the next sibling
  variation only after the current one is clean twice.
- **Fails because:** Chess positions are not like keys. A move is not a motor
  skill with a speed, so "slowest" has no meaning. Use misses, not time.
  Also needs several sessions to have any data, and we get one.

### 10. If-then plans, and a calendar file that sets the cue ★

- **What:** An implementation intention: "When X happens, I will do Y." It
  moves the decision from the moment to the plan.
- **Evidence:** Strong. Gollwitzer and Sheeran (2006) pooled 94 tests and
  report d = 0.65 on goal attainment, larger when the goal is strong and
  self-regulation is a problem. Search only; I could not open the abstract.
  https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes
- **Needs:** A prompt and a cue. A downloadable `.ics` file gives the user a
  reminder with no server on our side.
- **Transfer:** After a drill, ask "When will you next practise this line?"
  with three choices: tomorrow, in three days, next week. Download an `.ics`
  event with the page URL in it. The reminder lives in their calendar.
- **Fails because:** The effect is strongest for people who already want to
  do the thing. A visitor who landed from Google may not. Calendar files also
  add friction on phones, and few people accept them.

### 11. Resume prompt for an unfinished task (Zeigarnik and Ovsiankina) counter-intuitive

- **What:** People supposedly remember interrupted tasks better (Zeigarnik) and
  feel pulled to resume them (Ovsiankina).
- **Evidence:** Mixed. A 2025 meta-analysis (Ghibellini and Meier, Humanities
  and Social Sciences Communications) found no memory advantage for unfinished
  tasks, but a general tendency to resume them. I read only the abstract on a
  mirror and have no effect sizes. Read:
  https://ideas.repec.org/a/pal/palcom/v12y2025i1d10.1057_s41599-025-05000-w.html
- **Needs:** A saved position. `localStorage` is enough.
- **Transfer:** If the user left a drill half done, the next page shows
  "You were on move 5 of the Caro-Kann Advance. Carry on?" as one button.
- **Fails because:** It needs a return to appear. Also, the lesson from the
  meta-analysis is to rely on the resume pull, not on the idea that unfinished
  work sticks in memory. Do not build a "teaser" that stops short on purpose.

### 12. No streak: a missed day costs little (habit research) counter-intuitive

- **What:** Habits form by repeating a cue and action in the same context. A
  single missed day barely matters.
- **Evidence:** Moderate. Lally et al. (2010), European Journal of Social
  Psychology: 96 people, 84 days. Average 66 days to automaticity, range 18 to
  an extrapolated 254. One missed day had little effect, many missed days
  lowered the plateau. A 2022 review says few studies meet the bar for
  real-world habit research. Read: https://bps.org.uk/research-digest/how-form-habit
- **Needs:** Nothing.
- **Transfer:** Do not show a daily streak. Show "days practised this month",
  which never resets to zero, or nothing at all.
- **Fails because:** Duolingo's A/B tests say streaks work for their users.
  Our visitors do not need a count that can reset, but we have no test of
  whether a soft count brings anyone back. This is an argument for caution, not
  proof that streaks are wrong.

### 13. Memory palace: attach items to places (method of loci) counter-intuitive

- **What:** Place each item at a point on a familiar route, using vivid images.
- **Evidence:** Moderate. Dresler et al. (2017), Neuron: 51 people, six weeks of
  daily online loci training. Gain in free recall of 72 words was larger than
  both control groups at 20 minutes and 24 hours (η² = 0.47 and 0.58) and held at
  four months (η² near 0.38). Small sample, and no benefit shown beyond the
  task. Read: https://pmc.ncbi.nlm.nih.gov/articles/PMC5439266
- **Needs:** Weeks of use, a route per learner.
- **Transfer:** The board is already a set of places. Show each move as a
  "stop" on a 64-square route and invite a silly image per move ("the knight
  jumps out of the bakery"). Save the user's own caption per move.
- **Fails because:** The study was six weeks of daily work on word lists.
  A chess line has structure (ideas, pawn breaks) that makes images a poor fit.
  Visitors are not going to do six weeks. Treat this as a late-session
  offer for one stubborn line, not as an onboarding step.

### 14. Practise the hard bit, slowly, and stop early (music practice)

- **What:** Teachers advise isolating the hard passage, simplifying it, playing
  it slowly, practising in short sessions, and stopping before you want to.
- **Evidence:** Weak as I verified it. The UT Austin page lists tips, and cites
  no study for any of them. Duke, Simmons and Cash (2009, J. Research in Music
  Education) is real (search only) and found how pianists practised, not how
  long, predicted a performance a day later. I could not confirm slow tempo
  or stop-at-error as findings. Read:
  https://cml.music.utexas.edu/online-resources/intelligent-music-practice/10-tips-for-effective-practice
- **Needs:** Nothing. No account.
- **Transfer:** In practice mode, after a miss, loop only the missed move and
  its two neighbours, with no timer. Cap a session at five positions and end on
  a "done for today" screen.
- **Fails because:** There is no timer in our practice mode, so "slow" has no
  meaning. "Stop before you want to" may cut off the visitor who would have
  carried on. The evidence is a teacher's lore.

### 15. Do not sell hours: the amount of practice is a weak predictor (deliberate practice) counter-intuitive

- **What:** The deliberate-practice story says hours of focused solo practice
  explain expertise. The replication does not support that.
- **Evidence:** Moderate and contested. Macnamara and Maitra (2019) re-ran the
  1993 violin study. Practice alone explained about 26% of variance, against
  48% originally. The best violinists did not report more practice than the
  good ones. Read: https://pmc.ncbi.nlm.nih.gov/articles/PMC6731745
- **Needs:** Nothing.
- **Transfer:** Do not add a "minutes practised" counter or a leaderboard of
  hours. Show what was learned (lines known, positions due) instead.
- **Fails because:** It is an argument against building something. The
  replication is on elite violinists and not on adult hobbyists, so the
  26% may not apply to either.

### 16. Fill the gap in real sentences (Clozemaster, "comprehensible input")

- **What:** Practise words as a sentence with one blank, at a level where you
  understand nearly all of it.
- **Evidence:** Weak. The company's blog claims 95 to 98% known words is the
  right zone and cites no study, and admits critics say the "i+1" idea is hard
  to measure. No controlled test of the app was found. Search only:
  https://clozemaster.com/blog/input-hypothesis-language-learning-explained
- **Needs:** Content at scale (we have 12,377 positions) and a difficulty guess.
- **Transfer:** A cloze view of a line: the moves with one hidden, chosen
  from the ones the Lichess stats say are most often played. Easy first, from
  the most-played branch.
- **Fails because:** It is the same as a retrieval test (5) with a nicer name.
  Difficulty is guessed, and a mis-sized gap is boring or impossible.

### 17. See how others solved it after you do (Exercism iterations)

- **What:** You solve the task first, then see other solutions and mentor
  comments. You can submit further iterations.
- **Evidence:** Weak. The v3 rationale is a design document with no outcome
  data. It says concept exercises have one clear learning goal, and that
  mentors are overloaded on complex tasks. Read:
  https://github.com/exercism/v3/blob/master/docs/rationale-for-v3.md
- **Needs:** A mentor pool (a server and people) for the full version. The
  "compare to others" half needs only data.
- **Transfer:** After the user plays a move, show "N% of players at your rating
  chose this", using the stats we already hold. A solved task becomes a
  comparison. Real data only, never invented (see AGENTS.md on fabricated data).
- **Fails because:** Seeing that most players chose differently shows what is
  popular, not what is good. Beginners may take "popular" as "correct".

### 18. Step-by-step cook mode on a recipe page

- **What:** Recipe pages added a mode that shows one step at a time, keeps the
  screen awake, and scales servings. It is for use while doing the task, not
  for reading.
- **Evidence:** Weak. The one study I found is a vendor survey (Allspice Labs,
  n = 354, stated intentions on a hypothetical concept): 70.1% said they would
  be more likely to return. It tells us nothing about actual return visits.
  Read: https://allspicelabs.com/data/study
- **Needs:** Nothing. No account.
- **Transfer:** A full-screen "walk the line" view with one big move at a time,
  keeping the screen on, with a button to print or save the line.
- **Fails because:** A stated intention is not behaviour. A recipe is cooked
  once at a stove. A line is played at a board or app, and our visitor is
  probably not at a board.

---

## The five I would test first (starred)

| # | Mechanism | Why it ranks |
|---|-----------|--------------|
| 4 | Position of the day plus a result grid | The only mechanism that brings in a stranger |
| 5 | Retrieval test above the fold | Strongest evidence, uses the existing practice mode |
| 6 | Guess before reveal | Cheap, counter-intuitive, one tap |
| 7 | Due list in `localStorage` | Gives a reason to come back and something to show |
| 10 | If-then plan plus `.ics` file | The only cue we can plant outside our own site |

## A caution that applies to all of them

Almost all of this evidence is about learners who already decided to study
(students, subscribers). Our visitor arrived from Google to look up one opening
and leave. Retrieval, spacing and interleaving tell us what to do once someone
is practising. They do not tell us how to turn a lookup into practice. Only the
Wordle share grid, the calendar file and the resume prompt aim at that gap,
and none of them has direct evidence for our setting. Each needs a small test
on the real site.
