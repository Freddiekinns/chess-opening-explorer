// The shipped finishBranch.ts over the landed pages, against the running API.
import { createRequire } from 'module'; import fs from 'fs';
const [root, landed, base = 'http://localhost:3010'] = process.argv.slice(2); const require = createRequire(root + '/x.js');
const { Chess } = require('chess.js'); const es = require('esbuild');
const load = (p) => { const m = { exports: {} }; new Function('module', 'exports', 'require', es.transformSync(fs.readFileSync(`${root}/packages/web/src/${p}`, 'utf8'), { loader: 'ts', format: 'cjs' }).code)(m, m.exports, require); return m.exports; };
const { findFinishBranch } = load('lib/finishBranch.ts'); const { defaultSide } = load('components/detail/blackFamilies.ts');
const raw = fetch; globalThis.fetch = (u) => raw(base + u); const j = (u) => fetch(u).then((r) => r.json());
const fens = [...new Set(fs.readFileSync(landed, 'utf8').split('\n').filter((l) => l.startsWith('/opening/')).map((l) => { try { return decodeURIComponent(l.split('\t')[0].slice(9)); } catch { return ''; } }))];
const out = {}, ex = [];
const one = async (f) => {
  const d = (await j('/api/openings/page/' + encodeURIComponent(f))).data; if (!d?.opening?.moves) return;
  const moves = d.opening.moves.replace(/\d+\./g, '').split(/\s+/).filter((m) => m && !m.includes('.'));
  const g = new Chess(); const all = [g.fen(), ...moves.map((m) => (g.move(m), g.fen()))];
  const bands = (await j('/api/openings/line-bands?fens=' + encodeURIComponent(all.join('|')))).data; const side = defaultSide(d.opening.name, d.opening.family_id);
  const dead = !d.tree?.children?.length;
  for (const level of ['u1400', '1400', '1800', '2200']) {
    const r = (out[level] ??= { pages: 0, deadEnds: 0, doors: 0, deadEndDoors: 0 }); const x = await findFinishBranch({ moves, bands, side, level });
    r.pages++; r.deadEnds += dead; r.doors += !!x; r.deadEndDoors += !!(x && dead);
    if (x && level === '1400') ex.push(`${d.opening.name} (${side}) | ${x.san} not ${moves[x.ply]} ${Math.round(x.share * 100)}% -> ${x.line.name} | ${x.line.moves.slice(x.ply).join(' ')}`);
  }
};
const q = [...fens]; await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) await one(q.pop()).catch((e) => console.error(e.message)); }));
console.table(out); ex.filter((_, i) => i % 11 === 0).forEach((e) => console.log(e));
