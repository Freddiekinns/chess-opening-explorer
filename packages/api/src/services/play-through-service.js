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

/** The sides a page has something to test at a level: a surprise is for one side. */
function testSides(fen, level) {
  const { puzzles, surprises } = forPage(fen, level);
  return ['white', 'black'].filter(
    (side) => puzzles[side].length > 0 || (surprises?.side === side && surprises.items.length > 0)
  );
}

/**
 * The level's puzzles first, then the other levels' as more to drill on: the
 * nearest level first, harder before easier. A level's three often share their
 * solving move (36% at Intermediate; the Najdorf's Black three are two
 * ...Nxd4 and ...e5 forks), so only the first puzzle for each solving move is
 * kept. A solving move is its piece and the square it lands on, so ...e5 from
 * e7 and from e6 are one idea (the Najdorf's Beginner three were all ...e5). The client tests on the first three and offers the rest.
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
      const solve = solvingMove(p);
      if (ids.has(p.id) || solves.has(solve)) continue;
      ids.add(p.id);
      solves.add(solve);
      out.push(p);
    }
  }
  return out;
}

/**
 * 'n' + 'd4' for ...Nxd4. The learner's piece stands on its from-square in the
 * puzzle's FEN: the move before it is the opponent's and can't land there.
 */
function solvingMove(p) {
  const from = p.moves[1].slice(0, 2);
  const rank = p.fen.split(' ')[0].split('/')[8 - Number(from[1])] ?? '';
  let file = 0;
  for (const c of rank) {
    if (/\d/.test(c)) file += Number(c);
    else if (String.fromCharCode(97 + file++) === from[0]) return c.toLowerCase() + p.moves[1].slice(2, 4);
  }
  return p.moves[1];
}

module.exports = { LEVELS, forPage, testSides, reset };
