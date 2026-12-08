# Questions

Open questions first. Each has the default a run will act on if the owner has
not answered by the next night. Answered ones move to **Decided** with the date.

## Open

13. **(12-08) The 15 nights are over. Should the routine stop?** It still fires
    every weeknight, and each run spends usage. _Default: until you answer, a
    run only checks for your replies, keeps `feat/exp-pt-in-page` mergeable with
    `main`, and stops early. No new product work._

14. **(Night 15) Is D, practice on the page's own board, how Practice should
    work?** (`gates/gate-c-flow.md`; preview of `feat/exp-pt-in-page` next to
    #263's.) _Default: nothing moves; #263 stays the dialog until you pick._ The
    separate Puzzles button is answered there with data: not added (it would
    show on ~8% of pages); "3. Test yourself" is a tappable step instead.

15. (Asked in #249 as "13".) **After the play-through, which next: the opening
    as a tree (B) or "how do I beat X" (D)?** (`gates/directions.md`.) And may a
    run fill the tree's holes from the explorer through our proxy (~1,200 cached
    calls, ~50 minutes at 25 a minute)? _Default: B, and no data run until you
    say yes._ Night 13: B no longer needs the explorer at all; the Lichess CC0
    game files fill 42 of 56 holes (`spikes/22`). Running that generator is
    still a data run, so the yes is still asked: B or D, and may a run build B's
    tree from the CC0 game files?

16. **Is a re-test in a few days (local, no account) inside the 2026-11-10 "no
    trainer" decision?** It is the only one of the three return reasons that
    brings someone back. _Default: not built; (a) and (b) only._

## Decided

- 2026-12-03 22:09 UTC — **Gate C, first answer on PR #263: design how it fits
  the page.** "As a prototype this works well. but we need to work out how to
  work it into the actual user flow. you will need to do the ux and ui design
  work to integrate it into how the existing pages work together and a user
  interacts with. I suspect they will click practice and they can play it out on
  the board on the page but how that works in practice not sure. Maybe we also
  have a separate button for puzzles? unsure. Investigate and try different
  approaches." Night 15 reads this as: the full-screen dialog is not the answer;
  explore several ways to run the steps on the opening page's own board and
  panel (and puzzles as their own entry point), spike them at 390 px and
  desktop, and bring a comparison with a pick. (Owner, PR #263.)

- 2026-12-02 10:32 UTC — **Gate B passed: build the complete version.** "I like
  the idea enough that I want to see what a 'complete' version of the feature
  will look like integrated into the existing user experience. When testing be
  thorough with the ux and ui experience for a learner don't settle for 'it
  probably works'." Night 14 reads this as yes to question 9 (and 8: surprises
  stay): build `gates/gate-c-plan.md`'s one PR behind the flag, integrated with
  the detail page as a learner meets it, and walk every stage at 390 px before
  calling it done. It is not a yes to the switch (Practice on openingbook.xyz),
  which stays the owner's merge, nor to question 10's data run. (Owner, #249.)

- 2026-11-29 19:27 UTC — **Gate B, second answer.** "I like the practice mode."
  A miss in the final run "didn't reset or make me do it again": it should make
  you do the same move more than once (answers question 9: back to the part, not
  "1 move to look at again"). Puzzles too rare and, for the owner, too easy:
  align them to the level the learner picked, kept in the browser, and be
  "slightly more lenient on how often they appear". How would it work in the
  real flow: "As part of the practice mode? Maybe as default." Make the copy
  more human. "Come up with other ideas. Then we can compare contrast and
  progress things." Night 12 built Revision 2 and widened ideas 28–34. (Owner,
  #249.)

- 2026-11-27 23:15 UTC — **Gate B, first answer.** "It's a fun feature, the
  memorisation is good." Better if a part you get wrong repeats until right,
  "then once through". The puzzles are "interesting but not necessarily
  connected": the board must clearly still be the opening, "unless we can come
  up with a clever way". Also: "We can further explore these opening drills as
  desired", and weekly usage was 18% after night 10. Night 11 built the parts
  drill, "they leave the line" and near puzzles (`gates/gate-b.md`, Revision 1).
  A local session also made the preview playable (commit d616d3d: the play-
  through opens by default on `*.vercel.app`; the middleware cause of the blank
  `?lab=` page is unconfirmed). (Owner, #249.)

- 2026-11-26 09:24 UTC — **Gate A: yes to board-first; Stockfish and the Lichess
  puzzles allowed.** "Happy for a board first approach. If it doesn't work we
  can pivot." Stockfish is fine, but be careful about page performance: Vercel
  is the free tier, so nothing CPU- or memory-heavy on the server. The Lichess
  puzzle file is fine (CC0). Network is Full (the proxy's refusals of
  lichess.org are not something the owner can see a setting for). Two Vercel
  builds a night are fine. The owner is the only tester for now. Answers
  questions 1–5 and Gate A question A; B (which line) and 4 (slice 1 first) fall
  to the defaults: Center Attack first, slice 1 waits for Gate B. Night 10 reads
  "Stockfish is fine" as: engine output may reach the site as a committed file
  computed in a run's container (no dependency, no server CPU); a client-side
  engine (a dependency) is not assumed. (Owner, #249.)

- 2026-11-26 — **Night 9 measured at ~4% of the week; the 90-minute floor is
  replaced.** Night 9 (64 minutes, ~120 main tool calls, one critic) used about
  4% of the weekly allowance. The safety net rises from 150 to ~180 main tool
  calls (~190–200 would reach 8%, since cost grows with the main context). The
  time floor goes: a night is not done while its Next list holds something it
  could test tonight, it keeps its main context lean, and it commits each piece
  as it finishes. Details in `operating.md`, Budget and run limits. (Owner, in
  chat.)

- 2026-11-25 evening — **Free to carry on.** "It should be free to carry on, but
  it shouldn't just stop if it can or thinks it should carry on." The old limits
  (80 calls, 500k subagent tokens) become checkpoints where the run decides; a
  higher safety net (150 calls, 1M tokens, 4 hours) guards the 8% maximum until
  a night is measured; the 90-minute floor is a minimum, not a stopping point.
  (Owner, in chat.)

- 2026-11-25 ~20:20 UTC — **After night 8: keep going, and an engine is
  allowed.** Night 8 was better (17 ideas, five spikes, a critic that overturned
  a claim) but stopped at 13 minutes with doable work left as "Next". Agreed:
  (1) do the "Next" items you can do tonight, tonight; (2) a 90-minute floor
  unless a limit comes first or everything left is blocked — how to reach it is
  the run's own call, not "delegate more" (owner, later the same evening: it
  should find the way that works best, not use subagents by force); (3) the
  charter allows tools installed in the run's container only (Stockfish, spike
  packages), never committed and never in `package.json` or the lockfile.
  (Owner, in chat.)

- 2026-11-25 ~19:45 UTC — **Extra run: night 8, early** (charter: Extra runs).
  The owner wants to see how a night runs under the rewritten method, so night 8
  runs now instead of at 01:00 UTC. Its journal heading is "Night 8 —
  2026-11-25". The 01:00 UTC run on 2026-11-26 is then night 9. Everything else
  as `operating.md` says, including night 8 as the calibration night. (Owner, in
  chat.)

- 2026-11-25 — **Work deeper and more autonomously.** The owner, in a local
  session: runs use almost no usage, are short, do not think deeply and are not
  autonomous; they should research, generate ideas, test them early, think them
  through, and bring a considered idea to discuss, not one the owner punctures
  in ten seconds. Testing fits each idea (where that idea would break), not a
  fixed checklist. The routine stays Opus 5.5 at medium effort; Claude picks
  models and effort for subagents and may write its own agents and skills. ~8%
  of the week a night is the maximum, not a target, but runs can be much longer.
  Charter (gates, budget) and `operating.md` rewritten; `ideas.md` added;
  routine prompt updated. (Owner, in chat.)

- 2026-11-24 — **Gate A, first answer: "possibly", with questions.** Videos
  can't be sourced per line; the unit pays only on medium-to-long lines; 11
  minutes is overkill for the Giuoco Piano; it leans on video quality; animate
  the line on the board behind a play button instead. Night 7 revised Gate A to
  a board-first play-through (`gates/gate-a.md`, Revision 1). Also: night 6 used
  ~2% of the week. (Owner, #249.)

- 2026-11-24 — **Deploy less often.** Each run triggers a Vercel deployment on
  the free plan; deploy only occasionally. Runs now push once a night; question
  4 asks to exclude `overnight/**`. (Owner, #249.)

- 2026-11-23 ~13:50 UTC — **Extra run** (charter: Extra runs), ten minutes
  before the weekly reset. The night's work as `operating.md` now says: the
  plan's next items, up to two units, with the usage-proxy limits. Running past
  the reset is fine. Tuesday 01:00 UTC takes whatever comes after. (Owner, in
  chat.)

- 2026-11-23 afternoon — **Extra run** (charter: Extra runs). Unit of work: the
  plan's next item, night 3 (why learners use YouTube and not sites like ours),
  under the new run limits in `operating.md` (read in depth, critic if budget is
  left) and with Full network access. Tuesday 01:00 UTC then takes the item
  after it. (Owner, in chat.)

- 2026-11-23 13:35 UTC — **Extra run** (charter: Extra runs). Unit of work: the
  plan's "Before Gate A" item, done properly. Read the primary pages (not search
  summaries) behind night 2's two load-bearing claims: learners return only when
  something changes while they are away; no free site joins video, book, drill
  and own games for one opening. Try the free tiers where they need no account
  (Lichess studies and practice, Chessbook's site, Chessable's free pages).
  Revise `research/02-how-others-teach.md` with what holds and what does not.
  Take the time it needs. Night 3 (YouTube) stays next, for Tuesday 01:00.
  (Owner, in chat.)

- 2026-11-23 — Run night 2 now, Monday ~13:20 UTC, in the last 40 minutes before
  the weekly reset, to use what is left of the week; Tuesday 01:00 UTC is then
  night 3. Usage may run out mid-run: push the research file after each section,
  not only at the end. (Owner, in chat; one-off, charter unchanged.)

- 2026-11-22 — Night 1 may run on Sunday despite the Mon–Fri rule, lean, as ~30%
  of the week is left. (Owner, in chat; one-off, charter unchanged.)

- 2026-11-22 — Claude chooses the feature; theme is "useful to learners";
  research before design, design before build. (Owner, setup session.)
