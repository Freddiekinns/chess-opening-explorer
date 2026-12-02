# Active Context

**Date:** 2026-12-02

## Current Task: plans diagram and plan references (#230, #228)

PR #234 (`feat/230-plans-diagram`) and #235 (`feat/228-plan-references`, on
#234) are green and up to date with `main`; how they land is the owner's call.
The overnight content routine (#233/#208) pushes to
`overnight/233-plan-references`; its #236 is merged into 228.

- **Parser** `lib/planReferences.ts`, shared with `plan-check.js` (Node type
  stripping, erasable TS only). Reads SAN, routes, squares, named pieces,
  fianchettos, castling in words and "the f-rook"; a move needing earlier ones
  gets them as lead-ins. Unreadable words stay text, never `invalid`. Baseline:
  50 invalid references on 42 pages. Runbook and traps:
  `tools/content-review/README.md`.
- **Desktop**: 400px diagram, sticky; the caption keeps room for three lines, so
  hover and pick never move Learning resources.
- **Mobile**: one 240px board above the plans, sticky under the top bar on
  screens 600px+ tall; a tap redraws it, focus stops below it.
- **Groups**: White, Black, Both keyed cream/amber/grey (result tokens), white
  text. Preview cards: `components-plan-board.html`,
  `components-opening-detail-mobile.html`.

Verified 2026-12-02: `test:all` 1,277, `build`, `build:vercel`, e2e 8/8. Running
`plan-check` or `build:vercel` locally rewrites tracked files
(`plan-check-summary.md`, sitemaps, `family-coverage-report.json`); restore them
before committing.

## Previous Task: video matching — recall, levels, creators (2026-11-11)

Pages with videos 68% → 92.1%; overview/variation level per video; creators
spread (3+ of four from one channel 35.6% → 7.6%); Jev removed 12,332 new pairs.
Open: `video-index.json` is 31 MB, normalising it is in `docs/backlog.md`. Full
text: `archive.md`.

Standing: revisit analytics late Nov 2026 with six weeks of the new events;
search ranking stays paused until then (`archive.md`).
