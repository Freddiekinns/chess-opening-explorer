# Gate C plan: the play-through as production code

Night 13 (2026-12-02). Written while question 9 ("is Revision 2 good enough to
plan Gate C?") waits, so the plan is ready the day the owner says yes. Nothing
here is built for production until then (charter). Estimated from the code on PR
#252 (`feat/exp-play-through`, d74bf086), not from memory.

## What #252 is today, and what is wrong with it for production

| Piece                      | On #252                                                           | Problem for production                                                                                          |
| -------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `PlayThrough.tsx`          | 946 lines, 16 component tests, CSS Module, no hex                 | One file does four stages; fine for a prototype, hard to review                                                 |
| Data                       | 8 files in `packages/web/public/lab/`, 0.8–0.97 MB each (puzzles) | **Each session downloads ~165 KB gzipped to use ~1 KB** (median page's puzzles: 861 bytes). Phones, every visit |
| `/api/openings/line-bands` | 31-line route, own Cache-Control, unit-tested                     | Fine; keep it                                                                                                   |
| Flag                       | `?lab=playthrough`, or any `*.vercel.app` host                    | Fine; production keeps the query flag until the switch PR                                                       |
| Generators                 | ~15 scripts across `spikes/11–17` on the state branch             | Not in the repo; nobody could rebuild the files                                                                 |
| Analytics                  | `practice_complete` / `practice_abandon` gain `stage`             | Same event names, so the funnel stays comparable                                                                |

## The data shape: one small answer per page, not a megabyte per level

Move the eight files to `api/data/play-through/<level>/NN.json`, sharded by the
same djb2 hash the position-stats shards use (`shardFor` in
`position-stats-service.js`), and serve one page's puzzles and surprises from
one route: `GET /api/openings/play-through/:fen?level=1400`, ~1–2 KB, with the
`s-maxage=86400, stale-while-revalidate=604800` header `packages/api/AGENTS.md`
prescribes for answers read from `api/data/`. This is the pattern the detail
page already uses for the stats; it removes the 165 KB download; and it keeps
the files out of `public/`, where a crawler can fetch them.

Rejected: per-family static files (night 12's idea): 30+ families, still ~30 KB
per session, and a family map to keep in step with `family-overrides.json`.

**Risk to check first in PR 1's preview:** that Vercel bundles a new `api/data/`
directory read through `pathResolver.getDataPath` the way it bundles
`position-stats/`. If it does not, the fix is in `vercel.json`, which is out of
bounds: that would come to the owner as a question, not a commit.

## Three PRs, each behind the flag until the last

1. **Data and route** (~250 lines of code, ~3.6 MB of data in 4 × 64 shards).
   `tools/play-through/`: the generators moved from the spikes, one script per
   output (puzzles per level, surprises per level, the engine check), and a
   README naming the inputs (the Lichess puzzle and game files, CC0, from
   Hugging Face; Stockfish 16 in the run's container), the outputs, the run time
   (~40 minutes with the engine) and the reproducibility caveat (Stockfish on 4
   threads disagrees with itself on borderline moves; spike 16). The route and
   its Jest test in `tests/`, with `repo-invariants.test.js`' cache floor.
   Running the generators again is a data pipeline run, so the PR commits the
   files the spikes already made and the README says so.
2. **The component** (~1,000 lines moved, split into the four stages, the 16
   tests kept and the stage split tested). Reads the new route instead of
   `/lab/*.json`; `public/lab/` deleted. Still behind `?lab=playthrough` on
   production and open on previews. `npm run test:e2e` unchanged, because
   nothing on the page calls the route with the flag off.
3. **The switch** (~30 lines). Practice opens the play-through on production;
   the old practice stays as a "Just play the moves" link inside it. This is the
   Gate C decision itself: the owner tests the preview and merges or not.

Each PR: `test:all`, `build`, `build:vercel` through the verifier, an
independent code review against `REVIEW.md`, and a 390 px walk with screenshots
on the preview before it leaves draft.

## What the owner decides, and when

- **Now (question 9):** is Revision 2 good enough to start PR 1?
- **At PR 1:** a new `api/data/play-through/` directory is data the content
  routines do not own; confirm that is fine (the charter forbids only the ECO
  files and `data/content-review/`).
- **At PR 3:** the switch, by merging.

## Still uncertain

- Whether 13 Practice presses a month is enough traffic to learn anything from
  the switch. The plan does not answer that; idea 33 (search) and the tree (35)
  are where more people could come from.
- Whether the owner wants surprises and puzzles both, or one of them, before PR
  2 splits the stages.
