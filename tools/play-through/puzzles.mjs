// Near puzzles per level (no rating cap at read time; a window per level afterwards).
// puzzles whose board still looks like the line's end. For each popular line (pages.json),
// Lichess CC0 puzzles with the line's variation tag, rated <=1600, and score how many of the end
// position's pieces stand on the same square in the puzzle (sim), and how many moves later it starts.
// Usage: node tools/play-through/puzzles.mjs <hyparquet-dir> <puzzle-parquet-dir> <pages-all.json>
//   <hyparquet-dir>: a scratch dir with `npm install hyparquet` run in it (never in the repo)
//   <puzzle-parquet-dir>: holds p0.parquet, p1.parquet, p2.parquet (Lichess puzzle database)
// Writes api/data/play-through/puzzles-<level>.json for each level (the lenient fit).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const [HYPARQUET_DIR, PQ_DIR, PAGES] = process.argv.slice(2, 5);
if (!HYPARQUET_DIR || !PQ_DIR || !PAGES) {
  console.error('usage: node puzzles.mjs <hyparquet-dir> <puzzle-parquet-dir> <pages-all.json>');
  process.exit(1);
}
const OUT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'api',
  'data',
  'play-through'
);
const req = createRequire(import.meta.url);
const { Chess } = req('chess.js');
const { asyncBufferFromFile, parquetRead } = await import(
  path.resolve(HYPARQUET_DIR, 'node_modules/hyparquet/src/hyparquet.js')
);
const pages = JSON.parse(fs.readFileSync(PAGES));
const tagOf = (name) => name.split(',')[0].replace(/'/g, '').replace(/: /g, '_').replace(/ /g, '_');
const at = (fen) => {
  const m = {};
  fen
    .split(' ')[0]
    .split('/')
    .forEach((r, i) => {
      let f = 0;
      for (const ch of r) {
        if (/\d/.test(ch)) f += +ch;
        else {
          m['abcdefgh'[f] + (8 - i)] = ch;
          f++;
        }
      }
    });
  return m;
};
const k4 = (f) => f.split(' ').slice(0, 4).join(' ');
// a puzzle must be reachable from the line's end. Every pawn the line moved is still
// there or further up its file, no castling right comes back, and the line's last move still stands.
const pawnsOf = (fen) =>
  Object.entries(at(fen))
    .filter(([, c]) => c === 'P' || c === 'p')
    .map(([q, c]) => c + q);
const reach = (s, fen) => {
  const P = at(fen);
  for (const pw of s.placed) {
    const w = pw[0] === 'P';
    let ok = false;
    for (let r = +pw[2]; r >= 1 && r <= 8; r += w ? 1 : -1) if (P[pw[1] + r] === pw[0]) ok = true;
    if (!ok) return false;
  }
  for (const [q, c] of s.minors) if (P[q] === c) return false; // a developed minor is not back home
  for (const q of s.emptied) if (P[q.slice(1)] === q[0]) return false; // a pawn cannot return home
  const n = (c) => Object.values(P).filter((x) => x === c).length;
  if (n('P') > s.nP || n('p') > s.np) return false;
  const cr = fen.split(' ')[2];
  for (const ch of cr) if (ch !== '-' && !s.castle.includes(ch)) return false;
  return P[s.last[0]] === s.last[1] || +fen.split(' ')[5] > s.move + 1;
};
const spec = pages.map((p) => {
  const c = new Chess();
  const inLine = new Set([k4(c.fen())]);
  let lastMv;
  for (const m of p.moves.split(' ')) {
    lastMv = c.move(m);
    inLine.add(k4(c.fen()));
  }
  const home = new Set(pawnsOf(new Chess().fen()));
  const placed = pawnsOf(c.fen()).filter((q) => !home.has(q));
  const endP = new Set(pawnsOf(c.fen()));
  const emptied = [...home].filter((q) => !endP.has(q));
  const nP = [...endP].filter((q) => q[0] === 'P').length,
    np = endP.size - nP;
  const E0 = at(c.fen());
  const minors = [
    ['b1', 'N'],
    ['g1', 'N'],
    ['c1', 'B'],
    ['f1', 'B'],
    ['b8', 'n'],
    ['g8', 'n'],
    ['c8', 'b'],
    ['f8', 'b'],
  ].filter(([q, x]) => E0[q] !== x);
  const castle = c.fen().split(' ')[2];
  const last = [lastMv.to, lastMv.color === 'w' ? lastMv.piece.toUpperCase() : lastMv.piece];
  const E = at(c.fen());
  const I = at(new Chess().fen());
  const D = Object.entries(E).filter(([q, pc]) => I[q] !== pc);
  return {
    placed,
    minors,
    emptied,
    nP,
    np,
    castle,
    last,
    D,
    name: p.name,
    fen: p.fen,
    tag: tagOf(p.name),
    E,
    n: Object.keys(E).length,
    move: +c.fen().split(' ')[5],
    inLine,
    c: [],
  };
});
const BY = {};
for (const s of spec) (BY[s.tag] = BY[s.tag] || []).push(s);
for (const i of [0, 1, 2]) {
  const file = await asyncBufferFromFile(path.join(PQ_DIR, `p${i}.parquet`));
  for (let r = 0; ; r += 250000) {
    let rows = [];
    await parquetRead({
      file,
      columns: ['PuzzleId', 'FEN', 'Moves', 'Rating', 'Popularity', 'OpeningTags'],
      rowStart: r,
      rowEnd: r + 250000,
      onComplete: (x) => (rows = x),
    });
    if (!rows.length) break;
    for (const [id, fen, moves, rating, pop, tags] of rows) {
      if (!tags) continue;
      for (const t of tags)
        for (const s of BY[t] || []) {
          if (s.inLine.has(k4(fen))) continue;
          const P = at(fen);
          let same = 0;
          for (const [sq, pc] of Object.entries(s.E)) if (P[sq] === pc) same++;
          let def = 0;
          for (const [sq, pc] of s.D) if (P[sq] === pc) def++;
          s.total = (s.total || 0) + 1;
          if (same / s.n < 0.5) continue;
          s.c.push([
            id,
            +(same / s.n).toFixed(2),
            +(def / s.D.length).toFixed(2),
            +fen.split(' ')[5] - s.move,
            rating,
            pop,
            fen,
            moves,
          ]);
        }
    }
    if (rows.length < 250000) break;
  }
  console.error('file', i, 'done');
}
// Per level: a rating window, two fit thresholds (strict, lenient = the owner's "more often").
// puzzle ratings run above game ratings, so each window starts above its band's
// floor, and windows do not overlap. A line short of 3 is filled from the level below.
const WIN = { u1400: [800, 1500], 1400: [1500, 1900], 1800: [1900, 2300], 2200: [2300, 3400] };
const BELOW = { u1400: null, 1400: 'u1400', 1800: '1400', 2200: '1800' };
const FIT = { strict: [0.75, 0.8], lenient: [0.66, 0.7] };
const pick = (s, band, fit, side) => {
  const [lo, hi] = WIN[band];
  const [m, b] = FIT[fit];
  const seen = new Set();
  const out = [];
  for (const x of s.c
    .filter((x) => x[2] >= m && x[1] >= b && x[4] >= lo && x[4] <= hi && reach(s, x[6]))
    .sort((a, b) => b[2] - a[2] || b[1] - a[1] || b[5] - a[5])) {
    const solver = x[6].split(' ')[1] === 'w' ? 'black' : 'white';
    if (side && solver !== side) continue;
    if (seen.has(k4(x[6]))) continue;
    seen.add(k4(x[6]));
    out.push(x);
  }
  return out;
};
const sideOf = (name) => {
  let side = 'white';
  for (const m of name.matchAll(
    /(Defen[cs]e|Declined|Accepted|Countergambit|Counterattack)|(Gambit|Attack|System|Opening)/g
  ))
    side = m[1] ? 'black' : 'white';
  return side;
}; // as PlayThrough's defaultSide
const stats = {};
const files = {};
const pickFill = (s, band, fit, side) => {
  let out = pick(s, band, fit, side).slice(0, 3);
  const seen = new Set(out.map((x) => x[0]));
  for (let b = BELOW[band]; out.length < 3 && b; b = BELOW[b])
    for (const x of pick(s, b, fit, side))
      if (out.length < 3 && !seen.has(x[0])) {
        seen.add(x[0]);
        out.push(x);
      }
  return out;
};
for (const band of Object.keys(WIN))
  for (const fit of Object.keys(FIT)) {
    const k = band + ':' + fit;
    const st = { any: 0, three: 0, both: 0, n: 0, med: [] };
    const o = {};
    for (const s of spec) {
      const w = pickFill(s, band, fit, 'white'),
        bl = pickFill(s, band, fit, 'black');
      if (w.length || bl.length) st.both++;
      if (w.length + bl.length) {
        st.n += w.length + bl.length;
        for (const x of [...w, ...bl]) st.med.push(x[3]);
      }
      const mine = sideOf(s.name) === 'white' ? w : bl;
      if (mine.length) st.any++;
      if (mine.length >= 3) st.three++;
      const f = (x) => ({ id: x[0], fen: x[6], moves: x[7].split(' '), rating: x[4] });
      if (w.length || bl.length) o[s.fen] = { white: w.map(f), black: bl.map(f) };
    }
    st.med.sort((a, b) => a - b);
    st.med = st.med[st.med.length >> 1];
    stats[k] = st;
    files[k] = o;
  }
console.error(JSON.stringify(stats, null, 1));
// The shipped files are the lenient fit (the owner's "more often"); the strict stats above are for comparison.
fs.mkdirSync(OUT_DIR, { recursive: true });
for (const band of Object.keys(WIN))
  fs.writeFileSync(
    path.join(OUT_DIR, `puzzles-${band}.json`),
    JSON.stringify(files[band + ':lenient'])
  );
