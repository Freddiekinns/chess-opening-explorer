// English queries, on against off: which first results differ?
const W = process.argv[2] || '/home/user/ob'; process.chdir(W);
const svc = require(`${W}/packages/api/src/services/search-service.js`);
const Q = `sicillian|petroff defense|petroff defense for beginners|viennese opening|aggressive openings|solid defence for black|openings for beginners|gambits for black|attacking d4|open games|closed positions|classical openings|modern openings|french defence winawer|carokann|kings indain|queens gambit declind|ruy lopz|spanish opening|spanish game|italian gambit|four knights scotch|dragon yugoslav|hyper accelerated dragon|slav exchange|london sytem|wiener game|volga gambit|tactical openings for white|positional openings|e4 openings|gambit openings|open sicilian for black|accelerated dragn|system openings|indian openings|traps for beginners|dutch stonewal|best openings against e4|easy openings`.split('|');
(async () => {
  await svc.initialize(); const log = console.log; console.log = () => {};
  const diff = [];
  for (const q of Q) {
    const [a, b] = [await svc.search(q, { limit: 3 }), await svc.search(q, { limit: 3, otherLanguages: true })];
    if (JSON.stringify(a.results.map((o) => o.fen)) !== JSON.stringify(b.results.map((o) => o.fen))) diff.push(`${q}: ${a.results[0]?.name} -> ${b.results[0]?.name}`);
  }
  log(`${Q.length} English queries, ${diff.length} differ`); diff.forEach((d) => log('  ' + d)); process.exit(0);
})();
