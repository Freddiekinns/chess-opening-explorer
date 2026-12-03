# Plan

Phase: **Gate C, PR #263 waiting on the owner's phone test** (Gate A passed
2026-11-26; Gate B passed 2026-12-02: "build the complete version"). Merging
#263 changes nothing on openingbook.xyz; the switch is a separate one-line PR.

## Next

**Night 15 (Friday 01:00 UTC) is the last working night.**

1. **The owner's PR #263 reply (2026-12-03) first:** the dialog works as a
   prototype, but design how it fits the page. Widen (at least four approaches:
   the steps on the page's own board and panel, Practice as a mode of the page,
   puzzles as their own button, a hybrid), spike the strongest two or three in
   the container with `spikes/28/walk.js`-style walks at 390 px and desktop,
   screenshot them, and bring a short comparison with a pick in
   `gates/gate-c-flow.md`. No push to #263 until one is picked.
2. **Write `retro.md`** from `retro-facts.md` plus night 15 itself: what was
   built, owner's time, questions, wrong assumptions, rework, usage, and whether
   to keep running this way.
3. If the owner says yes on #263: **the switch PR** (Practice opens the
   play-through on openingbook.xyz, one line), draft, for the owner to merge.
4. Still open, not for night 15 unless asked: question 10 (tree or "beat X", and
   the data run), question 11 (re-test). #252 (prototype) can be closed once
   #263 is reviewed: the owner's call.

## Later

- A discussion document (`gates/<name>.md`, ≤2 pages) when an idea is ready.
- Gate B: a clickable prototype on a Vercel preview.
- Gate C: production PRs behind an unlinked route or flag.
- Retrospective: `retro.md`, after 15 working nights (from night 1, 2026-11-22).

## Carried from week 1

- Check open PRs as well as issues before recommending
  (`gh api repos/Freddiekinns/chess-opening-explorer/pulls`). PR #241
  (`feat/practice-hint-ladder`) already draws an arrow after the third wrong
  move; #234–236 (common plans) are open too.
- Own games + repertoire + drill are free elsewhere (HollowLeaf Repertoire
  Builder, ChessAtlas; `research/02`, "Revisited"); our edge is no account and
  every position, not "the only free site". Unverified hands-on.

## Local items `[local]`

- **Which opening pages do visitors land on?** PostHog, landing pageviews by
  page over 60 days, split by games at the 1400 band (popular vs obscure).
  Decides idea 8 (popular pages only) against idea 11 (obscure pages).

- Gate A Revision 1 questions (A, B, 3, 4) in `gates/gate-a.md` (answer in
  #249), now one input among the ideas rather than a blocker.
- Find out what the w/c 2026-11-09 spike was (PostHog: landing pages, user
  agents and session lengths of US direct visitors to `/`).
- What is `/assets/` (11 pageviews)?
- Walk night 1's three journeys on a real phone.
- Try HollowLeaf's Repertoire Builder and ChessAtlas free tiers (~15 min).
- Search Console: are landing queries exact line names (lookup) or "how to play
  X" (study)? Decides who a study unit serves.
- Do Hanging Pawns' and Naroditsky's videos carry chapter timestamps? (Cloud
  gets YouTube's captcha.) Tests idea 5.
- Read `practice_abandon` `{moves, of}` in PostHog: where do the 8 of 13 stop?
  Tests idea 2.
- After night 10: owner reports that night's weekly usage %, to check the new
  limits in `operating.md`.
