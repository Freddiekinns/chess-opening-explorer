import type { Chess as ChessClass } from 'chess.js';
import { positionKey, replayLine, type Side } from './boardLine';
import { fetchPosition, movesView } from './boardPosition';
import type { BandId } from './lichessExplorer';

/** Fewer of your own moves than this is over before it teaches anything. */
const OWN_MOVES = 4;

export interface PracticeLine {
  moves: string[];
  /** The most played named reply after the line: where practice leads on to. */
  next: { san: string; name: string; fen: string } | null;
  /** The page of the position it ends at; null when that has no name. */
  end: string | null;
}

/**
 * What practice plays: the opening's own moves, carried on to the learner's
 * fourth when it is shorter, and always ending on a move of theirs. An opening
 * is often one move for its side (the French is 1...e6), and playing that back
 * is no practice. The other side plays what is most played at the learner's
 * level, which is what they will meet; theirs come from players over 2200, so
 * they aren't drilled in a popular mistake. It stops where there are too few
 * games to say.
 */
export async function practiceLine(
  Chess: typeof ChessClass,
  opening: string[],
  side: Side,
  band: BandId
): Promise<PracticeLine> {
  let line = opening;
  const mover = (ply: number): Side => (ply % 2 === 0 ? 'white' : 'black');
  const enough = () =>
    mover(line.length - 1) === side &&
    line.filter((_, ply) => mover(ply) === side).length >= OWN_MOVES;
  const here = async () => {
    const position = await fetchPosition(positionKey(replayLine(Chess, line).fens[line.length]));
    const strong = mover(line.length) === side ? movesView(position, '2200') : null;
    return { position, view: strong ?? movesView(position, band) };
  };

  try {
    while (!enough()) {
      const move = (await here()).view?.result.moves[0];
      if (!move) break;
      line = [...line, move.san];
    }
    // Stopped after the other side's move: that one asks nothing of the learner.
    if (line.length > opening.length && mover(line.length - 1) !== side) line = line.slice(0, -1);
    const { position, view } = await here();
    const reply = view?.result.moves.find((move) => position.named[move.san]);
    return {
      moves: line,
      next: reply ? { san: reply.san, ...position.named[reply.san] } : null,
      end: position.opening?.fen ?? null,
    };
  } catch {
    return { moves: line, next: null, end: null }; // What it had when a request failed.
  }
}
