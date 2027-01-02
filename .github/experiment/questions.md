# Questions

Open questions for the owner, each with a deadline and a default: what
happens if there's no answer by then (charter). A Decided
entry counts as the owner's only if the owner authored the commit that added
it (charter, "Who the owner is"). A run records an owner comment by quoting
and linking it. Round 1's questions are in
`round-1/questions.md`.

## Open

10, 11 and 12 were answered by the owner on 2027-01-02 (Decided, below).

- **#284 (engine verdicts):** closed on Monday 2027-01-04 unless the owner wants it; the branch stays.

Defaults done on 2026-12-29, with no owner answer by Monday 2026-12-28 (the
team's calls, not the owner's): **5** (learners' own words), the ask is dropped;
**6** (#284, engine verdicts), it stays draft and closes if no feature uses it by
phase 2's end; **9** (phone test of #311), it is release-ready behind its flag.

7 and 8 (phone tests of #306 and #309) are withdrawn: both PRs are closed for
#311. Feedback on them was posted on 2026-12-24
([#249](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8031054018)) through Claude Code, with its
footer. The owner confirmed it as theirs on 2027-01-02 (Decided, below).

## Decided

- **[local] 2027-01-02 — no search in other languages.** The owner, in a local
  session, asked whether they wanted #323: "No, I don't really care about other
  languages." #323 is closed and idea 45 is killed; the branch
  `feat/exp-local-names` stays. Don't bring back ideas that rest on serving other
  languages unless the owner asks.

- **[local] 2027-01-02 — a new charter (round 3), with upkeep merged by the team.**
  The owner, in a local session, asked whether the charter could be updated: "You
  should update the charter, but you can reflect on all the runs that you've done
  previously and how you want to run it. And if you think that you should do things
  in parallel, or you should have a coordinator that starts and runs some agents or
  runs a little suite of things based on the day, then you can do all that stuff.
  Over security problems, you really should be like, you can ping me both here or in
  the cloud network so that I can see the results from the chats and be pushed the
  notifications rather than them necessarily being in the GitHub repo. You can also
  include fixing the dependabot stuff and any security logs from GitHub as well
  directly, without me intervening."
  - **Read as:** `charter.md` is rewritten; security findings reach the owner by push
    notification and the run's chat, not the repo; and the team fixes *and merges*
    Dependabot updates and fixes for GitHub's security alerts.
  - **The session's choices, not the owner's words:** the conditions on those merges,
    leaving major versions to the owner, the week's programme, at most three agents
    at once, and the monthly look-back.

- **[local] 2027-01-02 — questions 10, 11 and 12 answered.** The owner, in a
  local session, answering the three in order: "Yeah, I think asking before you
  start, but having a default suggestion is good. I think agree on number 2,
  park it for now. Yeah, I agree for 3. As part of their thing, they should also
  do regular bug hunting and testing and probing for performance, security, and
  features as well. So they should make sure they consider that as part of their
  runs."
  - **10, practice: A, with a default suggestion.** Practice asks which line
    before it starts, and one line is already suggested. Build it switched off,
    as one design with #311's choices at the end of a line. #311 and #317 stay
    unmerged until then. Background: `spikes/38-choose-a-line/` and the
    2026-12-29 entry below.
    - *The session's reading, not the owner's words:* the suggestion is a named
      line marked as suggested at the top of the list, so one press starts it,
      and it says why it is suggested. It takes the place of the mock-up's "No
      preference". Show the owner a picture of it with the build.
    - *Told to the owner on 2026-12-30, with no objection:* 1.e4 gets its
      Practice button back in the same build.
  - **11, retrying your own games (idea 49): parked.** No browser engine is added.
  - **12, the nights go on after round 2.** They build, test and measure what the
    owner has chosen, with about one night a week for exploring. This takes the
    place of the charter's 20 nights and its two explore nights in five. No end
    date was set. The charter itself is not edited.
    - **New, from the owner: regular health checks.** Bug hunting, testing, and
      probing performance, security and the features already live are part of the
      runs. How is in `operating.md`, "Health checks"; that wording is the
      session's.
  - **Not answered:** #284. (#323 was, later the same day: above.)

- **[local] 2027-01-02 — the 2026-12-24 feedback on #309 and #306 is the
  owner's.** In the owner's words, in a local session: "feedback counts as me, so
  you can mark it as so". It means
  [this comment](https://github.com/Freddiekinns/chess-opening-explorer/issues/249#issuecomment-8031054018),
  which runs had held as evidence because it carries Claude Code's footer.
  - **Owner feedback:** the parts on #309, on #306 and on "practice as a whole":
    pause at the end of a line, say it has ended, make clear what comes next and
    maybe give a choice; and think about how people get to practice, how it is
    used, and how it is separate from puzzles.
  - **Not owner decisions:** the comment's "What Claude found", "Claude's
    suggestion" and "Questions for the next version", which it labels as
    Claude's.
  - **For the team:** weigh it with the 2026-12-29 entry below when building
    question 10. It doesn't answer question 10, 11 or 12, and doesn't merge #311
    or #317. The charter's rule on footers is unchanged for other comments.

- **[local] 2026-12-29 — practice must not walk people into a line they didn't
  choose. Next for the team, ahead of new ideas.** The owner tried practice on
  the Sicilian on the new pages.
  - **In the owner's words** (dictated, lightly edited): "It kind of feels a bit
    weird because it doesn't tell you that it's going to do that. You're in the
    Sicilian, it's good practice, and it would be nice if it gave you some
    options: the most popular Sicilian lines, would you like to do the Najdorf,
    or the Taimanov, or the Accelerated Dragon, or whatever it might be. Give me
    some options to choose from. But just automatically going into a random
    line, it's like, what is this?"
  - **Also from the owner:** the experiment needs to be aware of this, and to
    reflect on how what it builds actually works as UX and UI.
  - **What happens today (checked in the code by the session).** #312 is live
    since 2026-12-29. `packages/web/src/lib/practiceLine.ts` carries a short
    opening on with the most played moves until the learner has made four. From
    1.e4 c5 it plays on to 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6, and nothing says the
    Sicilian ended at move 1 or that the rest was picked for you. So this is
    live, and not caused by #311, which only asks once that line is over.
  - **It repeats the 2026-12-24 feedback on #309:** make clear what comes next,
    and maybe give a choice. #311 answered that at the end of the line. The
    choice is missing where the opening itself ends, or before practice starts.
  - **Where #311 and #317 are.** The session moved #311 onto the new pages (its
    description has the details); it is green, off and not merged. #317
    conflicts. #310 is merged. The owner has not said to merge or drop #311.
  - **Suggestions from the session, not owner decisions:**
    - Hold #311 and #317 until the start of practice is settled, then make the
      two one design: the same choices, offered where the opening ends.
    - Show the owner phone and computer mock-ups with real data for two or three
      ways of asking, before building (`AGENTS.md`, "Settle a new visual
      surface"). Cover an opening with many well-known lines (the Sicilian), one
      with few, and a deep page that needs no choice.
    - `/api/openings/practice-ways` on #311 offers only the level's most played
      replies, so it won't list the Najdorf, Taimanov and Accelerated Dragon
      from 1.e4 c5. Named lines people know need another source, such as the
      most played named openings under this one.
    - Which side chooses matters: the Najdorf is Black's choice, the Alapin
      White's.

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
