// Does site search find an opening typed by its name in another language?
// node search.js <wikidata.json from names.rq> [worktree] [langs, e.g. es,pt] [how many openings]
// The 40 best-known openings only: each miss costs a fuzzy pass of a second or so.
const W = process.argv[3] || '/home/user/ob';
process.chdir(W);
const svc = require(`${W}/packages/api/src/services/search-service.js`);
const rows = require(process.argv[2]).results.bindings;
const langs = (process.argv[4] || 'es,pt,fr,it,de,pl,ru,vi').split(',');
const items = new Map();
for (const r of rows) {
  const it = items.get(r.item.value) || { en: r.en.value, l: {} };
  it.l[r.lang.value] = r.label.value; items.set(r.item.value, it);
}
const fam = (o) => o && (o.family_id || o.name.split(':')[0]);
(async () => {
  const log = console.log; console.log = () => {};
  const top = async (q) => { const r = await svc.search(q, { limit: 5, otherLanguages: process.env.NAMES === '1' }); return r.results || r; };
  const t = {}, miss = [], seen = [];
  const byName = (q) => svc.searchByName(q, { limit: 5 });
  await svc.initialize();
  const known = [];
  for (const it of items.values()) {
    const base = byName(it.en)?.results || [];
    if (!base.length) continue;
    // Only openings the English name finds by name: a word of it is in the top result.
    const key = it.en.toLowerCase().split(/\W+/).filter((w) => w.length > 3 && !/^(open|openi|opening|defen[cs]e|gambit|game|attack|variation|system)$/.test(w));
    if (!key.length || !key.every((w) => base[0].name.toLowerCase().includes(w))) continue;
    known.push({ it, base });
  }
  known.sort((a, b) => (b.base[0].games_analyzed || 0) - (a.base[0].games_analyzed || 0));
  for (const { it, base } of known.slice(+process.env.SKIP || 0, +process.argv[5] || 40)) {
    seen.push(it.en);
    for (const [lang, q] of Object.entries(it.l).filter(([l]) => langs.includes(l))) {
      const r = await top(q);
      const s = (t[lang] ||= { n: 0, first: 0, family: 0, wrong: 0, none: 0, same: 0 });
      s.n++;
      if (q.toLowerCase() === it.en.toLowerCase()) s.same++;
      const g = base[0].games_analyzed || 0;
      if (!r.length) s.none++;
      else if (r[0].fen === base[0].fen) s.first++;
      else if (r.some((x) => fam(x) === fam(base[0]))) s.family++;
      else s.wrong++;
      if (!r.length || r[0].fen !== base[0].fen) miss.push({ lang, q, g, en: base[0].name, got: r[0]?.name || '(nothing)' });
    }
  }
  console.log = log;
  console.log('openings', seen.length, langs.includes('es') ? seen.join(', ') : ''); console.table(t);
  for (const m of miss.sort((a, b) => b.g - a.g).slice(0, 25)) console.log(`${m.lang}  "${m.q}"  want ${m.en}  got ${m.got}`);
  process.exit(0);
})();
