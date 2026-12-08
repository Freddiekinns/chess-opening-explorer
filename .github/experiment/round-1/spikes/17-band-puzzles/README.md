# Spike 17 — puzzles per level, more often (night 12)

The owner on Gate B (#249, 2026-11-29): puzzles "seemed quite rare", "quite
easy" for him, should follow the level the learner picked ("retain that in
browser"), and can be "slightly more lenient on how often they appear".

## Why they were easy and rare

Night 11's `near.mjs` kept only puzzles rated ≤1600, for every level, and only
named lines of 6+ ply (1,592). The Caro-Kann Advance (5 ply) was not even in
the list.

## What changed

`near-band.mjs` (from `near.mjs`): no rating cap at read time; a window per
level afterwards; two fits; `pages.js` with `MINPLY=3` (2,340 popular lines).

| Level        | Puzzle rating | Strict¹ | Lenient² |
| ------------ | ------------- | ------- | -------- |
| Beginner     | 600–1400      | 500     | **691**  |
| Intermediate | 1300–1800     | 444     | **656**  |
| Advanced     | 1700–2200     | 324     | **539**  |
| Expert       | 2100+         | 157     | **354**  |

Lines (of 2,340) with at least one puzzle for the learner's default side.
¹ night 11's fit: moved pieces kept ≥0.75, board ≥0.8. ² moved ≥0.66, board
≥0.7. Reachability rule unchanged. Median start: 3 moves after the line (4 at
Advanced and Expert). Night 11 had 364 lines at one level.

Rating windows are my assumption: Lichess puzzle ratings run above game
ratings, so each window starts a little below its band.

## Where it could break: is a looser puzzle still the opening?

Two contact sheets, 12 random lines each, the line's end beside the puzzle's
first position:

- `lenient-only-6ply.png`: lines where only the lenient fit finds one. About 9
  of 12 clearly keep the line's structure (Ruy Exchange, Ruy Central, Old
  Indian, KID Smyslov, Caro Main, Scandinavian Valencian); 3 are a stretch
  (Pirc Schlechter, Benoni King's Pawn, Slav Bonet).
- `short-lines.png`: the new 3–5 ply lines. These fit better, not worse: the
  puzzles start at moves 4–9 and are the opening's own traps (Wayward Queen,
  Napoleon, Scandinavian Modern, Budapest, Levitsky). About 10 of 12.

So the looser fit roughly doubles coverage and costs about one puzzle in four
looking far from the line on long lines. Accepted for the prototype; the owner
judges on the phone.

## Size

The files are 256–567 KB each, fetched when the memory step starts (never on
page load). For Gate C they should be split per line or per family.

## In the prototype

`PlayThrough` fetches `/lab/play-through-puzzles-<level>.json` for the saved
level (`useMyLevel`, the site's own preference, kept in the browser). "All"
uses Intermediate's puzzles and shows no "surprises", whose shares belong to
one level. The Watch step has a level picker that saves the site's level.
`flow-2-watch-level.png`.

## After the critic (same night)

The first windows (u1400 600–1400, 1400 1300–1800, …) started each level
_below_ its band, while the reason given was that puzzle ratings run _above_
game ratings; they also overlapped (977 puzzles at two levels). Now: Beginner
800–1500, Intermediate 1500–1900, Advanced 1900–2300, Expert 2300+, no
overlap, and a line with fewer than three borrows from the level below.

| Level        | Lines with one (of 2,340) | With three | Own window | Median rating |
| ------------ | ------------------------- | ---------- | ---------- | ------------- |
| Beginner     | 696                       | 500        | 100%       | 1199          |
| Intermediate | 743                       | 572        | 69%        | 1578          |
| Advanced     | 763                       | 591        | 46%        | 1810          |
| Expert       | 766                       | 596        | 21%        | 1906          |

Expert puzzles close to an opening are rare: four in five are borrowed. The
owner's level (Intermediate) moves from a median ~1200 to 1578.

Not fixed: puzzles still come only at the end of a session (the critic
suggested one between parts), and about one in four on long lines looks a few
moves past the line.
