// Which dictionary words already find something as typed, so the switch would change them?
const W = process.argv[2] || '/home/user/ob'; process.chdir(W);
const svc = require(`${W}/packages/api/src/services/search-service.js`);
const { ENGLISH } = require(`${W}/packages/api/src/services/search/otherLanguages.js`);
(async () => {
  await svc.initialize();
  const changed = [], kept = [];
  for (const [k, v] of ENGLISH) {
    const r = svc.searchByName(k, { limit: 1 }).results;
    if (!r.length || !v) continue;
    (svc.nameIndex.isNamed(r) ? kept : changed).push(`${k} -> ${v} (was ${r[0].name})`);
  }
  console.log('changed', changed.length, changed); console.log('kept as typed', kept.length, kept);
  process.exit(0);
})();
