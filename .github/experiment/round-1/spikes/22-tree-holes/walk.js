// Night 13, idea 35: re-run night 12's holes walk (19-course/holes.js) but keep every hole.
// A hole = learner to move, the site's shards have no moves. Records line from root, FEN, the
// opponent move's share, and counts "know" positions (learner to move, shards have a top move).
// Usage (repo root): WT=<scratchpad>/npm BAND=1400 node walk.js > holes-raw-1400.json
const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js'); const BAND = process.env.BAND || '1400';
const roots = [['Caro-Kann', 'e4 c6', 'b'], ['Italian', 'e4 e5 Nf3 Nc6 Bc4', 'w'], ['London', 'd4 d5 Bf4', 'w'], ['French', 'e4 e6', 'b'], ['Scandinavian', 'e4 d5', 'b'], ['QGD', 'd4 d5 c4 e6', 'b'], ['Najdorf', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'b'], ['KID', 'd4 Nf6 c4 g6', 'b'], ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5', 'w'], ['Vienna', 'e4 e5 Nc3', 'w']];
const out = [];
for (const [name, mv, me] of roots) { const c = new Chess(); for (const m of mv.split(' ')) c.move(m);
  const r0 = ps.bandsFor(c.fen())[BAND].totalGames; const rec = { family: name, root: mv, me, r0, know: 0, holes: [] };
  // share = the opponent move's share of the position it was played from (null at the root's own hole)
  const walk = (fen, line, share) => { const b = ps.bandsFor(fen)?.[BAND]; const g = b?.totalGames || 0; const t = fen.split(' ')[1];
    if (t === me && (!b || !b.moves?.length)) { rec.holes.push({ family: name, line: line.join(' '), fen, share, shardGames: g }); return; }
    if (!b || !b.moves?.length || g < 0.03 * r0) return;
    if (t === me) { rec.know++; const u = new Chess(fen); u.move(b.moves[0].san); walk(u.fen(), [...line, b.moves[0].san], null); }
    else for (const m of b.moves.filter((m) => m.games / g >= 0.1)) { const u = new Chess(fen); u.move(m.san); walk(u.fen(), [...line, m.san], +(m.games / g).toFixed(3)); } };
  walk(c.fen(), [], null); out.push(rec); }
console.log(JSON.stringify(out));
