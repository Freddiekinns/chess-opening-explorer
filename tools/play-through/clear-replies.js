// The list engine.js checks: every clear reply kept by dev-refine.js, across the
// four levels, as { fen, reply } de-duplicated on fen|reply.
// Reconstructed for this folder from spike 16's band README (474 replies over
// 440 positions); the spike did this step by hand, so compare the count on the
// first run.
// Usage: node tools/play-through/clear-replies.js devs2-u1400.json devs2-1400.json \
//          devs2-1800.json devs2-2200.json > clear.json
const fs = require('fs');

const seen = new Set();
const out = [];
for (const file of process.argv.slice(2)) {
  for (const line of JSON.parse(fs.readFileSync(file))) {
    for (const item of line.kept || []) {
      if (!item.clear) continue;
      const reply = item.replies[0][0];
      const key = `${item.fen}|${reply}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ fen: item.fen, reply });
    }
  }
}
console.error(`${out.length} replies over ${new Set(out.map((x) => x.fen)).size} positions`);
process.stdout.write(JSON.stringify(out));
