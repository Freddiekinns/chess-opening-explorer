# Spike 30 — `feat/exp-pt-in-page` against the new `main` (2026-12-08)

`main` moved 83 commits after night 15, among them the common-plans work (#228)
in `OpeningDetailPage.tsx`. Both Practice branches (#263's
`feat/exp-play-through-prod` and `feat/exp-pt-in-page`) then conflicted with it
in that one file, so neither could merge.

- **Conflict:** `main` added a `planned` prop to `MobileDataSurface`, and the
  branch hides that surface while practising. The resolution keeps both (hidden
  while practising, `planned` passed when shown), and keeps `useNavigate`.
  Commit 396aa68d, a merge commit pushed to `feat/exp-pt-in-page` (no force).
- **Checks** (Haiku verifier): `format:check`, `test:all` (86 suites, 1,285
  tests) and `build` pass. There is no `lint` script.
- **Learner walk** (spike 29's `walk-prod.js`) on the Dragon, Yugoslav Attack,
  Modern Line (26 plies; it has puzzles, surprises and common plans), at
  390×844, 375×667 and 1280×800. Each walk takes 80 steps and 17 screens, with
  misses, and ends on the next line. Nothing goes below the fold, and there are
  no page errors. The one console 404 is a missing YouTube `maxresdefault`
  thumbnail, which is not this branch's doing.
- **Dependencies:** the diff against `main` touches no `package.json` and no
  lockfile. They differ from the old branch head only because `main`'s
  Dependabot merges came in with the merge.
- **#263 is not touched** (night 15 told the owner it would not change before a
  pick), so it still conflicts. Choosing D fast-forwards #263 to this branch,
  which also fixes that conflict.

Container only: `npm ci` in the worktree `/home/user/wt`, and a dev server.
