// Night 13: Stockfish (depth 18, 1 thread) on each CLEAR pair from beat-out.txt: how many centipawns
// the most played and the best-scoring reply lose against the engine's best, from the mover's side.
const { spawn } = require('child_process'); const fs = require('fs');
const { Chess } = require(process.env.WT + '/node_modules/chess.js');
const sys = Object.fromEntries([...fs.readFileSync(__dirname + '/beat.js', 'utf8').matchAll(/\[["']([^"]+?)["'], '([^']+)'\]/g)].map((m) => [m[1], m[2]]));
// Score (cp, side to move at fen) searching only `move`, or the best move if none. Stdin stays open
// until 'bestmove': Stockfish stops searching when its input closes.
const evalOf = (fen, move) => new Promise((res) => { const p = spawn('/usr/games/stockfish'); let buf = '', last = null;
  p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1);
    const m = l.match(/ score (cp|mate) (-?\d+)/); if (m) last = m[1] === 'mate' ? Math.sign(+m[2]) * 10000 : +m[2];
    if (l.startsWith('bestmove')) { p.stdin.end('quit\n'); res(last); } } });
  p.stdin.write(`setoption name Threads value 1\nposition fen ${fen}\ngo depth 18${move ? ' searchmoves ' + move : ''}\n`); });
(async () => { const seen = new Set();
for (const line of fs.readFileSync(__dirname + '/beat-out.txt', 'utf8').split('\n').filter(Boolean)) {
  const name = Object.keys(sys).find((k) => line.startsWith(k)); const c = new Chess(); for (const m of sys[name].split(' ')) c.move(m);
  for (const part of line.split(' | ').filter((p) => p.includes('CLEAR'))) {
    const [, top, best] = part.match(/most (\S+) .* best (\S+) /);
    for (const san of [top, best]) { const key = name + san; if (seen.has(key)) continue; seen.add(key);
      const uci = (() => { const u = new Chess(c.fen()); const mv = u.move(san); return mv.from + mv.to + (mv.promotion || ''); })();
      const loss = (await evalOf(c.fen())) - (await evalOf(c.fen(), uci));
      console.log(`${name.padEnd(26)} ${san.padEnd(5)} ${san === top ? 'most played ' : 'best scoring'} loses ${loss} cp`); } } } })();
