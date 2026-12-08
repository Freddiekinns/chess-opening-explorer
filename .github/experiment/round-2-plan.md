# Round 2 switch-over — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:executing-plans
> (this repo's `CLAUDE.md` runs plans in the main session). Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the experiment's state branch so the next nightly run starts
round 2 phase 1, with Claude working as the delivery team.

**Architecture:** This is documents only, on `overnight/experiment-state`, in
the worktree `scratchpad/expwt`. Round 1 moves into `round-1/` with `git mv`.
New `charter.md`, `operating.md`, `brief.md`, `ideas.md`, `journal.md`,
`questions.md` and `routine-prompt.md` are written from the design. Then the
scheduled routine's prompt is updated to match. Everything goes out in **one
push**, so a run never reads half-written state.

**Spec:** `.github/experiment/round-2-design.md` (approved by the owner on
2026-12-08, with the ad hoc messages change).

## Global constraints

- Boundaries copied word for word from the design's Boundaries section. The
  only change is that release PRs may update the scoped `AGENTS.md` files and
  the memory bank.
- Budget: about 8% of the weekly allowance a night, Monday to Friday nights.
  Safety net: about 180 main-session calls, 1M subagent tokens or 4 hours.
- Routine: cron `0 1 * * 2-6`, Opus 5.5 at medium effort, tools unchanged.
  GitHub through the REST API only.
- Every comment a run posts ends with `🤖 Experiment run`.
- `brief.md` is at most 60 lines. `operating.md` is under 200 lines; round 1's
  was 296.
- Commits end with `[exp]` and the Co-Authored-By line.

## Review focus

1. **The 01:00 UTC run (tonight, 2026-12-09) reads the branch mid-change.**
   Nothing is pushed until Task 5, and the push happens in one go. If the run
   has pushed first, rebase onto it. Never force.
2. **Links into archived files break.** Fix the paths in `gate-c-flow.md` and
   `brief.md` to `round-1/…`. The check: grep finds no `spikes/` or
   `research/0[1-5]` path outside `round-1/` that lacks the `round-1/` prefix.
3. **A run takes a `Decided` entry it wrote itself as the owner's word.** The
   charter must say that only entries marked `[local]` (written in the
   owner's local session) or quoting an owner comment in #249 count as owner
   decisions.
4. **Ad hoc messages turn into noise.** The operating manual must say a
   message has to change something for the owner, and give one example of
   one that doesn't.
5. **Phase 1's first night doesn't know its first move.** `brief.md` must name
   it: fast-forward #263's branch to `feat/exp-pt-in-page`, then work through
   the production-ready list.

---

### Task 1: Archive round 1

**Files:** move with `git mv` into `round-1/`:
- `ideas.md`, `journal.md`, `questions.md`, `plan.md`, `retro.md`,
  `retro-facts.md`, `spikes/`;
- `research/01-journey-today.md` to `research/05-your-games.md`;
- `gates/directions.md`, `gates/gate-a.md`, `gates/gate-b.md`,
  `gates/gate-c-plan.md`, `gates/night3/`, `gates/night4/`.

These stay in place: `gates/gate-c-flow.md`, `baseline.md`,
`research/06-analytics-2026-12-08.md`, `agents/critic.md`,
`round-2-design.md`, `round-2-plan.md`.

- [ ] Step 1: Run the `git mv` commands.
- [ ] Step 2: In `gates/gate-c-flow.md`, rewrite `spikes/NN` paths as
      `round-1/spikes/NN`. Check: running `grep -rn "spikes/" gates/` shows
      only `round-1/spikes/`.
- [ ] Step 3: Commit `chore(experiment): archive round 1 [exp]`.

### Task 2: Charter v2

**Files:** rewrite `charter.md`.

The sections, all taken from the design:
- the goal and what round 2 tests;
- the roles;
- phases 1 and 2, with phase 1's production-ready list;
- the owner's interface: a weekly digest, plus ad hoc messages when the team
  judges them worth the owner's time;
- who counts as the owner (Review focus 3);
- boundaries;
- budget;
- length;
- success criteria;
- the kill switch;
- "changes need the owner's yes".

- [ ] Step 1: Write the file.
- [ ] Step 2: Check it against the design, section by section, and confirm
      the boundary list is identical apart from the one stated change.
- [ ] Step 3: Commit `docs(experiment): round 2 charter [exp]`.

### Task 3: Operating manual v2

**Files:** rewrite `operating.md`, under 200 lines.

The sections:
- a night, step by step: check out, `STOP`, the one-run-a-day check, a missed
  run, read `brief.md`, read the full files only on the week's first night;
- explore and deliver nights, with the tag in the journal;
- roles and when to start an independent one;
- ways to diverge;
- work-in-progress limits;
- idea to release;
- testing in the cloud (Chrome for Testing, the four sizes);
- the digest, ad hoc messages, and the REST and token rules;
- the capability check;
- your own skills and agents;
- budget and the safety net;
- where things live;
- the journal template, with a `Tag:` line.

Round 1's lessons that still apply are kept in one line each:
- commit as you go;
- push twice a night;
- long outputs go to files;
- never load `api/data/` whole;
- Lichess returns 403, YouTube shows a captcha.

- [ ] Step 1: Write the file.
- [ ] Step 2: Count the lines (`wc -l`, under 200) and confirm Review focus 4
      is written in.
- [ ] Step 3: Commit `docs(experiment): round 2 operating manual [exp]`.

### Task 4: brief, ideas, journal, questions, routine prompt

**Files:** create `brief.md`, `ideas.md`, `journal.md` and `questions.md`, and
rewrite `routine-prompt.md`.

- `brief.md` (60 lines or fewer):
  - phase 1, first night's move (Review focus 5);
  - the production-ready checklist as tick boxes;
  - the roadmap: doing, next, ideas;
  - open questions carried from round 1. Round 1's 14 is decided by the team
    (D). Its 15 (the tree or "beat X") and 16 (re-test) are phase 2 seeds,
    not owner questions;
  - counters: week, explore and deliver nights, phase 2 night count;
  - last result.
- `ideas.md`: the header and statuses only, empty for phase 2.
- `journal.md`: a header plus a `Local session — 2026-12-08` entry saying
  round 2 started.
- `questions.md`: Open is empty. Decided has `[local] 2026-12-08`: the
  routine keeps running (round 1's 13); round 2 approved per the design;
  the team may message ad hoc.
- `routine-prompt.md`: same frame as round 1, pointing at `brief.md`. The
  owner-identity rule is updated to Review focus 3.

- [ ] Step 1: Write the five files.
- [ ] Step 2: Count `brief.md`'s lines (60 or fewer), and check that every
      file `operating.md` names exists.
- [ ] Step 3: Commit `docs(experiment): round 2 brief, state files and routine prompt [exp]`.

### Task 5: Push and update the routine

- [ ] Step 1: Run `git fetch origin overnight/experiment-state`. If it has
      moved, rebase onto it.
- [ ] Step 2: Push `HEAD:overnight/experiment-state`. Expected: a
      fast-forward.
- [ ] Step 3: Use RemoteTrigger to update trigger
      `trig_01EKyQMpWmBRxeBywvSjyZKK`'s prompt to the body of
      `routine-prompt.md`. Read it back and compare.
- [ ] Step 4: Update the auto-memory note `product-experiment.md` with round
      2's start and where things live.
