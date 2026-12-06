# Active Context

**Date:** 2026-12-04

## Current Task: PR #268 — phone breadcrumb links, and plan routes in words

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

## Previous Task: land the plans work on `main` (#235, merged 2026-12-04)

#235 merged with a merge commit so `overnight/233-plan-references` keeps merging
`origin/main` cleanly. Merge the routine's draft PR with a merge commit too,
never squash: `tools/content-review/README.md` → Overnight routine. Monthly
review #262 conflicts with 228 in four ECO files and `ledger.json`: redo it on
`main`. Left for issues from the pre-merge review: tag → plan link, faint
arrows, out-of-turn drawing. Detail: `archive.md` (2026-12-03, 12-04).

Running `plan-check` or `build:vercel` locally rewrites tracked files
(`plan-check-summary.md`, sitemaps, `family-coverage-report.json`); restore them
before committing.

Standing: search ranking stays paused until the analytics review (`archive.md`).
