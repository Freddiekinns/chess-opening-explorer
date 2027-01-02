# Content review

Every opening page's description and plans were written by an LLM, and the
researched style briefs found wrong claims in a third of the pages they audited.
Rather than audit all 12,377 pages, this reviews the pages people actually
visit, 50 at a time, and records each review so nothing is done twice (#208).

## Files

| File                                                          | What it is                                                         |
| ------------------------------------------------------------- | ------------------------------------------------------------------ |
| `data/content-review/ledger.json`                             | One entry per reviewed FEN: `reviewedAt`, `verdict`, `contentHash` |
| `data/content-review/views/<date>.json`                       | An export of `/opening/…` page views, the queue's input            |
| `data/content-review/batches/<date>.json`                     | The ranked pages picked for a review, with each page's verdict     |
| `tools/content-review/ledger.js`                              | Hashing, the due rule, ranking, the move check                     |
| `export-views.js`, `queue.js`, `sheet.js`, `record.js` (here) | The steps below                                                    |
| `sourced-queue.js` (here)                                     | The queue for the sourced pass                                     |

A page is **due** when it has no ledger entry, when its description or plans
changed after the review (`contentHash` no longer matches), or when the review
is 12 months old. The verdicts are `ok`, `fixed` and `needs-research`; the last
two need notes saying what was wrong or what is still unknown.

The ledger was seeded with the 105 root pages the researched style briefs
audited claim by claim, dated 2026-10-11, when #171 fixed the 43 wrong claims on
32 of them.

## Running a batch

Monthly, or whenever enough new pages have been visited.

1. **Export the views.**
   `node tools/content-review/export-views.js [--since 2026-09-24]` runs the
   query below through PostHog's API and writes
   `data/content-review/views/<today>.json`. It needs `POSTHOG_PERSONAL_API_KEY`
   in `.env`: a personal API key with only Query: Read, scoped to project
   283180, never committed and never set on Vercel. In a worktree it reads the
   main checkout's `.env`.

   Without the key, query it in the signed-in browser on eu.posthog.com by
   POSTing HogQL to `/api/projects/@current/query/` with the `posthog_csrftoken`
   cookie as `X-CSRFToken`, adding `limit 10000` (HogQL returns 100 rows
   otherwise):

   ```sql
   select properties.$pathname as p, count() as views, count(distinct person_id) as people
   from events
   where event = '$pageview' and properties.$pathname like '/opening/%'
     and properties.$host = 'openingbook.xyz'
     and not (startsWith(toString(properties.$device_id), 'c21e0f5c')
           or startsWith(toString(properties.$device_id), 'a51c7e4c'))
     and timestamp >= toDateTime('<since>')
   group by p order by views desc
   ```

   Raw HogQL ignores the test-account filter, hence the two device IDs. Save the
   rows as `data/content-review/views/<today>.json`:
   `{ "source", "since", "until", "pages": [{ "path", "views", "people" }] }`.
   Once the #188 monthly report lists the opening pages viewed, use that
   instead.

2. **Build the batch.**
   `node tools/content-review/queue.js --views data/content-review/views/<today>.json --write`
   ranks due pages by distinct people, then views, takes the top 50 and writes
   the batch file. Paths that match no ECO record are listed and skipped: they
   are positions reached by transposition, or old link shapes, with no text to
   review. Positions are matched on board, side, castling and en passant, so
   links with other move counters still count.

3. **Review each page.**
   `node tools/content-review/sheet.js <batch> --from 1 --to 8` prints the
   board, the text, the move sequences that fail to replay, and the style
   brief's overview where one exists. Check that:
   - every move sequence in the text replays legally (the sheet does this; a
     sequence numbered past the end of the opening's moves is flagged for a
     check by hand, and is usually a sentence that continues an earlier one);
   - the text is about this variation, not a neighbour, and agrees with the
     moves;
   - piece-and-square claims hold on the board: which bishop is light- or
     dark-squared, which files are open, whether a pawn the text names exists;
   - the plans agree with the style brief where there is one.

   The first batch's errors were nearly all of the third kind (Bf4 and Bb2
   called light-squared, a g7-bishop pressing a d4-pawn that isn't there, Nf3
   suggested after 1.f3), plus three pages that misread the whole position: a
   line where Black hangs the queen described as Black seizing the initiative, a
   queen sacrifice described as a queen trade, and a mating trap described as if
   the victim were winning.

4. **Fix and record.** Edit the wrong field in `api/data/eco/` as a narrow,
   one-line change, in British English, written as `copy-style.md` describes.
   Set each page's `verdict` and `notes` in the batch file, then run
   `node tools/content-review/record.js <batch>`. It hashes the text as it
   stands, so run it after the fixes. Pages left with a null verdict stay due.

5. **Commit the batch in one commit**: the views export, the batch file, the
   ledger and the ECO fixes together, with the owner approving the fixes first.

## Sourced pass

