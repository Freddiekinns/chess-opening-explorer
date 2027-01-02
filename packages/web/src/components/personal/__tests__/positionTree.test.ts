import { describe, it, expect } from 'vitest';
import type { PositionTree } from '../../../../../shared/src/utils/personal-analysis';
import {
  START_FEN4,
  arrowsFor,
  fen4,
  isMine,
  legalFor,
  moveFor,
  nameAt,
  nodeAt,
  type Ply,
} from '../positionTree';

const E4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -';
const E4C5 = 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -';

const mv = (san: string, from: string, to: string, next: string, games: number, name?: string) => ({
  san,
  from,
  to,
  next,
  games,
  win: games,
  draw: 0,
  loss: 0,
  ...(name ? { name } : {}),
});

const tree: PositionTree = {
  [START_FEN4]: {
    games: 100,
    win: 60,
    draw: 10,
    loss: 30,
    moves: [
      mv('e4', 'e2', 'e4', E4, 40, "King's Pawn Game"),
      mv('d4', 'd2', 'd4', 'x', 30),
      mv('Nf3', 'g1', 'f3', 'x', 10),
      mv('c4', 'c2', 'c4', 'x', 8),
      mv('g3', 'g2', 'g3', 'x', 6),
      mv('b3', 'b2', 'b3', 'x', 5),
      mv('a3', 'a2', 'a3', 'x', 1),
    ],
  },
  [E4]: {
    games: 40,
    win: 20,
    draw: 5,
    loss: 15,
    name: "King's Pawn Game",
    eco: 'B00',
    fen: `${E4} 0 1`,
    moves: [mv('c5', 'c7', 'c5', E4C5, 1, 'Sicilian Defense')],
  },
};

const e4: Ply = { san: 'e4', from: 'e2', to: 'e4', fen: E4 };
const c5: Ply = { san: 'c5', from: 'c7', to: 'c5', fen: E4C5 };

describe('positionTree', () => {
  it('fen4 keeps the position, side, castling and en passant only', () => {
    expect(fen4(`${E4} 0 1`)).toBe(E4);
  });

  it('nodeAt finds the node at the end of a line, or null past the tree', () => {
    expect(nodeAt(tree, [])?.games).toBe(100);
    expect(nodeAt(tree, [e4])?.games).toBe(40);
    expect(nodeAt(tree, [e4, c5])).toBeNull();
  });

  it('arrowsFor draws at most five moves of 5% or more, with their share', () => {
    const arrows = arrowsFor(nodeAt(tree, []));
    expect(arrows.map((a) => a.san)).toEqual(['e4', 'd4', 'Nf3', 'c4', 'g3']);
    expect(arrows[0]).toMatchObject({ from: 'e2', to: 'e4', share: 0.4, tag: '40%' });
    expect(arrowsFor(null)).toEqual([]);
  });

  it('nameAt is the deepest named position on the line, from the move when the node was dropped', () => {
    expect(nameAt(tree, [])).toBeNull();
    expect(nameAt(tree, [e4])).toEqual({ name: "King's Pawn Game", eco: 'B00', fen: `${E4} 0 1` });
    expect(nameAt(tree, [e4, c5])).toEqual({ name: 'Sicilian Defense', eco: '', fen: E4C5 });
  });

  it('legalFor allows only the moves the games played', () => {
    expect(legalFor(nodeAt(tree, []))('e2')).toEqual(['e4']);
    expect(legalFor(nodeAt(tree, []))('e7')).toEqual([]);
    expect(legalFor(null)('e2')).toEqual([]);
  });

  it('moveFor finds the move between two squares', () => {
    expect(moveFor(nodeAt(tree, []), 'g1', 'f3')?.san).toBe('Nf3');
    expect(moveFor(nodeAt(tree, []), 'g1', 'h3')).toBeNull();
  });

  it('isMine says whether the player is to move at the end of the line', () => {
    expect(isMine([], 'white')).toBe(true);
    expect(isMine([], 'black')).toBe(false);
    expect(isMine([e4], 'black')).toBe(true);
  });
});
