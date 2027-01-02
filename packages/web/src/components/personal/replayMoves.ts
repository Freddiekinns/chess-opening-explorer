import { positionKey, replayLine, sansFromMoves } from '../../lib/boardLine';
import type { Ply } from './positionTree';

/**
 * An opening's moves ("1. e4 c5 2. Nf3") as the plies the board plays. chess.js
 * loads here, on the first row clicked, not with the page.
 */
/** Starts loading chess.js ahead of the first row clicked. */
export function warmReplay(): void {
  import('chess.js').catch(() => {});
}

export async function replayMoves(moves: string): Promise<Ply[]> {
  const { Chess } = await import('chess.js');
  const line = replayLine(Chess, sansFromMoves(moves));
  return line.sans.map((san, i) => ({
    san,
    from: line.squares[i].from,
    to: line.squares[i].to,
    fen: positionKey(line.fens[i + 1]),
  }));
}
