const { getStatsForFen } = require('./popularity-stats-service');

/**
 * Named lines that start with given moves and run a little past them, most
 * played first. For the practice finish's branch door (`?lab=branch`).
 */

// Past the moves asked for: far enough to hold two moves of the learner's own,
// near enough to be a next step and not a new project.
const MIN_PAST = 3;
const MAX_PAST = 6;
const MAX_LINES = 8;

const sansOf = (moves) =>
  (moves || '')
    .replace(/\d+\.+/g, ' ')
    .trim()
    .split(/\s+/)
    .join(' ');

const indexes = new WeakMap();

function linesOf(ecoData) {
  if (!indexes.has(ecoData)) {
    indexes.set(
      ecoData,
      Object.entries(ecoData).map(([fen, o]) => ({ fen, name: o.name, sans: sansOf(o.moves) }))
    );
  }
  return indexes.get(ecoData);
}

/**
 * @param {Record<string, {name: string, moves: string}>} ecoData
 * @param {string} prefix moves in SAN, space separated, no numbers
 * @returns {{fen: string, name: string, moves: string[]}[]}
 */
function linesFrom(ecoData, prefix) {
  const past = (sans) => sans.split(' ').length - prefix.split(' ').length;
  return linesOf(ecoData)
    .filter(
      (l) => l.sans.startsWith(`${prefix} `) && past(l.sans) >= MIN_PAST && past(l.sans) <= MAX_PAST
    )
    .map((l) => ({ ...l, games: getStatsForFen(l.fen)?.games_analyzed ?? 0 }))
    .sort((a, b) => b.games - a.games)
    .slice(0, MAX_LINES)
    .map(({ fen, name, sans }) => ({ fen, name, moves: sans.split(' ') }));
}

module.exports = { linesFrom };
