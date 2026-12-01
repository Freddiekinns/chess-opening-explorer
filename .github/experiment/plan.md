# Plan

Phase: **Gate B, Revision 2 waiting on the owner** (Gate A passed 2026-11-26;
prototype on draft PR #252, `gates/gate-b.md`; first phone test 2026-11-27).
Previously: Discover, by testing (revised 2026-11-25).

## Next

**Night 13 (Wednesday 01:00 UTC).** Night 12 answered the owner's second Gate B
reply with Revision 2 on PR #252 (drill goes back on a slip, puzzles per level
and more often, Practice opens it, warmer copy) and compared six directions in
`gates/directions.md` (pick: A now, the tree B next).

1. **Owner replies first:** questions 12 and 13 (and 11).
2. **Add the per-level surprises to #252** with the next push
   (`spikes/16-off-the-line/band/`, three files to `packages/web/public/lab/`),
   with any owner-requested change. Check the counts on the preview.
3. **Gate C plan as a file** (`gates/gate-c-plan.md`): three PRs — the route and
   flag; the component; the data files with their generators under `tools/`
   (puzzles per level, surprises per level, engine filter), documented as a data
   step. Split the puzzle files per family (they are 0.4–0.8 MB). Keep the old
   practice as a "just play the moves" link.
4. **Puzzles between parts** (critic): one puzzle after part 1 instead of all at
   the end, if the owner's next phone test still finds them rare.
5. ~~Idea 35 without the data run~~: settled on night 12. A hole is a position
   with no stats by definition, so there is no "players at your level go X" to
   show there; the tree either ends with "your book ends here" or waits on the
   data run (question 13).
6. `[local]` Search Console: do people search "how to beat the London"? Decides
   D (idea 33).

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
