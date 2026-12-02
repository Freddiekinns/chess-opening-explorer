// Night 13: Stockfish (depth 18, 1 thread) on every learner option in a tree.json from export2.js:
// centipawns each loses against the engine's best, from the learner's side. Usage: WT=… node engine-opts.js tree.json
const { spawn } = require('child_process'); const { Chess } = require(process.env.WT + '/node_modules/chess.js');
const T = require(require('path').resolve(process.argv[2]));
const ev = (fen, mv) => new Promise((res) => { const p = spawn('/usr/games/stockfish'); let buf = '', last = null;
  p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1);
    const m = l.match(/ score (cp|mate) (-?\d+)/); if (m) last = m[1] === 'mate' ? Math.sign(+m[2]) * 10000 : +m[2];
    if (l.startsWith('bestmove')) { p.stdin.end('quit\n'); res(last); } } });
  p.stdin.write(`setoption name Threads value 1\nposition fen ${fen}\ngo depth 18${mv ? ' searchmoves ' + mv : ''}\n`); });
const nodes = []; (function w(n, l) { if (n.opts) { nodes.push([n, l]); n.opts.forEach((o) => w(o.next, [...l, o.san])); } else if (n.them) n.them.forEach((m) => w(m.next, [...l, m.san])); })(T.tree, T.root.split(' '));
(async () => { let bad = 0, all = 0;
  for (const [n, l] of nodes) { const best = await ev(n.fen); const out = [];
    for (const o of n.opts) { const u = new Chess(n.fen).move(o.san); const loss = best - (await ev(n.fen, u.from + u.to + (u.promotion || ''))); all++; if (loss > 50) bad++;
      out.push(`${o.san} ${Math.round(o.share * 100)}% loses ${loss}`); }
    console.log(`${l.slice(-4).join(' ').padEnd(22)} ${n.opts.length > 1 ? 'SPLIT ' : '      '}${out.join(' | ')}`); }
  console.log(`options ${all}, losing 50+ cp: ${bad}`); })();
