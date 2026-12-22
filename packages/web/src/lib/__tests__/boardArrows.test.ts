import { describe, expect, test } from 'vitest';
import { moveSquares } from '../boardArrows';

describe('moveSquares', () => {
  const italian = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';

  test('finds where a move starts and ends', () => {
    expect(moveSquares(italian, 'Nf6')).toEqual({ from: 'g8', to: 'f6' });
  });

  test("castling is the king's move", () => {
    const whiteToMove = italian.replace(' b ', ' w ');
    expect(moveSquares(whiteToMove, 'O-O')).toEqual({ from: 'e1', to: 'g1' });
  });

  test('gives nothing for a move or position it cannot read', () => {
    expect(moveSquares(italian, 'Qh4xx')).toBeNull();
    expect(moveSquares(italian, 'O-O')).toBeNull();
    expect(moveSquares('not a position', 'e4')).toBeNull();
  });
});
