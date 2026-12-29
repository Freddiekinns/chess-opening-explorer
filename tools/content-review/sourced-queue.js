#!/usr/bin/env node
/**
 * Lists the most-played opening pages that haven't had the sourced pass (#259).
 *
 *   node tools/content-review/sourced-queue.js [--top 200] [--batch 20] [--write <batch file>]
 *
 * --top is the scope, by Lichess games; --batch is how many of its unsourced
 * pages to take. --write saves them for sheet.js and record.js.
 */
const fs = require('fs');
const path = require('path');
const { REPO, buildSourcedQueue, loadRecords, readLedger } = require('./ledger');

function main() {
  const args = process.argv.slice(2);
  const flag = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
  const today = new Date().toISOString().slice(0, 10);
  const { positions } = JSON.parse(
    fs.readFileSync(path.join(REPO, 'api/data/popularity_stats.json'), 'utf8')
  );
  const top = Number(flag('--top', 200));
  const due = buildSourcedQueue({
    stats: positions,
    ledger: readLedger(),
    records: loadRecords(),
    today,
    top,
  });
  const batch = due.slice(0, Number(flag('--batch', 20)));
  batch.forEach((q, i) =>
    console.log(`${String(i + 1).padStart(3)}  ${q.games}  ${q.reason}  ${q.eco}  ${q.name}`)
  );
  console.log(`\n${due.length} of the top ${top} still need the sourced pass.`);

  const out = flag('--write');
  if (out) {
    const pages = batch.map((q) => ({ ...q, pass: 'sourced', verdict: null, notes: '' }));
    fs.writeFileSync(out, JSON.stringify({ created: today, pages }, null, 2) + '\n');
    console.log(`Wrote ${out}`);
  }
}

main();
