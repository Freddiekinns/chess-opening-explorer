// Spike 35b: the critic's rule. A door counts only if a named line continues it:
// same move order, 2+ learner moves past the branch, NEW+ of them not in the line just
// practised, and each learner move popular (15%+) and within 4 points of the best common move.
// node strict.js <worktree> <landed.txt>   env NEW=1|2 PICK=late|met
const [root, landed] = process.argv.slice(2);
const fs = require('fs'), path = require('path');
process.chdir(root);
const log = console.log; console.log = () => {};
const req = (p) => require(path.join(root, p));
const { Chess } = req('node_modules/chess.js');
const stats = req('packages/api/src/services/position-stats-service');
const m = { exports: {} };
new Function('module', 'exports', req('node_modules/esbuild').transformSync(fs.readFileSync('packages/web/src/components/detail/blackFamilies.ts', 'utf8'), { loader: 'ts', format: 'cjs' }).code)(m, m.exports);
const NEW = Number(process.env.NEW || 2), PICK = process.env.PICK || 'late';
const key = (f) => f.split(' ').slice(0, 3).join(' ');
const names = new Map(), lines = [];
for (const f of fs.readdirSync('api/data/eco')) for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync('api/data/eco/' + f)))) {
  const l = { ...v, fen: k, sans: (v.moves || '').replace(/\d+\.+/g, ' ').trim().split(/\s+/) };
  if (!names.has(key(k))) names.set(key(k), l);
  lines.push(l);
}
const byPrefix = new Map(); // every named line under each prefix
for (const l of lines) for (let i = 1; i <= l.sans.length; i++) { const p = l.sans.slice(0, i).join(' '); if (!byPrefix.has(p)) byPrefix.set(p, []); byPrefix.get(p).push(l); }
const score = (x, side) => (side === 'white' ? x.whitePct : x.blackPct) + x.drawPct / 2;
function sound(sans, from, side, level) { // each learner move past `from`
  const g = new Chess(); let checked = 0;
  for (let i = 0; i < sans.length; i++) {
    if (i > from && (i % 2 === 0) === (side === 'white')) {
      const b = stats.bandsFor(g.fen())?.[level];
      if (b && b.totalGames >= 100) {
        const common = b.moves.filter((x) => x.games / b.totalGames >= 0.15);
        const mine = common.find((x) => x.san === sans[i]);
        if (!mine || Math.max(...common.map((x) => score(x, side))) - score(mine, side) > 4) return false;
        checked++;
      } else if (i === from + 1) return false; // the reply itself must be checked
    }
    g.move(sans[i]);
  }
  return checked > 0;
}
const pages = [...new Set(fs.readFileSync(landed, 'utf8').split('\n').filter((l) => l.startsWith('/opening/')).map((l) => { try { return decodeURIComponent(l.split('\t')[0].slice(9)); } catch { return ''; } }))].map((f) => names.get(key(f))).filter(Boolean);
const starts = new Set(lines.map((l) => l.sans.join(' ')));
const ex = [], out = {};
for (const level of ['u1400', '1400', '1800', '2200']) {
  const r = (out[level] = { pages: pages.length, door: 0, deadEnds: 0, deadEndDoor: 0, targets: new Set() });
  for (const p of pages) {
    const side = m.exports.defaultSide(p.name, p.family_id);
    const own = new Set(p.sans.filter((_, i) => (i % 2 === 0) === (side === 'white')));
    const g = new Chess(); let reach = 1; const cand = [];
    for (let i = 0; i < p.sans.length; i++) {
      const b = (i % 2 === 0) !== (side === 'white') && i >= 2 && stats.bandsFor(g.fen())?.[level];
      if (b && b.totalGames >= 500) {
        for (const x of b.moves) if (x.san !== p.sans[i] && x.games / b.totalGames >= 0.1) {
          const under = (byPrefix.get([...p.sans.slice(0, i), x.san].join(' ')) || []).map((l) => {
            const mine = l.sans.filter((_, j) => j > i && (j % 2 === 0) === (side === 'white'));
            return { l, mine: mine.length, fresh: mine.filter((s) => !own.has(s)).length };
          }).filter((t) => t.mine >= 2 && t.fresh >= NEW && t.l.sans.length <= i + 7 && sound(t.l.sans, i, side, level));
          const g_ = (t) => stats.bandsFor(t.l.fen)?.[level]?.totalGames ?? 0;
          const best = under.filter((t) => g_(t) >= 100).sort((a, c) => g_(c) - g_(a))[0];
          if (best) cand.push({ i, san: x.san, share: x.games / b.totalGames, met: reach * x.games / b.totalGames, t: best });
        }
        reach *= (b.moves.find((x) => x.san === p.sans[i])?.games ?? 0) / b.totalGames;
      }
      g.move(p.sans[i]);
    }
    const dead = (byPrefix.get(p.sans.join(' ')) || []).every((l) => l.sans.length <= p.sans.length);
    if (dead) r.deadEnds++;
    const c = cand.sort((a, b) => (PICK === 'late' ? b.i - a.i || b.share - a.share : b.met - a.met))[0];
    if (!c) continue;
    r.door++; if (dead) r.deadEndDoor++; r.targets.add(c.t.l.fen);
    if (level === '1400') ex.push(`${p.name} (${side}, ${p.sans.length} plies) | ${Math.floor(c.i / 2) + 1}${c.i % 2 ? '...' : '.'}${c.san} not ${p.sans[c.i]} ${Math.round(c.share * 100)}% -> ${c.t.l.name} | ${c.t.l.sans.slice(c.i).join(' ')}`);
  }
  r.targets = r.targets.size;
}
log(JSON.stringify(out)); const n = Number(process.env.EX || 0); ex.filter((_, i) => i % Math.ceil(ex.length / (n || 1)) === 0).slice(0, n).forEach((e) => log(e));
