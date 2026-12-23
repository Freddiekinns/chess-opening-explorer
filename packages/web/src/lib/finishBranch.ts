import { Chess } from 'chess.js';
import type { ExplorerResult } from './lichessExplorer';
import type { TreeContext, TreeNode } from '../hooks/useOpeningTree';

/**
 * The opponent's move a learner will meet most that this line does not answer
 * (experiment, idea 33). Offered when practice ends, because 98 of the 231
 * opening pages Google sends people to have no named line further on.
 */
export type FinishBranch = {
  /** Index in the line of the opponent's move it replaces. */
  ply: number;
  san: string;
  /** Share of the level's games from that position, 0–1. */
  share: number;
  /** The named position after the move. */
  node: TreeNode;
};

type PlyBands = { bands: Record<string, ExplorerResult | null> | null } | null | undefined;

// The first move each is the choice of opening, not a branch of this line.
const FROM_PLY = 2;
const MIN_SHARE = 0.1;
const MIN_GAMES = 500;

// Board, side and castling: the en passant field can differ between chess.js and the book.
const key = (fen: string) => fen.split(' ').slice(0, 3).join(' ');

export function finishBranch({
  moves,
  fens,
  bands,
  side,
  level,
  tree,
  seen = [],
}: {
  moves: string[];
  /** The position before each move, then the last one. */
  fens: string[];
  bands: PlyBands[];
  side: 'white' | 'black';
  level: string;
  tree: TreeContext | null;
  /** Branches already offered and taken on the way here. */
  seen?: string[];
}): FinishBranch | null {
  if (!tree) return null;
  const nodes = new Map(
    [...tree.ancestors.flatMap((a) => a.siblings ?? []), ...tree.siblings].map((n) => [
      key(n.fen),
      n,
    ])
  );
  let reach = 1;
  let best: (FinishBranch & { met: number }) | null = null;
  for (let i = FROM_PLY; i < moves.length; i++) {
    if ((i % 2 === 0 ? 'white' : 'black') === side) continue;
    const here = bands[i]?.bands?.[level];
    // No stats here: count everyone as staying in the line.
    if (!here || here.totalGames < MIN_GAMES) continue;
    for (const m of here.moves) {
      const share = m.games / here.totalGames;
      if (m.san === moves[i] || share < MIN_SHARE) continue;
      if (best && reach * share <= best.met) continue;
      const g = new Chess(fens[i]);
      g.move(m.san);
      const node = nodes.get(key(g.fen()));
      if (!node || !node.hasChildren || seen.includes(key(node.fen))) continue;
      best = { ply: i, san: m.san, share, node, met: reach * share };
    }
    reach *= (here.moves.find((m) => m.san === moves[i])?.games ?? 0) / here.totalGames;
  }
  if (!best) return null;
  const { ply, san, share, node } = best;
  return { ply, san, share, node };
}

export const branchKey = key;
