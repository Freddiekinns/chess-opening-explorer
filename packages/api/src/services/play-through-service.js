const fs = require('fs');
const pathResolver = require('../utils/path-resolver');

/**
 * The play-through's test step for one page: Lichess puzzles near the line and
 * "surprises" (a common move off the line, with the sound reply), per level.
 * Read from api/data/play-through/, which tools/play-through/ writes. Each file
 * is read whole on first use and kept, so a page costs one lookup.
 *
 * Most pages have neither (about 8% have puzzles at some level), and a page
 * with no entry gets empty lists: the play-through still runs Watch and From
 * memory. A level with no puzzles of its own borrows the others' (puzzlesFor).
 */

const LEVELS = ['u1400', '1400', '1800', '2200'];

const files = new Map();

function load(kind, level) {
  const key = `${kind}-${level}`;
  if (!files.has(key)) {
    const file = pathResolver.getAPIDataPath(`play-through/${key}.json`);
    let data = null;
    try {
      data = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch {
      // A missing or broken file means no test step, not a broken page.
    }
    files.set(key, data);
  }
  return files.get(key);
}

/** For tests: forget the loaded files. */
function reset() {
  files.clear();
}

/**
 * @param {string} fen the page's FEN
 * @param {string} level one of LEVELS
 * @returns {{puzzles: {white: object[], black: object[]}, surprises: {side: string, items: object[]} | null}}
 */
function forPage(fen, level) {
  const surprises = load('surprises', level)?.[fen];
  return {
    puzzles: { white: puzzlesFor(fen, level, 'white'), black: puzzlesFor(fen, level, 'black') },
    surprises: surprises ?? null,
  };
}

/**
 * The level's puzzles first, then the other levels' as more to drill on: the
 * nearest level first, harder before easier. A level's three often share their
 * solving move (36% at Intermediate; the Najdorf's Black three are two
 * ...Nxd4 and ...e5 forks), so only the first puzzle for each solving move is
 * kept. The key is the move alone, not its position: two puzzles on one page
 * solved by the same from-to move are taken as the same idea. The client tests on the first three and offers the rest.
 */
function puzzlesFor(fen, level, side) {
  const i = LEVELS.indexOf(level);
  const order = [level];
  for (let d = 1; d < LEVELS.length; d++) {
    if (LEVELS[i + d]) order.push(LEVELS[i + d]);
    if (LEVELS[i - d]) order.push(LEVELS[i - d]);
  }
  const ids = new Set();
  const solves = new Set();
  const out = [];
  for (const l of order) {
    for (const p of load('puzzles', l)?.[fen]?.[side] ?? []) {
      if (ids.has(p.id) || solves.has(p.moves[1])) continue;
      ids.add(p.id);
      solves.add(p.moves[1]);
      out.push(p);
    }
  }
  return out;
}

module.exports = { LEVELS, forPage, reset };
