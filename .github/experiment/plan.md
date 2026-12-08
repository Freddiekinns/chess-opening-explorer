# Plan

Phase: **the experiment's 15 working nights are done** (night 15, 2026-12-05).
The retrospective is in `retro.md`. Gate C is open: PR #263 (dialog) and branch
`feat/exp-pt-in-page` (the same feature on the page's own board) wait on the
owner's phone test and pick (`gates/gate-c-flow.md`). Neither changes
openingbook.xyz; the switch is a separate one-line PR.

## 2026-12-08

The 15 nights are over, but the routine still fires (question 13). Until the
owner answers, a run checks #249, #263 and the merge state of
`feat/exp-pt-in-page` against `main`, fixes a conflict if one appears, and
stops. `feat/exp-pt-in-page` merged with `main` on 12-08 (`spikes/30`).

## Next (for whoever picks this up: the owner, or a session they start)

1. **The owner tries both previews on a phone** and picks a placement
   (`gates/gate-c-flow.md`). If D: fast-forward #263's branch to
   `feat/exp-pt-in-page` (one commit on top), let CI run, review, merge.
2. **The switch PR** (Practice opens the play-through on openingbook.xyz, one
   line), draft, for the owner to merge after #263.
3. Whether to keep running the experiment this way: `retro.md`'s five changes.
4. Still open, not started: question 10 (tree or "beat X", and the data run),
   question 11 (re-test). #252 (prototype) can be closed once #263 is decided.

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

**2026-12-08, local session:** the PostHog items (landing pages, the w/c 11-09 spike, `/assets/`, `practice_abandon`) are answered in `research/06-analytics-2026-12-08.md`. The Search Console item is still open.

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
