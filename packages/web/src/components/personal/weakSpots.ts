import type { PositionTree } from '../../../../shared/src/utils/personal-analysis';
import { START_FEN4, nameAt, type Ply } from './positionTree';

/** A position the player reached often and did much worse from than usual. */
export interface WeakSpot {
  /** The moves to it, as the board plays them. */
  line: Ply[];
  /** Its opening name, or the deepest named opening before it. */
  name: string;
  family?: string;
  /** Games, and their results, counted here: the games in a deeper spot are not. */
  games: number;
  win: number;
  draw: number;
  loss: number;
  /** A draw counts half. */
  score: number;
  /** The side's score over all its games. */
  usual: number;
}

const MIN_GAMES = 4;
/** How far under the usual score a position has to be, in the whole
 *  percentages the page shows: 69% against 84% is in, as it reads. */
const GAP = 15;
const MAX = 3;

const scoreOf = (c: Counts) => (c.win + c.draw / 2) / c.games;
const percent = (score: number) => Math.round(score * 100);

interface Counts {
  games: number;
  win: number;
  draw: number;
  loss: number;
}

/**
 * Up to three positions from at least four games that scored at least 15
 * points under the side's own score, with a loss among them, chosen by the
 * points dropped against that score and listed lowest score first. A chosen position's games leave every
 * position before it, so a parent stands only if what is left is weak too, and
 * the positions after a chosen one are inside it. Where two hold the same
 * games, the deeper one is kept.
 */
export function weakSpots(tree: PositionTree): WeakSpot[] {
  const root = tree[START_FEN4];
  if (!root || root.games === 0) return [];
  const usual = scoreOf(root);

  // The first way to each position: one line per position, shortest first.
  const lines = new Map<string, Ply[]>([[START_FEN4, []]]);
  const queue = [START_FEN4];
  while (queue.length) {
    const key = queue.shift()!;
    for (const m of tree[key].moves) {
      if (!tree[m.next] || lines.has(m.next)) continue;
      lines.set(m.next, [...lines.get(key)!, { san: m.san, from: m.from, to: m.to, fen: m.next }]);
      queue.push(m.next);
    }
  }

  const within = (inner: Ply[], outer: Ply[]) =>
    inner.length > outer.length && outer.every((p, i) => inner[i].fen === p.fen);

  const chosen: { key: string; line: Ply[] }[] = [];
  const left = (key: string, line: Ply[]): Counts => {
    const { games, win, draw, loss } = tree[key];
    const c = { games, win, draw, loss };
    for (const s of chosen) {
      if (!within(s.line, line)) continue;
      const n = tree[s.key];
      c.games -= n.games;
      c.win -= n.win;
      c.draw -= n.draw;
      c.loss -= n.loss;
    }
    return c;
  };

  const spots: WeakSpot[] = [];
  while (spots.length < MAX) {
    let best: { key: string; line: Ply[]; c: Counts; dropped: number } | null = null;
    for (const [key, line] of lines) {
      if (!line.length || chosen.some((s) => s.key === key || within(line, s.line))) continue;
      const c = left(key, line);
      if (c.games < MIN_GAMES || c.loss < 1 || percent(scoreOf(c)) > percent(usual) - GAP) continue;
      const dropped = (usual - scoreOf(c)) * c.games;
      const better =
        !best ||
        dropped > best.dropped + 1e-9 ||
        (Math.abs(dropped - best.dropped) < 1e-9 && line.length > best.line.length);
      if (better) best = { key, line, c, dropped };
    }
    if (!best) break;
    chosen.push({ key: best.key, line: best.line });
    const named = nameAt(tree, best.line);
    spots.push({
      line: best.line,
      name: named?.name ?? 'Unnamed position',
      family: named?.family,
      ...best.c,
      score: scoreOf(best.c),
      usual,
    });
  }
  // Points dropped choose the spots; the list reads lowest score first.
  return spots.sort((a, b) => a.score - b.score);
}
