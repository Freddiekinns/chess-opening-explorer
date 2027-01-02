# Frontend rules

Tests go in `packages/web/src/**/__tests__/`.

## Styling

**When you modify a component's styles, extract them into a `.module.css` file
next to the component as part of the same change.** No standalone migration PRs
— piggyback on work you're already doing. Roughly 30 components are migrated;
the rest still use the global `src/styles/simplified.css`.

Design tokens stay global in the `:root` block of `simplified.css` — reference
them as `var(--space-6)` from module files, never hardcode hex values. Also
staying global: base element styles, `@keyframes` shared across components,
`prefers-reduced-motion` rules, and shared base classes (`.btn`, `.eco-pill`,
`.complexity-tag`, `.style-pill`) until every consumer is migrated. A component
can mix global and module classes: ``className={`eco-pill ${styles.badge}`}``.

When removing rules from `simplified.css`, watch for comma-separated selectors
shared with other components — only remove the selectors you're migrating.

## First load

`vite-plugins/firstLoad.ts` and `middleware.ts` between them decide what a page
downloads before React runs. The parts depend on each other:

- **Each route's chunks and data are named in the HTML.** index.html carries the
  landing page's links and a JSON block of every route's files; the middleware
  swaps in the right ones (`lib/routePreloads.ts`), plus an opening's own data
  file. A new route needs an entry in `PAGES` in the plugin and in
  `pages/index.ts`.
- **The unfiltered Discover grid is a static file**, made at build time from
  `BrowseService`, so a first visit never waits on a cold function. A filter, a
  saved level or a later page asks the API. Dev and tests have no file and
  always ask the API.
- **The app's stylesheet does not block the first paint** and `main.tsx` turns
  it on before rendering. Keep the link in `<head>`: Vite appends route
  stylesheets there, and an app stylesheet after them wins ties it should lose.
  That moved the opening page's right column 12px and no test noticed.
- **Fonts load when the app starts.** The fallback faces in index.html are
  scaled to them so the swap moves nothing. Changing a font means measuring
  those again.
- **Pages go through `pageComponent`, not `React.lazy`.** A lazy page suspends
  even with its chunk loaded, and React then holds the spinner for 300ms.
- **PostHog waits for the page to load and go idle.** Events queue until then.

### The home page's first screen

`vite-plugins/homeShell.ts` renders `BoardHomePage` at build time, once for a
computer and once for a phone, and puts both in index.html with the page's
stylesheets written out. The heading shows in 0.3 s instead of 0.8 s on a slow
laptop. React draws the same markup over it, so there is no copy to keep in
step.

- **index.html is every route's document.** Each piece is between `home-shell`
  markers and `withoutHomeShell` (`lib/homeShell.ts`) takes them out in the
  middleware. A new branch there that returns index.html must too.
- **Someone with a saved repertoire, or on a shared line, keeps the spinner**:
  their first screen is another one. A small blocking script decides.
- **The page now also renders in Node**, so nothing it does while drawing may
  need a browser beyond `window.location`, `matchMedia` and a guarded
  `localStorage`. The build fails if no heading comes out.
- **The first paint waits for no other file.** As files, the stylesheets and the
  small script queued beside the app's scripts: 2.1 s on a slow phone against
  1.15 s. They cost 17 kB more in the page. Changing the script changes its hash
  in `vercel.json`'s content security policy; `first-load.test.tsx` says so.
- **Measure over HTTP/2.** On HTTP/1.1 its stylesheets queue ahead of the
  scripts and the app looks 0.2 s slower than it is.

### Static data

`vite-plugins/staticData.ts` writes what the API would answer to
`assets/data-<hash>/` at build time, from the same services, and
`lib/staticData.ts` reads it. A file takes about 75 ms every time; the API took
0.1 to 2.7 s by whether its function was awake (2026-12-28).

- **Discover** with one filter at any level and sort, four pages of it with
  none, and the 1,000-opening search slice per level. Two filters, or deeper
  pages of a filtered grid, ask the API.
