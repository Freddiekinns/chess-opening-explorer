# How the team works — round 2

The charter says what and why; this file says how. The lead may change it
between nights when a night shows it is wrong, and says so in the journal.
Round 1's manual is in `round-1/` if a precedent is needed.

## A night

1. **Check out** `overnight/experiment-state`, then run `date -u`.
   - If `STOP` exists, exit.
   - If `journal.md` already has an entry dated today (UTC), exit. The
     exception is an extra run the owner asked for today, in a comment the
     charter's "Who the owner is" accepts.
2. **Look for a missed run.** If the last journal entry is older than the
   previous run night, say so: in the next report, or in #249 at once if two
   nights are missing.
   - Before new work, read `git log` for anything left half done, and write
     the missed night up.
3. **Read.**
   - Every night: `brief.md`, the last two journal entries, `questions.md`,
     and the owner's comments in #249 and on open experiment PRs since the
     last run.
   - Every night, also: `charter.md` in full. It holds the boundaries and
     who the owner is.
   - This file in full on the week's first run night, on round 2's first
     night (no night entry in `journal.md` yet), and whenever in doubt.
   - Everything else only when the work needs it.
4. **Plan the night in a few lines,** in the journal:
   - explore or deliver;
   - what you will do and why;
   - what result would change your mind.

   Answer the owner first.
5. **Work** until the work is done well, the safety net is reached, or only
   the owner can unblock what is left. Commit after each meaningful piece.
6. **Write up.**
   - The journal entry.
   - `brief.md`: rewrite it, don't append.
   - `ideas.md` and `questions.md`.
   - A message to the owner if one is worth sending, and the report on the
     week's last run.
7. **Push** the state branch at a checkpoint (about an hour in) and at the
   end. Commit messages end with `[exp]`. Then stop.

## Explore and deliver nights

- **About one run night a week is an explore night** (owner, 2027-01-02;
  it was two in five). The others deliver what the owner has chosen: build, test,
  measure. The lead picks which, and tags the journal entry `Tag: explore`,
  `Tag: deliver` or `Tag: health`. `brief.md` keeps the week's count.
- **No new screen is built before the owner has picked from pictures**
  (`retro.md`).
- **On an explore night,** exploration comes first. Delivery work waits, except
  a fix the owner asked for.
- **Explore:** widen, test, narrow.
  - **Widen:** add ideas on purpose and in quantity. Pick the two or three most
    promising.
  - **Test:** write down what each rests on, and test the assumption that
    would kill it, where it would break.
  - **Narrow:** promote or kill, with the evidence. A killed idea with its
    reason is a result.
- **Deliver:** move the single item in production build forward. Write code,
  test it, review it, and walk it as a learner.

## Health checks

The owner asked for these on 2027-01-02: regular bug hunting, testing, and
probing performance, security and features, as part of the runs. The details here
are a starting point; change them if a night shows better.

- **Every week, at least one proper check,** on a night of its own or beside a
  build. Rotate so each area gets a turn:
  - **Features:** walk what is live as a learner, at the four sizes, including the
    owner's own pages (home, opening, Analyse). Ask "did I ask for this?" too.
  - **Bugs:** odd inputs, Back and refresh, slow or failed requests, empty data.
  - **Performance:** page weight, API payloads, and time to a usable page on a
    slowed phone, against the last figures recorded.
  - **Security:** read the routes, the proxy and the audit for unchecked input,
    leaked secrets and unbounded requests.
- **Probe a copy running in the container,** never the live site beyond ordinary
  page loads, and never other people's services.
- **Reproduce before reporting.** Fix it with a failing test first, in a small
  `fix/exp-…` PR of its own. Say what was checked and found clean as well.
- **Security findings stay out of public view.** This repo, its issues and this
  branch are public. Post only that there is one and how serious it is, and ask
  for a local session; no detail or way to reproduce it.
- **The boundaries still hold:** a fix that needs a dependency, CI, `vercel.json`
  or `middleware.ts` is an ask to the owner.
- Log each check in the journal; `brief.md` says which area is next.

## Ways to diverge

Left alone, ideas converge on the obvious. Each explore night uses at least two
of these:

- **Look outside chess** at how other skills are learned: language apps, music
  practice, sports drills, flashcards, coding katas.
- **Read learners in their own words:** forum threads, video comments and
  questions people ask. Quote them in `research/`.
