// Night 13, idea 35: Stockfish 16 depth 18, centipawn loss of each filled hole's most played move
// (best score from the mover's side minus the score after the move; mate scores capped at +-1000).
// Usage: node sf.mjs <analysis.json> > loss.json   (reads .work, needs `stockfish` on PATH)
import { spawn } from 'child_process'; import fs from 'fs'; import readline from 'readline'; import { createRequire } from 'module';
const { Chess } = createRequire(process.env.WT + '/')('chess.js'); const a = JSON.parse(fs.readFileSync(process.argv[2]));
const sf = spawn('stockfish'); const rl = readline.createInterface({ input: sf.stdout }); let waiter = null, last = null;
rl.on('line', (l) => { const m = l.match(/score (cp|mate) (-?\d+)/); if (m && / depth /.test(l)) last = { cp: m[1] === 'cp' ? +m[2] : Math.sign(+m[2]) * 1000 }; if (l.startsWith('bestmove') && waiter) waiter({ ...last, best: l.split(' ')[1] }); });
const evalFen = (fen) => new Promise((r) => { waiter = r; sf.stdin.write(`position fen ${fen}\ngo depth 18\n`); });
const cap = (x) => Math.max(-1000, Math.min(1000, x)); const out = [];
sf.stdin.write('uci\nsetoption name Threads value 1\nisready\n');
for (const w of a.work) { const b = await evalFen(w.fen); const c = new Chess(w.fen); const mv = c.move(w.move); const af = await evalFen(c.fen());
  const loss = cap(b.cp) - cap(-af.cp); const bc = new Chess(w.fen); const bm = bc.move(b.best, { strict: false }); out.push({ ...w, best: bm?.san, bestCp: b.cp, lossCp: Math.max(0, loss) }); }
sf.stdin.write('quit\n'); console.log(JSON.stringify(out));
