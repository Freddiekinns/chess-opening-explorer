# Memory Bank Archive

Historical session summaries, frozen on 2026-12-22 — add nothing here. The two
logs that fed it, `activeContext.md` and `progress.md`, were retired that day;
their last text is in git
(`git show 005523867:.github/memory-bank/progress.md`). Later work is recorded
in its pull request.

---

## #235 merge notes — activeContext text retired 2026-12-08

land the plans work on `main` (#235, merged 2026-12-04)

#235 merged with a merge commit so `overnight/233-plan-references` keeps merging
`origin/main` cleanly. Merge the routine's draft PR with a merge commit too,
never squash: `tools/content-review/README.md` → Overnight routine. Monthly
review #262 conflicts with 228 in four ECO files and `ledger.json`: redo it on
`main`. Left for issues from the pre-merge review: tag → plan link, faint
arrows, out-of-turn drawing. Detail: `archive.md` (2026-12-03, 12-04).

## Plans diagram and plan references — activeContext text retired 2026-12-04 (#230, #228)

- **Parser** `lib/planReferences.ts`, shared with `plan-check.js` (Node type
  stripping, erasable TS only). Unreadable words stay text, never `invalid`.
  Plan-check baseline 50 invalid on 42 pages; Phase 1 of #233 finished
  2026-11-30 (0 after skips). Runbook: `tools/content-review/README.md`.
- **Desktop**: 400px sticky diagram; each side's plans in a card titled like
  Master games, without a plan count (owner, 2026-12-03); the caption keeps room
  for three lines, so nothing shifts.
- **Mobile**: one 240px board above the plans, sticky under the top bar on
  screens 600px+ tall; a tap redraws it, focus stops below it.
- **Explorer**: "In White's plan" tags on the phone's Next moves only (owner
  took them off desktop 2026-12-03); alternatives closed behind a disclosure,
  rows kept in the DOM.

Running `plan-check` or `build:vercel` locally rewrites tracked files
(`plan-check-summary.md`, sitemaps, `family-coverage-report.json`); restore them
before committing. Detail: `archive.md` (2026-12-02).

## Plans merge preparation — review and routine-safe landing (2026-12-03)