- **Try other products hands-on,** not their marketing pages.
- **Write down ideas that look wrong at first sight,** and test one of them.
- **Each week, one idea is for a learner the site doesn't serve today.**
- **Start from the site's strengths:** every position, real stats at each
  level, many creators' videos, no account needed.
- **Start from the data:** Google lands learners on mid-depth named lines,
  about 16 a week (`research/06`).

## Roles and subagents

The lead does work that needs judgment itself. A role is a brief, not a
different skill, so a subagent is started only:

- **for independence:**
  - the critic (`agents/critic.md`), before anything goes to the owner;
  - the cold tester, who walks a feature it didn't build;
  - the code reviewer (`superpowers:requesting-code-review`, with `REVIEW.md`
    as policy), before a PR leaves draft;
- **for parallel work** that doesn't touch the same files: research sweeps,
  data queries, engine runs.

Pick each subagent's model and effort for the job. A cheaper model is usually
right for mechanical work, and a strong one for judgment. Record the model
in the Cost line.

## Work in flight and the path to release

- **Limits:** at most **one** item in production build, at most **two**
  prototypes on previews, and any number of ideas and throwaway spikes.
  Finish or kill before starting another build.
- **The path:**
  1. **Idea** in `ideas.md`.
  2. **Spike,** in the container only, never pushed. Commit what it showed
     under `spikes/NN-name/`,
     numbering on from round 1 (31 onwards).
  3. **Prototype** on a `feat/exp-…` branch with a draft PR, so the owner can
     open it on a phone. Before the owner is asked to test it, the critic
     and the cold tester each answer **the "so what" check**: after using
     it, what does the learner know or can do that the page didn't already
     give them, and where can they go next? "Nothing new" or "nowhere" is a
     failure, fixed or killed before the owner sees it. (#276, killed by the
     owner 2026-12-21: "there's nowhere to go afterwards", which neither
     review had asked.) They also answer **the "did I ask for this?" check**:
     at each step, does the learner know what is about to happen, why this
     and not something else, and did they get to choose where there was a real
     choice? A step that picks for them without saying so is a failure too.
     (Practice on the Sicilian, owner 2026-12-29: `questions.md`.)
  4. **Release PR** behind a flag, opened only after the cold tester and the
     code reviewer have passed it.
  5. **Switch PR,** a one-line change to the flag's default.
- **The owner merges both PRs.** Never merge, push to `main` or force-push.
- **Vercel previews:** every push to a `feat/exp-*` branch builds a preview on
  the owner's free plan. Keep it to about two builds a night. This branch
  builds none (`overnight/**` in `vercel.json`).

## Testing in the cloud

- **The browser:** Chrome for Testing is at `/usr/bin/google-chrome`
  (`CHROME_PATH`). Point Playwright at it (`executablePath:
  process.env.CHROME_PATH`) instead of downloading a browser.
- **The learner walk:** walk a build running in the container at 375×667,
  390×844, 768 wide and 1280×800. At every step, measure:
  - Is the next button on screen, above the phone's tab bar?
  - Does Back stay on the page?
  - Does Escape work?
- **Previews:** Vercel previews are behind Vercel's login, so only the owner
  tests on them.
- **Checks:** run the ones `AGENTS.md` names. A Haiku verifier keeps the long
  output out of the lead's context.
- **Write the walk as a skill,** `skills/learner-walk/`, the first time it is
  needed again, and reuse it from then on.

## Talking to the owner

- **Everything goes in issue #249.** Each comment is short, with links to the
  files.
- **The weekly report,** on the week's last run (Saturday 01:00 UTC), one page
  at most:
  - what shipped or is release-ready;
  - what is in flight, and why;
  - what was killed, and why;
  - the roadmap (doing / next / ideas worth a look);
  - capability asks;
  - questions only the owner can answer.
- **Messages in between,** when one changes something for the owner: a
  finding worth knowing now, a decision the owner might want to reverse, an
  ask, a block. A night's progress is not a message; that belongs in the
  report.
- **Every ask has a deadline and a default** (charter). Write it as: "If
  there's no answer by <day>, I'll <action>." Pick the deadline from the next
  weekly review, normally that Monday. At the deadline, do the default and
  say so in the journal. While one thing waits, work on another; a pending
  ask never holds up a whole slot for more than a week.
