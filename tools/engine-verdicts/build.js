#!/usr/bin/env node
/**
 * Engine verdicts: how much a move gives away, by Stockfish, for the few
 * positions where the site may want to call a move better or a mistake.
 *
 * Offline only. It needs a local Stockfish binary (not a dependency of the
 * repo) and writes api/data/engine-verdicts.json, which the page endpoint
 * serves one position at a time. Nothing runs an engine at request time.
 *
 *   STOCKFISH=/usr/games/stockfish node tools/engine-verdicts/build.js
 *
 * Which positions (from api/data/position-stats, low band = u1400, else 1400,
 * with 300+ games):
 * - "stronger": the 2200 band's most played move differs from the low band's,
 *   has 50+ games at the low band, and scores 4+ points better there
 *   (spike 31). Both moves are evaluated.
 * - "trap": a move with 10%+ of a low band's games (100+), after which the
 *   mover scores 45% or less and 8+ points below the position's average
 *   (spike 33). That move is evaluated, at u1400 and at 1400.
 *
 * A chosen position also gets every move a page can list there: the top four
 * with 5%+ of the games at u1400, 1400, 1800 or 2200.
 *
 * The judged moves and the engine's own choice are scored side by side in one
 * MultiPV search, so they compare fairly. Each move's number is centipawns
 * below the best of them, from the mover's side (0 for the best). Mate in n
 * counts as 3000 - n.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { Chess } = require('chess.js');

const ROOT = path.resolve(__dirname, '../..');
const STATS = path.join(ROOT, 'api/data/position-stats');
const OUT = path.join(ROOT, 'api/data/engine-verdicts.json');
const ENGINE = process.env.STOCKFISH || 'stockfish';
const DEPTH = 18;
const WORKERS = Number(process.env.WORKERS) || 4;
const MATE = 3000;
const CARD_BANDS = ['u1400', '1400', '1800', '2200'];

/** The four FEN fields that define a position; move counters are dropped. */
const key = (fen) => fen.split(' ').slice(0, 4).join(' ');
const score = (m, white) => ((white ? m.w : m.b) + m.d / 2) / m.g;

