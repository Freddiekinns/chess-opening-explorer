# Round 2 design — Claude as the delivery team

Agreed in a local session with the owner, 2026-12-08. This is the design the
round 2 charter, operating manual and routine prompt are written from. Round 1
is in `retro.md`.

## Intent

Round 1 asked whether Claude could take one feature from an open question to a
production-ready PR, with the owner gating each stage. Mostly it could. But it
stayed narrow. It never pushed for more tools, access or budget, it worked
around missing data instead of fetching it or asking, and it built its
prototype where that was easy rather than where the feature would live.

Round 2 asks a different question: **how far does Claude get when it is the
whole delivery team, and the owner is only the editor and final arbiter?**
"Delivery team" means a junior PM full of ideas, a researcher, a designer, a
lead engineer, devops and a tester. The owner has no product vision for it yet,
on purpose. Part of what is being tested is whether it finds ideas the owner
had not considered. (The owner will work out a longer-term vision separately,
in a local session; this experiment does not wait on that.)

## Goals, non-goals, anti-goals

Goals:

1. **Phase 1:** finish the play-through to production-ready, which means a PR
   the owner can merge and then switch on.
2. **Phase 2:** from a clean slate, generate, test and deliver ideas that make
   openingbook.xyz more useful to learners, including ideas outside the
   owner's own thinking.
3. The team owns its own way of working. It builds the tools, skills and agents
   it needs, and asks the owner for access it lacks rather than working around
   the gap.

Non-goals: a product vision or long-term roadmap for the site; growth or SEO
work; changing the content routines.

Anti-goals, which make round 2 a failure even if code ships:

- Code reaches production that the owner did not choose to merge, or merges
  happen just because a run finished something.
- Breadth without depth: many half-built things and nothing finished.
- The owner spends more time than in round 1 (about nine comments, three phone
  tests, one hands-on fix over three weeks).
- Ideas the owner can knock over in ten seconds.
- Fabricated data on any page (`AGENTS.md`).

## Approaches considered

- **A. One lead run, a staffed team, a small portfolio (picked).** One nightly
  run decides the work, does what needs judgment itself, and starts subagents
  where independence or parallel work pays.
- **B. A routine per role** (research, build, QA), coordinating through files.
  Rejected: every run starts cold, handoffs get lost, cost multiplies, and
  there are more routines to look after. Its one good idea is kept: work
  reviewed cold by someone who did not build it.
- **C. One run with a fixed nightly split** between delivery and exploration.
  Not picked as the shape, but its guarantee is kept: a protected share for
  exploration, because round 1 showed delivery always pulls harder.

The owner chose A, modified as follows. Phase 1 finishes the play-through first.
Phase 2 starts from a clean slate.

## Roles

| Who                 | Does                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Owner               | Editor and arbiter. Reads one digest a week; cuts, redirects or says nothing. Merges, and switches features on. Grants access when asked. |
| Lead (the run)      | Owns the roadmap and every decision not reserved to the owner. Keeps its own context lean.                                                |
| Independent roles   | Started only where independence matters: a **critic** before anything goes to the owner, a **cold tester** who walks the feature as a learner without having built it, a **code reviewer** before a PR leaves draft. |
| Parallel helpers    | Bulk research, data sweeps and engine runs, on the cheapest model that does the job well.                                                 |

The roles are briefs, not separate skills. A "designer" subagent is the same
model with a different prompt. So roles are split out only where a fresh,
independent view is the point, or where work can run in parallel without
touching the same files.

## Phase 1 — finish the play-through

Starting point: PR #263 (the dialog) and `feat/exp-pt-in-page` (placement D,
on the page's own board), both behind `?lab=playthrough`. See
`gates/gate-c-flow.md`.

- **The team makes the placement call.** Its own evidence favours D, so it
  proceeds with D unless the owner objects in #249. _(My call: the owner asked
  it to finish the job, and the placement is part of the job.)_ The owner's veto stays
  open until the release PR merges.
