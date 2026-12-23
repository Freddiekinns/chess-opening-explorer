# Move explorer prototype

A clickable mock-up of the move explorer (#304). It is for deciding how the page
should work. None of this code ships: the real page is built from the site's own
components.

- **Design:** `docs/superpowers/specs/2026-12-22-move-explorer-design.md`
- **Why it looks like this:**
  `docs/reviews/2026-12-23-move-explorer-design-review.md`
- **What the earlier playtests showed:**
  `docs/reviews/2026-12-23-move-explorer-playtest.md`

## Carry on from anywhere

Everything needed is on the branch `docs/move-explorer`. In a cloud session,
pick this repository and that branch, then:

```bash
npm ci
node docs/prototypes/move-explorer/build-data.mjs     # about 30 seconds
npx playwright install chromium                       # only if it is missing
node docs/prototypes/move-explorer/run-playtest.mjs   # about 30 seconds
```

`build-data.mjs` reads a TypeScript file directly, so it needs Node 22.18 or
newer. The playtest prints its results and saves pictures to `shots/`. If the
cloud can't download Chromium, set `PLAYTEST_BROWSER` to one already installed.

To click through it on a computer, serve this folder and open it:

```bash
python -m http.server 8792 --directory docs/prototypes/move-explorer
```

The owner looks at it on a phone through a private Claude artifact called "Move
explorer prototype". It is made of `index.html`, `app.css`, `app.js`,
`positions.json`, `pieces.json` and `masters.json`. A session that can't update
the artifact should show the pictures instead.

## Comparing versions

On a computer, "Prototype" in the header switches where plans, videos and
studies go: **Tabs** beside the board (the default), or **Underneath** it in one
scroll. Adding `#content=scroll` to the address does the same. Phones always use
tabs.

The address also holds the position, for example `#line=e4_c5_Nf3&side=black`.

## Files

| File                    | What it is                                                              |
| ----------------------- | ----------------------------------------------------------------------- |
| `app.js`, `app.css`     | The mock-up                                                             |
| `build-data.mjs`        | Makes the data from the site's own files                                |
| `copy-samples.json`     | New writing for 32 positions, to show how the text could read           |
| `common-positions.json` | Unnamed positions from 400,000 games of August 2021, for this only      |
| `masters.json`          | A few master games, fetched once                                        |
| `playtest.js`           | The six visitors and their questions, and how much space each part uses |
| `run-playtest.mjs`      | Runs that at one phone and three computer sizes                         |