- **Every named position** and its videos and studies, 2,048 files each, about
  60 MB and 30 s of build. `lib/staticFiles.ts` holds the names and the packing.
- **A position with no name has no file.** The page works out which moves lead
  back to the book from `book.bin`, a hash of every named position.
- **Every reader falls back to the API**, for dev and for a tab older than the
  last deploy. `static-data.test.ts` checks that both say the same.

`vite dev` does none of this. Check a change with `npm run build:web` and
`npm run start:web`.

## The board: the home page and every opening

`pages/BoardHomePage.tsx` draws `/`, any unknown path and `/opening/<fen>`. The
routes share one component constant (`pages/index.ts`), so React keeps the board
and the home page mounted from one to the other.

- **An opening has one address, `/opening/<fen>`**, whichever way you came and
  whatever order its moves came in. The order, the side and any moves ahead are
  in the history entry's state (`hooks/useBoardLine.ts`), never a second
  address. A position with no name stays at the last opening that had one, with
  its line after the `#`; an old `/#e4-c5-black` link moves to its opening. A
  hash whose first move can't be played is home.
- **A shared link adds only what differs** after the `#`: the side, the order of
  moves, a computer's open tab (`sharedHash`). Analytics strips it, since a line
  can come from someone's pasted game.
- **The first move away adds a history entry and the rest replace it**, so Back
  is where you were, however far the line went. Stepping through moves already
  made isn't a page view (`scrub`).
- **Arrows are off on an opening you came to by name** and on while finding one
  by its moves (`exploring`): next to a name, they read as its own moves.
- **A phone's page is one scroll, with nothing pinned** (`PhoneOpening`). The
  name has a box of one height and the board a size set by the window, so
  stepping through a line moves neither. Both are sums over the parts above and
  below: change one and check 390 by 664. A computer has tabs beside the board.
- **Home's ways on stay on the first screen**, down to 1280 by 633 and 360 by
  640 (`home-board.spec.ts`). A kind's `blurb` is one line, so tabs don't jump.
- **An opening draws no canonical, `og:url` or JSON-LD**: only the middleware
  knows which address owns a board that has two.
- **Nothing on the board waits for a function.** Positions, videos and studies
  are static files (see "Static data" below); the API answers in dev and when a
  file is missing. The first screen asks for nothing: `virtual:home-board` holds
  the start position and the picks.
- **The likely next answers are fetched while the visitor reads**: the five
  replies on show, then the tabs, their data and practice once an opening has
  been up for 300 ms (`useSettled`). Not with the browser's data saver on, nor
  without static files, where each would be a function call.
- **Read an answer through `answerCache`'s `useAnswer`**, never from a `Map` in
  an effect. An answer that landed between the render and the effect used to
  leave "Loading…" up for good (`late-answer.test.tsx`).
- **`chess.js` loads on idle or first touch** on the home page, so nothing the
  page imports may need it: `lib/planSide.ts` is apart from `planReferences.ts`
  for that. An opening's page names it in the HTML. `react-chessboard` loads
  with Practice, ahead of the click. `ExplorerBoard` is its own board for that
  reason.
- **Practice carries a short opening on to the learner's fourth move**
  (`lib/practiceLine.ts`): many openings are one move for their side. Opponents
  play what is most played at the learner's level, the learner's side what
  players over 2200 do. A switch of sides gets a new line, so practice starts
  again at Watch.
- **Anything that opens an opening uses `useOpenOpening`**, which goes to its
  page with its line and side.
- **The first screen is for choosing where to go**, so it holds little: search,
  three openings and the ways on (`WaysOn`). A computer shows one kind of pick
  at a time, by CSS so the others' links stay in the page. The first build put
  21 controls on a phone's first screen.
- **A phone's home page has no board.** The board at the start is an address of
  its own there, `/#white` or `/#black` (`isBoardAtStart`); a computer reads the
  same address as home, unless there is a line to step back into. Home is Back
  or Discover.
