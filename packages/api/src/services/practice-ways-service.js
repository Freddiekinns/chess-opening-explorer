/**
 * Where practice can go on from the end of a named line: the moves the
 * learner's level plays most from there, each carried on to a named line worth
 * practising. "King's Pawn Game" is one move, so practice is over at once; from
 * there Black's ...e5 leads to the Italian and ...c5 into the Sicilian, and the
 * learner picks.
 */

const MAX_WAYS = 3;
// A way on is at least a move each, then grows until the whole line is worth
// practising, and never by more than three moves each.
const MIN_MOVES = 2;
const MAX_MOVES = 6;
const FULL_LINE = 8;
// Rarer than this and it isn't what the level plays; fewer games and we can't say.
const MIN_SHARE = 0.15;
const MIN_GAMES = 500;

const plies = (moves) =>
  (moves || '')
    .replace(/\d+\.+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

/**
 * The named positions one move on. Only those whose own page writes the line in
 * this order: the learner is sent there to go on, not to start another line.
 */
function childrenOf(tree, fen, line) {
  const here = line.join(' ');
  return (tree.getChildren(fen)?.children ?? [])
    .map((c) => ({ fen: c.fen, name: c.name, gamesPlayed: c.gamesPlayed ?? 0, sans: plies(c.moves) }))
    .filter((c) => c.sans.length === line.length + 1 && c.sans.slice(0, -1).join(' ') === here);
}

/** The level's popular named moves from a position, most played first. */
function popular(tree, stats, fen, line, level) {
  const at = stats.bandsFor(fen)?.[level];
  if (!at || at.totalGames < MIN_GAMES) return [];
  return childrenOf(tree, fen, line)
    .map((c) => {
      const games = at.moves.find((m) => m.san === c.sans.at(-1))?.games ?? 0;
      return { ...c, share: games / at.totalGames };
    })
    .filter((c) => c.share >= MIN_SHARE)
    .sort((a, b) => b.share - a.share);
}

/** On from one move, while the level's most played move still has a name. */
function carryOn(tree, stats, first, from, level) {
  let end = first;
  while (end.sans.length - from < MAX_MOVES) {
    if (end.sans.length - from >= MIN_MOVES && end.sans.length >= FULL_LINE) break;
    const [next] = popular(tree, stats, end.fen, end.sans, level);
    if (!next) break;
    end = next;
  }
  return end;
}

/**
 * @param {{getChildren: (fen: string) => {children: object[]} | null}} tree
 * @param {{bandsFor: (fen: string) => object | null}} stats
 * @param {string} fen the page's position
 * @param {string} pageMoves the page's own moves, as its record has them
 * @param {string} level a band id
 * @returns {{fen: string, name: string, moves: string[], share: number | null}[]}
 *   `moves` go on from the page's own; `share` is the first one's, of the
 *   level's games. With no popular way on, the most played named move, if any,
 *   with a null share.
 */
function waysOn(tree, stats, fen, pageMoves, level) {
  const line = plies(pageMoves);
  const way = (end, share) => ({
    fen: end.fen,
    name: end.name,
    moves: end.sans.slice(line.length),
    share,
  });
  const ways = popular(tree, stats, fen, line, level)
    .slice(0, MAX_WAYS)
    .map((first) => way(carryOn(tree, stats, first, line.length, level), first.share));
  if (ways.length > 0) return ways;
  const [any] = childrenOf(tree, fen, line).sort((a, b) => b.gamesPlayed - a.gamesPlayed);
  return any ? [way(any, null)] : [];
}

module.exports = { waysOn };
