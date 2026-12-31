// Group named openings by pawn skeleton: which structures come from several families?
// node group.js [worktree]   (default /home/user/ob)
const W = process.argv[2] || '/home/user/ob';
const eco = Object.assign({}, ...['A','B','C','D','E'].map((c) => require(`${W}/api/data/eco/eco${c}.json`)));
const pop = require(`${W}/api/data/popularity_stats.json`).positions;
const skel = (fen) => {
  const w = [], b = [];
  fen.split(' ')[0].split('/').forEach((r, i) => {
    let f = 0;
    for (const ch of r) {
      if (/\d/.test(ch)) { f += +ch; continue; }
      if (ch === 'P') w.push('abcdefgh'[f] + (8 - i));
      if (ch === 'p') b.push('abcdefgh'[f] + (8 - i));
      f++;
    }
  });
  return { w: w.sort(), b: b.sort() };
};
const START_W = 'a2 b2 c2 d2 e2 f2 g2 h2'.split(' '), START_B = 'a7 b7 c7 d7 e7 f7 g7 h7'.split(' ');
// The centre only: c, d, e files. Wing pawns (a6, h3, g6) change without changing the plan.
const centre = (s) => [s.w.filter((p) => 'cde'.includes(p[0])).join(''), s.b.filter((p) => 'cde'.includes(p[0])).join('')].join('|');
const groups = new Map();
let deep = 0;
for (const [fen, o] of Object.entries(eco)) {
  const plies = o.moves.replace(/\d+\.+/g, ' ').trim().split(/\s+/).length;
  const s = skel(fen);
  const c = s.w.concat(s.b).filter((p) => 'cde'.includes(p[0]));
  // "Settled": a centre exchange has happened or pawns are locked, else it is still opening moves.
  const locked = s.w.some((p) => 'cde'.includes(p[0]) && s.b.includes(p[0] + (+p[1] + 1)));
  if (plies < 8 || !(c.length < 6 || locked)) continue;
  deep++;
  const k = centre(s);
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push({ fen, name: o.name, fam: o.family_display_name || o.name.split(':')[0], g: pop[fen]?.games_analyzed || 0, plies });
}
const rows = [...groups].map(([k, v]) => {
  const fams = {};
  for (const x of v) (fams[x.fam] ||= { n: 0, g: 0 }), fams[x.fam].n++, (fams[x.fam].g += x.g);
  return { k, n: v.length, fams: Object.entries(fams).sort((a, b) => b[1].n - a[1].n) };
}).sort((a, b) => b.n - a.n);
console.log({ named: Object.keys(eco).length, settled: deep, groups: rows.length,
  inTop25: rows.slice(0, 25).reduce((s, r) => s + r.n, 0),
  inGroupsWith3Fams: rows.filter((r) => r.fams.filter((f) => f[1].n >= 3).length >= 3).reduce((s, r) => s + r.n, 0) });
for (const r of rows.slice(0, 30)) console.log(r.n, r.k, r.fams.slice(0, 6).map(([f, x]) => `${f} ${x.n}`).join(' · '));
// Killer test: on the pages people meet (most played, 8-15 ply), how many have a settled
// structure that another family also reaches? Colour-flipped twins count.
const flip = (k) => { const m = (s) => (s.match(/../g) || []).map((p) => p[0] + (9 - +p[1])).join(''); const [w, b] = k.split('|'); return m(b) + '|' + m(w); };
const size = new Map(rows.map((r) => [r.k, new Map(r.fams.map(([f, x]) => [f, x.n]))]));
const pages = [...groups].flatMap(([k, v]) => v.map((x) => ({ ...x, k }))).filter((x) => x.plies <= 15).sort((a, b) => b.g - a.g);
for (const [label, set] of [['top 300', pages.slice(0, 300)], ['top 1000', pages.slice(0, 1000)], ['all', pages]]) {
  const other = (p) => { let n = 0; for (const k of new Set([p.k, flip(p.k)])) for (const [f, c] of size.get(k) || []) if (f !== p.fam && c >= 3) n++; return n; };
  const hit = set.filter((p) => other(p) > 0);
  console.log(label, set.length, 'another family shares it:', hit.length, Math.round((100 * hit.length) / set.length) + '%');
  if (label === 'top 300') for (const p of hit.slice(0, 25)) console.log('  ', p.name, p.k, [...new Set([p.k, flip(p.k)])].flatMap((k) => [...(size.get(k) || [])].filter(([f, c]) => f !== p.fam && c >= 3).map(([f, c]) => f + (k === p.k ? '' : ' (colours reversed)') + ' ' + c)).join(' · '));
}
const all812 = Object.values(eco).filter((o) => { const n = o.moves.replace(/\d+\.+/g, ' ').trim().split(/\s+/).length; return n >= 8 && n <= 15; }).length;
console.log({ named8to15: all812, settled8to15: pages.length });