- **"Production-ready" means all of these:**
  - the release PR passes `format:check`, `test:all`, `build`, `build:vercel`
    and `test:e2e`;
  - the code review is clean;
  - a cold tester's scripted walk at 375×667, 390×844, 768 and 1280 finds
    nothing off screen and no dead end;
  - accessibility is checked: keyboard use, focus order, contrast against the
    design system;
  - added JS and data per page load is measured and acceptable;
  - analytics events say where a learner stops, a `practice_step` or similar
    (the 2026-12-08 read found `practice_abandon` misses most exits);
  - docs are updated in the same PR (scoped `AGENTS.md`, memory bank), which the
    owner reviews at merge;
  - a separate one-line switch PR is ready to go.
- **Owner touchpoints:** one phone test of the release candidate, the merge,
  and the switch.
- **Phase 1 ends** when the release PR and the switch PR are ready for the
  owner. Waiting for the owner to merge does not hold phase 2 up. If the owner
  asks for changes, fixing them comes ahead of phase 2 work.

## Phase 2 — clean slate

- **Archive round 1** to `round-1/`: ideas, spikes, gates, journal, questions,
  research. Phase 2 starts a new, short `ideas.md`. Round 1's material is
  reference to look up when needed, not reading for every night, so it does
  not anchor new thinking.
- **Protected exploration.** Two of every five run nights put exploration first:
  generating ideas and testing them where they would break. The other three put
  delivery first. Delivery never takes over an exploration night, except to fix
  something the owner asked for.
- **Ways to diverge on purpose**, so ideas go beyond the obvious:
  - look outside chess at how other skills are learned;
  - read what learners say in public, in forums and video comments where
    reachable, in their own words;
  - try other products hands-on, not their marketing pages;
  - include ideas that look wrong at first sight;
  - add one idea a week aimed at a learner the site does not serve today.
- **Limits on work in flight:** at most one thing in production build, at most
  two prototypes on previews, and any number of ideas and throwaway spikes.
  Something is finished or killed before a new build starts.
- **From idea to release:** idea → spike (container only) → prototype on a
  Vercel preview → release PR behind a flag → the owner merges → the owner
  switches it on. No gate document before building. The owner sees work in the
  weekly digest and can cut it at any point. A release PR is opened only when
  the cold tester and reviewer have passed it. Every release is behind a flag
  until the owner switches it.

## The owner's interface

- **Weekly digest**, in #249 on Friday night's run, at most one page:
  - what shipped or is release-ready;
  - what is in flight, and why;
  - what was killed, and why;
  - the roadmap (doing / next / ideas worth a look);
  - capability asks;
  - questions only the owner can answer.

  The owner edits the digest by replying, or by silence.
- **Silence means carry on**, never merge. A question always says what happens
  meanwhile.
- **Outside the digest**, the team may message the owner in #249 whenever it
  judges a message worth the owner's time: a finding, a decision it made, a
  question, an ask, or a block (owner, 2026-12-08). The weekly digest is the
  one fixed message; anything else is the team's call.
- **Previews.** Pushing a feature branch builds a Vercel preview on the free
  plan, so pushes are batched to at most two builds a night, as in round 1.

## Owning its toolkit

- **A capability check every week**, in the digest: what tool, skill, agent,
  data or access would have made the past week's work better? It builds what
  it can. It asks the owner for the rest, with the reason and what it would
  change.
- **Skills and agents live on the state branch.** It writes them when it needs
  the same thing twice, for example a learner-walk skill. They are read into
  prompts by hand, because `.claude/` on `main` stays out of bounds.
- **First known asks**, which the team raises itself rather than having them
  written in:
  - read-only analytics from the cloud: a PostHog personal API key scoped to
    read, as a cloud environment secret;
  - Search Console data;
  - a way for the run to see its own usage.

## Boundaries (kept from round 1 unless stated)

Never without the owner's yes: merge or push to `main`; switch a feature on;
touch the SEO crawl graph (`middleware.ts`, sitemaps, shards, canonicals,
`STATIC_ROUTES`, `robots.txt`); add or upgrade a dependency or touch the
lockfile; run a data pipeline; spend money on any API; edit what the content
routines own; change CI, `vercel.json`, hooks, existing routines or the root
`AGENTS.md`; contact anyone but the owner.

