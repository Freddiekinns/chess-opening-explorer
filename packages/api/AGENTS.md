# API rules

Node.js + Express. Vercel functions in `api/` are thin wrappers (18–72 lines)
that import from here, so development and production run identical business
logic.

Backend tests are Jest. `testMatch` in the root `package.json` covers
`tests/**/*.test.js` and `tools/**/tests/**/*.test.js`; `packages/*/tests/` is in
`testPathIgnorePatterns`, so a test placed inside this package will silently
never run. Put API tests in the root `tests/` directory.

**Every other backend test builds its own `express()` and mounts a router**, so
nothing but `tests/unit/server-entrypoints.test.js` ever executes `server.js` or
`api/index.js` — the files carrying the app-level middleware, the 404 handler
and the error handler. A change that stops either constructing is otherwise
invisible: 1004 tests pass and the Vercel build succeeds, because a serverless
function is only required on its first invocation. Express 5 demonstrated this
on #109, where `app.all('*')` throws under path-to-regexp 8 and every check was
green. Keep that test loading both entry points.

## Caching is mandatory

**Every new API route must declare its caching.** Either add a `Cache-Control`
entry in `vercel.json`, or set the headers in the route itself — but not both,
because config headers override function headers. `/api/explorer` owns its own
headers for this reason (see below).

Defaults:

| Route type                                   | Header                                          |
| -------------------------------------------- | ----------------------------------------------- |
| Answers read from `api/data/` (search too)   | `s-maxage=86400, stale-while-revalidate=604800` |
| Answers that change between deploys          | set in the route, as `/api/explorer` does       |
| User-specific (e.g. `/api/personal`)         | `private, no-store`                             |

Verify with `curl -I <url>` — expect `x-vercel-cache: HIT` on the second request.

A route that only reads `api/data/` cannot go stale: the files ship with the
deployment, and Vercel's CDN keys its cache on the deployment, so every deploy
starts from an empty one. The lifetimes were an hour (five minutes for search)
until 2026-11-12, which on this traffic meant the first visitor after a quiet
spell waited on a cold function — 2.8 s for the landing page's `/browse`.
`repo-invariants.test.js` holds the floor. A route that calls out, or answers
differently each time (`/random`), does not get these headers.

This matters more than it looks: crawlers index 12,000+ pages, so an uncached
route is multiplied across all of them against a Vercel Hobby tier limit of 10 GB
fast origin transfer.

## The Lichess explorer proxy

**Lichess opening explorer requires authentication** (since 2026-03).
Anonymous requests to `explorer.lichess.org` get 401 — this is Lichess-wide
DDoS defence, not an IP block or a bug (their docs still claim public access;
trust the behaviour). Live stats go through the `/api/explorer` proxy
(`packages/api/src/routes/explorer.routes.js`), which attaches
`LICHESS_EXPLORER_TOKEN`. The token allows 25 requests/min, so CDN caching is
load-bearing — never bypass the proxy or call Lichess from the client. **The
route owns its Cache-Control headers** (7d masters / 24h bands / no-store
failures): do not add an `/api/explorer` entry to `vercel.json`, because
config headers override function headers and would clobber the per-band TTLs.
The route also 403s known crawler user-agents before touching Lichess. Without
the token the route 503s and the Win Rate panel falls back to snapshot stats.

Since #204 an opening's page asks it for **Masters only**. The Lichess levels
(All and the four bands) come in the `/page/:fen` response as `bands` and
`parentBands`, read from one `api/data/position-stats/NN.json` shard by
`services/position-stats-service.js`: the same 3-month window Discover ranks
by, already in the client's `ExplorerResult` shape.

## One position for the board

`/api/openings/position/:key` answers any board, named or not: the opening if it
has one, every level's stats, and the named positions one move on. The key is
the first four FEN fields, since a board reached in another order has other move
counters. About 4 KB; a position with no stats has `bands: null`, never zeros.
The opening carries its `trail` (its first and two nearest parents, `trail_cut`
when there are more) and `shares_name`. `position-endpoint.test.js` holds both to
what `generate-seo-lookup.js` tells the middleware, because the page and the
pre-rendered HTML have to agree. All parents would add 11.6 MB of files.

A built site reads this from static files instead, along with Discover's filters
and the search slice (`packages/web/AGENTS.md`, "Static data"). The build calls
these same services, so a change to an answer's shape needs `static-data.test.ts`
to pass, and `packPosition` to carry any new field.

## Search responses are projected

Search responses are projected down to the fields a row draws by
`toSearchResult` in `openings.routes.js` — fen, name, eco, moves,
games_analyzed, name_qualifier, searchScore. `name_qualifier` is set only on
openings whose name another shares (`services/name-qualifiers.js`); the search
index and Discover items carry it too, so the client never derives it.

Twenty whole opening records was 55 KB, mostly `analysis_json` descriptions, to
draw twenty lines of name and ECO code — on every keystroke, mostly on phones.
It is now 4.4 KB. **Do not return raw service results from a search route.**

## Data

Read data from `api/data/` — it is canonical in every environment.
`packages/api/src/data/` holds only `seed.sql`; it is not a data mirror.

`api/data/play-through/` holds the play-through's test step, one puzzles and
one surprises file per level, made by `tools/play-through/` (a data run: needs
the owner's yes). `/api/openings/play-through/:fen?level=` answers one page
from them, so the client never downloads a whole level (~650 KB) for ~1 KB.
Its puzzle lists are the level's first, then the other levels' (nearest first,
harder before easier), one puzzle per solving move: the client tests on three
and offers the rest to drill on. So it reads all four puzzle files (~2.6 MB).

Two routes feed the end of a practice line (`?lab=lineend`), from the tree and
the position shards, with nothing precomputed. `/api/openings/practice-ways/:fen?side=&level=` answers up to three named lines
that go on from it, by what the level plays (15%+ of 500+ games). It never offers
the learner a popular move scoring 10+ points under the best one (4.Nxe5 in the
Blackburne-Kostić), and `sameOrder: false` marks a line whose page writes the
moves in another order. `/api/openings/lines-from?moves=` lists the named lines 3–6
plies past up to four runs of moves, for a common move the line doesn't answer;
the client checks those against `/line-bands`.

**Style tags come from `api/data/style-tags.json`, not `analysis_json`.** The
old LLM fields (`style_tags`, `complexity`, `tactical_tags`…) are still in
every ECO record and are wrong in ways that were measured (61% "Advanced",
"defensive" on 99% of openings). Read tags through
`services/style-tags-service.js`; pages receive them as `style_profile`.
`tools/style-tags/export.js` writes the file, and a position it leaves out (a
hub such as 1.e4, or a variation not yet classified) shows no tags.

`video-index.json` is 31 MB, so `video-access-service.js` parses one position's
block out of its text and reads the whole file only for a family shelf. It finds
the block by the two-space indentation the file is written with; written any
other way it still works, by parsing all of it. `tests/unit/cold-start.test.js`
fails if that happens.

## Coverage

`npm run test:coverage` counts every file under `packages/api/` except the
server bootstrap, config, the test helper, `download-eco.js` and the thin Vercel
adapters in `api/`. Don't add a live service to that list to get green: until
#166, eleven were excluded so a 90% gate could pass on 847 of 2,108 lines.

The `coverageThreshold` in `package.json` is a ratchet, not a target: set a
little under the measured figures (2026-10-18, after #182: lines 82,
statements 81, functions 84, branches 73). Raise it as coverage rises; never
lower it to get green. It is the only place the floor is set — `coverage.yml`
relies on Jest failing the run. The frontend works the same way
(`packages/web/AGENTS.md`, "Coverage").
