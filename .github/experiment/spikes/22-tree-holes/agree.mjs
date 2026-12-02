// Night 13, idea 35: sanity check of the game counts against the site's own shards. At every "know"
// position of the walk (learner to move, shards have moves), does the shard-1400 top move equal the top
// move in the two game shards, and how many sample games reach it? Usage (repo root): node agree.mjs <scratchpad> <band>
import { createRequire } from 'module'; import fs from 'fs';
const [S, BAND] = process.argv.slice(2); const req = createRequire(process.cwd() + '/');
const ps = req('./packages/api/src/services/position-stats-service'); const { Chess } = createRequire(S + '/npm/')('chess.js'); const k4 = (f) => f.split(' ').slice(0, 3).join(' ');
const pos = new Map(); for (const p of ['c30', 'c31']) for (const [k, e] of JSON.parse(fs.readFileSync(`${S}/${p}-${BAND}.json`)).pos) { const t = pos.get(k) || { n: 0, m: {} }; t.n += e.n; for (const [s, n] of Object.entries(e.m)) t.m[s] = (t.m[s] || 0) + n; pos.set(k, t); }
const raw = JSON.parse(fs.readFileSync(`${S}/holes-raw-${BAND}.json`)); let same = 0, diff = 0, thin = 0; const ex = [];
for (const f of raw) { const c0 = new Chess(); for (const m of f.root.split(' ')) c0.move(m); const r0 = ps.bandsFor(c0.fen())[BAND].totalGames;
  const walk = (fen) => { const b = ps.bandsFor(fen)?.[BAND]; const g = b?.totalGames || 0; const t = fen.split(' ')[1];
    if (t === f.me && (!b || !b.moves?.length)) return; if (!b || !b.moves?.length || g < 0.03 * r0) return;
    if (t === f.me) { const e = pos.get(k4(fen)); if (!e || e.n < 30) thin++; else { const top = Object.entries(e.m).sort((a, b) => b[1] - a[1])[0][0]; if (top === b.moves[0].san) same++; else { diff++; ex.push(`${f.family}: site ${b.moves[0].san} vs games ${top} (${e.n} games)`); } }
      const u = new Chess(fen); u.move(b.moves[0].san); walk(u.fen()); }
    else for (const m of b.moves.filter((m) => m.games / g >= 0.1)) { const u = new Chess(fen); u.move(m.san); walk(u.fen()); } };
  walk(c0.fen()); }
console.log(JSON.stringify({ band: BAND, same, diff, thin, ex }));