- **One search box at a time.** The home page's own is in view until it is
  scrolled past or an opening is up; only then does the top bar show its own.
- **Paste a game is on no page** since 2026-12-31 (owner's call): it moved to
  `/analyse` after three visits used it in ten weeks, and left with the board
  redesign there. `PasteAGame` stays in the repo until a clean-up.
- **`/analyse` draws the player's games on `ExplorerBoard`** (`AnalyseBoard`).
  `analyseGames` builds a position tree per side; the board plays only moves
  from it, so it needs no chess.js. A row replays its opening's moves with
  chess.js, loaded on the click (`replayMoves`). Clicks send `analyse_action`.
  **Weak spots** (`weakSpots.ts`) are positions from 4 or more games that scored
  15 or more whole points under the side's own score, with a loss: positions,
  not openings, since 100 games rarely give one opening 4. A computer's third
  tab, a phone's switch over the moves; a spot flips back to Next moves, and the
  tab or switch is the way back to the list.
- **The picks are chosen by hand** in `lib/homePicks.ts`; their text is the
  opening's own overview. A line with no opening page fails the build.
- **The bottom tab bar stays with an opening up.** It was hidden once to give
  the board its height, and that cut a phone off from Analyse. It has no
  Repertoire tab (owner, 2026-12-29): home has the last three saved and See all.

## Search

All three search surfaces — the home page's (`SearchBar`), `TopBarSearch` and
the mobile `SearchOverlay` — call `hooks/useOpeningSearch.ts`. **Do not add a
fetch, a debounce, a local index or a no-results string to a search component.**
Query shape (abbreviations, ECO codes, moves, the debounce constant) lives in
`lib/searchQuery.ts`; the shared index slice in `lib/searchIndex.ts`; local
ranking in `lib/localSearch.ts`; the saved-opening tie-break in
`lib/searchRanking.ts`; Surprise me in `lib/randomOpening.ts`. Rows come from
`SearchRow`, the blank state from `SearchHub`, the dead end from
`SearchNoResults`.

Each surface keeps only what genuinely differs: focus and teardown, the keyboard
cursor, and where a chosen result goes. `search-surface-parity.test.tsx` pins
that the three ask the same question, give the same answer, and take the same
time to do it.

### The two halves, and why they have to agree

A query paints twice. `useOpeningSearch` ranks the locally held slice on the
keystroke, then replaces that list with the server's a few hundred milliseconds
later. The slice is fetched once per page from
`/api/openings/search-index?limit=1000` on the first character typed anywhere —
never on mount, and never per surface. It used to be a prop only the landing
page supplied, which is the whole reason the hero felt instant and the top bar
felt broken.

`lib/localSearch.ts` implements the server's bands
(`packages/api/src/services/search/NameIndex.js`) deliberately, and
`lib/__tests__/local-server-parity.test.ts` imports that CommonJS module and
runs both over the same openings. If the two rankings drift the results
reshuffle under the cursor while the user is reading them, which is worse than
the wait it replaced. **Change one ranking and you change both.**

The local pass is paint-ahead and never the final answer — the server sees all
12,377 openings against the slice's popular thousand, and it can read a
misspelling. One request per query: the plain-search fallback that used to
follow an empty semantic search is gone (see the `search-ranking` skill).

### Search index sizes

The search index has two sizes and both are earned by a user action, never by a
page load. `?limit=1000` (207 KB) is the slice every search surface ranks
against; `lib/searchIndex.ts` fetches it once, on the first character typed into
any search box. The full index (3.0 MB) has exactly one caller — the PGN lookup
behind Analyse, on its first run, which cannot identify a position outside the
popular thousand. The landing page used to pull the slice on mount for the hero
alone, so every visitor paid for a search most of them never ran.

With a level saved, the slice is `?limit=1000&band=<band>`, cached per band: one
slice per level a visitor actually picks, never all five. The level itself is
`hooks/useMyLevel.ts` (the `openingbook:my-level` preference, live across
components and tabs); Discover and search rank by it, it stays out of the URL
and out of Clear filters, and its setter is the one place `band_select` is
tracked.

## Common plans

`lib/planReferences.ts` turns plan prose into the references the board draws
(`PlansTab`, `CommonPlans`). `tools/content-review/plan-check.js` imports the
same file through Node's type stripping, so **keep it to `chess.js` and erasable
TypeScript** (no enums, no parameter properties): anything else breaks the
overnight content review, not the build. A word the parser can't place must
return nothing (plain text), never `invalid`, or the routine's count of plans to
fix jumps. Run `plan-check.js` before and after a parser change and compare;
what it reads and its traps are in `tools/content-review/README.md`.

## Data on the page

**Missing stats are `null`, not `undefined` — guard with `!= null`.**
`popularity_stats.json` carries an entry for all 12,377 positions, but 16 of
them hold `"white_win_rate": null, "games_analyzed": 0`, and
`BrowseService.toItem` passes those nulls through rather than omitting the keys.
A `!== undefined` guard lets them past and `Math.round(null * 100)` is `0`, so
`OpeningCard` drew "White 0% · Draw 0% · Black 0%" for openings with no data at
all — the fabricated-data trap wearing a type coercion.

Nothing large is fetched on mount. One small request does go out on load:
practice's puzzles (`lib/playThroughTest.ts`, a few KB, CDN-cached per page and
level), so its Puzzles step shows as it opens. That is one request per page
view.

