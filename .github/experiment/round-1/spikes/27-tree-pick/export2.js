// Night 13, idea 35: spike 21's tree, with spike 22's CC0 games filling the shards' gaps (30+ games),
// and with every split kept: where your level's most played move has under 40% (and no 10-point
// lead), each move with 20%+ becomes an option the learner picks once. Not engine-checked (spike).
// Node: { fen, opts: [{ san, share, next }] } on your move; { fen, them: [...] } on theirs; { fen, end }.
// Usage (repo root): WT=… N13=… node export2.js "e4 d5" b > tree.json
const fs = require('fs'); const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js'); const BAND = '1400'; const k4 = (f) => f.split(' ').slice(0, 3).join(' ');
const games = new Map();
for (const s of ['c30', 'c31']) for (const [k, e] of JSON.parse(fs.readFileSync(`${process.env.N13}/${s}-${BAND}.json`)).pos) {
  const o = games.get(k) || { n: 0, m: {} }; o.n += e.n; for (const [mv, c] of Object.entries(e.m)) o.m[mv] = (o.m[mv] || 0) + c; games.set(k, o); }
const at = (fen) => { const b = ps.bandsFor(fen)?.[BAND]; if (b && b.moves?.length) return { g: b.totalGames, mv: b.moves.map((m) => ({ san: m.san, share: m.games / b.totalGames })) };
  const e = games.get(k4(fen)); if (!e || e.n < 30) return null; return { g: e.n, games: true, mv: Object.entries(e.m).sort((a, b) => b[1] - a[1]).map(([san, c]) => ({ san, share: c / e.n })) }; };
const [root, me] = process.argv.slice(2); const c = new Chess(); for (const m of root.split(' ')) c.move(m);
const r0 = at(c.fen()).g, rg = games.get(k4(c.fen())).n;
const node = (fen) => { const a = at(fen); const rel = a ? a.g / (a.games ? rg : r0) : 0; const t = fen.split(' ')[1];
  if (!a || (t !== me && rel < 0.03)) return { fen, end: true };
  const go = (san) => { const u = new Chess(fen); u.move(san); return node(u.fen()); };
  if (t === me) { const [x, y] = a.mv; const clear = x.share >= 0.4 || (x.share >= 0.25 && x.share - (y?.share || 0) >= 0.1);
    const opts = clear ? [x] : a.mv.filter((m) => m.share >= 0.2).slice(0, 3); return { fen, opts: (opts.length ? opts : [x]).map((m) => ({ ...m, next: go(m.san) })) }; }
  const big = a.mv.filter((m) => m.share >= 0.1); const tot = big.reduce((s, m) => s + m.share, 0);
  return { fen, them: big.map((m) => ({ ...m, w: m.share / tot, next: go(m.san) })) }; };
console.log(JSON.stringify({ root, me, band: BAND, tree: node(c.fen()) }));
