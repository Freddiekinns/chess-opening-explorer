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
 * Each move's `loss` is in centipawns from the mover's side: the engine's best
 * move minus this move, never below 0. Mates count as 3000.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { Chess } = require('chess.js');

const ROOT = path.resolve(__dirname, '../..');
const STATS = path.join(ROOT, 'api/data/position-stats');
const OUT = path.join(ROOT, 'api/data/engine-verdicts.json');
const ENGINE = process.env.STOCKFISH || 'stockfish';
const DEPTH = 16;
const WORKERS = Number(process.env.WORKERS) || 4;
const MATE = 3000;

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
  const lastScore = (out) => {
    const lines = out.split('\n').filter((l) => l.startsWith('info') && l.includes(' score '));
    const [, kind, n] = lines[lines.length - 1].match(/score (cp|mate) (-?\d+)/);
    return kind === 'cp' ? Number(n) : Number(n) > 0 ? MATE : -MATE;
  };
  return {
    async init() {
      await send('uci', 'uciok');
      // One thread per engine keeps each search deterministic.
      await send('setoption name Threads value 1');
      await send('setoption name Hash value 64');
      await send('isready', 'readyok');
    },
    async evaluate(fen, uci) {
      await send('ucinewgame');
      await send(`position fen ${fen}`);
      const out = await send(`go depth ${DEPTH}${uci ? ` searchmoves ${uci}` : ''}`, 'bestmove');
      return { cp: lastScore(out), best: out.match(/bestmove (\S+)/)[1] };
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
  const worker = async () => {
    const sf = engine();
    await sf.init();
    while (next < todo.length) {
      const [k, { fen, moves }] = todo[next++];
      const best = await sf.evaluate(fen);
      const board = new Chess(fen);
      const bestSan = board.move({
        from: best.best.slice(0, 2),
        to: best.best.slice(2, 4),
        promotion: best.best[4],
      }).san;
      const entry = { best: bestSan, cp: best.cp, moves: {} };
      for (const san of [...moves].sort()) {
        const m = new Chess(fen).move(san);
        const uci = m.from + m.to + (m.promotion || '');
        const { cp } = san === bestSan ? best : await sf.evaluate(fen, uci);
        entry.moves[san] = Math.max(0, best.cp - cp);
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
    engine: 'Stockfish 16',
    depth: DEPTH,
    note: "loss: centipawns the move gives away against the best move, mover's side. Written by tools/engine-verdicts/build.js.",
    positions: sorted,
  };
  fs.writeFileSync(OUT, JSON.stringify(file) + '\n');
  console.log(`wrote ${Object.keys(sorted).length} positions, ${fs.statSync(OUT).size} bytes`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