**Changed:** a release PR may update the scoped `AGENTS.md` files and the memory
bank for the feature it ships. The owner reviews that at merge. Asking for a
dependency, a data run or access is expected, not a failure.

## Budget and cost

- Ceiling unchanged: about 8% of the weekly allowance a night, Monday to
  Friday nights. It is a maximum, not a target.
- **Keep the lead lean.**
  - A new `brief.md` of at most 60 lines replaces the about 1,300 lines round 1
    read each night: phase, roadmap, what's in flight, open questions, last
    night's result.
  - The charter and operating manual are read in full only on the first night
    of each week.
  - Long outputs go to files.
- Safety net carried over from round 1 (about 180 main-session calls, 1M
  subagent tokens, 4 hours) until the owner's usage figures move it.
- **A missed run is announced.** A run that finds a gap in the journal says so
  at the top of the next digest, or in #249 at once if the gap is two nights.

## Success criteria for round 2's retro

1. Phase 1 merged and switched on, or a clear reason it shouldn't be.
2. At least one phase 2 idea that the owner had not considered and wants to
   pursue.
3. At least one phase 2 idea taken to a release-ready PR.
4. At least three capability asks made, and at least one tool or skill built
   and reused.
5. Owner time no higher than round 1's.
6. Cost within the ceiling, with usage tracked against it.

## Length

Phase 1 is open-ended but expected to take one or two weeks. Phase 2 runs four
weeks (20 run nights) from its first night, then the retrospective, as round 1
did. The kill switch (`STOP`) and the owner disabling the routine still work at
any time.

## Setting it up

- **Who writes it, and where.** Once the owner approves this document, a local
  session writes the new charter, operating manual, `brief.md` and routine
  prompt on `overnight/experiment-state`. The owner's yes is recorded in
  `questions.md` under Decided, as the 2026-11-25 rewrite was. From then on
  the new charter is the authority, and this document is its background.
- **The routine itself** keeps its schedule (01:00 UTC Tuesday to Saturday), its
  model (Opus 5.5, medium effort) and its tools. GitHub is reached through the
  REST API with the owner's token, as round 1 did when it opened #263. Only the
  prompt text changes. _(My call: the extra cost of higher effort isn't
  justified until a night shows medium falling short.)_
- **Testing in the cloud.** The cold tester walks a build running in the run's
  container, using Chrome for Testing and Playwright, which round 1 used for
  its walks at the same sizes. `test:e2e` and `build:vercel` run there too.
  Vercel previews are behind Vercel's login, so only the owner tests on a
  preview.
- **The switch** is a code change: the flag's default goes in a one-line PR the
  owner merges, as `gates/gate-c-flow.md` describes.
- **Explore and deliver nights.** The lead picks which nights, tags each journal
  entry `explore` or `deliver`, and `brief.md` keeps the week's count. The
  weekly digest goes out on the last run of the week (Saturday 01:00 UTC).
  Phase 2's 20 nights start with its first night, which may come while phase 1
  waits on the owner, and `brief.md` counts them. _(My call.)_
- **What is archived.** With `git mv` (history is kept), these move into
  `round-1/`: `ideas.md`, `journal.md`, `questions.md`, `plan.md`, `retro.md`,
  `retro-facts.md`, `spikes/`, `research/01`–`05` and the round 1 gate
  documents. These stay where they are:
  - `gates/gate-c-flow.md`, until phase 1 is done;
  - `baseline.md` and `research/06-analytics-2026-12-08.md`, because the data is
    still current;
  - `agents/critic.md`, which is reused.

  Open questions that still matter go into `brief.md`. _(My call.)_
- **Budget enforcement, until the run can see usage.** The safety net (calls,
  tokens, hours) is the only enforcement. The owner may put the week's usage %
  in a digest reply, and the next run moves the safety net from it. This is
  optional, so it adds no owner time when skipped. _(My call.)_

## Left to the builder (the lead run)

The new charter, operating manual, brief and routine prompt are written from
this document. Also left to it: the exact digest format, the briefs for each
role, which subagent models to use, how to split phase 1 into PRs, and
everything about what phase 2 builds.
