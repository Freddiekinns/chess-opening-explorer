// Night 13, idea 37: for every named position, is there a clear next move at 1400 to ask about?
// Clear: 100+ games at the position and the top move has 40%+ of them. Split by the position's games
// (obscure pages are where Google sends people, baseline.md).
const fs = require('fs'); const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const buckets = [[0, 100], [100, 1000], [1000, 10000], [10000, 1e12]].map(([lo, hi]) => ({ lo, hi, n: 0, clear: 0 }));
let none = 0, all = 0;
for (const f of fs.readdirSync('api/data/eco')) for (const fen of Object.keys(JSON.parse(fs.readFileSync('api/data/eco/' + f)))) {
  all++; const b = ps.bandsFor(fen)?.['1400']; const g = b?.totalGames || 0; if (!b) none++;
  const k = buckets.find((x) => g >= x.lo && g < x.hi); k.n++;
  if (g >= 100 && b.moves[0] && b.moves[0].games / g >= 0.4) k.clear++; }
console.log(`${all} named positions, ${none} with no 1400 stats`);
for (const k of buckets) console.log(`games ${k.lo}-${k.hi === 1e12 ? '' : k.hi}: ${k.n} positions, clear next move ${k.clear} (${((100 * k.clear) / (k.n || 1)).toFixed(0)}%)`);
