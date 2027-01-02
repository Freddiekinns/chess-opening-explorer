# Analyse on the board — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `/analyse`'s result tables with the player's own games on the
home page's board, their moves and results from each position, and their
openings list. The phone layout is stacked; desktop uses the opening page's
layout.

**Architecture:**

- `analyseGames` (shared) also builds a FEN-keyed position tree per side.
- The page is a new `AnalyseBoard` in `components/personal/`. It draws
  `ExplorerBoard`, `MoveStrip` and small new parts.
- The board needs no chess.js: the tree gives each move's squares and next
  position. chess.js is used only to replay a list row's moves, and only when a
  row is clicked.

**Tech Stack:** React 19, TypeScript, CSS Modules with the tokens in
`simplified.css`, Vitest and Testing Library, Playwright, chess.js (dynamic
import).

**Spec:** `docs/superpowers/specs/2026-12-31-analyse-board-design.md`

## Global Constraints

- **Copy:** British English, sentence case, and the site's labels.
  - Sort: "Most played", "Highest win rate", "Lowest win rate".
  - Sides: "As White", "As Black".
  - Tabs and headings: "Next moves", "Your openings", "Your moves", "Moves you
    face".
  - Buttons: "Study this opening" (desktop), "Study" (phone), "Start again",
    "Show all N moves", "Analyse another player" (phone: "Another player").
- **Colours:** the result colours are the personal-performance tokens only
  (`--color-perf-win`, `--color-perf-draw`, `--color-perf-loss`, and their text
  variants if present). Never hex in a module file; no gradients; orange only
  for Study's outline and the title's variation half.
- **Real data:** never render a number that isn't from the player's games. A
  missing node is an explicit empty state.
- **Names:** never rewrite opening names (Defense/Defence stays as given).
- **Breakpoint:** phone layout when `useIsMobile()` is true (≤ 767 px);
  otherwise desktop.
- **Desktop pinning:** `position: sticky`; any ancestor uses `overflow: clip`,
  never `hidden`.
- **Analytics:** `trackEvent('analyse_action', { what })`, with `what` one of
  `move | side | tab | group | sort | family | line | study | another | show_all`.
  Never send a username or moves.
- **Commits:** conventional commits, ending
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Tests first:** every bug-shaped behaviour gets its failing test first.

## Review Focus

1. **A list row whose opening was reached by another move order.** The board
   should show that opening's position and its stats, with the opening's own
   moves in the strip. Test in Task 5.
2. **A position only one game reached** (the next node was pruned). The board
   should still show the position, and the panel should say "Only one of your
   games reached this position…" rather than crash or show zeros. Test in
   Task 4.
3. **An old v4 sessionStorage snapshot, or a dashboard with no tree.** It should
   re-run the analysis (or show the landing form), never draw a board without
   data. Test in Task 6.
4. **A player with games on one side only.** The empty side's card should say "0
   games", its board should show the empty state, and the list should say it has
   no games. Test in Task 4.
5. **The families dictionary fails to load.** Rows should still show prettified
   names (today's fallback), and the "Played once" grouping should still work.
   Test in Task 5.

---

### Task 1: The position tree in `analyseGames`

**Files:**

- Modify: `packages/shared/src/utils/pgn-utils.ts` (add `generateMovesFromPGN`)
- Modify: `packages/shared/src/utils/personal-analysis.ts` (types, `addToTree`,
  call it in `analyseGames`)
- Test:
  `packages/web/src/components/personal/__tests__/personalAnalysis.test.ts`

**Interfaces:**

- Produces:

```ts
// pgn-utils.ts
export interface PlyMove {
  san: string;
  from: string;
  to: string;
  fen: string;
} // fen: full FEN after the move
export function generateMovesFromPGN(
  pgnText: string,
  maxPlies?: number
): PlyMove[];

// personal-analysis.ts
export const TREE_MAX_PLIES = 24;
export interface TreeMove {
  san: string;
  from: string;
  to: string;
  next: string; // 4-part FEN of the position it leads to
  games: number;
  win: number;
  draw: number;
  loss: number;
  name?: string; // the next position's opening name, when it has one
}
export interface TreeNode {
  games: number;
  win: number;
  draw: number;
  loss: number;
  name?: string;
  eco?: string;
  family_id?: string;
  moves: TreeMove[]; // sorted by games desc, then win desc
}
export type PositionTree = Record<string, TreeNode>; // key: 4-part FEN, start position included
// DashboardData gains:
whiteTree: PositionTree;
blackTree: PositionTree;
```

- [ ] **Step 1: Write the failing tests** in `personalAnalysis.test.ts`
      (`describe('position tree')`). Use the file's existing PGN builders and
      openings map, and two White games, `1.e4 e5 2.Nf3` (win) and `1.e4 c5`
      (loss):
  - `whiteTree[START4].games === 2`, `.win === 1`, `.loss === 1`.
  - `whiteTree[START4].moves[0]` has
    `{ san: 'e4', from: 'e2', to: 'e4', games: 2 }`.
  - The node after `1.e4` has two moves, `e5` and `c5`, each with `games === 1`.
  - The node after `1.e4 e5` is absent (`=== undefined`): one game reached it,
    so it is pruned. The parent's `e5` move still has `games: 1`.
  - A position that is in the openings map gets `name`/`eco`/`family_id` on its
    node and `name` on the move leading to it.
  - A game where the user is Black only touches `blackTree`.
  - Plies beyond `TREE_MAX_PLIES` aren't counted (a 30-ply game has nodes at ply
    ≤ 24 only).