## Imports

**Use relative imports for the shared package, not the package name.**

```ts
import { SomeType } from '../../../../shared/src'; // works on Vercel
import { SomeType } from '@chess-trainer/shared'; // fails the Vercel build
```

## CSS traps that have caused regressions

- **Never use `animation-fill-mode: both` or `forwards` with `transform`
  keyframes.** A retained transform (even `translateY(0)`) keeps a permanent
  stacking context, so later DOM siblings paint over — and click-block —
  overlays like the search dropdown. The `sectionReveal` entrance animation must
  use `backwards`; the end state equals the base state, so it looks identical.

- **Never let an entrance animation be the only thing that makes an element
  visible.** `.opening-card` sets `opacity: 0` and relies on
  `cardSlideIn … forwards` to bring it back, while the `prefers-reduced-motion`
  block sets `animation: none` on the same selector — so the whole Discover grid
  rendered invisible for anyone with reduced motion on. Fixed by restoring
  `opacity: 1` in that block, but the rule is: if you animate `opacity` from 0,
  either the base value is visible or the reduced-motion branch restores it.

- **Use `overflow: clip`, not `hidden`, on a card containing a sticky child.**
  `hidden` makes the element a scroll container, which becomes the containing
  block for any `position: sticky` descendant, so the child sticks to that box
  instead of the viewport. `clip` clips without establishing a scroll container.

## SPA scroll traps

React Router does not reset scroll on navigation, so a new page inherits the
previous page's offset and opens mid-page. The route-change `ScrollToTop` in
`App.tsx` handles this — don't remove it. The exception is a step on the board:
`useBoardLine` passes `EXPLORER_STEP` router state (`lib/openingBook.ts`) to
keep the offset, because walking a line is one task, not a new page.

`element.scrollIntoView()` scrolls **every** scrollable ancestor including the
document, so using it to reveal the active move in a horizontal strip yanks the
whole page down. Scroll horizontal strips by setting the container's own
`scrollLeft`.

## Mobile

At ≤767px `BoardHomePage` draws an opening with `PhoneOpening` instead of
`OpeningPanel`, by `useIsMobile()` (`hooks/useMediaQuery.ts`). Both are built
from the same parts in `components/home/` — never duplicate a fetch or a rule
per layout.

## Sample reports (Analyse blank state)

`src/data/sample-reports/*.json` are committed fixtures of real public games, so
they go stale. Regenerate with `npm run sample:generate`, which builds
`packages/shared` first — its `dist/` is not committed. The Analyse page prints
each fixture's `generatedAt` date beside the report so staleness is visible
rather than silent. See `tools/sample-reports/README.md`.