- **The report is the agenda for Monday's review.** It opens with "For
  Monday": each item to test or decide, one plain sentence on what it is (no
  PR number alone), how to open it (page, `?lab=` flag), and its default.
- **End every comment** with the line `🤖 Experiment run`.
- **Only some comments come from the owner:** the charter's "Who the owner is"
  decides which.
- **GitHub from the cloud:** `gh issue` and `gh pr` are blocked, so use
  `gh api` (REST).
  - To read: `gh api repos/Freddiekinns/chess-opening-explorer/issues/249/comments`.
  - To post: `-F body=@file`. Use the capital `-F`; the lowercase `-f` sends
    the literal path.
  - **Links that end in `.png` are broken on posting** (wrapped in code, found
    2026-12-31). Link to the folder and name the file. After posting, read the
    comment back as HTML (`-H 'Accept: application/vnd.github.full+json'`,
    `.body_html`) and check its links.
  - PRs are opened with `gh api .../pulls`.

## Owning the toolkit

- **The capability check,** each week in the report: what tool, skill, agent,
  data or access would have made the week's work better? Build what you can.
  Ask the owner for the rest, saying what it would change.
- **Analytics:** `skills/analytics/SKILL.md` reads production usage from
  PostHog. Use it before betting a build on what learners do, and after a
  feature is switched on.
- **Known gaps:**
  - no Search Console data;
  - no view of the run's own usage.
- **Agents and skills you write** live on this branch, as `agents/<name>.md` and
  `skills/<name>/SKILL.md`. Write one the second time you need the same
  brief. They aren't auto-loaded, so read the file and pass its text as the
  prompt. `.claude/` on `main` is out of bounds.

## Budget and the safety net

- **The ceiling is about 8% of the week a night,** and a run can't see usage.
  The main session's growing context is most of the cost: every turn
  re-sends it. So:
  - keep the lead lean;
  - send long outputs to files and read back a summary;
  - give broad sweeps to cheaper subagents.
- **Checkpoint** at about 80 main-session calls, 500k subagent tokens or 2
  hours. Decide whether the remaining work is worth it, and write one line
  why.
- **Safety net:** stop starting new work at about **180 main-session calls**,
  1M subagent tokens or 4 hours, whichever comes first. Then write up.
- **When the owner posts a week's usage %,** the next run adjusts these
  numbers and says so.
- **No time floor,** but don't stop while the Next list holds something
  doable tonight. The journal says why the night stopped.

## Lessons carried from round 1

- **Commit each piece when it's done;** a cut-off loses little.
- **Prototype where the feature will live,** not where it's easy to build.
- **"Works" means walked like a learner,** not just "the tests pass".
- **Never load `api/data/` files whole;** read excerpts.
- **Reachability:** `lichess.org` returns 403 and `youtube.com` shows a
  captcha. Say in the journal which sites refused; never pass search
  summaries off as reading.
- **Installed packages:** name anything installed in the container in the
  journal, and never commit it.

## Where things live

| File / folder  | Holds                                                     |
| -------------- | --------------------------------------------------------- |
| `charter.md`   | Goal, roles, phases, boundaries, budget. The owner's.     |
| `operating.md` | This file                                                 |
| `brief.md`     | ≤60 lines: phase, roadmap, in flight, counters, last night |
| `ideas.md`     | Phase 2 ideas, each with status and test log              |
| `journal.md`   | One entry per run, newest first                           |
| `questions.md` | Open questions (with what happens meanwhile) and Decided  |
| `baseline.md`, `research/` | Data and research, one file per question       |
| `spikes/`      | What each throwaway spike showed                          |
| `gates/`       | `gate-c-flow.md` (phase 1 background)                     |
| `agents/`, `skills/` | Briefs and skills the team wrote for itself         |
| `round-1/`     | Round 1's state, for reference                            |
| `round-2-design.md` | Why round 2 is set up this way                       |

## Journal entry template

```
## Night N — YYYY-MM-DD — <one line: what the night found or shipped>
Tag: explore | deliver
Plan: … (and what would change my mind)
Did: … (what, how, result; links)
Killed / promoted: …
Decided: … (calls the team made that the owner may want to reverse)
Asked / told the owner: …
Next: …
Stopped because: …
Installed in the container: …
Cost: start–end UTC, main calls ~N, subagents N (~N k tokens, models), builds N
```
