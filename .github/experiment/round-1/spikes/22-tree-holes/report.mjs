// Night 13, idea 35: join analyse.mjs output with sf.mjs losses into results-<band>.txt and holes-<band>.txt.
// Usage: node report.mjs <analysis.json> <loss.json> <suffix> [family,family..]
import fs from 'fs';
const [A, L, SUF, FAM] = process.argv.slice(2); const a = JSON.parse(fs.readFileSync(A)); const loss = new Map(JSON.parse(fs.readFileSync(L)).map((w) => [w.fen, w]));
const keep = (f) => !FAM || FAM.split(',').includes(f); const med = (x) => [...x].sort((p, q) => p - q)[x.length >> 1];
const pc = (x) => Math.round(x * 100) + '%'; const res = [], hol = [];
for (const f of a.families.filter((f) => keep(f.family))) { const hs = a.holes.filter((h) => h.family === f.family); const un = hs.filter((h) => h.kind === 'filled' && loss.get(h.fen).lossCp > 50).length;
  res.push(`${f.family.padEnd(12)} know ${String(f.know).padStart(2)}  holes ${String(f.holes).padStart(2)}  filled ${String(f.filled).padStart(2)} (thin ${f.thin}, flat ${f.flat})  games median at holes ${String(med(f.ns)).padStart(4)}  unsound ${un}  one level deeper: ${f.newPos} new positions, ${f.newFilled} filled, ${f.newHoles} new holes (thin ${f.newThin}, flat ${f.newFlat})`);
  for (const h of hs) { const w = loss.get(h.fen); const top = h.top ? `${h.top} ${pc(h.share)}${h.kind === 'flat' ? ` (2nd ${h.second} ${pc(h.share2)})` : ''}` : '-';
    hol.push(`${f.family} | ${f.root || ''} ${h.line}`.replace(/\| +/, '| ') + ` | opp share ${h.oppShare == null ? "-" : pc(h.oppShare)} | games ${h.n} | top ${top} | ${h.kind} | ${w ? 'loss ' + w.lossCp + 'cp (best ' + w.best + ')' + (w.lossCp > 50 ? ' UNSOUND' : '') : '-'}`); } }
fs.writeFileSync(`results-${SUF}.txt`, res.join('\n') + '\n'); fs.writeFileSync(`holes-${SUF}.txt`, hol.join('\n') + '\n');
