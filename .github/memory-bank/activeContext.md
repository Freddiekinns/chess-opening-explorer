# Active Context

**Date:** 2026-12-03

## Current Task: land the plans work on `main` without stopping the routine

#235 (`feat/228-plan-references`, which contains #234's `feat/230`) merges into
`main` with a **merge commit**, between routine windows (not Sun 18:30 – Mon
13:30 UTC). Then both feature branches are deleted.

- **Why a merge commit:** `overnight/233-plan-references` is built on 228's
  history. Squash or rebase would leave main with the same edits under other
  SHAs, and the routine's next `git merge origin/main` would conflict on every
  page it has touched since, which stops the run ("on conflict, stop").
- **After the merge** the routines merge `origin/main` and open their draft PR
  against `main` (their prompt names `main` since 2026-12-03). Merge that PR
  with a merge commit too, never squash: `tools/content-review/README.md` →
  Overnight routine.
- **Monthly review #262** conflicts with 228 in four ECO files and
  `ledger.json`: redo it on `main` after this lands.
- Pre-merge review 2026-12-03: code review (5 nits) and an Impeccable critique
  (25/36). Fixed in c7005dac0: one instruction per breakpoint, a ring on the
  pinned reference, word references in the body font, 44px Clear on phones, the
  hover timer cleared with the position, shared labels in `lib/openingBook.ts`.
  Left for issues: tag → plan link, faint arrows, out-of-turn drawing.

## Previous Task: plans diagram and plan references (#230, #228)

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

Standing: search ranking stays paused until the analytics review (`archive.md`).