The passes above check the text against the board and the reviewer's own
knowledge. The sourced pass (#259) checks each substantive claim against a
reference, for the 200 most-played positions first:

    node tools/content-review/sourced-queue.js --batch 20 --write data/content-review/batches/sourced-<date>.json

Review, fix and record it as any other batch. Put the source URLs in each page's
`notes`, on `ok` pages too. The batch carries `"pass": "sourced"`, which
`record.js` copies to the ledger; an entry with no `pass` had the memory pass. A
page leaves the queue once sourced, and returns if its text changes or the
review goes stale. `--top` is the scope, so finished pages are not replaced by
rarer ones.

Start from the style brief, which is already sourced. Fetch articles in one
request (`prop=revisions` takes up to 50 titles joined by `|`): Wikimedia's API
answers 429 to a run of single requests. The first batch's errors were mostly
plans true of one variation and given for the whole opening (a minority attack
in "many lines" of the Queen's Gambit).

## Plan reference check

The plans diagram (#228) draws the moves, routes, squares and pieces a plan
names, but only those that pass a check against the position: a move some piece
can make now, or once the plan's earlier moves (or one unstated quiet move) are
made. Everything else shows as plain text. `plan-check.js` runs the page's own
parser over every opening and lists what fails, so the plans can be fixed:

    node tools/content-review/plan-check.js [--views data/content-review/views/<date>.json]

It writes `data/content-review/plan-check-report.json` (every flagged page,
plan, reference and reason, most viewed first when a views file is given) and
`plan-check-summary.md` (the counts and the top 30 pages). It takes about four
minutes. The summary is a tracked file, so a run made only to look leaves a
diff: restore it before committing.

The parser is `packages/web/src/lib/planReferences.ts`, imported through Node's
type stripping (Node 24), so the report and the page can't disagree. Keep that
file to `chess.js` and erasable TypeScript. Its tests are
`packages/web/src/lib/__tests__/planReferences.test.ts`.

What it reads, beyond SAN moves, routes, squares and named pieces:

- **Fianchettos** ("fianchetto the king's bishop"), including one already begun,
  drawn as the pawn move and the bishop's.
- **Castling in words** ("castle quickly", "long castling", "once Black
  castles"). The side comes from the words before it, else the plan's side; the
  wing from king/short or queen/long, else the only one possible. It stays text
  where castling is denied ("so Black can't castle", "before White can castle"),
  for "castling rights", "opposite-side castling", and where SAN `O-O` follows
  in the same clause. The castle is kept off the plan's running board, so later
  moves are checked as if it hadn't happened: putting it on made three
  references wrongly invalid (a pin the prose skips).
- **A rook named by its file** ("the f-rook"): on the board now, or after the
  plan's earlier moves, shown with them as lead-ins ("after O-O").
- **A route in words** ("the knight from f6 to d7 and then to b6 or c5"),
  checked as its notation (`Nf6-d7-b6`) would be, for a piece of the named kind
  on the first square; a closing "or" is a second last step. It stays text when
  the words go on "via" a square they don't name, since the direct arrow would
  be wrong even where it is legal.
- **Lead-ins.** A move needing earlier moves is drawn after them; a numbered
  line lists every move, so none is guessed between them, and a lead-in is shown
  only when that particular move is needed.

A word the parser can't place returns nothing and stays plain text; only a
reference it can place and that fails the position counts as invalid. The
overnight routine compares its count against the baseline (50 references on 42
pages, 2026-12-02), so a parser change that turns unreadable words into failures
shows up there as new work. Compare the report before and after any parser
change: castling and the file rook added 1,814 links and none failed; routes in
words added 178 and none failed.

Reasons worth knowing: "ambiguous" is a notation slip (`Ne7` when two knights
can go there; write `Nge7`). "No piece can play" covers both plans written for
another position and plans that skip several preparatory moves.

## Overnight routine

Two cloud routines ("Opening Book plan fixes", Sunday and Monday) run hourly
from Sunday 19:00 to Monday 13:00 UTC and review pages in batches of ten,
plan-check failures first, then every page the ledger says is due. They push
only to `overnight/233-plan-references`, which is never force-pushed, and keep
one draft pull request from it into `main` up to date. Vercel previews are off
for `overnight/**` in `vercel.json`.

Each run starts by merging `origin/main` into that branch and stops on any
conflict. So:

- **Merge the routine's pull request with a merge commit, never squash or
  rebase.** A squash puts the same edits on `main` under new SHAs, and the next
  run's merge conflicts on every page it has edited since. A conflicting run
  does nothing for the rest of the window.
- **Land changes to ECO text or `ledger.json` outside a window** (Sunday 18:30
  to Monday 13:30 UTC). Anything else can merge at any time; a run picks it up
  at its next start.
- **A fix pushed to the branch by hand** carries `[check-in]` in its message, or
  the routine reads it as a run in progress and waits 40 minutes.
- A data change on `main` that touches the same pages (the monthly batch above
  edits ECO text and `ledger.json`) conflicts with the routine's branch. Merge
  the routine's pull request first, then bring the other branch up to date.

## History

| Batch      | Views since | Pages | Fixed | Notes                                    |
| ---------- | ----------- | ----- | ----- | ---------------------------------------- |
| 2026-11-01 | 2026-09-24  | 50    | 17    | 142 paths, 132 pages; 76 still due       |
| 2026-11-02 | 2026-09-24  | 50    | 18    | 147 paths, 137 pages; 31 still due       |
| 2026-12-02 | 2026-09-24  | 50    | 18    | 318 paths; 99 still due                  |
| 2026-12-22 | sourced     | 20    | 7     | Top 20 by games; 180 of the top 200 left |
| 2026-12-22 | sourced     | 40    | 14    | Next 40 by games; 140 left               |
| 2027-01-02 | 2026-09-24  | 1     | 1     | 438 paths; only page due, 0 still due    |
