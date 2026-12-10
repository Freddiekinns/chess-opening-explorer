// Which pages get puzzles and surprises? Named positions of MINPLY+ ply whose end has 5,000+ games
// at 1400 and whose name has a variation (Lichess tags stop at family + variation).
// Puzzles use MINPLY=3 (2,340 lines); surprises use the default 6 (1,592 lines).
// Usage: MINPLY=3 node tools/play-through/pages.js > pages-all.json
//        node tools/play-through/pages.js > pages.json
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const ECO_DIR = path.join(ROOT, 'api', 'data', 'eco');
const ps = require(path.join(ROOT, 'packages', 'api', 'src', 'services', 'position-stats-service'));
const out = [];
for (const f of fs.readdirSync(ECO_DIR))
  for (const [fen, o] of Object.entries(JSON.parse(fs.readFileSync(path.join(ECO_DIR, f))))) {
    const plies = (o.moves || '').replace(/\d+\./g, '').split(/\s+/).filter(Boolean);
    if (plies.length < +(process.env.MINPLY || 6) || !o.name || !o.name.includes(':')) continue;
    const b = ps.bandsFor(fen);
    const g = b && b['1400'] ? b['1400'].totalGames : 0;
    if (g >= 5000) out.push({ fen, name: o.name, family: o.family_id, moves: plies.join(' '), g });
  }
out.sort((a, b) => b.g - a.g);
console.log(JSON.stringify(out));
