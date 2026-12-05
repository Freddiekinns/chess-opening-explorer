# Facts for the retrospective

Gathered on night 14 (2026-12-03) so night 15 can write `retro.md` from them
rather than re-reading 14 journal entries. Sources: `journal.md`,
`questions.md`, #249 (REST API), `git log`. Night 15 adds its own night and
checks the owner's latest replies.

## Timeline

| Date (UTC) | What happened                                                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 11-22      | Night 0 (setup with the owner), night 1 (learner journeys today)                                                                           |
| 11-23      | Night 2 and four extra runs: desk research (how others teach, YouTube, the free book, your games)                                          |
| 11-24      | Nights 6–7: Gate A as a video-led study unit. Owner: "possibly"; a fitting video doesn't exist per line, animate the line instead          |
| 11-25      | Method rewritten with the owner ("not thinking very deeply, not very autonomous"): `ideas.md`, the widen–test–narrow loop. Night 8 (early) |
| 11-26      | Night 9 (engine kills the trap set). **Gate A passed** 09:24: board-first                                                                  |
| 11-27      | Night 10: prototype on draft PR #252. **Gate B, first answer** 23:15: "fun", the memorisation is good; puzzles not connected               |
| 11-28      | Night 11: Revision 1 (parts drill, surprises, near puzzles)                                                                                |
| 11-29      | **Gate B, second answer**: likes practice mode; asks for repeats, level-aligned puzzles, human copy, other ideas                           |
| 12-01      | Night 12: Revision 2; six directions compared                                                                                              |
| 12-02      | Night 13: Gate C plan (one PR). **Owner 10:32**: wants the "complete" version integrated; test the UX thoroughly                           |
| 12-03      | Night 14: the Gate C PR built behind the flag (see the journal). **Owner 22:09 on #263**: works as a prototype; design how it fits the page |
| 12-04      | **No run**: no commit, no journal entry (found by night 15)                                                                                |
| 12-05      | Night 15: four placements measured (`spikes/29`); in-page version on `feat/exp-pt-in-page`; retrospective                                  |

Nights 3–5 ran as extra runs on 11-23, so "night N" numbering skips. The 12-04
run never happened, so night 15 ran on 12-05 (Friday night).

## The owner's time

- 8 comments by the owner in #249 (11-22, 11-24 ×2, 11-26, 11-27 ×2, 11-29,
  12-02), against 9 posted by runs. Several decisions also came in chat
  (`questions.md`, Decided: 11-22, 11-23 ×4, 11-25 ×3, 11-26).
- Phone tests of the preview: 11-27 and 11-29 (both on PR #252), and #263
  before the 12-03 reply.
- One comment on PR #263 (12-03 22:09): fit it into the page.
- 11 numbered questions asked; answered: 1–5, 8, 9 (explicitly or by default),
  A; still open: 10 (tree or "beat X", and the data run), 11 (re-test).
- A local session fixed the preview by hand (commit d616d3d, 11-27): the `?lab=`
  page was blank on previews.

## Assumptions that proved wrong (and who caught them)

1. A fitting video exists per line (weeks 1, nights 6–7). Owner, in seconds; the
   data confirmed it once asked.
2. Named lines are where learners go (night 8): rarely reached, but so is every
   line. Run's own data.
3. A trap set from the stats (night 9): the engine rejected most traps.
4. Puzzles from the line's opening are "connected" (night 10). Owner: they
   looked like another game; night 11 refit them.
5. Practice could open by default (owner's suggestion, 11-29): only 13 of 117
   page visitors pressed Practice, so it stays a button (night 12).
6. "How do I beat X" from our stats (night 13): best-scoring replies are mostly
   traps.
7. Gate C as three PRs (night 13 draft): ignored the deadline; the critic caught
   it.
8. Night 14: the prototype "worked" on the happy path, but Back left the page,
   Escape did nothing, the page scrolled behind it, Continue sat below the fold
   on a 667 px phone, and the next line flipped a Black player to White. Found
   only by walking it like a learner (`spikes/28`).
9. A full-screen dialog is an acceptable home for the feature (nights 10–14).
   Owner, at Gate C: it has to fit how the page works (`spikes/29`).

## Rework

- Gate A: two versions (video unit → board-first).
- Gate B: prototype + two revisions, each from a phone test.
- An independent critic ran on nights 6, 8–13 and changed the outcome most
  nights (figures, scope, one rule breach).

## Cost (journal Cost lines; owner's figures where given)

| Night       | Wall clock  | Main calls  | Subagents (k tokens)         | Owner's usage figure |
| ----------- | ----------- | ----------- | ---------------------------- | -------------------- |
| 6           | ~6 min      | ~25         | 78 (critic)                  | ~2% of the week      |
| Extra 11-23 | ~10–15 min  | ~55–65      | 50–178                       | ~10% of a 5 h window |
| 9           | 64 min      | ~120        | 76 (Opus critic)             | ~4% of the week      |
| 10          | 86 min      | ~125        | 270 (Haiku ×2, Opus, Sonnet) | 18% of week by then  |
| 11          | 76 min      | ~145        | 163 (Haiku ×2, Opus high)    | —                    |
| 12          | 46 min      | ~170        | 186 (Sonnet, Opus, Haiku)    | —                    |
| 13          | (clock off) | ~125        | 221 (Sonnet, Opus)           | —                    |
| 14          | 33 min      | ~140        | 199 (Sonnet, Haiku, Opus)    | —                    |
| 15          | see journal | see journal | see journal                  | —                    |

## Process incidents

- Night 8 and 9 stopped with doable work left; the "no time floor" rule replaced
  the 90-minute floor (11-26).
- Night 13: the critic created and deleted a file under `api/data/` in the
  container (nothing committed); a whole-folder Prettier run reformatted 100
  experiment files, caught before pushing.
- Builds: owner asked for fewer Vercel builds (11-24); runs kept to two a night.
