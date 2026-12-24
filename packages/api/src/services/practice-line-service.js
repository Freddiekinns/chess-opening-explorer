/**
 * Where practice goes on from a short named line. "King's Pawn Game" is one
 * move, so practising it as named is over at once; this plays on with the move
 * the learner's level plays most, while each position still has a name.
 */

const MAX_MOVES = 6;
// Rarer than this and it isn't what the level plays; fewer games and we can't say.
const MIN_SHARE = 0.15;
const MIN_GAMES = 500;

const plies = (moves) =>
  (moves || '')
    .replace(/\d+\.+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

/** Half-moves played to reach a FEN. */
const plyOf = (fen) => {
  const [, turn, , , , move] = fen.split(' ');
  return (Number(move) - 1) * 2 + (turn === 'b' ? 1 : 0);
};

/** The level's most played named move from a position, or null. */
function nextNamed(tree, stats, fen, level) {
  const at = stats.bandsFor(fen)?.[level];
  if (!at || at.totalGames < MIN_GAMES) return null;
  let best = null;
  for (const child of tree.getChildren(fen)?.children ?? []) {
    // The next name on a line can sit several moves on: that isn't a next move.
    if (plyOf(child.fen) !== plyOf(fen) + 1) continue;
    const san = plies(child.moves).at(-1);
    const games = at.moves.find((m) => m.san === san)?.games ?? 0;
    if (games / at.totalGames >= MIN_SHARE && games > (best?.games ?? 0)) {
      best = { san, games, fen: child.fen, name: child.name, move: child.move };
    }
  }
  return best;
}

/**
 * @param {{getChildren: (fen: string) => {children: object[]} | null}} tree
 * @param {{bandsFor: (fen: string) => object | null}} stats
 * @param {string} fen the page's position
 * @param {string} level a band id
 * @returns {{moves: string[], end: {fen: string, name: string},
 *   next: {fen: string, name: string, move: string} | null} | null}
 */
function playOn(tree, stats, fen, level) {
  const moves = [];
  let end = null;
  let next = nextNamed(tree, stats, fen, level);
  while (next && moves.length < MAX_MOVES) {
    moves.push(next.san);
    end = next;
    next = nextNamed(tree, stats, next.fen, level);
  }
  if (!end) return null;
  return {
    moves,
    end: { fen: end.fen, name: end.name },
    next: next && { fen: next.fen, name: next.name, move: next.move },
  };
}

module.exports = { playOn };
