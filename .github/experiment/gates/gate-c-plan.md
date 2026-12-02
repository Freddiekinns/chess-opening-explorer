# Gate C plan: the play-through as production code

Night 13 (2026-12-02). Written while question 9 ("is Revision 2 good enough to
plan Gate C?") waits, so the work can start the day the owner says yes. Nothing
here is built for production until then (charter). Estimated from the code on PR
#252 (`feat/exp-play-through`, d74bf086), then checked by an independent critic,
who corrected six figures and the shape of the plan (below).

**Two working nights are left** (charter: 15 nights; this is 13). So the plan is
**one** production-ready PR, not three. Anything else is a follow-up after the
experiment.

## What #252 is today

| Piece                      | On #252                                                  | For production                          |
| -------------------------- | -------------------------------------------------------- | --------------------------------------- |
| `PlayThrough.tsx`          | 946 lines, 16 component tests, CSS Module, no hex        | Kept whole; splitting it is a follow-up |
| Puzzles                    | 4 files in `packages/web/public/lab/`, 0.81–0.97 MB each | Moved behind a route (below)            |
| Surprises                  | 4 files, 110–152 KB each                                 | Same                                    |
| `/api/openings/line-bands` | 31-line route, own Cache-Control, unit-tested            | Kept                                    |
| Flag                       | `?lab=playthrough`, or any `*.vercel.app` host           | Kept: production needs the query flag   |
| Generators                 | ~15 scripts across `spikes/11–17` on the state branch    | `tools/play-through/` with a README     |

**Coverage, said plainly:** puzzles exist for 836–844 pages per level and
surprises for 256–342 (279 at Intermediate), out of 12,377. **About 7% of pages
get the full session; the rest get Watch and the memory drill only.** The drill
alone is what the owner called "the memorisation is good", so that is a real
session, but it is not the one in the screenshots.

## The data shape

Today a play-through session downloads a whole level's puzzle file to use one
page's ~1 KB of it: 168 KB gzipped, about 107 KB as Vercel's brotli. That is per
session, not per visit (13 people a month press Practice), so it is waste, not
an emergency. The fix is still cheap: move the eight files to
`api/data/play-through/` (one puzzles and one surprises file per level, ~4.15 MB
in all) and answer one page from one route,
`GET /api/openings/play-through/:fen?level=1400`, reading each file whole and
keeping it in memory, as small as 840 keys allows. The route sets
`s-maxage=86400, stale-while-revalidate=604800` itself, as
`packages/api/AGENTS.md` prescribes for answers read from `api/data/`; no
`vercel.json` entry. The files leave `public/`.

**Bundling, checked:** the critic traced `api/openings.js` with `@vercel/nft`
(installed in its scratch area only): it ships the whole `api/data` directory
through `path-resolver.js`, so a new subdirectory ships too and `vercel.json`
needs no change.

## The one PR

`feat/exp-play-through-prod` from `main`, draft until reviewed:

1. `tools/play-through/`: the generators from the spikes, one per output
   (puzzles per level, surprises per level, the engine check), and a README
   naming the inputs (Lichess puzzle and game files, CC0, from Hugging Face;
   Stockfish 16), run time (~40 minutes with the engine) and the reproducibility
   caveat (4-thread Stockfish disagrees with itself on borderline moves, spike
   16). The PR commits the files the spikes already made; **running the
   generators again is a data run, and needs the owner's yes.**
2. `api/data/play-through/` and the route, with a Jest test in `tests/` and the
   cache floor in `repo-invariants.test.js`.
3. `PlayThrough.tsx` reading the route instead of `/lab/*.json`; `public/lab/`
   deleted; Practice opens it **only behind the flag**.
4. Analytics: `practice_complete` would mean "finished all stages" instead of
   "played the line once", so the play-through sends its own
   `playthrough_complete` / `playthrough_abandon` (`{ stage }`), and the old
   events keep their meaning.

Checks before it leaves draft: `test:all`, `build`, `build:vercel` (verifier),
an independent review against `REVIEW.md`, and a 390 px walk with screenshots on
the preview.

**The switch** (Practice opens the play-through on openingbook.xyz) is a
one-line follow-up the owner merges or not. That is Gate C itself.

## What the owner decides

- **Now (question 9):** is Revision 2 good enough to build as this one PR?
- **At the PR:** a new `api/data/play-through/` directory, which the content
  routines don't own (the charter forbids only the ECO files and
  `data/content-review/`).
- **Later:** the switch, by merging.

## Still uncertain

- Whether 13 Practice presses a month can show anything after the switch. The
  owner's own phone test is the real judge (`baseline.md`).
- Whether surprises and puzzles, at 7% of pages, are worth their weight, or
  whether the drill alone ships first.