function candidates() {
  const wanted = new Map(); // key -> { fen, moves: Set<san> }
  const want = (fen, san) => {
    const k = key(fen);
    if (!wanted.has(k)) wanted.set(k, { fen, moves: new Set() });
    wanted.get(k).moves.add(san);
  };
  for (const file of fs.readdirSync(STATS).sort()) {
    const { positions } = JSON.parse(fs.readFileSync(path.join(STATS, file), 'utf8'));
    for (const [fen, { bands = {} }] of Object.entries(positions)) {
      const white = fen.split(' ')[1] === 'w';
      const low = bands.u1400 || bands['1400'];
      const hi = bands['2200'];
      if (low && low.g >= 300 && low.moves?.length && hi?.moves?.length) {
        const lo = low.moves[0];
        const top = hi.moves[0].san;
        const atLow = low.moves.find((m) => m.san === top);
        if (
          top !== lo.san &&
          atLow &&
          atLow.g >= 50 &&
          score(atLow, white) - score(lo, white) >= 0.04
        ) {
          want(fen, lo.san);
          want(fen, top);
        }
      }
      for (const band of ['u1400', '1400']) {
        const b = bands[band];
        if (!b || b.g < 300 || !b.moves?.length) continue;
        const total = b.moves.reduce((s, m) => s + m.g, 0);
        const avg = score(b, white);
        for (const m of b.moves) {
          const s = score(m, white);
          if (m.g >= 100 && m.g / total >= 0.1 && s <= 0.45 && avg - s >= 0.08) want(fen, m.san);
        }
      }
      // A chosen position also gets every move a page can list beside these
      // (the guess card: the top four with 5%+ at any level), so no shown
      // move goes unjudged.
      if (wanted.has(key(fen))) {
        for (const band of CARD_BANDS) {
          const b = bands[band];
          if (!b || b.g < 300 || !b.moves?.length) continue;
          const total = b.moves.reduce((s, m) => s + m.g, 0);
          b.moves
            .filter((m) => m.g / total >= 0.05)
            .sort((x, y) => y.g - x.g)
            .slice(0, 4)
            .forEach((m) => want(fen, m.san));
        }
      }
    }
  }
  return [...wanted.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
}

function engine() {
  const proc = spawn(ENGINE);
  let buf = '';
  let waiter = null;
  proc.stdout.on('data', (d) => {
    buf += d;
    if (waiter && buf.includes(waiter.token)) {
      const out = buf;
      buf = '';
      const w = waiter;
      waiter = null;
      w.resolve(out);
    }
  });
  const send = (cmd, token) =>
    new Promise((resolve) => {
      if (token) waiter = { token, resolve };
      proc.stdin.write(cmd + '\n');
      if (!token) resolve();
    });
  // Mate in n scores MATE - n, mated in n scores -MATE + n.
  const toCp = (kind, n) => (kind === 'cp' ? n : n > 0 ? MATE - n : -MATE - n);
  /** Each root move's score at the final depth, from a MultiPV search. */
  const scores = (out) => {
    const byMove = {};
    for (const line of out.split('\n')) {
      const m = line.match(/^info depth (\d+) .*?score (cp|mate) (-?\d+).*? pv (\S+)/);
      if (m && Number(m[1]) === DEPTH && !/ (upper|lower)bound /.test(line))
        byMove[m[4]] = toCp(m[2], Number(m[3]));
    }
    return byMove;
  };
  return {
    /** Starts the engine and returns its own name, e.g. "Stockfish 16". */
    async init() {
      const id = (await send('uci', 'uciok')).match(/^id name (.+)$/m);
      // One thread per engine keeps each search deterministic.
      await send('setoption name Threads value 1');
      await send('setoption name Hash value 64');
      await send('isready', 'readyok');
      return id ? id[1].trim() : 'unknown engine';
    },
    /** The engine's own choice here, from a full search. */
    async best(fen) {
      await send('setoption name MultiPV value 1');
      await send('ucinewgame');
      await send(`position fen ${fen}`);
      const out = await send(`go depth ${DEPTH}`, 'bestmove');
      return out.match(/bestmove (\S+)/)[1];
    },
    /** These moves scored side by side in one search, so they compare fairly. */
    async compare(fen, ucis) {
      await send(`setoption name MultiPV value ${ucis.length}`);
      await send('ucinewgame');
      await send(`position fen ${fen}`);
      return scores(await send(`go depth ${DEPTH} searchmoves ${ucis.join(' ')}`, 'bestmove'));
    },
    quit: () => proc.kill(),
  };
}

async function main() {
  const todo = candidates();
  console.log(`${todo.length} positions, depth ${DEPTH}, ${WORKERS} engines`);
  const positions = {};
  let next = 0;
  let done = 0;
  let engineName;
  const worker = async () => {
    const sf = engine();
    engineName = await sf.init();
    while (next < todo.length) {
      const [k, { fen, moves }] = todo[next++];
      const uciOf = (move) => move.from + move.to + (move.promotion || '');
      const sanOf = {};
      for (const san of moves) sanOf[uciOf(new Chess(fen).move(san))] = san;
      const bestUci = await sf.best(fen);
      if (!sanOf[bestUci]) {
        const m = new Chess(fen).move({
          from: bestUci.slice(0, 2),
          to: bestUci.slice(2, 4),
          promotion: bestUci[4],
        });
        sanOf[bestUci] = m.san;
      }
      const cp = await sf.compare(fen, Object.keys(sanOf).sort());
      const top = Math.max(...Object.values(cp));
      const best = Object.keys(cp).find((u) => cp[u] === top);
      const entry = { best: sanOf[best], moves: {} };
      for (const uci of Object.keys(sanOf).sort()) {
        if (cp[uci] == null) throw new Error(`no score for ${uci} in ${fen}`);
        // Judged moves only; the engine's own pick is the yardstick.
        if (moves.has(sanOf[uci])) entry.moves[sanOf[uci]] = top - cp[uci];
      }
      positions[k] = entry;
      if (++done % 50 === 0) console.log(`${done}/${todo.length}`);
    }
    sf.quit();
  };
  await Promise.all(Array.from({ length: WORKERS }, worker));
  const sorted = Object.fromEntries(
    Object.keys(positions)
      .sort()
      .map((k) => [k, positions[k]])
  );
  const file = {
    engine: engineName,
    depth: DEPTH,
    note: "moves: centipawns each move scores below best, the engine's choice, all scored in one MultiPV search, mover's side. Written by tools/engine-verdicts/build.js.",
    positions: sorted,
  };
  fs.writeFileSync(OUT, JSON.stringify(file) + '\n');
  console.log(`wrote ${Object.keys(sorted).length} positions, ${fs.statSync(OUT).size} bytes`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
