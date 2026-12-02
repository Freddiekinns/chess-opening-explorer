# Plan

Phase: **Gate B, Revision 2 waiting on the owner; Gate C plan written** (Gate A
passed 2026-11-26; prototype on draft PR #252, `gates/gate-b.md`; first phone
test 2026-11-27). Previously: Discover, by testing (revised 2026-11-25).

## Next

**Night 14 (Thursday 01:00 UTC).** Night 13 had no owner reply to answer. It
added the per-level surprises to #252, wrote the Gate C plan
(`gates/gate-c-plan.md`), and tested B and D: CC0 games fill the tree's holes
(`spikes/22`, `26`, `27`); the stats can't answer "how do I beat X"
(`spikes/24`).

1. **Owner replies first:** questions 9, 10, 11 (asked in #249 as 12, 13).
2. **Two nights left (14, 15), then `retro.md`** (charter: 15 working nights).
   Night 15 writes the retrospective whether or not anything ships; night 14
   gathers its facts (gates and dates, owner questions answered, assumptions
   that proved wrong, rework, cost per night from the journal's Cost lines).
3. If the owner says yes to 9: **the one Gate C PR** behind the flag, as
   `gates/gate-c-plan.md` says (bundling already checked by night 13's critic).
4. If B is chosen: **engine-check the tree's options** (spike 27's picks, spike
   22's fills) and only offer a pick on lines with enough games.
5. `[local]` Search Console: do people search "how to beat the London"? Now only
   decides whether D is worth a crawlable page (owner, crawl graph).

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
