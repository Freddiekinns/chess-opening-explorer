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
// A move for the learner may score this many points under the best popular one,
// no more: 22% of a level falls for 4.Nxe5 in the Blackburne-Kostić.
const MAX_LOSS = 10;
// Moves that score well at club level and still lose a pawn or more. Stockfish 16
// (depth 14) judged all 908 learner moves offered from the 300 most played pages,
// 2026-12-26, and these were the only three.
const UNSOUND = new Set([
  'e4 e5 Nf3 Nf6 Nxe5 Nc6',
  'e4 Nf6 e5 Ne4',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 Nc3 Nxe4 Bxf7+',
]);

const plies = (moves) =>
  (moves || '')
    .replace(/\d+\.+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
const moverAt = (ply) => (ply % 2 === 0 ? 'white' : 'black');

/** The same for two orders of the same moves: each side's own, sorted. */
const anyOrder = (sans) =>
  [0, 1]
    .map((side) =>
      sans
        .filter((_, i) => i % 2 === side)
        .sort()
        .join(' ')
    )
    .join('|');

const orders = new WeakMap();
/** Every named line by its moves in any order, the most played first in each. */
function byAnyOrder(ecoData) {
  if (!orders.has(ecoData)) {
    const map = new Map();
    for (const [fen, o] of Object.entries(ecoData)) {
      const sans = plies(o.moves);
      const key = anyOrder(sans);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push({ fen, name: o.name, sans });
    }
    orders.set(ecoData, map);
  }
  return orders.get(ecoData);
}

/**
 * @param {{tree: {getChildren: (fen: string) => {children: object[]} | null},
 *   stats: {bandsFor: (fen: string) => object | null},
 *   ecoData: Record<string, {name: string, moves: string}>}} sources
 * @param {string} fen the page's position
 * @param {'white' | 'black'} side the learner's
 * @param {string} level a band id
 * @returns {{fen: string, name: string, moves: string[], share: number | null, sameOrder: boolean}[]}
 *   `moves` go on from the page's own; `share` is the first one's, of the
 *   level's games, or null when it isn't a popular one. When `sameOrder` is
 *   false, the page it opens reaches the position by another order of moves.
 */
function waysOn({ tree, stats, ecoData }, fen, side, level) {
  /** The named positions one move on, written in the same order as `at`. */
  const childrenOf = (at) => {
    const here = at.sans.join(' ');
    return (tree.getChildren(at.fen)?.children ?? [])
      .map((c) => ({
        fen: c.fen,
        name: c.name,
        gamesPlayed: c.gamesPlayed ?? 0,
        sans: plies(c.moves),
      }))
      .filter((c) => c.sans.length === at.sans.length + 1 && c.sans.slice(0, -1).join(' ') === here);
  };

  const loses = (at, san) =>
    moverAt(at.sans.length) === side && UNSOUND.has([...at.sans, san].join(' '));

  /** The level's popular moves from a position, and a check on the learner's. */
  const played = (at) => {
    const here = stats.bandsFor(at.fen)?.[level];
    if (!here || here.totalGames < MIN_GAMES) return null;
    const mover = moverAt(at.sans.length);
    const score = (m) => (mover === 'white' ? m.whitePct : m.blackPct) + m.drawPct / 2;
    const popular = here.moves.filter(
      (m) => m.games / here.totalGames >= MIN_SHARE && !loses(at, m.san)
    );
    const best = Math.max(...popular.map(score));
    const sound = (m) => mover !== side || best - score(m) <= MAX_LOSS;
    return {
      popular: popular.filter(sound).sort((a, b) => b.games - a.games),
      unsound: here.moves.filter((m) => !sound(m)).map((m) => m.san),
      total: here.totalGames,
    };
  };

  /** The popular moves that reach a named position, by either order of moves. */
  const namedFrom = (at) => {
    const here = played(at);
    if (!here) return [];
    const children = childrenOf(at);
    return here.popular.flatMap((m) => {
      const same = children.find((c) => c.sans.at(-1) === m.san);
      const other = same ?? byAnyOrder(ecoData).get(anyOrder([...at.sans, m.san]))?.[0];
      return other ? [{ ...other, san: m.san, share: m.games / here.total, sameOrder: !!same }] : [];
    });
  };

  /**
   * On from one move, while the level's most played move still has a name. A line
   * too short to practise may go on in another order of moves; a longer one stops.
   */
  const carryOn = (first, from) => {
    let end = { ...first, moves: [first.san] };
    while (end.moves.length < MAX_MOVES) {
      const enough = end.moves.length >= MIN_MOVES;
      if (enough && from + end.moves.length >= FULL_LINE) break;
      const on = namedFrom(end);
      const next = on.find((n) => n.sameOrder) ?? (enough ? undefined : on[0]);
      if (!next) break;
      end = {
        ...next,
        moves: [...end.moves, next.san],
        sameOrder: end.sameOrder && next.sameOrder,
      };
    }
    return end;
  };

  const page = { fen, sans: plies(ecoData[fen]?.moves) };
  const from = page.sans.length;
  if (from === 0) return [];
  // One move more, and the opponent's, gives the learner nothing to play.
  const teaches = (way) => moverAt(from) === side || way.moves.length > 1;
  const way = (first, share) => {
    const { fen: end, name, moves, sameOrder } = carryOn(first, from);
    return { fen: end, name, moves, share, sameOrder };
  };

  const ways = namedFrom(page)
    .map((first) => way(first, first.share))
    .filter(teaches)
    .slice(0, MAX_WAYS);
  if (ways.length > 0) return ways;
  const unsound = played(page)?.unsound ?? [];
  return childrenOf(page)
    .map((c) => ({ ...c, san: c.sans.at(-1), sameOrder: true }))
    .filter((c) => !unsound.includes(c.san) && !loses(page, c.san))
    .sort((a, b) => b.gamesPlayed - a.gamesPlayed)
    .map((c) => way(c, null))
    .filter(teaches)
    .slice(0, 1);
}

module.exports = { waysOn };
