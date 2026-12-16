const fs = require('fs');
const pathResolver = require('../utils/path-resolver');

/**
 * Stockfish's verdict on a few moves in a few hundred positions, read from
 * api/data/engine-verdicts.json, which tools/engine-verdicts/build.js writes
 * offline. The site says a move is better, or a mistake, only where this file
 * agrees; nothing runs an engine at request time.
 *
 * Positions with no entry get null, and a page makes no engine claim.
 */

let data;

function load() {
  if (data === undefined) {
    const file = pathResolver.getAPIDataPath('engine-verdicts.json');
    data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  }
  return data;
}

/** For tests: drop the loaded file, or stand another in its place. */
function reset(replacement) {
  data = replacement;
}

/** The four FEN fields that define a position; move counters are dropped. */
const positionOf = (fen) => fen.split(' ').slice(0, 4).join(' ');

/**
 * The engine's best move here and how many centipawns each judged move gives
 * away against it, from the mover's side.
 * @returns {{ engine: string, depth: number, best: string, moves: Record<string, number> } | null}
 */
function verdictFor(fen) {
  const d = load();
  const entry = d && d.positions && d.positions[positionOf(fen)];
  if (!entry) return null;
  return { engine: d.engine, depth: d.depth, best: entry.best, moves: entry.moves };
}

module.exports = { load, reset, verdictFor };