Code review of the plans diff (high effort): no blocking bugs; five nits, four
fixed (shared labels into `lib/openingBook.ts`, hover timer cleared on a new
position, token order, this file), one not needed (no page has duplicate plan
text, so `${raw}#${i}` ids can't collide). Impeccable critique, dual-agent,
25/36: fixed the double instruction (desktop hint beside the heading, phone
caption "Tap an underlined move or square…"), a ring on the pinned reference
while another is previewed, word references ("Castle", "f7-pawn") in the body
font, Clear 44px tall on phones. Not fixed here, because each changes the parser
the routine edits or is a feature: making the "In … plan" tag jump to its plan,
darker arrows on light squares, drawing a move that waits for the other side's
move (Two Knights `...d5` before `Ng5`), a legend for faint arrows and rings,
caption colour naming for routes ("Pawn from d2 to d4").

Merge strategy: merge #235 into `main` with a merge commit outside the routine
window, delete `feat/228` and `feat/230`, point both routine prompts at `main`.
The routine's lock and branch stay as they are.

---

## Plans diagram and plan references, review round — detail (2026-12-02)

#235 brought up to date with `main` (merge d89314633), then reviewed and fixed
on the owner's feedback:

- **Mobile board jump**: the board used to open under the tapped plan and close
  under the last one. Now one 240px board above the plans, sticky under the top
  bar only when the screen is 600px+ tall (a phone on its side would be all
  board), caption reserving three lines, `scroll-margin-top: 400px` so keyboard
  focus stops below it.
- **Fianchetto**, including one already begun, links as pawn plus bishop.
- **Lead-ins**: a move needing earlier moves shows them faintly first; no
  lead-in when either of two moves would do; a numbered line lists every move,
  so none is guessed between them (also removed a duplicate search, perf).
- **Castling in words** and **"the f-rook"** (Scotch Gambit: "castle quickly,
  use the f-rook against f7"). Side from "White/Black (often…) castles", else
  the plan's side; stays text when denied ("can't", "before Black can",
  "prevent"), for "rights", "opposite-side", or when SAN castling follows in the
  clause. Kept off the running board: putting it on made three references
  invalid (a Qb6 pin of f2 after O-O the prose skips; "castles long" then
  "0-0"). +1,814 links, 0 lost, 0 newly invalid; baseline stays 50 on 42 pages.
- **Desktop height**: the caption reserves room for the longest one on any page
  (76 characters, two lines plus the position line), so Learning resources no
  longer jumps on hover or pick. e2e compares heights with `toBeCloseTo` (layout
  gives 470.5 and 470.49997 for the same box).
- **Groups**: White/Black/Both had looked identical in grey. Now a 2px rule and
  8px swatch in `--color-result-white/black/draw`, labels and text in
  `--color-text-primary`.

Measured: page performance unchanged against `main` within noise. Verified:
`test:all` 1,277, `build`, `build:vercel`, e2e 8/8 (`--workers=1`).

---

## Video matching — recall, levels, creators — full activeContext text (2026-11-11)

Branch `feat/video-matching-recall`. The owner lifted the video pause on
2026-11-11 after a measured review. Rematched 2026-11-11, Jev filter included.

- **Recall.** A page's family comes from its ECO code and the title's from
  `opening-families.js`, with a prefix path for families that have no detector
  ("Bishop's Opening: …"), umlauts folded ("Saemisch") and a keyword that is the
  page's own opening no longer read as a sibling. Pages with videos: 8,421 →
  11,398 of 12,377 (68% → 92.1%); "QGD:" 27 → 532 of 532. Top-200 184/200.
- **Level.** Each video is an overview or a variation video (`videos.level`,
  `level` in the index). Root pages demote variation videos and lift
  introductions (not played games); variation pages drop lectures on other
  lines; the family shelf ranks overviews first. Root pages led by an
  introduction: 22 → 256.
- **Creators.** "Learn", "Introduction", "10-Minute" count as educational, views
  add 0–20, Finegold's tier resolves by handle, a creator's third video on a
  page takes -20. Pages with 3+ of their four visible videos from one channel:
  35.6% → 7.6%. Gotham's primers sit #1–#5 on their root pages.
- **Jev** was asked about the 42,741 new pairs ($0.23) and removed 12,332,
  mostly family overviews on lines they do not cover. Top-200 fell 188 → 184:
  the four emptied pages held another opening's overview.
- Contamination 1 pair, ties 0. "#1 names the variation" 52.9% → 55.9%.

Open: `video-index.json` is 31 MB (was 24), after capping family-level videos at
six per variation page. Not done: Jev's run-2 families, a judged baseline.

---

## #205 rank by your level, and #208 content review — full activeContext text (2026-11-01)

### #205, rank by your level (merged #216; #219 open)

Plan: `docs/superpowers/plans/2026-10-29-level-ranking.md`, Phase 3, on
`feat/your-level`. `hooks/useMyLevel.ts` is the saved band, live across
components and tabs; its setter tracks `band_select` with a surface. Discover
gets a "Your level" facet (first, divided off, outside Clear filters and the
URL) and "Popular with intermediate players". Search takes `?band=` on both
halves (`searchService.gamesFor`, `NameIndex.search(q, gamesOf)`, a slice per
band) with a "Ranked for intermediate players · Change" line on all three
surfaces. Saved Masters ranks as All. Owner's call (2026-11-01, reversing
ranges-only): levels are named Beginner/Intermediate/Advanced/Expert everywhere,
the Lichess range beside the name in the menu (heading "Lichess rating") and in
the note by the count, so chess.com players pick by name. The words name players
only: the Difficulty facet is retired (#206), `?level=` is ignored. Not built:
setting the level from Analyse (#205 step 2), the rating input, the rest of #206
(Theory: Light/Moderate/Heavy; scores well at your level). Stacked on it,
`feat/level-words-search`: a level word in a query ranks by that band instead of
filtering on the LLM tag ("openings for beginners" = Discover's list). Next:
review `data/popularity-2026-10` when October lands, then Task 3c.

### #208, progressive content review

Pages now have a review record: `data/content-review/ledger.json`, keyed by FEN,
with the date, a verdict and a hash of the description and plans. A page is due
again when its text changes or after 12 months. Seeded with the 105
brief-audited roots (2026-10-11). Batch 2026-11-01: PostHog views since
2026-09-24 (142 paths, 132 pages), top 50 by people reviewed, 17 fixed in
`api/data/eco/` (mostly bishop colours and pieces that aren't there; three
misread positions). 76 visited pages still due. Runbook:
`tools/content-review/README.md`. #208 stays open; #188 should export the
viewed-pages list so step 1 stops needing Chrome.

## #187 — clean up unused Claude skills and agents — full activeContext text (2026-10-21)

Transcripts from 11 Jul to 20 Oct showed `scout`, `implementer` and `/docs-sync`
never chosen, so they are deleted. `course-discovery` and `popularity-stats`
never loaded because nothing touched their pipelines; their unique content
(rematch staleness, the shipped stats' provenance) moved into
`tools/*/README.md`. `CLAUDE.md` now routes `test:all` and builds to `verifier`
(the main session had run them inline ~25 times to its 3), and `AGENTS.md` gates
new skills on the third repeat. Untracked `.agents/` and `.codex/` copies of the
skills (16 Sep) had drifted; not tracked, left alone.

`.claude/settings.json` disables the vercel and ralph-loop plugins here: none
loaded once. Re-enable vercel if its MCP is wanted (#188).

## Route tests for the live `/api/openings` handlers — full activeContext text (2026-10-18, #182)

`tests/unit/openings-routes.test.js` drives `/search-index`, `/fen/:fen/tree`,
`/fen/:fen/tree/children`, `/random` and `/semantic-search` through supertest on
a five-opening fixture: status codes (404 for an unknown FEN or a non-FEN
string, 400 for a query under two characters), the fields the client reads, the
`?limit` and `?fields=lookup` index variants, and the semantic-search limit cap
(50) and offset floor. None sets Cache-Control — `vercel.json` owns those
headers. Every `openings.routes.js` handler now has a route test. Gate
77/76/80/68 → 81/80/83/72 (measured 82/81/84/73).

Review fix, test first: `/search-index` 400s a `?limit` that is not a positive
whole number (`-5` had returned all but five openings), and builds the index
once and slices it per request — the cache had been keyed on the raw `?limit`
string, one copy per value, never evicted, on one shared TTL clock.

Open: a FEN param containing a literal `%` is decoded twice (Express, then the
route's `decodeURIComponent`), so `/fen/100%25/tree` 500s instead of 404ing; not
pinned, since a test would freeze the bug.

---

## Delete the uncalled API endpoints — full activeContext text (2026-10-18, #181)

Gone, on the agreed bar (nothing in the codebase calls it; checked every file
type, runtime-built URLs, sitemaps and the pre-render): thirteen `/api/openings`
handlers (the issue's nine, plus `/search`, `/fen/:fen`, `/fen/:fen/related`,
`/popular-by-eco`), and the whole `/api/stats` and `/api/courses` functions —
the detail page gets both through `/page/:fen`. Six Vercel functions remain.
Also gone: their `vercel.json` rules (`/fen/(.*)` stays for `/tree`), the
service functions left with no caller, `scripts/optimize-for-vercel.js` (its
output was never read), `StatisticsShowcase` and the "Site Statistics" journey.
Tests of live logic were ported, not dropped: video fallback and the opening
record hit `/page/:fen`, the projection test hits `/semantic-search`, and the
stats loading paths test `popularity-stats-service` directly. Gate 72/72/76/62 →
77/76/80/68 (lines/statements/functions/branches).

## Mobile card board inset — full activeContext text (2026-10-18, #183)

Shipped in #186. Below 769px the mini board sits 12px in from the top and left,
rounded on all four corners and top-aligned; under 360px it shrinks to 72px with
an 8px inset so the nowrap W/D/L labels fit. `landing-mobile-layout.spec.ts`
pins both. Not done: the card's CSS Module move and the unused
`variant="list-item"` branch.

## Analytics read-out, gap events, soft 404s — full activeContext text (2026-10-11, #179)

Shipped in #179. A read of PostHog, Vercel and Search Console (baseline:
`archive.md`) added `search_start`, `search_no_results`, `video_gallery_view`
and `opening_nav`. `lib/prerender.ts` keeps the middleware's pre-render on
screen until the aggregate fetch lands, which fixes 86 soft 404s; revalidate in
Search Console. **Revisit late Nov 2026** with six weeks of the new events.
Search ranking and the video pipeline are paused until then.

## Style tags tail waves 5–12, gambit search — full activeContext text (2026-10-12, #179)

The tail is finished: 568 more tagged (tail-38 to tail-66), 1,411 variations,
11,863 positions, every variation outside the 14 hubs; 0 unresolved. A wave cost
~20–40% of a 5-hour window; the judge ran inline, matched to exported
precedents. If Jev's save hits a Windows file lock, re-run
`jev-classify.js --new`. Briefs from waves 11–12 carry thin evidence notes on
the rarest gambits; rerun one if its page draws traffic.

Gambit search: "gambit"/"gambits" and Discover's Gambit filter now also take
openings _named_ gambits (`STYLE_NAMES`, `name_pattern`), so the Queen's Gambit
and "Gambit Declined" lines stay findable though tagged none; 982 → 1,921. Open:
QGD sub-lines crowd the top of that list; B54's ECO name.

Naming review (2026-10-13): labels kept as they are. A page hides Offbeat beside
Dubious (440/441 overlap) and Lead in development on a gambit (338/402); data
and search unchanged. Parked: plans don't say which side benefits (French
Advance shows White's "Space advantage" to Black players).

## Analytics baseline — PostHog, Vercel, Search Console (2026-10-11)

PostHog live since 2026-09-24. Vercel 30d: 102 visitors, 220 views, 69% bounce.
PostHog: ~69 real people, 85 sessions, 62 single-page; 66 of 69 came once.
Google lands visitors on obscure named lines (O'Neill, Papa-Ticulat, Linder,
Wikstrom); of 31 Google-to-detail sessions 7 went further, 7 used level tabs, 4
practised, 2 searched. In-site search: 7 sessions, 13 picks, 11 at the top
result. `video_click`: no real user, though most landing pages have videos.
Search Console weekly: July ~1,000 impressions / 10–17 clicks; crash w/c 3 Aug;
flat to 21 Sep; since then ~500 / ~14 (CTR ~2.7%, position ~7.6). 7.31k indexed.
Soft 404 validation started 22/09, failed 05/10, 86 pages, crawled after #142.
Functions ran ~50% cold starts at this traffic.

## Style tags tail — full activeContext text (2026-10-11, #174)

Branch `style/tail-wave-1` (#174), stacked on #173. The tail plan is in
`archive.md` ("Style tags tail — plan"); each wave is 4 Sonnet agents × 20
unsourced briefs, then `jev-classify.js --new`, `collect-unsourced.js`,
`validate.js`, an Opus judge over what it lists, and `export.js`.

- **Done:** tail-24 to tail-37 (280 variations); `style-tags.json` now covers
  843 variations, 11,036 positions. 0 unresolved.
- **Left:** tail-38 to tail-66, 568 variations. 80 briefs cost 44% of a 5-hour
  window and 40 cost 30% (2026-10-11), so one 80-brief wave per window.
- **Read tags from the variation's own pages.** Semi-Slav Accepted was tagged
  Sharp/Advanced from the 6.e4 Botvinnik, but the Botvinnik is its own
  variation; this one's pages are the 6.a4 lines. `UNSOURCED.md` now says so.
- **Never let the judge call `/api/explorer`** — the shared Lichess token (25 a
  minute). Wave 1's judge did; later prompts forbid it.

Open, for the owner:

- **Gambit definition.** The wave-1 judge proposed that material the giver can
  win back at will (e.g. ...Qxe5+) is not a gambit unless the main line declines
  to recapture. The taxonomy is unchanged.
- **B54** is still named "Dragon Variation, Accelerated Dragon" in the ECO data.

## Search intent-parser misreads — full activeContext text (2026-10-10, #173)

Branch `fix/search-intent-misreads`, stacked on #172 (itself on #171). The four
queries noted with the style tags, each with its own cause, plus one found on
the way; failing tests committed first (`search-intent-misreads.test.js`).

- **"solid response to e4"** gave nothing: `RESPONSE_TO` had to start with
  "response", so the modifier pattern took "response to e4" as a name. And
  `filterByResponseToMoves` kept the opposite of replies — lines merely
  _containing_ e4 and _not_ starting 1.e4 (1.d4 d5 2.e4).
- **"solid e4 openings"** was the same modifier misread; style-plus-move now
  runs first. Its ordering then exposed `Math.min(1, score)` in
  `scoreSemanticResults`, which tied every style-plus-move result.
- **"… for white"** kept nearly everything (`^1\.` and "two moves"). Side is now
  the mover of the shallowest ply carrying the line's "Family: first variation"
  name, normalised so "Defence" rows join their line. Alternative-name rows
  ("Pirc: 2.Nf3") still start their own line — a corpus naming limit.
- **"advanced sicilian defence"** dropped the name; it now narrows by it
  (spelling-normalised), ignoring a name that matches nothing. Style words come
  from `STYLE_AXES` only — "defense" was being used as a style.

Also removed `/api/openings/search-by-category` and `/search-categories` with
`searchByCategory`/`getCategories`: no caller, and they read the old LLM tags.
`STYLE_CATEGORIES` stays — `filterByCategory` and multi-pass filtering use it.

## E2E specs green and in CI — full activeContext text (2026-10-10, #172)

Branch `test/e2e-green`, stacked on #171. All 9 Playwright specs failed on
`main` — the first eight on stale selectors and mocks, and locally on a missing
Chromium. Fixes, specs only (no app code changed): `mockApi.ts` answers
`/api/openings/browse` (honouring `level` and `family`) and serves studies in
schema v2 (`study_title`, `chapters_matched`, `match`), which had rendered an
empty title. Selectors follow today's copy: "Paste a game", "Surprise me" on the
landing page, the hero search rows (buttons), the Difficulty/Family menus
(Family is a dialog of buttons, not a listbox), "Analyse your games" and the
"Username" textbox. Mobile detail folds learning resources into "Videos (n)" /
"Studies (n)" buttons, so the overflow spec waits on those.

`webServer` now starts only `dev:web` — every `/api` call is mocked. CI job
**Test E2E** installs Chromium and uploads the report on failure. 27 of 27 with
`--repeat-each=3` under `CI=1`.

## Brief-audited description fixes — full activeContext text (2026-10-10, #171)

Branch `fix/brief-audited-descriptions`. The 105 researched briefs in
`tools/data/style-briefs/` audit each root position's `analysis_json`
description and `common_plans` claim by claim; 43 claims in 32 briefs were
"wrong". All 43 are corrected in `api/data/eco/` with narrow edits (41 lines,
one per field), plus one the audit mislabelled: the Ruy Lopez brief marks
"Nf3-d2-f1-g3" supported while its note says the route is the b1 knight's, the
same error flagged on the Morphy page. New text is British English; opening
names keep the data's spelling. Three audit verdicts were debatable (Old
Sicilian 3.c3 does transpose to the Alapin, BDG 2...c6, Najdorf ...e5 and d5),
so those fixes are worded to be true either way. The Dragon page's description
is rewritten whole — it described the Accelerated Dragon.

Follow-ups: the B54 name itself reads "Dragon Variation, Accelerated Dragon",
which is where the confusion started; the unsourced tail has no audit, so a Jev
pass needs evidence first (backlog → Enablers).

## Backlog Now 1–3 — full activeContext text (2026-10-09, #170)

Branch `claude/modest-lovelace-koa39l`. Each fix landed test-first.

- **Analyse highlight cards** (`personalStatsLib.ts`): the `list[0]` fallback is
  gone; with no line at 3+ games the cards give way to one explanatory line.
  `MIN_CARD_GAMES` is **3, not the audit's 10/20** — owner decision: players
  spread games thin (the 100-game Hikaru and Magnus samples have 3–4 lines with
  3+ games), so 10 would empty the cards for nearly everyone. Honesty comes from
  framing instead: cards say "won X of Y"; "Needs work" ranks by games lost
  (loss rate breaks ties) and skips lossless lines; win-rate ties go to the
  bigger sample. The list itself has no floor and sorts by "Most played".
- **Copy**: `formatCount` and `formatGamesPlayed` print billions as `B`.
  Discover's facet is **Difficulty** (`?level=` and the values unchanged), so
  "Level" means only the rating band. Move rows carry a "White wins / Black
  wins" legend and an `aria-label` with the stats. **"off-book" stays** — owner
  decision: the site is an opening book.
- **Explorer scroll**: move rows, alternatives and breadcrumbs pass
  `EXPLORER_STEP` router state (`lib/openingBook.ts`) and `ScrollToTop` leaves
  the offset alone. Verified in Chromium: 548 → 548 desktop, 858 → 858 mobile.

Left in **Now**: the popularity stats refresh (its own pipeline run).

## Style tags tail — plan, full activeContext text (2026-10-05, #160)

Merged 2026-10-05 as #160. Fixed taxonomy (`docs/style-taxonomy.md`) replacing
the LLM style tags; pipeline in `tools/style-tags/` (README has the steps). 105
researched variations plus 458 unsourced (`UNSOURCED.md`, tail-01 to tail-23);
judge pass done, 0 unresolved.

`export.js` writes `api/data/style-tags.json`; `style-tags-service.js` serves it
as `style_profile` to the detail page, `OpeningCard`, Discover's level and style
facets (solid, sharp, gambit, dubious, system, offbeat; old values aliased in
`browse_facets.json`) and style search (`STYLE_AXES`). Coverage by position:
tagged 80% of pages / 64.8% of games, hubs 4% / 34.5% (no tags by design),
untagged 16% / 0.8%. Untagged pages and the middleware pre-render show none.

Next: the tail, tail-24 to tail-66 — 848 variations, each under 1.6M games
(median ~100k). Owner plans to run it late in the week on leftover usage. Waves
of 4 agents × 20 (~11 waves), each ~25% of a 5-hour window and ~4% of the week,
so it needs at least three 5-hour windows. Per wave: `jev-classify.js --new`,
`collect-unsourced.js`, `validate.js`, judge any new lists, `export.js`; commit
briefs in chunks of ~100. Work on a new branch off `main`.

Follow-ups (Maróczy split, Dragon description, intent-parser misreads, dead
category routes): `archive.md`, "Style tags — follow-ups".

---

## Jev rejection filter and video pins — full activeContext text (2026-10-02, #157)

Branch `feat/jev-video-filter`. The pipeline now ends by removing pairs Jev
confidently rejects (`mentioned_only`/`not_about`, P(good) < 0.4) from
`video-index.json`: `tools/video-pipeline/lib/jev-filter.js`, run by
`scripts/apply-jev-filter.js`. Answers are cached in
`tools/data/jev-relation-cache.json`, seeded from the experiment's 32,005
answers. It fails open without `JEV_API_KEY`.

Applied to the current index: 31,605 of 72,283 position pairs removed. Top-200
own-page coverage fell from 178 to 172; those pages show the family shelf. The
0.4 cut-off spares parent-variation lectures on their own sub-lines (~0.47),
which the owner counts as useful.

Then `config/video_pins.json` (`lib/video-pins.js`) adds 18 videos Jev nominated
(P(main) >= 0.85) and the blind judge confirmed, across 9 named openings the
scorer cannot reach. Top-200 coverage 172 -> 181. The `JEV_API_KEY` repo secret
is set.

Open: the scorer scores 0 for Veresov, Owen and Nimzo-Larsen videos whose titles
do name the opening; worth a look before adding more pins. The `irregular`
family shelf is a grab-bag (a cloud task is giving Queen's Pawn systems a
family). Parked next step: a rubric-scored blind judge baseline of the top-200
pages' top 3 videos; plan and judge set-up are in
`docs/video-matching-and-jev.md`, "What's next".

---

## Style tags and the Jev experiment (2026-09-28 to 2026-10-02)

Style tags barely discriminate; the classification proposal is gated on ~2 weeks
of `query_shape` data. The Jev experiment ran on 2026-10-02 for $1.60: its
rejections were 99% right and its acceptances half wrong. Results are in
`docs/proposals/2026-10-02-jev-video-experiment.md`.

---

## Logo refresh (2026-09-27)

Critiqued with the `logo-design` skill (kaankiziltug/logo-design-skill): the old
mark scored 1/5 on versatility — raster only, non-square, unreadable at 16px,
pawn `#e97806` off-brand, background cold `#1f1e1e`. Round one's recommendation
(a pawn whose base is a bookmark tail) was built end to end and rejected by the
owner: it reads as a person, and a lone pawn is chess.com's territory (Lichess
owns the knight). Round two explored "the board is the book" (open book whose
spread is a strip of board) against a redrawn pawn-on-book; the owner chose the
latter for continuity. Refinement found and fixed an uneven pawn/page gap, then
corner slivers and a kink visible only at 512px. Rendering in the sandbox used
Playwright's Chromium (no PIL or cairosvg).

## Behavioural analytics on PostHog (2026-09-24, #145/#146)

**Measurement (backlog decision 5) is decided: page views on Vercel, events on
PostHog.** Vercel Web Analytics was never off — the dashboard shows visitors,
routes, referrers and devices. The API's "Web Analytics not found", which the
feature review repeated, is wrong. Custom events are Pro-only on Vercel, and the
`/api/event` beacons went to runtime logs that Hobby keeps for one hour.

`trackEvent` in `packages/web/src/lib/analytics.ts` now sends to PostHog EU
Cloud (free tier, project 283180). It loads `posthog-js/dist/module.slim` lazily
(49 KB gz) and **only when the hostname is `openingbook.xyz`**, so dev, tests
and previews send nothing. It is cookieless (localStorage), bootstrapped with
our existing anonymous id, with autocapture and session replay off. `App`
reports `$pageview` on each route change (#146 — the slim build has no history
autocapture, so #145 shipped with none). The project token is public by design
and lives in the source. `/api/event` and its test are deleted.

Events: `analyse_run`, `band_select`, `explorer_error` (existing) plus
`search_select {surface, rank}`, `practice_start`, `video_click {via}`,
`pgn_lookup {found}`, `repertoire_toggle {action}`.

No `/ingest` reverse proxy: the middleware matcher would catch it and invoke
middleware per event. Ad blockers therefore drop some events.

Verified on production 2026-09-24; PostHog took up to ~5 minutes to show events.
Saved insights: landing page → search → practice, search → practice, weekly
`analyse_run` retention (the accounts gate), weekly users per action. Test
traffic is excluded by the project's test-user filter (`Device ID ≠` the two
test browsers' anonymous ids), on for all insights. Next: read them once a week
or two of real traffic exists.

## SEO check-up, Vercel usage, and the Dependabot queue (2026-09-22, #133/#138/#140-#143)

Search Console: 7,174 indexed (was 5,750), "Discovered – not indexed" 3,615 →
2,038, position 40–60 → 10–20, but impressions 3–40/day against 100–250 in
mid-July. Sitemap index read, children 1–4 only (8,000 of 12,108 URLs).

Soft 404 (81): URL Inspection on a flagged `%2F` URL showed "Page fetch:
Successful" and a live test "available to Google" rendering the full page.
`loadPage` mapped every failure to "Opening not found" via
`fetchWithErrorHandling`, which also hid the status code; React paints that over
the pre-rendered `#root`. Fixed in #142 (test-first); the invariant is in the
`seo-crawl-graph` skill. Found in passing, not fixed: an unencoded
`/opening/a/b/…` path serves 200 with a self-canonical, a duplicate URL space
Google has not discovered.

Vercel (Hobby, 90 days): edge requests 28–36k/week, flat; invocations ~15k/week
now vs 37k in late June; Active CPU ~35 min/week vs ~22. No deploy between Aug
31 and the Sep 7 CPU step. Observability keeps 12h on Hobby, so the per-route
split was sampled, not proven: `/api/openings` 18 invocations = 7s CPU, cold
start 50.8%. Functions Storage 7.98/10 GB and build CPU 14h48m came from ~100
deployments on Aug 30–31 (23 production) — #141.

Page weight: mobile Lighthouse 80 (detail) / 77 (landing), FCP 1.4s, CLS 0, LCP
2.3–5.1s across runs. The favicon/apple-touch/og image was 919×794, 568 KB;
downsized in place to 512 px, 46 KB (#143). JS ~135 KB gz.

vitest 5 + coverage-v8 5 on one branch: single vitest 5.0.1, `npm ci` clean,
tests pass, `npm run build` fails TS2339 on every jest-dom matcher. A full
`npm install` over an existing tree also dropped nested `@emnapi/*` entries that
npm 11's own `npm ci` then rejected; a targeted
`npm install -D vitest@^5 -w <pkg>` from `main`'s lockfile did not.

**Correction, 2026-09-28: it was never blocked upstream.** `test/setup.ts`
imported jest-dom's bare entry, which types its matchers onto the global
`jest.Matchers`; vitest 4's `Assertion` extended that namespace for Jest
compatibility and vitest 5 does not. jest-dom 7 already ships
`@testing-library/jest-dom/vitest`, which augments `vitest`'s own `Assertion`
and registers the same matchers — one import, 558 errors to 0. Landed with
vitest 5.0.2 and coverage-v8 5.0.2 in one PR, superseding #151 and #152, whose
Dependabot lockfiles `npm ci` rejected outright
(`vitest@5.0.1 does not satisfy 5.0.2`) and each left a nested vitest 4 under
`packages/web`. That regeneration used a full `npm install` on npm 11.19 and
dropped nothing outside the vitest 4 subtree; `@emnapi/*` intact. CI runs
neither vitest coverage nor `packages/shared`'s tests, so both were run by hand:
601 web tests with v8 coverage, 37 shared.

---

## The Dependabot backlog, fifth pass (2026-08-31)

Everything open bar typescript 7 (#107), blocked on typescript-eslint peering
`<6.1.0`. Merged jest 30, the vite 8 / vitest 4 / coverage-v8 4 / plugin-react 6
cluster as one branch, supertest 7, jest-dom 7, speed-insights 2 (checked on its
own preview deploy), jsdom 30, and `glob` deleted rather than bumped. #106 alone
let npm hoist vitest 4 to the root while `packages/web` and `packages/shared`
still declared `^1.0.4` — diagnosable only because all three PRs were open at
once. The `manualChunks` rewrite fixed a duplication nobody had noticed: under
vite 5 `vendor` was a 102-byte chunk and react-dom was emitted twice; as
`codeSplitting.groups` it is one 189.6 kB `vendor`, JS 373 → 361 kB, builds 4.7s
→ 0.8s. The slow LandingPage tests were jsdom 23 (41.2s → 12.3s on jsdom 30).
Three filter triggers joined their accessible name as "LevelAll" without CSS;
the space is in the content now.

---

## Google deindexed the opening pages (2026-08-07, `claude/google-search-impressions-drop-ji30o0`)

Impressions fell 111 → 4 between 30 and 31 July and did not recover, with no
deploy that day and the site healthy end to end — robots, sitemaps, canonicals,
meta, DNS and the content API all correct. A quality purge, not a break: Search
Console still listed 5.01k indexed while URL Inspection said otherwise on the
same URLs (the Pages report lags), and Google had already refused 3,074 others.
The cause was in the CTR — 0.5–2.9% at position ~11 for a month against 2–3%
expected — because all 12,377 pages advertised themselves with one template
sentence over an empty `#root`; the asset that earns the click (a ~470-char
description, win rates over millions of games) existed only after JS ran.

- `seo-lookup` shards carry description + win rates + canonical FEN; 16 → 64
  shards (mean 138 KB).
- `middleware.ts` renders `<h1>`, ECO, moves, description and real win rates
  into `#root`; React replaces it on mount, so it is the pre-hydration state.
- Unknown FEN → **404**; a _failed_ shard fetch fails open at 200. Review caught
  that collapsing the two de-indexes every page on a CDN blip.
- `buildOpeningDescription` (`lib/siteConfig.ts`) is shared with
  `OpeningDetailPage`, whose `<meta>` React 19 hoists _beside_ the middleware's
  rather than replacing it; the page stopped emitting its own canonical,
  `og:url` and JSON-LD, all of which contradicted the middleware's.
- Canonicals go **only** to the 271 URLs addressing the same board (FEN
  differing in move counters alone). Review caught that folding on the opening
  _name_ de-indexed 1,677 real pages carrying 6.65B games. A shared name breaks
  the title, not the page, so 1,997 titles carry their move list.
- `scripts/generate-sitemaps.js` is new — no generator existed, hence
  `lastmod 2026-06-02`. The redundant flat `sitemap.xml` is gone.

872 backend + 590 frontend pass; type-check and `build:vercel` clean. The
fail-open branches are mutation-checked — flipping one turns the suite red.

## Search that answers in milliseconds (2026-08-04, `claude/player-details-layout-qxa1mo`)

The hero returned instantly, the top bar "hung and loaded", and the two gave
different answers. Both halves were real. The server was slow — every text query
ran Fuse over name/moves/style_tags/**description**, a bitap across 12,377
half-page descriptions ("sicilian" 1,046ms, "queen's gambit declined" 2,829ms),
which also matched 4,269 of 12,377 openings so the downstream re-ranking existed
only to undo it. `search/NameIndex.js` replaced it with banded literal matching
(exact phrase → whole words → last word being typed → substring, each ordered by
`games_analyzed`) at 2–6ms; `search()` became five passes, first to speak wins.
The guessing heuristics went (`looksLikeOpeningName`, `isAmbiguousSemanticTerm`,
`tryNameSearchFirst`) — they had sent "aggressive openings" to a 2.4s fuzzy name
search that returned the Andersspike. Fuse kept `name` + `style_tags` only:
typos 850–1,400ms → 100–270ms, result set changed by 4 openings in 1,753.
Saturating popularity terms became `log10(games)/N`. Responses projected to what
a row draws: 55 KB → 4.4 KB. The client difference was one prop: one index slice
for all three surfaces, fetched on the first keystroke rather than on mount,
with client/server ranking pinned by `local-server-parity.test.ts`.

## One search, not three (2026-08-03, `claude/player-details-layout-qxa1mo`)

Design review of the shipped UX raised three search items. All three were taken.
Implementing the first exposed a defect that had been live for as long as the
top bar and the mobile overlay have existed.

### A — three implementations, one hook

`SearchBar` (hero), `TopBarSearch` and `SearchOverlay` each owned a fetch, a
debounce and a no-results string. Rows (`SearchRow`) and the blank state
(`SearchHub`) were already shared; the query behaviour was not.

- Only the hero expanded abbreviations. "qgd" → "Queen's Gambit Declined" there
  and the literal three characters everywhere else. Measured against the real
  index: **"kid" unexpanded returns 12,093 results led by "King's Pawn Game:
  Wayward Queen Attack, Kiddie Countergambit" and "Reti: KIA"**; expanded it
  returns the King's Indian. Two boxes, two products.
- Debounce was 300ms on the hero and 250ms elsewhere, for no stated reason.
- `useOpeningSearch` now owns expansion, the debounce constant, the fetch, the
  legacy `/api/openings/search` fallback (which only the hero had), the ranking
  and the no-results decision. `findAndRankOpenings` moved out of the component
  into `lib/localSearch.ts` so the hook can reach it without importing a
  component.
- **The local index is now a paint, not an answer.** The hero holds a 1,000-row
  slice of the search index and used to short-circuit on it for abbreviations,
  ECO codes and moves — never asking the server at all. It now paints instantly
  and is _always_ replaced by the server's list. That is what makes the three
  surfaces converge; the top bar and the overlay deliberately pull no index (1.6
  MB on every page for one keystroke).
- What stayed per-surface is what genuinely differs: focus/teardown, the
  keyboard cursor, and where a chosen result goes (a callback on the hero, a
  route on the other two).

### The defect underneath it

`FUSE_OPTIONS.keys` is name/moves/style*tags/description. **`eco` is not among
them**, so an ECO code fell through to fuzzy matching and `B90` returned **0
results** against the 31 openings carrying it. The hero hid this behind its
client-side ECO filter; the top bar and the overlay had nothing, so ECO search
was dead on both — while the overlay's own no-results copy read "Try an ECO code
(B02)". `searchByEcoCode` added to `search-service.js`, mirroring
`searchByMove`: exact code match, popularity order, flat `searchScore` (the
results \_are* ties). `.trim()` on the code because the real ECO data contains
`"E80 "`.

### B — the saved boost

The Saved pill shipped; the ranking behind it did not. `promoteSaved`
(`lib/searchRanking.ts`) stable-sorts saved openings ahead of unsaved ones
**within a tie band only**.

- The band is **relative** (within 2% of the leader), not absolute: scores are
  ~1.5 on a move search, ~5.4 on a name search and ~0.41 on a semantic one, so a
  fixed epsilon would mean "identical" on one path and "anything" on another.
- Measured from the band leader, not the previous row, so a gentle decay cannot
  chain a whole list into one band.
- A list with no `searchScore` is returned untouched — nothing in it says which
  pairs are close, and inventing that is the fabricated-data trap in costume.
- Deliberately not "all saved first": a weak match you happen to have saved is
  still a weak match, and floating it would make search worst for the users most
  invested in the product.

### C — one no-results voice

Two strings and a silence, not two strings. The hero said "Try a different
spelling, ECO code (e.g., B90), or abbreviation (e.g., QGD)"; the overlay said
"Try an ECO code (B02) or paste a PGN on the Analyse tab."; **the top bar said
nothing** — it closed its dropdown, so a failed search on desktop was
indistinguishable from not having typed. Shared `SearchNoResults` component,
overlay copy, on all three. It points somewhere, and it does not teach the user
the word "abbreviation" at the moment they have failed.

### Two things found while building it

- **A regression I introduced and caught in the live app**: when a query came
  back empty the hook left the previous query's openings on screen, so neither
  the list cleared nor the dead end appeared. Fixed, and pinned by a test on all
  three surfaces.
- **CI lint was red from phase 3 upward.** `facetDisplay` exported from
  `FilterBar.tsx` fails `react-refresh/only-export-components`, and
  `packages/web`'s lint runs `--max-warnings 0`. Nothing caught it because CI
  only triggers on PRs targeting `main`/`develop` and the whole stack targets
  itself. Moved to `resultCount.ts` beside `resultCountLabel`.

### Surprise me, on the same argument

Four copies of one fetch — `LandingPage`, `TopBarSearch`, `SearchOverlay`, and
the row itself is already shared. Unlike the query, **nothing diverged**: same
endpoint, same response check, same navigation. Done anyway because the rot had
started in the comments — the reasoning for the swallow survived in one copy of
four ("a failed surprise is not worth an error state"), the others said "silent
fail" — and because anything this gains next (a loading state, skipping the
opening you are already on, analytics) would have to be added four times or it
becomes four behaviours. `lib/randomOpening.ts` returns `null` rather than
throwing; callers keep only what differs, which is that the overlay closes
itself before navigating.

Verified live against the dev server: `B90` returns 20 Najdorf rows in the top
bar (previously an empty panel), "kid" returns King's Indian lines on the
Analyse page's top bar, a failed search clears and shows the shared copy, and
all three Surprise me entry points still navigate — with the overlay's still
closing first.

---

## Analyse summary cards read as one row (2026-08-02, `claude/player-details-layout-qxa1mo`)

Phase 5 §3 reversed ("the record card keeps its existing layout"). Structure was
never the complaint: the card sat in an equal-height grid with its figures at
the top-left over ~40% dead space, and it was the only card in the row with no
bar, so the row had no bottom edge.

- **Composition.** Figures bottom-anchored (`margin-top: auto`) across three
  full-width columns, win left / draw centre / loss right — the bar's own
  geometry, and PerfBar's legend arrangement.
- **The dead space, measured.** 54px of a 228px card — but the opening cards
  carry 51px in the same band, so it was never unique to the record card. Its
  upper block was two lines against their four, so a third line closes it: the
  overall win rate, the only rate on the panel with a sample behind it.
- **The tints are load-bearing.** Equal-width columns cannot align with
  proportional segments, so colour is the only thing tying a count to its band.
  Draws move off primary cream — brightest number, least interesting fact.
- **Four disagreements between rules drawn in different places** (what "the
  fonts are all off" meant): bar height 6 vs 8px, headline 22 vs 20px, tracked
  "WINS" beside sentence-case "win rate", a sage border on the Wins tile alone.
- **"Your record" now counts every decided game.** W/D/L were tallied inside the
  classified branch, so a real result with an unrecognised opening vanished from
  the record while the header still counted it. `whiteGames`/`blackGames` stay
  matched-only — they label the lists, so they must equal the rows beneath.
- **Second pass — "should every card be the same height and layout?"** Measured
  first: they already are where alignment reads (equal heights via the grid,
  label at y=21, headline at y=44, bar at y=175/199). The middle disagrees
  _structurally_ — the opening card has five blocks to the record card's four,
  because only it has a moves line. So `.cardIdentity` reserves 70px (two 24px
  name lines, where the name clamps, + the 18px moves line + its 4px offset) and
  fixes the two _opening_ cards against each other: a wrapping name in one and
  not the other put their "N games" lines 24px apart on cards of identical
  shape. Invisible in both fixtures, because neither player has a qualifying
  weak opening, so only one opening card renders. Cost: the row is permanently
  24px taller when both names are short — predictable slack beats slack that
  appears per player. The record card is deliberately **not** forced into line;
  that would mean inventing a fourth line for it to fill.
- **A games count on the record card was declined.** The header states it twice
  ("100 games analysed · 100 matched") and the card's own counts sum to it; a
  fourth statement 40px below the third earns nothing. The context slot's job on
  an opening card is a sample size unavailable elsewhere (3 of 100); on the
  record card the sample is the page's scope, already established.
- **Left alone on the owner's call**: opening cards keep single-fill rate bars;
  mobile keeps three tiles (but carries the rate on its scope line — parity of
  information, not layout); `MIN_CARD_GAMES` stays 4, since at variation level a
  floor of 8 often qualifies nothing and `findBestOpening` then falls back to an
  unfiltered `list[0]`.

---

## The empty repertoire slot gets its box back (2026-08-02, `ux/phase-5-analyse`)

A handoff divergence with no recorded reason. The mock draws Discover's empty
state as a bordered one-line bar with a 16px outline star; the build shipped a
bare sentence. Change 03 justified _height_ (a ~180px dashed panel → ~40px)
while keeping the container — "one-line prompt" got read as "one line of text".
Empty and populated are the same slot: with no surface, the first save conjures
a section out of bare text rather than filling a container. The test had frozen
the drift ("not a panel" asserted more than anyone decided); it now says not a
_titled empty-state_ panel. `components-repertoire-row` draws both.

---

## Practice drops to accent-outline (`ux/phase-5-analyse`)

Filled orange → orange border + orange label, both breakpoints. **A spec
decision reversed on the owner's call.** §3 argued from implementation
completeness — "fully implemented, so it can carry primary weight" — which is a
different question from how much of the page's attention a feature has earned.
Practice is a good action that is not yet what the detail page is _for_.

- **Names the third button tier.** The bundle documented two (filled primary,
  grey `.btn--secondary`) while `buttonSpec.test.ts` called an orange outline
  "secondary" — never true of `.btn--secondary`. Now: primary · accent-outline ·
  secondary · tertiary, in `components-buttons`.
- **Proportion fixed with it** — the other half of the complaint. Desktop was
  11px inside 24px padding (a swatch with a word in it) while mobile said 13px
  for the same control. Both 13px now, padding brought in, mobile min-height
  44px because it is a thumb target.
- **Guard rewritten, not deleted.** Its durable purpose was never "keep Practice
  filled": the button is drawn twice and has drifted across breakpoints twice —
  on fill, then on type size. It now asserts the halves _agree_. Spec §3.4.

## Agent instruction docs audit + restructure (2026-07-25)

Audited all 31 agent-facing markdown docs against Claude 5 context-engineering
guidance — spend CLAUDE.md tokens on codebase gotchas, cut anything derivable
from the repo. Audit: `docs/reviews/2026-07-25-agent-docs-audit.md`.

- **Four dead mechanisms found.** `.claude/agents/*.md` had no YAML frontmatter
  so never registered; `design-system/project/SKILL.md` wasn't under
  `.claude/skills/`, so `/openingbook-design` did not exist;
  `design-system/README.md` referenced a directory name that doesn't exist;
  `.agent/workflows/` was read by nothing. Plus four npm scripts pointing at the
  non-existent `tools/production/`, and `markdown.instructions.md` was an
  unmodified Microsoft blog template.
- **Structure now.** Portable `AGENTS.md` (repo summary + gotchas) imported by a
  thin `CLAUDE.md`; scoped `packages/web`, `packages/api`, `tools/analysis`
  `AGENTS.md` files each with a one-line `CLAUDE.md` stub, so a future Codex
  switch needs no rework; four registered skills; `pipeline-reviewer` subagent
  revived with frontmatter. Deleted `.github/instructions/` (Copilot no longer
  used here) and `.agent/`.
- **Follow-up:** run `/doctor` locally — it can't run from a remote session, and
  it proposes CLAUDE.md trims in the same direction.

## Session detail: 2026-07-07 → 2026-07-20

Moved out of `progress.md` on 2026-07-25 to bring that file back under its
100-line cap. These are the full entries as originally written.

- **Video matcher: modifier-aware sibling-variation fix** (2026-07-20):
  boundary-safe + diacritic-normalized name matching (`findPhrase`), config
  `variation_modifiers` (accelerated/semi/anti/…) reject sibling-variation
  videos (Hyper/Accelerated/plain Dragon no longer cross-contaminate), variation
  bonus requires a full segment, "Acc." → "accelerated" expansion, bogus
  abbreviation aliases removed. Strict audit: sibling matches 301→0, top1
  full-segment specificity 40.8%→42.1%; top-200 coverage held 183/200;
  contamination 0. 15 new tests; rematched index.
- **Opening-detail & analyse UI tweaks** (2026-07-20, branch
  `claude/opening-details-ui-tweaks-9tddbh`): "Most popular next moves" caption
  under continuations (desktop + mobile, parallels "Most popular alternatives");
  mobile show-more threshold 5 → 3; and unified the mobile Analyse cards — the
  family header + expanded variations now match the individual opening card
  (name + "Games N" top-right + bar + worded legend) via a new shared `PerfBar`
  component, and variation rows show their move list. Then aligned the grouped
  list to the flat list's styling — variation names use the same
  `OpeningNameSplit` treatment/size, and both lists render the full move line
  (was first-two-pairs, which hid the move that names the opening; full line is
  shown as space allows). 326 frontend tests green; verified with Playwright
  screenshots (mobile + desktop).
- **Opening detail mobile overhaul** (2026-07-18, PR #53): implemented Claude
  Design 2a "one data surface" at ≤767px — compact header + save toast, single
  board control row with inline move strip and a FEN bottom sheet, clamped
  overview, one card merging sticky level pills + stats + breadcrumb +
  continuations + alternatives, collapsed master-games accordion, grouped plans
  cards, videos/studies accordion, and a full-screen search overlay (recents +
  repertoire + surprise me). Plus: desktop right column reordered Overview →
  stats → book, and a scroll fix (ScrollToTop on route change; move strip no
  longer scrolls the page). 323 frontend tests green (35 new).
- **Mobile landing filter UI fix** (2026-07-15, branch
  `claude/mobile-landing-filter-ui-mq5qjk`): the long ECO category labels
  clipped illegibly in the mobile scroll-pill row. Per Claude Design handoff
  (option 1e), the category filter now collapses into a `CategoryFilter`
  dropdown at ≤767px (full labels, no clipping; trigger shows the full selected
  name with an ellipsis safety net); level stays a swipeable pill row with a
  right-edge fade. Desktop wrapped pills unchanged. New component + test +
  design-system preview card. 288 frontend tests green.
- **Sidebar Unification + Explorer Proxy** (2026-07-12, branch
  `feat/evidence-engine-slice1`): `/api/explorer` proxy (Lichess gated the
  explorer behind auth 2026-03; server token + CDN caching), then the sidebar
  redesign per `docs/proposals/2026-07-11-sidebar-unification.md` + Fred's
  amendments — LevelLens (named levels, Elo in tooltips) governs WinRatePanel
  (evidence only, "Master games" ×3, analyse link; bridge card deleted) and the
  Opening book ("Next moves" merges book + explorer rows: white-win % + W/D/L
  bars, off-book tags, "Instead of 3.e3" alternatives). Fixed pre-existing
  move-number off-by-one (plies from FEN). 284 frontend tests.
- **Deviation Trainer Slice 1 — Evidence Engine** (2026-07-11, branch
  `feat/evidence-engine-slice1`): Lichess explorer client (band mapping, TTL/LRU
  cache), level-check strip (≥8 pp, ≥100 games), rating-band selector +
  site-wide "my level", notable master games, Analyse bridge card, `/api/event`
  beacon instrumentation (S4-lite). PRD:
  `docs/proposals/2026-07-11-deviation-trainer-prd.md`.
- **Study Matching V2** (2026-07-10/11, branch `feat/study-matching-v2`): cached
  fetch + offline `course:rematch`, multi-anchor scored matcher with family
  guard, schema v2 + study-level cards with badges, dual-schema audit script.
  Coverage 18.2%→35.7% all / 62.5%→91.5% top-200; contamination 5.8%→0; dupes
  1,329→0; title dupes→0. Also fixed path-resolver in git worktrees. Follow-up:
  pruned 190 dead studies, ran `course:discover` for 14 more (coverage
  →36.4%/92.0%). Report: `docs/reviews/2026-07-10-study-matching-v2.md`.
- **Video Index Refresh — §2 Ship Checklist** (2026-07-08, PR #47): backfilled
  descriptions/tags/views for all 1,708 videos, full rematch — coverage
  28.2%→72.8%, top-200 91.5%, cross-family 0%. Monthly Action live (one repo
  checkbox pending).
- **Video Experience V1–V3** (2026-07-07, branch
  `claude/video-experience-v1-v3`): family fallback for empty video/study
  galleries (`family-resource-service.js`; shelves labelled "Videos for the
  <family>"), match-reason badges ("Covers this variation" / "Family overview",
  shared `variation-words.js` with the audit script), in-place youtube-nocookie
  player + localStorage watched state, monthly refresh Action (guarded; needs DB
  commit + secret to activate). Rescued the orphaned VideoGallery test into
  vitest. 745+207+9 e2e green (PR #46).

---

## Opening Family Rollups — Full Design History (branch `feature/opening-family-rollups`)

Feature: group a player's analysed openings by family on the Analyse page, with
per-family W/D/L and expandable per-variation breakdown. Shipped state lives in
`activeContext.md` / `progress.md`; this records the iteration path.

- **Phase 1 (2026-05-08):** 28-family taxonomy + ~140 override rules →
  build-time `family_id` enrichment on every ECO record (98.45% coverage).
  `GET /api/families` (routed via `pathResolver` for Vercel) serves family
  list + `opening_count`; `family_id` exposed on `/api/openings/search-index`
  (full mode, +10.36% raw, inside the 20% bandwidth gate; `s-maxage` bumped
  3600→86400). Initial Variation/Family toggle + `groupByFamily()` helper;
  client-side aggregation, `family_display_name` joined client-side.
- **Leader-dot redesign (2026-05-09):** Replaced Phase-1 UI with editorial
  leader-dot rows (dotted leader, display-weight result-coloured WR%,
  Best/Needs-work sub-meta), an `InlineLinkSwitch` primitive driving page-global
  VIEW + per-column ORDER switchers, `UncategorisedFootnote`, and a `useCountUp`
  WR% animation. Adopted the `design-system/` bundle as canonical brand
  reference. **Rejected on review** — unclear win/loss read, mismatched fonts,
  confusing expand percentages.
- **Distribution-bar redesign (2026-06-06):** Rebuilt `FamilyRow` around the
  shared `DistributionBar` (the liked W/D/L graph), used in both family and
  all-openings views. Dropped the WR% count-up + sub-meta.
- **Controls evolution (2026-06-06):** Restored production pills over the
  `InlineLinkSwitch` text links → then replaced the segmented family/all toggle
  with a single `Group by family` chip (clashed visually) → then, after
  measuring that 3 sort pills + chip wrap even at ~452px desktop columns,
  replaced visible sort pills with a compact `SortMenu` dropdown on both
  breakpoints. Final row: `[⊞ Group by family] [⇅ Sort ▾]`,
  group-left/sort-right, per-column state, family default. Deleted
  `AnalyseToolbar`, `SectionToolbar`, `InlineLinkSwitch`, `SortBar` and their
  CSS/tests along the way.

---

## TASK016: Design Overhaul — Chunks 1–5 (2026-03-21)

### Chunk 5: Search in TopBar on detail pages — DONE

- Route-aware `TopBarSearch` in `TopBar.tsx` with debounced server-side search
- "Surprise me!" button, "Discover" force-highlighted on detail pages
- Mobile search overlay, grid `1fr auto 1fr` centering
- Deleted `GlobalHeader.tsx`, `FloatingBackButton.tsx`, `ContentHeader.tsx`,
  `TopBarContext.tsx`; removed ~9KB dead CSS

### Chunk 3: Remove old navigation — DONE

- Removed `<LandingHeader />` from `LandingPage.tsx` and `AnalyseGamesPage.tsx`
- Deleted `LandingHeader.tsx` entirely (no remaining references)
- Removed all `.landing-header*` styles + responsive media query from
  `simplified.css`
- Reduced hero section `padding-top` from `100px` to `var(--space-8)` (desktop)
  and `var(--space-6)` (tablet/mobile)
- `GlobalHeader.tsx` kept for now (search logic useful for ContentHeader in
  chunk 5)

### Chunk 2: Responsive sidebar — collapse + bottom tabs — DONE

- `BottomTabBar.tsx` + `BottomTabBar.module.css` — fixed bottom nav (56px), two
  items (Discover, Analyse), hidden above 640px, orange active text
- Updated `App.tsx` — added `<BottomTabBar />` to layout
- Updated `simplified.css` — added `padding-bottom: 56px` on mobile

### Chunk 1: Layout shell — sidebar + content area grid — DONE

- `Sidebar.tsx` + `Sidebar.module.css` — persistent left sidebar with "Opening
  Book" wordmark, two nav items using `NavLink`, orange left-border indicator
- Updated `App.tsx` — `<Sidebar />` + `<main className="app-content">` wrapper
- Updated `simplified.css` — `.app` changed to CSS grid (`200px 1fr`),
  responsive breakpoints (64px at 900px, hidden at 640px)
- **Decision:** Dropped "OB" monogram — plain wordmark is cleaner.

---

## TASK015: Opening Tree Navigation (2026-03-18)

**Problem:** Related openings displayed as flat list grouped by ECO code. Users
couldn't see the tree structure — "what branches from here?" or "what could I
have played instead?" were unanswerable.

**Solution:** Vertical indented tree (file-explorer style) with collapsible
breadcrumb header, showing ancestor chain, current node (highlighted), siblings,
and children. Replaces `RelatedOpeningsTeaser` entirely.

**Backend:** `tree-service.js` with pre-built index (~99ms build, cached 1hr).
Two maps: `moveIndex` and `childrenMap`. Routes: `GET /fen/:fen/tree` and
`GET /fen/:fen/tree/children`. 20 backend test assertions.

**Frontend:** `OpeningTree.tsx` + `OpeningTree.module.css`. Collapsed breadcrumb
bar with clickable pills. Expanded: vertical indented tree (max-height 400px).
Current node: orange left border. Keyboard navigation (ARIA treeview). Lazy-load
children on expand. JS-driven height animation with `prefers-reduced-motion`. 15
Vitest tests.

**Integration:** Replaced `RelatedOpeningsTeaser` in `OpeningDetailPage.tsx`.
Inline fetch pattern matching existing page data loaders.

**Cleanup:** Deleted 9 dead files (RelatedOpeningsTeaser, RelatedOpeningsModal,
RelatedOpeningsTab, VariationItem, OpeningFamily, useRelatedOpenings, 3 tests).

**Files Created:**

- `packages/api/src/services/tree-service.js`
- `packages/web/src/hooks/useOpeningTree.ts`
- `packages/web/src/components/detail/OpeningTree.tsx` + `.module.css`
- `tests/unit/tree-service.test.js`
- `packages/web/src/components/detail/__tests__/opening-tree.test.tsx`

---

## Documentation Upgrade: User Journeys (2026-03-19)

Created `.github/memory-bank/user-journeys.md` with detailed breakdowns of
Landing Page, Opening Detail Page, and Analyse Page. Updated README.md and
CLAUDE.md to reference it.

---

## Video Pipeline Overindexing Fix (2026-03-16)

**Problem:** Matcher too generous — videos appeared on wrong openings.

**Root Causes:**

1. `StaticFileGenerator` received string instead of options object (wrong output
   path)
2. `parseAliases()` created single-word fragments that matched too broadly
3. Content-only false positives from description mentions

**Fixes:** Options object fix, 2+ word alias minimum,
`titleMentionsDifferentOpening()` rejects cross-opening matches, `minMatchScore`
raised from 40→60, sub-variation penalty (-15).

**Also discovered:** Two `video-index.json` copies — pipeline writes to
`api/data/`, API reads from `packages/api/src/data/`.

---

## TASK012: Video Pipeline Overhaul (2026-03-15)

**Problem:** Two separate pipeline implementations with divergent logic, scorer
bugs, missing channels, no full rebuild or zero-cost re-scoring mode.

**Solution:** Unified single pipeline with three modes: incremental (RSS), full
(YouTube API catalogue rebuild), rematch (re-score only, zero API cost).

**Scorer Fixes:** Removed broad `'vs'` penalty, added targeted player-vs-player
regex. agadmator promoted to goodEducator. chess24 demoted to entertainment.
Added chessbrah, ben finegold to goodEducators.

**Config:** Added 5 channels (John Bartholomew, ChessExplained, PowerPlayChess,
Remote Chess Academy, TheChessWebsite). Parallelized RSS fetching.

**New Modes:** `channel-discovery.js` for full catalogue, mode-based dispatch in
`index.js`. npm scripts: `pipeline`, `pipeline:full`, `pipeline:rematch`.

**Cleanup:** Deleted `channel-first-video-pipeline.js`,
`channel-first-indexer.js`. Tests: 626 passing (10 scorer, 7 channel-discovery,
4 pipeline-modes).

---

## TASK011: Optimize Search Bandwidth & Vercel Limits (2026-03-14)

**Problem:** Vercel Fast Origin Transfer hit 20.39 GB (10 GB limit).
`/api/openings/all` (24.8 MB) fetched on every mount × crawler traffic = 96.8
GB.

**Fix:** CDN cache headers on all API routes. GlobalHeader: server-side search
(zero preload). OpeningDetailPage: `/search-index` (1.6 MB, 94% reduction).
147/147 frontend tests, all backend suites pass.

---

## TASK010: Local Repertoire via Browser Storage (2026-03-13)

**Feature:** Star openings from detail page, access in "My Repertoire" on
landing page. localStorage-backed with `useSyncExternalStore`, same-tab +
cross-tab sync. StarButton with CSS pulse animation. RepertoireSection with
compact cards. Safe localStorage write handling. 12 hook tests. 147/147 tests.

---

## Sort Controls for Personal Opening Stats (2026-03-12)

Sort by "Most played", "Best first", "Worst first" in Analyse page. Segmented
pill control between insights card and opening lists. UX copy improvements.

---

## TASK009: SEO — Get Opening Pages Indexed by Google (2026-02-28)

**Problem:** All 12,377+ pages served identical HTML. Google indexed only home
page.

**Solution:** Build-time SEO lookup generator → `seo-lookup.json` (1.7MB).
Vercel Edge Middleware injects unique `<title>`, `<meta>`, OG, Twitter Card
tags. React 19 native metadata + JSON-LD structured data in page components.
135/135 frontend tests pass.

---

## TASK007: Mobile Horizontal Overflow (2026-02-23)

**Root Cause:** CSS Grid `1fr` resolves to `minmax(auto, 1fr)`. When
`RelatedOpeningsTeaser` moved to direct grid child without `min-width: 0`,
intrinsic width expanded the track beyond viewport.

**Fix:** `minmax(0, 1fr)` at all breakpoints +
`.two-column-layout > * { min-width: 0; }`. Removed ineffective
`overflow-x: hidden`. Playwright regression test added.

---

## TASK004: Course Discovery Pipeline (2026-02-18)

Two-step pipeline: `discover-popular.js` (search Lichess, 500+ likes) →
`add-studies.js` (fetch PGN, match FENs to ECO). 630 curated studies, 6,142
entries across 2,255 FENs. Removed deprecated author-based pipeline. 491 tests
across 35 suites.

---

## Earlier Work (2026-01-30 – 2026-02-10)

- **Practice Mode:** Click-to-move + drag-and-drop, Lichess-style visual
  indicators (previous move highlight, legal move dots, capture rings).
- **Personal Opening Explorer:** Chess.com + Lichess integration, actionable
  insights dashboard, sort controls, session cache persistence.
- **PGN Opening Identification:** Modal on landing page, chess.js parsing,
  deepest match finding.
- **Related Openings UI:** Inline expandable teaser, JS height animation,
  unified card header pattern, ECO pill metadata.
- **State persistence:** Form inputs + dashboard results cached in
  sessionStorage.
- **AD-015:** Previous move highlighting (yellow-green) separate from selection
  (bright yellow).

---

## Progress detail trimmed 2026-07-07 (June 2026 entries)

- **Video Matching — Intra-Family Variation Guard** (2026-06-23): review found
  the earlier 28%→71% coverage gain was mostly family-level blanketing (one
  Sicilian video on 1,400+ pages; Dragon videos on Najdorf pages). Added a guard
  (`calculateMatchScore` + `specific_variation_keywords` in
  `config/video_matching.json`): family matches on sub-variation pages are kept
  only if the video names that page's variation; generics still cover pages;
  move-tail pages match on named tokens. Deleted dead `runNewMatching()`.
  Offline re-score of the 917 live videos: coverage 67%, top-200 81.5%,
  #1-specificity 36.9%→61.9%, cross-family 0%. Denylist can't catch the long
  tail — real fix is variation-level classification (taxonomy/LLM), the
  recommended next project.
- **Video Pipeline Fixes** (2026-06-13): implemented assessment Tiers 1+2 —
  move-prefix family compatibility (`opening-families.js`, cross-family
  7.9%→0%), variation-specificity scoring + view/recency tiebreakers (#1
  specificity 36.9%→57.6%), move-notation name matching (coverage 28.2%→71%),
  pre-filter word boundaries, weights in `config/video_matching.json`, channel
  tiers from `youtube_channels.json`, DB persists description/tags, FEN
  case-collision fix with legacy fallback, `scripts/audit-video-matches.js`
  harness. Verified by simulated rematch over the 917 live videos. Ship via
  backfill → rematch.
- **Video Pipeline Assessment** (2026-06-13): measured live `video-index.json`
  against ECO + popularity data
  (`docs/reviews/2026-06-13-video-pipeline-assessment.md`) — provenance strong
  (allowlist, 94% family accuracy), variation-level matching weak (37% specific
  #1, 6% cross-family, 85% top-4 score ties, 3-month staleness, word-boundary
  pre-filter bugs). Tiered fix plan + regression-metric harness proposed; no
  code changes.
- **Common Plans Mismatch — Investigation + Proposal** (2026-06-12): traced the
  design-review "wrong plans" finding to `getECOAnalysis` serving the
  alphabetically-first record per ECO bucket (95.9% of pages affected, not an
  LLM-quality issue). Added `scripts/audit-common-plans.js` (provenance +
  content lint) and `docs/proposals/2026-06-12-common-plans-provenance.md` (fix
  options + 3-tier evaluation framework).
- **Design Review Fixes — Fake Stats + Search Dropdown** (2026-06-11): full
  design critique of home/analyse/opening pages
  (`docs/reviews/2026-06-11-design-review.md`), then fixed the two critical
  findings — `OpeningCard` no longer fabricates W/D/L stats with `Math.random()`
  (renders no bar when data is missing), and the home-page search dropdown is no
  longer painted over/click-blocked by "My repertoire" (`sectionReveal`
  fill-mode `both` → `backwards`; retained transforms created permanent stacking
  contexts). Search suggestions now show full distinguishing move lines
  (tail-truncated) instead of identical 6-token prefixes. Remaining findings +
  recommendations documented in the review doc.
- **CI Green-Up** (2026-06-06, PRs #35/#36/#37): fixed four pre-existing CI bugs
  so `CI` + `Coverage` workflows pass on `main` — broken API lint script path,
  ESLint/Prettier rule conflict (~110 spurious + 17 real errors), coverage job
  missing `pull-requests: write`, and codecov badge failing tokenless on
  protected `main`. Added `families.routes.js` branch tests (88.46% → 90.23%
  global branches). The "format drift" was a Windows-CRLF mirage; `format:check`
  was already green on CI.
- **Opening Family Rollups** (2026-06-06, branch
  `feature/opening-family-rollups`): Analyse page groups a player's openings by
  family with an expandable W/D/L distribution-bar row — a shared
  `DistributionBar` powers both the family and all-openings views. Per-side
  `Group by family` toggle (default on) + compact `Sort` dropdown; uncategorised
  openings collapse to a footnote. Built on the Phase-1 28-family taxonomy,
  build-time `family_id` enrichment (98.45%), and `GET /api/families`. Pre-prod
  hardening: rollups aggregate over the full classified set (no top-10
  truncation; cache `v3`→`v4`), unified pure `wins/games` win rate, in-component
  scroll for long lists, featured cards gated to ≥4 games + "Needs work" by loss
  rate, `/api/families` retry + slug fallback, 34px mobile tap targets,
  unrecognised count surfaced. 195 frontend tests, build + format clean.
  (History in `archive.md`.)

## Slice 1 Evidence Engine — original sidebar (superseded 2026-07-13)

Branch `feat/evidence-engine-slice1`; PRD
`docs/proposals/2026-07-11-deviation-trainer-prd.md` §5. Original UI (before the
2026-07-13 right-column redesign): `LevelLens` (named levels Beginner→Masters,
Elo in tooltips) above `WinRatePanel` — a titled "Win rates / Who wins from
here" card carrying a zero-interaction **level-check strip** (`levelCheck.ts`:
≥8 pp gap, ≥100 games/sample, points % for side to move), the W/D/L bar, notable
master games (×3, avg-rating ranked, one per player), and a closing "Analyse
your own games" bridge link (`bridge_click`). `OpeningNavigator` below:
single-row book/explorer merge (`bookExplorerMerge.ts`, ≥20-game floor),
`off-book` rows, "Instead of 3.e3" alternatives via parent-FEN fetch.
Design-system preview was `components-level-check.html`.

**2026-07-13 redesign** (Claude Design "Opening Detail Right Column.dc.html",
match-mock-exactly): merged `LevelLens` into `WinRatePanel` as one Stats card
(pills → Total games / Average Elo stat pair → win bar → master games);
**dropped** the level-check strip (+ `levelCheck.ts`), the analyse bridge link,
and the card title. Added a games-weighted position `averageRating` to the
explorer normaliser (from `moves[].averageRating`). Restyled `OpeningNavigator`
rows to a two-line stacked layout (move+name / white% · bar · black% · count)
with the result bar now visible on mobile. Preview replaced by
`components-opening-detail-right-column.html`. Spec
`docs/superpowers/specs/2026-07-13-opening-detail-right-column-redesign-design.md`.

---

## Opening Detail Mobile Overhaul (2026-07-18, PR #53, branch `claude/mobile-ui-opening-details-ph33t8`)

Implemented Claude Design handoff **"Opening Details Mobile 2a — one data
surface"** at ≤767px. A `useIsMobile()` matchMedia hook (safe desktop default in
jsdom/SSR) branches `OpeningDetailPage` into a mobile tree (AD-012 in
context.md); desktop keeps its two-column layout.

**Mobile layout (top → bottom):** compact left-aligned header, swipeable tag
row, star + "Saved to repertoire" toast; board card with a control row
(`‹‹ ‹ ›`, Practice, `…` → **PositionSheet** bottom sheet with FEN/Copy/Analyse)
above a full-width move row — a horizontal carousel (auto-scrolled to the
current move) that expands to the whole line as a wrapped notation grid
(`renderMoveNodes` shared by both). **Editorial reading zone**: Overview +
Common plans share sentence-case section headings over un-carded left-rule
prose; Overview has a 4-line clamp + Read more. **MobileDataSurface**: W/D/L
gradient strip, sticky scrollable LevelLens pills (card uses `overflow: clip` so
sticky works), level stats with loading dim + snapshot fallback
(`useExplorerQuery` exposes loading/failed), collapsible breadcrumb,
Continuations + "Instead of X" stacked rows (shared rules extracted to
`lib/openingBook.ts`). **MobileMasterGames** collapsed accordion; CommonPlans
`mobileGroups` layout; **MobileResources** accordion + swipeable search pills.
**SearchOverlay** replaces TopBar's bare mobile search: empty state = Recent
(`lib/recentOpenings.ts`) + My repertoire (cap 5) + Surprise me; live results
with Searching…/no-results states. Legacy `MobileSearchOverlay` + global CSS
removed.

**Also in this PR:** desktop right column reordered Overview → stats → book;
scroll fix — `ScrollToTop` on route change + move strip scrolls its container
horizontally only.

**Files:** `components/detail/mobile/` (4 components), `SearchOverlay`,
`useMediaQuery`, `useExplorerQuery`, `openingBook.ts`, `recentOpenings.ts`,
LevelLens `scrollable`, CommonPlans `mobileGroups`, App `ScrollToTop`, page +
css. Design-system lockstep: preview cards `components-opening-detail-mobile`
(new) + right-column (reordered), 2a mock in `project/explorations/`. No token
changes. Docs: user-journeys, context.md AD-012. Verified: 323 frontend tests
(35 new); tsc/ESLint/Prettier clean; Playwright at 390/320/1280px.

## 2026-07-30 — One search row for all three surfaces (`ux/phase-5-analyse`)

Typing changed how an opening was **drawn**, not just which were listed — three
result-row implementations and two hub rows across two type scales.
`shared/SearchRow.tsx` now serves every surface and both states. Fell out of it:
the hero hub panel had _zero_ padding ("Recent" read as clipped); the top-bar
dropdown was pinned to its 240px field, which is why Surprise me dropped its
visible hint there; the results list showed under four of twenty. Leading icons
dropped entirely — they put the name at 39px before typing and 13px after, and
only repeated the section heading. Surprise me keeps an orange label (an action
among destinations, the rule `.cancelBtn`/`.back-link` already follow) but no
icon: Sparkles reads as AI, shuffle/dice as a mode or a gamble, a gift or
mystery box as a reward. Mobile's hero now hands off to the full-screen overlay
instead of running a second search model on one screen. Spec §3.3; parity guard
at `shared/__tests__/search-row-parity.test.tsx`.

## UX review phases 0–3 (2026-07-27..28)

Moved out of `progress.md` on 2026-08-02 to keep it under 100 lines.

- **0 — systemic.** Button tiers, self-labelling `ResultBar`, decorative orange
  removed, sentence case throughout, focus ring, 44px star target.
- **1 — Discover closes the loop.** `Toast` with Undo, star on every card,
  persistent top-bar search, `SearchHub`, `/repertoire`, mobile tabs.
- **2 — `GET /api/openings/browse`.** Items, `total`, `remaining` and facet
  counts from one request, so the count and the grid cannot disagree.
- **3 — the faceted filter bar.**

## Analyse summary card row (2026-08-02)

Full rationale lives in the maintainer notes at
`design-system/project/preview/components-analyse.html`, which record what the
three cards now agree on (bottom-anchored figures, one 8px bar height, one 20px
headline tier, one micro-label style) and what was deliberately left alone (the
two opening cards keep their single-fill rate bars; mobile keeps its three stat
tiles rather than adopting the desktop record card).

## Progress one-liners archived 2026-07-20 (June–early-July 2026)

- **Ko-fi tip jar** (2026-07-11): site-wide footer support link
  (`ko-fi.com/wfred`) via a `KOFI_URL` constant in `Footer.tsx`; `.support`
  shares the `.contribute` link styling. Reworded the adjacent feedback link
  "Help make Opening Book better" → "Send feedback". Added `.claude/launch.json`
  (web dev-server preview config).
- **Analyse Dashboard Redesign** (2026-07-07, PR #45): personal-performance
  tokens (sage/grey/brick — losses no longer glare cream), carded performance
  sections (desktop + mobile family cards), slim distribution bars, warm
  hovers/popovers, sort-menu a11y polish, dead mobile-row path removed.
- **Review Remediation — Perf + Feature Fixes** (2026-07-06): implemented review
  §1.1–1.3 + §2.2–2.4 — route splitting + static MiniBoard (main chunk 409→189
  kB), lazy Analyse index fetch, self-hosted fonts, sharded edge SEO lookup
  (16×~107 kB), `/api/openings/all` → 410, aggregate `/api/openings/page/:fen`
  (5 calls → 1), `api/data/` now the single canonical data home (copy gotcha
  gone), PersonalOpeningStats refactor, practice lines extend into popular
  continuations, cards are real links, audio fetch path removed, copy/chip nits.
  724+200 tests green.
- **Project Review — Perf + Features + Video Experience** (2026-07-02): full
  review vs the learning-resource goal, split across
  `docs/reviews/2026-07-02-project-review.md` (perf P1–P11, ops S1–S4,
  learner-journey feature ranking, master-games/journey addendum) and
  `docs/reviews/2026-07-02-video-experience-review.md` (verified the improved
  video index NEVER shipped — both copies stamped 2026-03-15, old 28.2%/7.9%
  baseline still live; ship checklist + discovery plan V1–V6 incl. family
  fallback, embedded player, chapter-level matching). Also found ALL popularity
  stats dated 2025-07-15 and E2E specs absent from CI; the "16 broken tests"
  note was stale (716+198 green).
- **Video Matching — Intra-Family Variation Guard** (2026-06-23): family matches
  on sub-variation pages kept only if the video names the variation
  (`specific_variation_keywords`); offline re-score: coverage 67%, top-200
  81.5%, #1-specificity 61.9%, cross-family 0%.
- **Video Pipeline Fixes + Assessment** (2026-06-13): assessment doc + Tiers 1+2
  — family compatibility, specificity scoring, tiebreakers, word-boundary
  pre-filter, config-driven weights/tiers, DB persists description/tags,
  `audit-video-matches.js` harness. Ship via backfill → rematch.
- **Common Plans Mismatch — Investigation + Proposal** (2026-06-12):
  `getECOAnalysis` serves the alphabetically-first record per ECO bucket (95.9%
  of pages); audit script + provenance proposal added, no code fix yet.
- **Design Review Fixes — Fake Stats + Search Dropdown** (2026-06-11): killed
  `Math.random()` W/D/L on OpeningCard; fixed dropdown stacking (fill-mode
  `both` → `backwards`); suggestions show distinguishing move tails.
- **CI Green-Up** (2026-06-06, PRs #35/#36/#37): four pre-existing CI bugs fixed
  (lint path, ESLint/Prettier conflict, coverage permissions, codecov badge);
  branches coverage 90.23%.
- **Opening Family Rollups** (2026-06-06): Analyse groups openings by family
  with expandable W/D/L rows (shared `DistributionBar`), per-side group/sort
  controls, 28-family taxonomy + `GET /api/families`.

## Compressed out of progress.md (2026-08-28)

Trimmed to keep `progress.md` inside its 100-line cap when the crawl-graph entry
was added. Full text as it stood:

- **Win-rate filtering**; central ARIA tooltip component. (Win-rate _sort_
  rejected: a min-sample floor makes `total` depend on `sort`.)
  **`rankNotableGames` dedupes by exact player name**, so "Caruana, F." and
  "Caruana, Fabiano" are two. **React 19 / Testing Library** compatibility is
  the standing thing to watch during upgrades.
- **Search is not a real combobox** — its biggest remaining gap. No
  `role="combobox"`/`listbox`, `aria-expanded`, `aria-activedescendant` or live
  region, so a screen-reader user gets no signal when results arrive.
- **Toasts need one host, not one per component.** Every `useRepertoireToast`
  caller renders its own `.toast` at one fixed slot, so two within 4s cover an
  Undo (2026-08-04).

## Accelerated Dragon video matching — full activeContext text (2026-08-10)

Displaced from `activeContext.md` on 2026-08-28 when the crawl-graph task became
current. The four causes, each confirmed against the real corpus:

**A description is not a subject.** Series descriptions cross-link their sibling
episodes, so every Hanging Pawns Sicilian lecture name-matched every other
Sicilian page at `content_exact` +60 — above a family match, and past the
intra-family guard, which only fires for `matchType === 'family'`. Five of that
page's ten videos came from one link. A description hit now counts on a
variation page only when the title names it too. "Variation page" is the colon
in the name, not whether `analyzeVariationMatch` found segments — a one-short-
word variation ("Kan") yields none, and calling that a family page let the
cross-links back in.

**An alias can be the page's own family name.** `parseAliases` splits on commas,
so `"Sicilian Defense, O'Kelly Variation"` gave the Kan page a bare
`"Sicilian Defense"` alias — a title match worth 80 on every generic Sicilian
video, past both guards. The Kan page led with a Najdorf lecture at 165.

**The corpus was a ratchet.** Matching writes back only the top 10 per opening,
so `videos` held 1,733 of the 10,190 ever fetched and `pipeline:rematch`
re-scored that table. `lib/enrichment-corpus.js` reads the cache back as matcher
input: 1,733 → 6,903 videos, zero API calls. Tiers go through
`lib/channel-tiers.js`, normalised to letters and digits — the config says
"Chess Network", the channel is `ChessNetwork`, and a raw compare cost it 60
points and 183 videos.

**Ties fell to view count.** Ties now break on how much of the variation the
title names — persisted as `opening_videos.variation_rank`, because
`getTopVideosForOpening` re-derives the displayed order in SQL and fixing only
the JS sort changed nothing at all.

6,010 of 12,377 pages changed; #1 names the variation on 47.7% → 54.2% of
sub-variation pages, top-3 49.5% → 55.7%, contamination 0%, median
pages-per-video 11 → 6. Coverage 72.7% → 72.1%, top-200 183 → 178.

## The corpus had no crawl graph — full activeContext text (2026-08-28)

The July de-indexing fix worked — production serves real pre-hydration content
and all 12,377 openings have their own description — but impressions did not
recover. Search Console, 90 days to 2026-08-26: 5,750 pages indexed earning
4,810 impressions at average position 12. **Indexed and not served.** Nothing
linked into the corpus: the navigator links existed only in the React render, so
the sitemap was Google's sole route in and 3,615 pages sat in "Discovered —
currently not indexed".

**Shipped and verified live** (PRs #80, #81, #82): ancestor and related-opening
links in the pre-render (`SeoEntry` slots 10-12, built by `TreeService`);
unknown paths 404 via a shared `STATIC_ROUTES` constant `App.tsx` type-checks
against, with trailing slashes 308ing to the canonical form;
`/personal-explorer` a `vercel.json` 301; link targets mapped through
canonicals; `SHARD_COUNT` 64 → 96. The audit gate now runs on Windows.

**Four corrections the design missed, all found by running it, all recorded in
`docs/proposals/2026-08-28-crawl-graph-design.md` §9.** Ancestor chains average
9.7 not 2.6 (the sample was ecoA's shallow head), so the breadcrumb dedupes by
consecutive name like `deduplicateAncestors` and caps at root plus two.
`lastmod` was wrong twice — mtime does not survive CI, then `git log` returned
the shallow-clone graft boundary, shipping 2026-07-27 where the truth is
2026-06-06. **Production now emits no `lastmod` at all**, deliberately.

The recurring failure was verifying on the machine at hand: a Windows-only green
suite, a Linux-only wrong path, a shallow-clone-only wrong date. Both rules are
in `AGENTS.md` now.

Success metric: "Discovered — currently not indexed", 3,615 on 2026-08-28,
re-checked in four to eight weeks. Not impressions.

## Compressed out of progress.md (2026-08-29)

- **One search behaviour, not three — and ECO codes actually work** (2026-08-03,
  on `claude/player-details-layout-qxa1mo`): three fetches, two debounces and
  two no-results strings became `useOpeningSearch`; only the hero had expanded
  abbreviations. Exposed that `eco` is not a Fuse key, so `B90` gave 0 results
  wherever there was no local index. Saved openings now win ties.
- **Mobile search overlay closes on tab navigation** (2026-08-03) and **the
  filter sheet's grabber actually drags** (2026-08-02): both were affordances
  that looked real and did nothing — the overlay outlived the tab that
  navigated, and a 36×4 pill promised a drag on a device with no Escape key.
- **Analyse summary cards rebuilt into one row** (2026-08-02): reverses phase 5
  §3 on composition. Exposed a latent defect — W/D/L were tallied inside the
  classified branch, so a real result with an unrecognised opening vanished.
- **TopBar search field sized to its own panel**, **Discover's empty repertoire
  slot got its box back** (2026-08-02).

---

## The Dependabot backlog, third pass (2026-08-30)

Three more PRs after #92, all cut from the tip `fc1a43c9` — base SHAs checked,
so the stale-branch trap did not apply. #93 (react-refresh 0.4.26) and #95
(concurrently 10.0.5) merged; #94 was answered by deleting the dependency, #96.

**#93 is the `ignore` entry behaving.** It pins `>=0.5.0`, so the 0.4 line still
flows as an ordinary `npm-development` bump and Lint stays green — the check
that produced 149 errors on #76 and #89.

**#95's green checks did not cover the thing being changed.** No workflow runs
`concurrently`; it is named only by `dev` and `start`. Verified by installing
v10 in a scratch directory and pointing it at the real commands — Vite on 3000,
nodemon plus the API on 3010. Same shape as #88's `tqdm` bump.

**#94 bumped a package nothing uses.** Root Jest is `testEnvironment: "node"`,
so is `packages/api`, no `@jest-environment` pragma exists, and `packages/web`
runs Vitest against its own `jsdom@23`; `jest-environment-jsdom@30` beside
`jest@29` would have been a live mismatch. Dropped with `cross-env` in #96,
because **deleting the dependency is the only thing that stops Dependabot
proposing it** — closing suppresses one version, per #76 → #89.

**Both open decisions are now made.** `open-pull-requests-limit` stays at 5:
raising it mattered only while #77 and #78 held two npm slots, and the
flat-config migration closes both. Root `engines.node` is `>=20.19.0`, the floor
ESLint 10 actually needs, rather than concurrently 10's `>=22` — CI runs Node 20
and a manifest that declares its own CI unsupported is the worse error. It is
the only Node declaration in the repo and it is a range, not a pin, so Vercel's
function runtime is unaffected.

Full triage: `docs/reviews/2026-08-29-dependabot-triage.md`.

---

## The Dependabot backlog, second pass (2026-08-29)

Four PRs a minute after #87 landed. #88 `tqdm` ≥4.70, #90 `dotenv` 17.4.2 and
#91 `cross-env` 10.1.0 merged; #89 was #76 wearing a new version number.

dotenv 17 was the only real behaviour change and cannot reach production —
Vercel serves `api/*.js`, none of which require it. v17 prints a banner to
stdout on every `config()`, so `dev:api` gained two lines of advertising; both
calls now pass `{ quiet: true }`.

#89 is why `.github/dependabot.yml` carries one `ignore` entry (#92): closing a
Dependabot PR suppresses only the version closed, and react-refresh 0.4 → 0.5 is
a `0.x` minor, so it rides along with every future dev bump and takes the group
red. **Delete the entry when #86 lands.**

## Jev rejection filter for videos (2026-10-02, #157)

Moved out of `activeContext.md` on 2026-10-03. The pipeline ends by removing
pairs Jev confidently rejects (`mentioned_only`/`not_about`, P(good) < 0.4):
`tools/video-pipeline/lib/jev-filter.js`, answers cached in
`tools/data/jev-relation-cache.json`. Applied to the index it removed 31,605 of
72,283 position pairs; top-200 own-page coverage went 178 → 172, then 181 after
`config/video_pins.json` added 18 Jev-nominated, judge-confirmed videos. Parked:
a rubric-scored blind judge baseline of the top-200 pages' top 3 videos
(`docs/video-matching-and-jev.md`, "What's next"). Full results:
`docs/proposals/2026-10-02-jev-video-experiment.md`.

## Style tags — pilot (2026-10-03 to 2026-10-04)

Fixed six-axis taxonomy with hidden middle values (`docs/style-taxonomy.md`),
replacing 265 sprawling LLM tags. 105 variations researched with sources by
Sonnet subagents, tagged independently by Sonnet (compact states) and Jev, with
an Opus judge for clashes between shown words. 42/42 anchors, 84% agreement;
Closed narrowed to a locked centre after it took 42% of games; middle-value
disputes take Sonnet's answer after a blind audit (13 of 14). Owner reviewed the
table and set the Old Sicilian to Intermediate (`overrides.json`). Full results:
`docs/proposals/2026-10-02-opening-style-classification.md`.

## Compressed out of progress.md (2026-10-05)

- **Fourth pass: nine majors, five merged** (2026-08-31, #98-#114): helmet 8,
  googleapis 176, react-router 7, lucide-react 1, express 5; green checks lied
  three times. **`archive.md`.**
- **Worked the Dependabot backlog to empty, bar #86** (2026-08-29/30, #71–#75,
  #79, #85, #88, #90–#93, #95, #96): sixteen PRs across three passes — eleven
  merged, #76 split to drop `eslint-plugin-react-refresh` 0.5, #77/#78/#89 left
  blocked on #86. Four false greens, every one a bump no workflow covered: a
  Dependabot branch is tested against the `main` of the day it opened (#75
  silently lost two tests); local npm 11 writes a lockfile CI's npm 10 rejects;
  `tools/analysis` has no CI; nothing runs `concurrently`. Closing a PR
  suppresses only that version — #76 returned as #89 — so #94 was answered by
  deleting the dead dependency. `docs/reviews/2026-08-29-dependabot-triage.md`.

## Splitting the `irregular` family (2026-10-02, #159)

`irregular` held 940 positions, from 1.e4 to the Grob, so its family shelf (the
video fallback for pages with no videos of their own) was a grab-bag. It was 16
of the 19 top-200 pages that fall back to a shelf. Three new families in
`data/families.json`: `queens-pawn` (Queen's Pawn Game, 210 positions),
`kings-pawn` (King's Pawn Game, 157) and `offbeat-e4` (Offbeat 1.e4 Defenses,
110). Six narrow re-routes in `data/family-overrides.json`: 2…Nc6 → `italian`,
London-named → `london`, 1.d4 g6 → `pirc-modern`, Neo-Indian → `nimzo-indian`,
Veresov → `trompowsky`, and a mislabelled B01 → `scandinavian`. `irregular`
keeps 421 flank and offbeat positions; top-200 pages on its shelf 16 → 4.

`tools/family-taxonomy/tests/family-taxonomy-data.test.js` pins the real
taxonomy and fails when the committed ECO files drift from the resolver.
Analysis and decisions: `docs/proposals/2026-10-02-irregular-family-split.md`.
Left open: 1.g3 (Hungarian, Benko Opening) stays in `irregular` because KIA's
own shelf is contaminated; the 192 `uncategorised` positions get no shelf.

## Style tags — follow-ups (2026-10-05)

Follow-ups: split the Maróczy Bind (5.c4) out of the Accelerated Dragon; fix the
Dragon description (describes the Accelerated Dragon); the intent parser
misreads "solid response to e4", "solid e4 openings", "… for white" and
"advanced sicilian defence" (all older than the tags); `search-by-category` and
`search-categories` still read the old tags and have no caller; saved repertoire
entries keep their old level. A protected preview shows Vercel's login on a
direct `/opening/` load (middleware fetches `/index.html`).

## Backlog split into issues and an idea pool (2026-10-21)

`docs/backlog.md` is now the ranking, the decisions and the ideas not yet ready.
An item becomes a GitHub issue once it has a clear problem, a "done when" and a
link to its review or PRD; its bullet becomes `→ #N`. The five **Next** items
are #195–199. **Now** was done apart from the popularity refresh, which was
already parked and moved to **Parked**. `AGENTS.md` points here. Owner's call: a
trial on Now/Next first; move the rest only if issues get used.

## Content review, batch 1 (2026-11-01, #208)

`ledger.json` had no predecessor: ECO records carry only
`analysis_json.last_enriched_at`, the generation date. The seed marks the 105
brief-audited roots reviewed on 2026-10-11 (32 `fixed`, 73 `ok`); before
seeding, each of the 32 was checked to have changed in #171. The audits' claims
are paraphrased, so a substring check against the text proves nothing.

Views came from PostHog HogQL in Chrome (the extension truncates long results,
so rows were read 14 at a time). 10 of 142 paths match no ECO record: transposed
positions with no text, a moves-style path and an underscore-encoded FEN. The
queue ranks by distinct people first, because one visitor reloading a page
counted 7 views.

Errors in the 17 fixed pages, 31 fields: bishop colour (Bf4 ×2, Bb2, Bg5),
pieces or pawns that aren't there (a d4-pawn in the Four Pawns, a semi-open
c-file in the Caro-Kann, Nf3 after 1.f3, an e3 after the e-pawn was exchanged),
a pin and a "damaged structure" that don't exist after ...Bxf3 Bxf3, Qa4+ given
as check with Black castled, and three misread positions (Walkerling 4...Qxd5
hangs the queen; Bronstein KID is a queen sacrifice, not a trade; the
Blackburne-Shilling after 5.Nxf7 is Black's mating trap). The move check found
no illegal sequence in 50 pages: the errors are about the board, not notation.
