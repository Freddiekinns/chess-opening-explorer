# Round 2: retrospective

Written on night 20 (2027-01-02), the last of phase 2's 20 run nights. Three questions
are still with the owner (10, 11 and 12), so this is the team's judgement before the
owner's. Sources: `journal.md`, the PRs, and PostHog through `skills/analytics`.

## What round 2 asked

How far does Claude get as the whole delivery team, with the owner only as editor and
final arbiter?

**Answer: it ships and repairs well, and tests ideas honestly. It did not find a new
idea that learners now use.** The play-through went live in phase 1, finished in the
owner's own sessions. In phase 2 the owner merged three fixes (#277, #305, #310) and no new
feature. The owner tried three of our prototypes and accepted none as built: one led nowhere
(#276), one went unnoticed (#306), and one carried on without saying so (#309).

## Against the charter's success criteria

| # | Criterion | Verdict |
| --- | --- | --- |
| 1 | Phase 1 merged and switched on | **Met,** 15 December (#263, #275). The owner's sessions finished #263: 42 of its commits are in the owner's name |
| 2 | An idea the owner hadn't considered and wants to pursue | **Not shown.** Candidates: search in other languages (#323), and trying again the games that got away (question 11). The owner was first asked about the second on 1 January and the first on 2 January |
| 3 | A phase 2 idea taken to a release-ready PR | **Met, then overtaken.** #311 was ready on 29 December. The same day the owner found that practice picks a line for you, which changes its design, so it is held |
| 4 | Three capability asks, one tool built and reused | **Met.** Six asks. The team built the learner walk, which it reused, and the engine check. The analytics access came from the owner and was used most |
| 5 | The owner's time no higher than round 1 | **Probably not met.** Fewer typed comments (four in #249, against about nine), but far more hands-on work: the 42 commits on #263, three on #311, phone tests of #276, #306 and #309, and feedback through local sessions |
| 6 | Cost within the ceiling, tracked | **Not known.** A run can't see its usage, and no week's figure was posted |

## Did it help learners?

There's no sign yet that it did, and the numbers are too small to be sure either way.

- **Practice, last 28 days:** 26 people started and 14 finished at least once.
- **Coming back:** 8 of about 138 people since the play-through went live (15 December) came on
  more than one day. Over 90 days it is 25 of 487. Both are about 1 in 20.
- **About 50 people a week visit,** so a feature would need months to show an effect.

## What worked

- **Killing ideas cheaply.** 51 ideas, 12 killed with a reason.
- **Findings, more than features.** About 19 in 20 people come once; about half of
  practice was over in one to three moves. Both changed what came next. The third, that an
  opening's win rate over 100 games is mostly luck, is two days old.
- **The critic.** It found something false or broken on nearly every night it ran.
- **Defaults with a deadline.** From 21 December most unanswered questions no longer stopped work, though night 19
  still ended waiting on two.

## What did not

- **We checked whether things worked, and not whether they made sense.** The owner found
  "there's nowhere to go afterwards" on #276, which our reviews had passed. On #309 the owner
  found that the line carried on unannounced. The same fault then went live with the new pages
  (#312, the owner's build), where we never walked practice, and the owner found that too. Each
  became a standing check afterwards, so the checks only know the last mistake.
- **We built before showing.** #276, #278, #306 and #309 were all built, then closed. Question
  10 was the first time in phase 2 that we offered pictures before building, and it cost one night.
- **The owner's own work overtook ours.** The new home page (#312) and Analyse page (#326)
  were designed in local sessions, in rounds of mock-ups with the owner. #312
  is live and #326 is open. They went further in days than our ideas did, probably because the
  owner was choosing as they went.
- **Feedback is slow and uneven.** 20 nights held about five rounds, answered anywhere from the
  same day to over a week later.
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
