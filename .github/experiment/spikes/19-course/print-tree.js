// Night 12, idea 35: print one family's tree at a band — the learner's top move at each of their
// positions (with its share), the opponent's 10%+ moves. Usage: WT=… BAND=1400 node print-tree.js "e4 c6" b
const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js');
const BAND = process.env.BAND || '1400'; const [root, me] = process.argv.slice(2);
const c = new Chess(); for (const m of root.split(' ')) c.move(m); const r0 = ps.bandsFor(c.fen())[BAND].totalGames;
const walk = (fen, depth, mv) => { const b = ps.bandsFor(fen)?.[BAND]; const g = b?.totalGames || 0; const pad = '  '.repeat(depth);
  if (!b || !b.moves?.length || g < 0.03 * r0) return;
  const t = fen.split(' ')[1]; const n = +fen.split(' ')[5];
  if (t === me) { const m = b.moves[0]; const sh = m.games / g; const s = me === 'w' ? m.whitePct : m.blackPct;
    console.log(`${pad}YOU ${n}${me === 'w' ? '.' : '...'}${m.san}  (${(sh * 100).toFixed(0)}% play it, scores ${s.toFixed(0)}%; ${(g / r0 * 100).toFixed(1)}% of games reach here)`);
    const u = new Chess(fen); u.move(m.san); walk(u.fen(), depth + 1); }
  else for (const m of b.moves.filter((m) => m.games / g >= 0.1)) { console.log(`${pad}them ${n}${t === 'w' ? '.' : '...'}${m.san} (${(m.games / g * 100).toFixed(0)}%)`); const u = new Chess(fen); u.move(m.san); walk(u.fen(), depth + 1); } };
walk(c.fen(), 0);
