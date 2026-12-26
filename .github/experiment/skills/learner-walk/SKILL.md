# Learner walk

Plays a whole play-through session on the real app like a learner, at the
charter's four sizes, and measures every screen. Written round 2, night 1
(2026-12-09), from round 1's spike 28 and 29 scripts. Its first run found a
real bug (a puzzle's answer given away after one miss on its second move).

## Run it

1. Check out the feature branch in a worktree and install: `git worktree add
   ../pt <branch> && cd ../pt && npm ci`.
2. Start the app: `npm run dev` in the background (web on :3000, API on
   :3010).
3. Walk:

   ```bash
   NODE_PATH=$(npm root -g) MISS=1 MORE=1 NEXT=1 \
     node .github/experiment/skills/learner-walk/walk.js '<page fen>' <outdir> [375x667 390x844 768x1024 1280x800]
   ```

   `NODE_PATH` finds the container's preinstalled Playwright; nothing is
   installed. `CHESS=` points at `chess.js` if the worktree isn't `/home/user/pt`.

`LAB=` picks the flag (default `playthrough`; `lineend` stops at the end of the line, where `WAY=n` takes the nth way on). `FAST=1` skips Watch. `BRANCH=1`
takes the finish's branch door (#306). Sizes run side by side; give each run
about 85 s, and no more than four sizes at once.

## What it does

- Opens `/opening/<fen>?lab=playthrough`, presses Practice, then loops: reads
  the panel, presses the step's button, or plays the right move (worked out
  from `/api/openings/page` and `/api/openings/play-through`).
- `MISS=1`: one wrong move in memory, at each surprise and on each move of
  each puzzle. `MORE=1`: drills the extra puzzles once. `NEXT=1`: opens the
  next line at the finish, then Back.
- At the end: Escape must close practice; reopening and pressing Back must
  close it and stay on the page.

## What it reports

`<outdir>/summary.json` and one line per size, and per size a `log.txt` (every
panel text in order) and a numbered screenshot per screen. An issue is:

- a panel button or select below the fold (the viewport, or the top of a
  fixed bottom bar);
- a control off the right edge, or the page scrolling sideways;
- the board's width changing between screens;
- Escape or Back not closing practice, or Back leaving the page;
- a page error, or 400 steps without reaching the finish.

It reads the screens; it doesn't judge them. Look at the screenshots, or give
them to a cold tester, for what a script can't see. The cold tester's brief
always includes the "so what" check (`operating.md`, the path to release):
after the walk, what does the learner know or can do that the page didn't
already give them, and where can they go next?

## Limits

- Playwright can't show a phone's collapsing address bar, so `dvh` vs `svh`
  is invisible to it. Probe that by resizing the viewport height.
- Selectors: the practice root is `[role=region][aria-label^="Practise"]`, the
  panel `section[aria-live]` (plus
  `[class*="_stop_"]` in the card at wide sizes, where Watch's stops show; without
  it the walk hung there until night 15), squares `[data-square]`. A markup change there
  breaks the walk before it breaks the feature.