The generator and the page share one `analyseGames` in
`packages/shared/src/utils/personal-analysis.ts`. **Never reimplement the
reduction in the script** — the fixtures would drift from what the page renders
and nothing would catch it.

**An abort is not an error.** `usePersonalGames` aborts its `AbortController`
both on Cancel and when a second run supersedes the first, and the games fetch
then rejects with an `AbortError`. Reporting that put "signal is aborted without
reason" in front of the user under a red alert. Check
`controller.signal.aborted` at the top of the catch and return; the
`if (!data) return` guard after `analyseGames` only covers the classification
phase, not the fetch that Cancel usually interrupts.

Two traps in `packages/shared`: its `tests/` directory is run by **neither**
Jest nor Vitest, so tests for shared modules belong in the web Vitest suite; and
its top-level barrels re-export without file extensions, so `dist/index.js` is
unimportable from Node ESM — import `dist/utils/<module>.js` directly. Vite
rewrites the extensions for the web build, which is why this only bites in
scripts.

## Analytics

**Page URLs can carry a player's name** (`?username=` on `/analyse` and its
links to openings), so PostHog's `before_send` hook in `lib/analytics.ts` takes
that parameter out of every property. It has to be there, not in `trackEvent`:
the SDK adds `$session_entry_url`, `$referrer` and the whole of `$pageleave`
itself. Vercel's `<Analytics>` and `<SpeedInsights>` report the page URL too, so
`App` passes both a `beforeSend` that does the same. That hook covers only the
event's `url`: the browser's own `Referer` header on their requests to
`/_vercel/` still holds the full address. A new URL parameter holding anything
personal must be added to `withoutUsername`, which all three share.

**Page views are Vercel's, events are PostHog's.** Vercel Web Analytics is on
(dashboard → Analytics) even though its API answers "Web Analytics not found" —
a review once reported it disabled on that evidence. Custom events are Pro-only
there, so `trackEvent` (`lib/analytics.ts`) sends to PostHog EU, lazily and
**only on the `openingbook.xyz` host**: dev, tests and previews send nothing,
which is why nothing arrives from a local run. No `/ingest` proxy — the
middleware matcher would catch it and bill a middleware invocation per event.
Never send PII or search text; properties are small enums and ranks. The SDK is
`posthog-js/dist/module.slim`, which has **no history autocapture**:
`capture_pageview` silently recorded nothing but `$pageleave` on the first
deploy. `App` reports `$pageview` from the router instead, and `trackEvent`
reads the URL synchronously because callers navigate straight after tracking.
`capture_pageleave` is set explicitly: it defaults to following
`capture_pageview`, so turning page views off had left visits with no end time.
**Whatever a visitor can press sends an event**, because the share of visits
that do something is the measure of the board pages. Bounce rate and page views
can't be: each move onto a named opening is a page view. `board_move`
(`{ via }`: `board`, `list`, `instead`) is every move played, `board_open`
(`{ from }`) how an opening was reached, `board_tab` a computer's tab or a
phone's section link, `browse_filter` (`{ by }`) the full list's filters and
sort. `page_action` (`{ what }`) is the rest: `step`, `arrows`, `overview`,
`plan`, `pick_kind`, `study`, `master_game`, `lichess`, `search_elsewhere`. Add
a value there for a new control. `opening_nav`, the old pages' links between
openings, ended on 2026-12-29: compare it with `board_move` by `list` and
`instead` plus `board_open` from `parent`.

The play-through (what Practice opens) sends `playthrough_start`,
`playthrough_step` (`{ stage }`, each step reached, so the last one shows where
a learner stopped even when the tab closed), `playthrough_complete`
(`{ moves }`, after the test step, once a session), `playthrough_more` (`{ n }`,
extra puzzles), `playthrough_abandon` (`{ stage, of }`, `of` the line's length
in plies) and `playthrough_next`. `practice_*` events in PostHog are the older
practice's, gone since 2026-12-29. Testing it on production: PostHog can take ~5
minutes to show events, so a missing event is not yet a lost one — check the
browser's requests to `eu.i.posthog.com` for a 200 first. Test traffic is
excluded by the project's test-user filter, keyed on Device ID (=
`openingbook:anon-id` in localStorage); add a new test browser's id there.