- [ ] **Step 2: Run**
      `npx vitest run src/components/personal/__tests__/personalAnalysis.test.ts`
      in `packages/web`. Expected: FAIL (`whiteTree` undefined).
- [ ] **Step 3: Implement `generateMovesFromPGN`.** It uses the same move regex
      and chess.js loop as `generateFENsFromPGN` and returns
      `{ san: result.san, from: result.from, to: result.to, fen: chess.fen() }`
      per move, up to `maxPlies`.
- [ ] **Step 4: Implement the tree.**
  - In `analyseGames`, for each classified game, run
    `addToTree(tree, generateMovesFromPGN(pgn, TREE_MAX_PLIES), result, openingsMap)`.
    It counts the start node and each (node, move) pair.
  - After the loop, `pruneTree(tree)`: drop nodes with `games < 2`, except the
    start node, and sort every node's moves.
  - Nodes and moves take `name`/`eco`/`family_id` from `openingsMap` (keyed by
    4-part FEN).
- [ ] **Step 5: Run the test file.** Expected: PASS. Run the whole web suite
      (`npm run test:frontend`). Expected: PASS. TypeScript errors in fixtures
      typed as `DashboardData` are fixed in Task 2.
- [ ] **Step 6: Commit**
      `feat(shared): build a position tree of the player's games for the board`

### Task 2: Cache v5 and regenerated sample fixtures

**Files:**

- Modify: `packages/web/src/components/personal/usePersonalGames.ts` (the `v4` →
  `v5` cache key; a restored dashboard with no `whiteTree` is ignored)
- Modify: `packages/web/src/data/sample-reports/hikaru.json`, `magnus.json`
  (regenerated)
- Test:
  `packages/web/src/components/personal/__tests__/usePersonalGames.test.ts`

**Interfaces:** Consumes `DashboardData.whiteTree/blackTree` from Task 1.

- [ ] **Step 1: Failing test.** A sessionStorage snapshot whose `dashboard` has
      no `whiteTree` is not restored: `step` stays `'idle'` and `dashboard`
      stays `null`. The v5 key is used for saving
      (`expect(sessionStorage.setItem).toHaveBeenCalledWith(expect.stringContaining('personal-openings:v5:'), …)`).
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.** Bump the key, and add a `hasTree(d)` guard in
      `loadFromCache` and in the snapshot restore.
- [ ] **Step 4: Run it.** Expected: PASS.
- [ ] **Step 5: Regenerate the fixtures** with `npm run sample:generate` from
      the repo root. Check each JSON is under 200 KB
      (`du -k packages/web/src/data/sample-reports/*.json`). If one isn't, lower
      that player's `limit` in `tools/sample-reports/generate-sample-reports.js`
      and rerun. Note the size in the README's "Why the fixtures are not tiny".
- [ ] **Step 6: Commit**
      `chore(web): cache v5 with the position tree; regenerate sample reports`

### Task 3: Pure board helpers

**Files:**

