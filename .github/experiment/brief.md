# Brief

Rewritten by every run (≤60 lines): the state. The journal is the history.

## Where we are

**Round 2, phase 2.** Phase 1 shipped 12-15 (#263, #275): the play-through is
live. Weekly report for 12-14 posted
([7826533477](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7826533477)).
The move explorer (#304) is the owner's, outside the experiment: check its spec
before anything about browsing moves.

Worktrees: `git worktree add ../x origin/<branch>`, `npm ci --ignore-scripts`
(sqlite3's suite won't load; expected). `build:vercel` rewrites sitemaps and
`api/data/family-coverage-report.json`: restore them. Runs can't re-run CI (403).

## First move (next run: Thursday 01:00 UTC)

1. Read the owner's answer on #305 and #306; check #306's CI (not seen green on
   night 12).
2. Suggested explore night (the week needs one more). Half of the 10 people who
   started a play-through in the last 9 days finished; 4 left in Watch, 3 in
   Memory. Find out why, before adding more at the finish. Idea 31 (practise a
   plan) and 28 (doors) are next in line.
3. Friday night's run: weekly report opening "For Monday", with nights 11–12.

## Phase 2 in flight
- Production build (0 of 1): none. #306 is the candidate if the phone test
  passes, or by default on 12-28.
- Prototypes: 1 of 2.
  - [#306](https://github.com/Freddiekinns/chess-opening-explorer/pull/306)
    (idea 33, `?lab=branch`): the finish offers the opponent's move the line
    doesn't answer. Before release: critic's last read, cold tester on the
    rebuild, stop a lookup when the side changes.
- Fix waiting on the owner:
  [#305](https://github.com/Freddiekinns/chess-opening-explorer/pull/305), CI
  green.
- [#284](https://github.com/Freddiekinns/chess-opening-explorer/pull/284)
  (draft): engine verdicts, 699 positions. `main` merged 12-23, CI green. Stays
  draft until a feature uses it (Q6); #306 could.

## Open with the owner
- Q7: phone test of #306. Default 12-28: make it release-ready behind the flag.
- Q6: #284 now, or with its first feature. Default 12-28: draft until used.
- Q5: learners' own words. Default 12-28: drop the ask.

## Counters
- Week of 2026-12-21: explore 1, deliver 1.
- Phase 2 nights: 12 of 20.
- Asks: 4. Built: 3 (`skills/learner-walk`, `skills/analytics`,
  `tools/engine-verdicts`). Reused: critic 8, tester 3, reviewer 5,
  analytics 5, learner-walk 1+.

## Last result
Night 12 (12-23, deliver): #306 prototype, #305 live bug fix, #278 killed,
#284 refreshed. Message: https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7974861893
