/**
 * Where practice goes on from a short named line. "King's Pawn Game" is one
 * move, so practising it as named is over at once; this plays on with the move
 * the learner's level plays most, while each position still has a name.
 */

const MAX_MOVES = 6;
const MIN_MOVES = 2;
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

/** The named positions one move on from here. */
const childrenOf = (tree, fen) =>
  // The next name on a line can sit several moves on: that isn't a next move.
  (tree.getChildren(fen)?.children ?? []).filter((c) => plyOf(c.fen) === plyOf(fen) + 1);

/** The level's most played named move from a position, or null. `not` leaves one out. */
function nextNamed(tree, stats, fen, level, not) {
  const at = stats.bandsFor(fen)?.[level];
  if (!at || at.totalGames < MIN_GAMES) return null;
  let best = null;
  for (const child of childrenOf(tree, fen)) {
    if (child.fen === not) continue;
    const san = plies(child.moves).at(-1);
    const games = at.moves.find((m) => m.san === san)?.games ?? 0;
    if (games / at.totalGames >= MIN_SHARE && games > (best?.games ?? 0)) {
      best = { san, games, fen: child.fen, name: child.name, move: child.move };
    }
  }
  return best;
}

/**
 * Where to go once the line is played. First its last fork: another popular move
 * is something new to learn, where one move on from the end is often only the
 * opponent's. Then a popular move from the end, then any named one.
 */
function afterLine(tree, stats, fens, level) {
  const offer = (n, branch) => ({ fen: n.fen, name: n.name, move: n.move, branch });
  for (let i = fens.length - 2; i >= 0; i--) {
    const fork = nextNamed(tree, stats, fens[i], level, fens[i + 1]);
    if (fork) return offer(fork, true);
  }
  const end = fens.at(-1);
  const on =
    nextNamed(tree, stats, end, level) ??
    childrenOf(tree, end).reduce(
      (a, b) => (a && a.gamesPlayed >= (b.gamesPlayed ?? 0) ? a : b),
      null
    );
  return on && offer(on, false);
}

/**
 * @param {{getChildren: (fen: string) => {children: object[]} | null}} tree
 * @param {{bandsFor: (fen: string) => object | null}} stats
 * @param {string} fen the page's position
 * @param {string} level a band id
 * @returns {{moves: string[], end: {fen: string, name: string},
 *   next: {fen: string, name: string, move: string, branch: boolean} | null} | null}
 */
function playOn(tree, stats, fen, level) {
  const moves = [];
  const fens = [fen];
  let end = null;
  while (moves.length < MAX_MOVES) {
    const next = nextNamed(tree, stats, fens.at(-1), level);
    if (!next) break;
    moves.push(next.san);
    fens.push(next.fen);
    end = next;
  }
  // One more move is only one side's: whoever plays the other has nothing new.
  if (moves.length < MIN_MOVES) return null;
  return {
    moves,
    end: { fen: end.fen, name: end.name },
    next: afterLine(tree, stats, fens, level),
  };
}

module.exports = { playOn };
