# Round 2: retrospective

Written on night 20 (2027-01-02), the last of phase 2's 20 run nights. Two questions
are still with the owner (10 and 11), so this is the team's judgement before the
owner's. Sources: `journal.md`, the PRs, and PostHog through `skills/analytics`.

## What round 2 asked

How far does Claude get as the whole delivery team, with the owner only as editor and
final arbiter?

**Answer: it ships and repairs well, and tests ideas honestly. It did not find a new
idea that learners now use.** The play-through went live in phase 1. In phase 2 the
owner merged three fixes and no new feature. Each feature that got as far as the
owner's hands was turned back for the same reason: it worked, but it didn't make sense to someone
using it.

## Against the charter's success criteria

| # | Criterion | Verdict |
| --- | --- | --- |
| 1 | Phase 1 merged and switched on | **Met.** #263 and #275, 15 December |
| 2 | An idea the owner hadn't considered and wants to pursue | **Not shown.** Candidates: search in other languages (#323), and trying again the games that got away (question 11). The owner hasn't said yes to either |
| 3 | A phase 2 idea taken to a release-ready PR | **Met, then overtaken.** #311 was ready on 29 December. The same day the owner found that practice picks a line for you, which changes its design, so it is held |
| 4 | Three capability asks, one tool built and reused | **Met.** Six asks; the analytics, learner-walk and engine tools were built, and the first two reused most weeks |
| 5 | The owner's time no higher than round 1 | **Probably met.** Four comments in #249, against about nine. The owner also recorded feedback in local sessions, which we can't time |
| 6 | Cost within the ceiling, tracked | **Not known.** A run can't see its usage, and no week's figure was posted |

## Did it help learners?

There's no sign yet that it did, and the numbers are too small to be sure either way.

- **Practice, last 28 days:** 26 people started and 14 finished at least once.
- **Coming back:** 8 of 138 people since the play-through went live (15 December) came on
  more than one day. Over 90 days it is 25 of 487. Both are about 1 in 20.
- **About 50 people a week visit,** so a feature would need months to show an effect.

## What worked

- **Killing ideas cheaply.** 51 ideas, 11 killed with a reason, most in one night.
- **Findings, more than features.** About 19 in 20 people come once; most practice was over
  in one to three moves; an opening's win rate over 100 games is mostly luck. Each of these
  changed what was built next.
- **The critic.** It found something false or broken on nearly every night it ran.
- **Defaults with a deadline.** From 21 December an unanswered question no longer stopped work.

## What did not

- **We checked whether things worked, and not whether they made sense.** The owner found
  "there's nowhere to go afterwards" (#276) and "what is this?" (practice on the Sicilian) within
  moments. Cold testers and critics had passed both. Each became a standing check afterwards, so
  the checks only know the last mistake.
- **We built before showing.** #276, #278, #306 and #309 were all built, then closed. Question
  10 was the first time the owner saw pictures before any code, and it cost one night.
- **The owner's own work overtook ours.** The new home page (#312) and Analyse page (#326)
  were designed in local sessions, in rounds of mock-ups with the owner. They went further in
  days than our nightly ideas did, because the owner was choosing as they went.
- **One night, one message, then a wait.** A question asked on Wednesday is answered on
  Monday, if at all. 20 nights held about three rounds of feedback.
- **Small slips that cost the owner something:** picture links broken for a day on the
  question that mattered most, and a night's work on #309 that #311 replaced a night later.

## Keep running it this way?

**No, not every night on ideas of its own.** Recommended instead:

1. **Nights work on what the owner has already chosen.** Design choices happen in local
   sessions, with pictures. Nights build, test, review and measure them.
2. **No new screen is built before the owner has picked from pictures.**
3. **Exploring continues at about one night a week,** and is judged on findings, not
   prototypes.
4. **Keep** the critic, the cold tester, the learner walk, the analytics reader, and
   questions with a default.
5. **Measure a change only when it is large enough to see** at 50 visitors a week. Otherwise
   judge it by the owner and by testers.
