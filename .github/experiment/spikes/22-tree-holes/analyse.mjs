// Night 13, idea 35: fill the walk's holes (walk.js) from game counts (count.mjs), then grow the tree
// one level deeper from the filled holes. Prints JSON: per hole, per family, and the Stockfish worklist.
// Filled = >=30 games reach the hole and the top learner move has >=40% of them, or >=25% with a
// 10-point lead on the second. One level deeper = the opponent's replies with >=10% of >=30 games at the
// position after the filled move; each reply's position is then filled, or a new hole (thin: <30 games,
// flat: no dominant move). Usage (repo root): node analyse.mjs <scratchpad> <band> <prefix,prefix..>
import { createRequire } from 'module'; import fs from 'fs';
const [S, BAND, PRE] = process.argv.slice(2); const { Chess } = createRequire(S + '/npm/')('chess.js');
const k4 = (f) => f.split(' ').slice(0, 3).join(' '); const MIN = 30;
const pos = new Map(); let total = 0;
for (const p of PRE.split(',')) { const j = JSON.parse(fs.readFileSync(`${p}-${BAND}.json`)); total += j.games;
  for (const [k, e] of j.pos) { const t = pos.get(k) || { n: 0, m: {} }; t.n += e.n; for (const [s, n] of Object.entries(e.m)) t.m[s] = (t.m[s] || 0) + n; pos.set(k, t); } }
// n counts every visit; moves below the stored threshold may be missing, so shares use n (a lower bound on others).
const judge = (fen) => { const e = pos.get(k4(fen)); const n = e?.n || 0; if (n < MIN) return { n, kind: n ? 'thin' : 'none' };
  const mv = Object.entries(e.m).sort((a, b) => b[1] - a[1]); const [s, c] = mv[0]; const sh = c / n, sh2 = (mv[1]?.[1] || 0) / n;
  const ok = sh >= 0.4 || (sh >= 0.25 && sh - sh2 >= 0.1); return { n, top: s, share: +sh.toFixed(3), second: mv[1]?.[0], share2: +sh2.toFixed(3), kind: ok ? 'filled' : 'flat' }; };
const after = (fen, san) => { const c = new Chess(fen); c.move(san); return c.fen(); };
const raw = JSON.parse(fs.readFileSync(`${S}/holes-raw-${BAND}.json`)); const out = { band: BAND, games: total, families: [], holes: [], work: [] };
for (const f of raw) { const fam = { family: f.family, root: f.root, know: f.know, holes: f.holes.length, filled: 0, thin: 0, flat: 0, ns: [], newPos: 0, newFilled: 0, newHoles: 0, newThin: 0, newFlat: 0 };
  for (const h of f.holes) { const j = judge(h.fen); fam.ns.push(j.n); fam[j.kind === 'filled' ? 'filled' : j.kind === 'flat' ? 'flat' : 'thin']++;
    const rec = { ...h, ...j, oppShare: h.share, kids: [] };
    if (j.kind === 'filled') { out.work.push({ family: f.family, line: h.line, fen: h.fen, move: j.top });
      const opp = after(h.fen, j.top); const o = pos.get(k4(opp)); const on = o?.n || 0;
      if (on >= MIN) for (const [s, c] of Object.entries(o.m).filter(([, c]) => c / on >= 0.1)) { const kid = after(opp, s); const kj = judge(kid);
        fam.newPos++; if (kj.kind === 'filled') fam.newFilled++; else { fam.newHoles++; fam[kj.kind === 'flat' ? 'newFlat' : 'newThin']++; }
        rec.kids.push({ opp: s, oppShare: +(c / on).toFixed(3), ...kj }); } }
    out.holes.push(rec); }
  out.families.push(fam); }
console.log(JSON.stringify(out));
