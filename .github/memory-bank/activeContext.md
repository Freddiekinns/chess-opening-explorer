# Active Context

**Date:** 2026-12-08

## Current Task: PR #274 — UX/UI review and polish pass

`polish/ux-review-2026-12`. Removals and corrections only, no new elements.

- Phone Next moves lose the "In White's/Black's plan" tags (`plannedMoves.ts`
  deleted); family study shelf drops "Covers this variation".
- Cards and repertoire rows: the name is a `.stretched-link` over the card, so
  the star `<button>` is no longer inside an `<a>`.
- One type scale: Overview prose = plans prose (16px, full strength); card
  titles 18px; section headings in the headline face; all form controls inherit
  the page font (they were Arial).
- Orange back to a ribbon. Owner kept it on the title's variation half, and
  Lichess spellings (Defense/Defence) are never normalised.
- Left out: duplicate positions (SEO), Irregular Openings shelf pooling,
  Practice default side, muted greys under 4.5:1 on hover surfaces.

## Previous Task: PR #268 — phone breadcrumb links, and plan routes in words (merged)

Two fixes from two sessions in one PR (`fix/mobile-breadcrumb-links`).

- **Breadcrumb**: the collapsed phone breadcrumb's crumbs are links, so
  Googlebot (which renders the phone tree) sees links up the opening tree; the
  chevron alone toggles. `seo-crawl-graph` skill notes the ≤767px check.
- **Plan routes in words**: "Reroute the knight from f6 to d7 and then to b6 or
  c5" (Najdorf, Opocensky Modern Line) was four squares, f6 ringed with the
  pieces controlling it and no arrow. `lib/planReferences.ts` now reads "[piece]
  from X to Y (then to Z) (or W)" through the same `routeFor` check as
  `Nf6-d7-b6`; a route followed by "via" stays text. Over 41,062 plans: 178 new
  routes (127 now, 51 later), 33 matched phrases stay text, invalid unchanged
  at 50. Runbook: `tools/content-review/README.md`.
- Two sessions shared one checkout here and one switched branches under the
  other. Give a second session its own worktree.

Running `plan-check` or `build:vercel` locally rewrites tracked files
(`plan-check-summary.md`, sitemaps, `family-coverage-report.json`); restore them
before committing.

Standing: search ranking stays paused until the analytics review (`archive.md`).