- Create: `packages/web/src/components/personal/positionTree.ts`
- Test: `packages/web/src/components/personal/__tests__/positionTree.test.ts`

**Interfaces:**

- Consumes: `PositionTree`, `TreeNode`, `TreeMove` (Task 1); `MoveArrow` from
  `components/home/ExplorerBoard`.
- Produces:

```ts
export const START_FEN4 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
export interface Ply { san: string; from: string; to: string; fen: string } // fen: 4-part
export const fen4 = (fen: string): string;
export function nodeAt(tree: PositionTree, line: Ply[]): TreeNode | null;
export function arrowsFor(node: TreeNode | null): MoveArrow[];   // ≤5 moves, share ≥ 0.05, tag "62%"
export function nameAt(tree: PositionTree, line: Ply[]): { name: string; eco: string; fen: string } | null; // deepest named node on the line, incl. start
export function legalFor(node: TreeNode | null): (from: string) => string[];
export function moveFor(node: TreeNode | null, from: string, to: string): TreeMove | null;
export function isMine(line: Ply[], side: 'white' | 'black'): boolean; // whose move it is at the line's end
```

- [ ] **Step 1: Failing tests**, one per export, against a hand-built three-node
      tree:
  - `arrowsFor` drops a move with a 4% share and keeps at most five.
  - `nameAt` returns the start's name `null` → the deepest named node.
  - `legalFor(node)('e2')` is `['e4']`.
  - `isMine([], 'white') === true` and `isMine([], 'black') === false`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit**
      `feat(web): helpers that read the position tree for the board`

### Task 4: `AnalyseBoard` — board, side cards, name and moves table

**Files:**

- Create: `components/personal/AnalyseBoard.tsx` + `AnalyseBoard.module.css`. It
  holds the state and the two layouts.
- Create: `components/personal/ResultBar.tsx` + `.module.css`: won · bar · lost,
  with optional words.
- Create: `components/personal/BoardMoves.tsx` + `.module.css`: the moves table.
- Test: `components/personal/__tests__/AnalyseBoard.test.tsx`

**Interfaces:**

- Consumes: Task 3 helpers; `ExplorerBoard` (`fen`, `side`, `lastMove`,
  `arrows`, `legal`, `onMove`); `MoveStrip` (`line: string[]`, `ply`, `onStep`,
  `empty`); `useIsMobile`.
- Produces:

```ts
export interface AnalyseBoardProps {
  dashboard: DashboardData; // with whiteTree/blackTree
  username: string;
  platform: Platform;
  familiesDict: FamiliesDict;
  onAnother: () => void; // opens today's form overlay
}
export const AnalyseBoard: React.FC<AnalyseBoardProps>;
// ResultBar: ({ win, draw, loss, words?: boolean, draws?: boolean, size?: 'sm' | 'lg' }) — role="img", aria-label "won W, drew D, lost L"
```

- State in `AnalyseBoard`:
  - `side`;
  - `line: Ply[]` and `ahead: Ply[]`, for forward;
  - `tab: 'moves' | 'openings'`, defaulting to `'moves'`;
  - `group: 'family' | 'variation'`, defaulting to `'family'`;
  - `sort: SortMode`, defaulting to `'frequency'`;
  - `open: Set<string>`;
  - `showAll: boolean`.
  - Nothing is persisted.

- [ ] **Step 1: Failing tests** (render with a fixture dashboard built by
      `analyseGames` from three PGNs in the test):
  - It shows "As White" and "As Black" cards with game counts. The White card's
    `aria-pressed` is true.
  - At the start it says "Your moves" and lists `e4` with its games. Clicking
    the `e4` row adds `e4` to the strip, and the heading becomes "Moves you
    face".
  - Clicking "As Black" resets the line and switches the heading.
  - It plays into a pruned position (the `e5` move with `games: 1`); the panel
    reads "Only one of your games reached this position, so there is nothing to
    compare yet."
  - Black with zero games: the card reads "0 games", and the panel shows the
    empty state.
  - "Study" links to
    `/opening/<encoded fen>?ref=personal&platform=chess.com&username=…` for a
    named position, and is `hidden` at the start position.
  - `trackEvent` is called with `('analyse_action', { what: 'move' })` on a
    move.
