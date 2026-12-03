const fs = require('fs');
const pathResolver = require('../utils/path-resolver');

/**
 * The play-through's test step for one page: Lichess puzzles near the line and
 * "surprises" (a common move off the line, with the sound reply), per level.
 * Read from api/data/play-through/, which tools/play-through/ writes. Each file
 * is read whole on first use and kept, so a page costs one lookup.
 *
 * Most pages have neither (about 7% have a test), and a page with no entry gets
 * empty lists: the play-through still runs Watch and From memory.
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
  const puzzles = load('puzzles', level)?.[fen];
  const surprises = load('surprises', level)?.[fen];
  return {
    puzzles: { white: puzzles?.white ?? [], black: puzzles?.black ?? [] },
    surprises: surprises ?? null,
  };
}

module.exports = { LEVELS, forPage, reset };
