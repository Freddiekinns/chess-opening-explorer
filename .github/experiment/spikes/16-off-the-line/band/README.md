# Per-level "surprises" files (night 12)

Built by a Sonnet subagent from this spike's chain (`../README.md`, Per band)
with Stockfish 16 in the container: `dev-cover-band.js` and `dev-refine.js` per
band, `engine.js` over all four bands' clear replies (456 of 474 sound), then
`engine-cp.js` over the 440 positions used by any band (so `top` is filled
everywhere), then `branches-band.js` per band. `engine-all.js` was skipped:
`engine-cp.js` gives the same `ok` list and the per-move loss in one run.

| Band  | Pages / questions | Night 11's measure |
| ----- | ----------------- | ------------------ |
| u1400 | 256 / 273         | 250 / 267          |
| 1400  | 281 / 311         | 279 / 309          |
| 1800  | 274 / 291         | 272 / 290          |
| 2200  | 342 / 355         | 334 / 348          |

Reproducibility: of night 11's 309 questions at 1400, 304 recur here with the
same reply, ply, deviation and share; `ok` and `top` differ on borderline moves
(Stockfish with 4 threads is not deterministic: two runs on the same 15
positions disagreed on 9). The committed 1400 file stays as it is.

These three go into PR #252 as `packages/web/public/lab/
play-through-branches-<band>.json` with the next push (not tonight's: a third
Vercel build). The generators move to `tools/` at Gate C.