- [ ] **Step 2: Run**
      `npx vitest run src/components/personal/__tests__/AnalyseBoard.test.tsx`.
      Expected: FAIL.
- [ ] **Step 3: Implement the phone layout.** Side cards → name box → record row
      → board → strip → controls → `BoardMoves`.
  - The name box is a fixed two lines (`height: calc(2 * 1.15em)`, bottom
    aligned, `-webkit-line-clamp: 2`, `title` with the full name). The variation
    half is orange, as in `OpeningName`.
  - The record row is 40px high: text | `ResultBar` | Study.
  - Side cards use `ResultBar words` with `draws={false}`.
  - `BoardMoves`:
    - columns Move · Games · Won/Lost;
    - top 5 rows, then "Show all N moves";
    - one-game rows quieter, with the footnote;
    - a move's name drops the title's family prefix (the mock's `short()`);
    - the empty states as in the spec.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Implement the desktop layout** (`!useIsMobile()`).
  - Grid: `auto | 1fr`. The left column is sticky (`top` = the top bar's
    height + 16px) and holds the cards, the board (width
    `min(560px, 100vh - 56px - 32px - 200px)`, at least 360px), the strip, and
    controls with the "Start again" text.
  - The right head is sticky (`top` = the top bar's height): name with "Study
    this opening", the record `ResultBar words` with draws, and tabs (Next moves
    | Your openings).
  - Read the top bar's real height from the `TopBar` CSS; don't hard-code 56 if
    it differs.
- [ ] **Step 6: Add a desktop test.** Mock `useIsMobile` false. "Next moves" is
      the selected tab, and clicking "Your openings" selects it. Run. Expected:
      PASS.
- [ ] **Step 7: Commit**
      `feat(web): Analyse on the board — board, moves and side cards`

### Task 5: Your openings list

**Files:**

- Create: `components/personal/YourOpenings.tsx` + `.module.css`: controls,
  column heads, family rows, line rows, Openings rows and "Played once".
- Modify: `AnalyseBoard.tsx`. It renders `YourOpenings` below the moves on
  phone, and in the second tab on desktop, with its controls and column heads in
  the sticky head.
- Create: `components/personal/replayMoves.ts`:
  `export async function replayMoves(moves: string): Promise<Ply[]>` (dynamic
  `import('chess.js')`, numbers stripped).
- Test: `components/personal/__tests__/YourOpenings.test.tsx`,
  `__tests__/replayMoves.test.ts`

**Interfaces:**

- Consumes: `groupByFamily`, `toAggInput`, `FamiliesDict`, `SortMode`,
  `SORT_LABELS`; `ResultBar`; `Ply`.
- Produces:

```ts
export interface YourOpeningsProps {
  dashboard: DashboardData;
  side: Side;
  familiesDict: FamiliesDict;
  group: 'family' | 'variation';
  sort: SortMode;
  open: Set<string>;
  current: string | null; // 4-part FEN on the board, for highlighting
  onSide?: (s: Side) => void; // phone only: the list's side switch
  onGroup: (g: 'family' | 'variation') => void;
  onSort: (s: SortMode) => void;
  onToggle: (familyId: string) => void;
  onPick: (opening: { fen: string; moves: string }) => void;
  part?: 'head' | 'body' | 'all'; // desktop pins the head
}
```

- [ ] **Step 1: Failing tests.**
  - Families view by default: the family rows' games add up to
    `dashboard.whiteGames`.
  - Two or more one-game families collapse into one "Played once" row whose
    games equal their sum. A single one-game family stays a family row.
  - Openings view rows: each game is counted once, so the row sum equals
    `whiteGames`.
  - The sort select has the three labels in the site's order, and "Lowest win
    rate" puts 3+ game rows first.
  - Expanding a family shows "Show on the board" and its lines. A line whose
    name is only moves shows the moves once, in mono.
  - With an empty `familiesDict`, rows show the prettified family names.
  - `replayMoves('1. e4 c5 2. Nf3')` gives three plies, with `from`/`to`
    `e2`/`e4`… and 4-part FENs.
  - `onPick` is called with the opening's `fen` and `moves` when a row is
    clicked.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - Rows are `<button>`s in a list: chevron | name and meta | games |
    `ResultBar`.
  - Line rows are indented so their name and bar line up with the family's.
  - On phone each family is a raised card.
  - `aria-current` goes on the row whose FEN is the board's, and on the family
    containing it.
  - In `AnalyseBoard`, `onPick` runs `replayMoves(opening.moves)` and sets the
    line.
    - On phone, it scrolls the name box into view and shows a "Back to your
      openings" pill, which returns to the saved scroll position. The pill goes
      once the list is back in view.
    - On desktop the page doesn't scroll.
  - Group, sort and side changes:
    - on phone, keep the `ohead` at the same screen position (measure before and
      after);
    - on desktop, scroll to the list's top under the pinned head when the page
      is scrolled past it.
- [ ] **Step 4: Add the Review Focus 1 test.** A row for an opening reached in
      the games by a different move order puts that FEN on the board (`nodeAt`
      finds its node), and the strip shows the opening's own moves. Run all
      three test files. Expected: PASS.
- [ ] **Step 5: Commit**
      `feat(web): your openings beside the board, families first`

### Task 6: Wire into the page, remove the old result view

**Files:**

- Modify: `components/personal/PersonalOpeningStats.tsx`.
  - The result view becomes the header plus `<AnalyseBoard>`.
  - Delete the record card, the best/needs-work cards, the per-side lists, and
    `<PasteAGame>` and its import.
  - The header keeps the player's name and the meta line "{Chess.com|Lichess} ·
    {N} games analysed".
  - The "Analyse another player" button reuses `showSearchOverlay`.
- Modify: `components/personal/PersonalOpeningStats.module.css` (remove dead
  rules)
- Modify: `lib/analytics.ts`, if event names are a typed union (add
  `analyse_action`).
- Modify: `components/personal/__tests__/PersonalOpeningStats.test.tsx` (drop
  the assertions on removed cards; assert the board view renders)
- Modify: `tests/e2e/analysis.spec.ts` (keep "2 games analysed", and add
  `getByRole('button', { name: 'As White' })` visible)
- Modify: `packages/web/AGENTS.md` ("Paste a game is on `/analyse`" → removed
  from the page on 2026-12-31, the component kept) and
  `.github/memory-bank/user-journeys.md` (the Analyse journey)

**Interfaces:** Consumes `AnalyseBoard` (Task 4).

- [ ] **Step 1: Update the tests first.** `PersonalOpeningStats.test.tsx`
      renders a sample report and expects the "As White" card and "Next moves"
      (desktop) or "Your moves" (phone). The removed headings ("Your record",
      "Top-performing", "Needs work") are absent. The Review Focus 3 test: a
      v4-style cached dashboard with no tree shows the landing form. Run.
      Expected: FAIL.
- [ ] **Step 2: Implement the wiring and the removal.** Delete
      `FamilyRow`/`PerfBar`/`DistributionBar`/`OpeningRow` only if nothing else
      imports them (`grep -rn`); otherwise leave them.
- [ ] **Step 3: Run** `npm run test:frontend` in `packages/web`. Expected: PASS.
      Then `npm run build` through the `verifier` agent. Expected: no type
      errors.
- [ ] **Step 4: Commit** `feat(web): /analyse shows your games on the board`

### Task 7: Verify, review, PR

- [ ] **Step 1:** Run `npm run test:all`, `npm run build` and
      `npm run build:vercel` through the `verifier` agent, then
      `npm run test:e2e` and `npm run size`. Expected: all pass, and both pages
      are within `scripts/bundle-limits.json`.
- [ ] **Step 2: Check it in the browser** (`npm run dev:web`, `/analyse`, load
      the Hikaru sample) at 390 × 844, 360 × 740, 1440 × 900 and 1280 × 800.
  - The board and controls stay at the same `top` through five moves and back to
    the start.
  - On phone, the list header stays at the same `top` across group, sort and
    side changes.
  - On desktop, the right head and the left column stay pinned while the list
    scrolls.
  - There are no console errors.
- [ ] **Step 3: Independent review.** A fresh subagent that didn't build it gets
      the screenshots at both sizes, the spec and the "Done when". It answers:
      what does the learner now know, and where do they go next? Fix what it
      finds that the spec supports.
- [ ] **Step 4: Format and push.** Run `npm run format`, push, and open the PR
      against `main` with "Done when" ticked and the screenshots described. End
      it with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
