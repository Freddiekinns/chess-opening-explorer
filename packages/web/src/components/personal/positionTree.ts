/**
 * Reads the player's position tree (built by `analyseGames`) for the Analyse
 * board. The tree already holds each move's squares and the position it leads
 * to, so the board needs no chess.js to play your games' moves.
 */
// Types only: personal-analysis imports chess.js, which this page loads on demand.
import type {
  PositionTree,
  TreeMove,
  TreeNode,
} from '../../../../shared/src/utils/personal-analysis';
import type { MoveArrow } from '../home/ExplorerBoard';

/** The same key as `START_FEN4` in personal-analysis, kept here to avoid importing it. */
export const START_FEN4 = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';

/** One move of the line on the board. `fen` is the 4-part FEN after it. */
export interface Ply {
  san: string;
  from: string;
  to: string;
  fen: string;
}

const MAX_ARROWS = 5;
const MIN_ARROW_SHARE = 0.05;

/** Position, side to move, castling and en passant: the tree's key. */
export const fen4 = (fen: string): string => fen.split(' ').slice(0, 4).join(' ');

const fenAt = (line: Ply[]) => (line.length ? line[line.length - 1].fen : START_FEN4);

/** The position at the end of the line, or null once no two games got there. */
export function nodeAt(tree: PositionTree, line: Ply[]): TreeNode | null {
  return tree[fenAt(line)] ?? null;
}

export function arrowsFor(node: TreeNode | null): MoveArrow[] {
  if (!node || node.games === 0) return [];
  return node.moves
    .map((m) => ({ m, share: m.games / node.games }))
    .filter(({ share }) => share >= MIN_ARROW_SHARE)
    .slice(0, MAX_ARROWS)
    .map(({ m, share }) => ({
      san: m.san,
      from: m.from,
      to: m.to,
      share,
      tag: `${Math.round(share * 100)}%`,
    }));
}

/**
 * The deepest named opening on the line. A position only one game reached is
 * not in the tree, so its name comes from the move that led there.
 */
export function nameAt(
  tree: PositionTree,
  line: Ply[]
): { name: string; eco: string; fen: string; family?: string } | null {
  let found: { name: string; eco: string; fen: string; family?: string } | null = null;
  let parent = tree[START_FEN4];
  for (const ply of line) {
    const node = tree[ply.fen];
    const move = parent?.moves.find((m) => m.san === ply.san);
    const name = node?.name ?? move?.name;
    // The full FEN is the opening page's address; the key is the fallback.
    if (name) {
      found = {
        name,
        eco: node?.eco ?? '',
        fen: node?.fen ?? move?.fen ?? ply.fen,
        family: node?.family_id,
      };
    }
    parent = node;
  }
  return found;
}

export function legalFor(node: TreeNode | null): (from: string) => string[] {
  return (from) => (node ? node.moves.filter((m) => m.from === from).map((m) => m.to) : []);
}

export function moveFor(node: TreeNode | null, from: string, to: string): TreeMove | null {
  return node?.moves.find((m) => m.from === from && m.to === to) ?? null;
}

/** Whether the player is to move at the end of the line: "Your moves" or "Moves you face". */
export function isMine(line: Ply[], side: 'white' | 'black'): boolean {
  const turn = fenAt(line).split(' ')[1];
  return (turn === 'w') === (side === 'white');
}

/** `TREE_MAX_PLIES` in personal-analysis: how far into each game the tree goes. */
export const TREE_PLIES = 24;