### Browser crashes

`lib/errorReporting.ts` sends `client_error` through `trackEvent`: `error_name`,
`message`, `route` (the pattern, `/opening/:fen`), and `source` — `boundary`
(`AppErrorBoundary`, round the routes in `App.tsx`), `window` or `promise` (the
listeners `main.tsx` installs before the first render). One report per distinct
crash, five per page load. Aborts, extension errors and error events with no
error object ("Script error.", ResizeObserver notices) are dropped.

**Messages are scrubbed before sending**: URLs, query strings, emails and quoted
text go, because a message can quote what a visitor typed. An error we throw
ourselves must not put user text in its message unquoted. The event also
replaces `$current_url` with one that has no query string, since `/analyse`
takes a `?username=`.

A crash in the top bar or footer is outside the boundary: it still blanks the
page, but React hands it to `window`, so it is reported.

## E2E specs

`tests/e2e/` (Playwright) runs in CI as **Test E2E**. Every `/api` call is
answered by `tests/e2e/utils/mockApi.ts`, so only the web dev server starts; a
page that calls a new endpoint needs a mock there, or it renders its error
state. Specs select by role and accessible name, so a renamed button or heading
breaks them on purpose — they had sat at 8 of 9 failing for months on exactly
that before they were wired into CI. First run on a machine:
`npx playwright install chromium`.

CI retries a failed spec twice, so a flaky one still goes green. The run's
summary page names any that did (`tests/e2e/utils/flakySummaryReporter.js`): fix
it, or it will fail someone else's PR.

## Page download size

`npm run size`, after a build, adds up the gzipped JS and CSS that the landing
page and an opening page fetch without a click, and CI's Build job fails when
either is over its limit in `scripts/bundle-limits.json`. The failure names the
chunks that grew. Load the new code on demand first; if the page is worth the
extra download, `npm run size -- --update` records today's sizes plus 5 kB, and
the PR says why. A page's own lazy chunks are listed in `PAGES` in
`scripts/check-bundle-size.js`: add one there when it starts loading without a
click.

## Phone speed

CI's **Phone Speed** job runs Lighthouse on a slowed phone, over HTTP/2, against
the built site and the real API, for the home page and the Sicilian's page, and
puts the median of three runs on the run's summary page. It warns when a page
shows its main content (largest contentful paint) more than 5% later than
`REFERENCE` in `scripts/phone-speed-report.js`, and never blocks. It runs on
localhost, so it leaves out PostHog, the edge middleware and Vercel's CDN: read
it for change between commits, not as what a visitor gets. An opening's page
suffers most from that: live, the middleware's name and summary show first.

Its connection and processor are really slowed (`--throttling-method=devtools`).
Lighthouse's default works both out from a fast run, and counted every script as
holding up a heading that is in the HTML. To run it by hand, `PREVIEW_CERT`
names a folder with `key.pem` and `cert.pem`; without it the preview is
HTTP/1.1.

## Coverage

CI's Test Frontend job runs `npm run test:coverage` (here, not the root), which
fails below the thresholds in `vite.config.ts`. They are a ratchet set just
under the measured figures (2026-10-11: lines 82%, branches 74%): raise them as
coverage rises, never lower them to get green. `include` counts every source
file, so a file with no test shows at 0% instead of vanishing from the total.

## Conventions

- Respect `prefers-reduced-motion` for animations
- Measure `scrollHeight` for expand/collapse animations rather than CSS
  `max-height`
- A new third-party origin (script, fetch, image or iframe) goes in the CSP in
  `vercel.json` too. It is report-only, so a missing one shows in the console
  and breaks nothing yet. PostHog's hosts are in it although previews never load
  PostHog: a clean preview console does not cover them.
