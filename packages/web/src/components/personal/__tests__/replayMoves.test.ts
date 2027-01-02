import { describe, it, expect } from 'vitest';
import { replayMoves } from '../replayMoves';

describe('replayMoves', () => {
  it('turns an opening’s moves into the plies the board plays', async () => {
    const plies = await replayMoves('1. e4 c5 2. Nf3');
    expect(plies.map((p) => p.san)).toEqual(['e4', 'c5', 'Nf3']);
    expect(plies[0]).toEqual({
      san: 'e4',
      from: 'e2',
      to: 'e4',
      fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -',
    });
  });

  it('stops at a move it cannot play', async () => {
    expect((await replayMoves('1. e4 Ke3')).map((p) => p.san)).toEqual(['e4']);
  });
});
