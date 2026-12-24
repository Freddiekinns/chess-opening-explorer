// Spike 36: what practice plays on a short named page, today and with the old
// practice's extension. node extend.mjs <pages.txt from the analytics skill> [api]
// Prints totals only; the page list holds visit counts and is not committed.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { Chess } = createRequire(process.cwd() + '/')('chess.js');
const API = process.argv[3] || 'http://localhost:3010';
const get = async (u) => (await fetch(API + u)).json();
const rows = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t'));
const plies = (m) => m.replace(/\d+\./g, '').split(/\s+/).filter((x) => x && !x.includes('.'));
const plyOf = (fen) => { const f = fen.split(' '); return (Number(f[5]) - 1) * 2 + (f[1] === 'b' ? 1 : 0); };
const kids = async (fen) => (await get(`/api/openings/fen/${encodeURIComponent(fen)}/tree/children`)).data?.children ?? [];
const best = (n) => [...n].sort((a, b) => (b.gamesPlayed || 0) - (a.gamesPlayed || 0) || (b.descendantCount || 0) - (a.descendantCount || 0))[0];
const legal = (l) => { try { const g = new Chess(); l.forEach((m) => g.move(m)); return g; } catch { return null; } };
const out = [];
let people = 0, shortPeople = 0, prac = 0, shortPrac = 0;
for (const [p, ppl, pr] of rows) {
  const fen = decodeURIComponent(p.replace('/opening/', ''));
  const ply = plyOf(fen);
  if (!Number.isFinite(ply)) continue;
  people += +ppl; prac += +pr;
  if (ply >= 8) continue;
  shortPeople += +ppl; shortPrac += +pr;
  let line = null, end = null, c = await kids(fen), n = 0;
  while (n < 6) {
    const b = best(c); if (!b) break;
    const l = plies(b.moves || ''); if (l.length <= (line?.length ?? ply) || !legal(l)) break;
    line = l; end = b; n = l.length - ply;
    if (n >= 6 || !b.hasChildren) break;
    c = await kids(b.fen);
  }
  const len = Math.min(line?.length ?? ply, ply + 6);
  const fens = [], played = [];
  if (line) { const g = new Chess(); line.slice(0, len).forEach((m) => { fens.push(g.fen()); g.move(m); }); }
  let min = null;
  if (fens.length) {
    const d = (await get('/api/openings/line-bands?fens=' + encodeURIComponent(fens.slice(ply).join('|')))).data;
    d.forEach((x, i) => { const r = x.bands?.['1400']; if (!r) return; const m = r.moves.find((q) => q.san === line[ply + i]); played.push([line[ply + i], m ? +(m.games / r.totalGames).toFixed(2) : 0, r.moves[0]?.san === line[ply + i]]); });
    min = played.length ? Math.min(...played.map((q) => q[1])) : null;
  }
  out.push({ ply, len, end: end?.name, line: line?.slice(0, len).join(' '), ppl: +ppl, pr: +pr, min, played, sliced: !!line && line.length > len });
}
console.log({ pages: rows.length, pagePeople: people, shortPages: out.length, shortPagePeople: shortPeople, practisePeople: prac, shortPractisePeople: shortPrac });
const by = {};
for (const o of out) { const k = (by[o.ply] ??= { pages: 0, extended: 0, len: 0, practisers: 0 }); k.pages++; k.extended += o.len > o.ply; k.len += o.len; k.practisers += o.pr; }
for (const k of Object.values(by)) k.len = +(k.len / k.pages).toFixed(1);
console.table(by);
const mins = out.filter((o) => o.min != null).map((o) => o.min).sort((a, b) => a - b);
console.log('rarest added move, share at 1400: median', mins[mins.length >> 1], 'p10', mins[Math.floor(mins.length / 10)], 'zero', mins.filter((x) => x === 0).length, 'of', mins.length);
console.log('sliced', out.filter((o) => o.sliced).length, 'ends', new Set(out.map((o) => o.end)).size);
for (const o of out.sort((a, b) => b.pr - a.pr).slice(0, 14)) console.log(`${o.ply}->${o.len} ${o.line} | ${o.end} | ${o.played.map((q) => q[1] + (q[2] ? '' : '*')).join(' ')}`);
