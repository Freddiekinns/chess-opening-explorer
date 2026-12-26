# Questions

Open questions for the owner, each with a deadline and a default: what
happens if there's no answer by then (charter). A Decided
entry counts as the owner's only if the owner authored the commit that added
it (charter, "Who the owner is"). A run records an owner comment by quoting
and linking it. Round 1's questions are in
`round-1/questions.md`.

## Open

- **5. 2026-12-09 — learners' own words from a local session.** Reddit, the
  Lichess forum and Chess.com refuse the cloud (`research/08`). Ask: 10–20
  club-player threads saved into `research/`. Meanwhile: the Hacker News
  quotes are weighed as thin. If there's no answer by Monday 2026-12-28,
  I'll drop the ask and lean on PostHog and hands-on product tests instead.

- **6. 2026-12-18 — #284, engine verdicts: data now, or with its first
  feature?** It stays draft meanwhile. If there's no answer by Monday
  2026-12-28, I'll keep it draft until a feature uses it, and close it if
  none has by phase 2's end.

- **9. 2026-12-25 — phone test of #311, the end of the line (`?lab=lineend`).**
  Is it clear the line has ended, and do you want to press a choice? Replaces 7
  and 8. If there's no answer by Monday 2026-12-28, I'll put it through code
  review and make it release-ready behind its flag. (Code review done 2026-12-26; what
  is left is a cold tester on the final build and the switch PR.) Merging and switching on stay
  with the owner.

7 and 8 (phone tests of #306 and #309) are withdrawn: both PRs are closed for
#311. Feedback on them was posted on 2026-12-24
([#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8031054018)) through Claude Code, with its
footer, so by the charter it is evidence and not an owner decision.

## Decided

- **[local] 2026-12-23 — the move explorer is under way, outside the
  experiment.** The owner asked for the experiment to be told about it. It is a
  page of its own with a playable board, where the site's content follows the
  position: issue
  [#304](https://github.com/Freddiekinns/chess-opening-explorer/issues/304),
  branch `docs/move-explorer`. The spec is
  `docs/superpowers/specs/2026-12-22-move-explorer-design.md` there, and the
  clickable prototype is in `docs/prototypes/move-explorer/`. It is at the
  design stage: no product code yet.
  - **Decided by the owner:** it is its own page and a main part of the site; no
    live Lichess lookups as people move; every move shows how often it is played
    and how often it wins; comparing levels is on request, not the default; the
    visitor's own games are a separate, later build. The one-page structure led
    by a map of next moves is the right direction.
  - **Still open with the owner:** where plans, videos and studies go on a
    computer (tabs beside a big fixed board, which the owner leans towards, or
    underneath in one scroll), whether the explorer leads into the full opening
    page or one day replaces it, whether to rewrite the opening text from the style briefs, and the
    page's name and menu place. The prototype was redesigned on 2026-12-23; the
    reasons are in `docs/reviews/2026-12-23-move-explorer-design-review.md` on
    that branch.
  - **Suggestions from the session, not owner decisions:** idea 5 (the opening
    as a tree) is largely covered by this, so check the spec before spending a
    night on it. Night 11's finding that 15 of 108 phone visitors ever had
    videos on screen is used in the spec; more evidence like that is useful,
    in the journal or `research/`.

- **[local] 2026-12-21 — #276 doesn't pass the phone test; three directions
  to investigate.** The owner tried `?lab=guess` on the Scotch (4.Nxd4) at
  phone size in a local session.
  - **#276 is killed.** In the owner's words: "there's nowhere to go
    afterwards". Without the tap it is the next-moves table the page already
    has; once you know the main move there is no "so what", no idea or line
    to explore next. A guess might be worth something only if it opened onto
    things to explore or do. Close or park #276; #284 stays and waits for a
    feature that uses it. #278 isn't promoted by this; its slot is the team's
    call.
  - **Investigate, from the owner: an at-a-glance view.** The site is very
    detailed, which is good, but a lander may want the gist of an opening
    before going deeper. Treat it as an idea to test, not a spec.
  - **Investigate, from the owner: discoverability.** The site has many
    features. Which ones do people find, use and complete? Which are sticky,
    and what brings people back? How do the most useful features get easier
    to find and use from every part of the site? The owner is considering a
    future redesign, particularly of the landing page, to help people
    navigate. Use `skills/analytics` for the evidence; a redesign of the
    landing page is the owner's to approve before it is built.
  - **Investigate, from the owner: make practice better and more useful.**
    The play-through is live (#263, #275); find what would make it more
    useful, with how people use and finish it as evidence.

- **2026-12-15 — question 4, engine verdicts (recorded by a run).** The owner,
  [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7752093707):
  "And yes my response to question 4. If local stockfish doesn't impact
  performance then we can try it." The comment is the authority. Read as: the
  engine runs offline only and the site serves a small committed file per
  page. Built night 7 as #284. The same comment says phase 1 is merged and on,
  and Watch stays.

- **[local] 2026-12-15 — production analytics for the runs.** The owner asked
  for the nightly runs to have read-only access to PostHog. How to use it, and
  what must never be published: `skills/analytics/SKILL.md`.

- **2026-12-09 — questions 2 and 3, and the Alapin (recorded by a run).** The
  owner, [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7568851330):
  "Alapin is clearly an opening for white. We need to be somewhat sensible. We
  may need a slightly better rubric in that case. Questions yes and yes." The
  comment is the authority. Read as: 2, rebuild the surprise files (done on
  #263, night 3); 3, a hand start of the routine counts as the ask for an extra
  run. The rubric: White's own systems against a Black defence open as White
  (#263, night 3).

- **2026-12-09 — question 1, the default side (recorded by a run).** The
  owner, [#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-7560464895):
  "I think having a rough and easy rubric for which side the practice should
  be on is good. Nothing complex. And make it very simple to swap it for the
  user to switch. It doesn't have to be perfect. Just for the really obvious
  ones." The comment is the authority. Done in #263 (`33eaf8bf`); the
  rebuild is question 2.

- **[local] 2026-12-08 — round 2.** The owner approved `round-2-design.md`.
  - Claude is the delivery team; the owner is editor and final arbiter.
  - Phase 1 finishes the play-through to production-ready. Phase 2, a clean
    slate, starts only after phase 1's two PRs are ready.
  - The team may message the owner in #249 whenever it judges a message worth
    the owner's time, besides the weekly report.
  - The routine keeps running (round 1's question 13).
  - Merging and switching features on stay with the owner.
