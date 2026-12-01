// Night 12, idea 30: an opening "course" per level. From the family's root, the learner plays the
// most played move at the band; the opponent branches on every move with 10%+ share; a branch
// stops when it reaches under MIN of the root's games or after DEPTH learner moves, or when the
// shards run out. Each leaf is a chapter. Usage (repo root): BAND=1400 node tree.js
const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js');
const BAND = process.env.BAND || '1400', MIN = +(process.env.MIN || 0.03), DEPTH = +(process.env.DEPTH || 6);
const roots = [['Caro-Kann', 'e4 c6', 'b'], ['Italian', 'e4 e5 Nf3 Nc6 Bc4', 'w'], ['London', 'd4 d5 Bf4', 'w'], ['French', 'e4 e6', 'b'],
  ['Scandinavian', 'e4 d5', 'b'], ['QGD', 'd4 d5 c4 e6', 'b'], ['Sicilian Najdorf', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'b'], ['KID', 'd4 Nf6 c4 g6', 'b'], ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5', 'w'], ['Vienna', 'e4 e5 Nc3', 'w']];
for (const [name, mv, me] of roots) { const c = new Chess(); for (const m of mv.split(' ')) c.move(m);
  const r0 = ps.bandsFor(c.fen())?.[BAND]?.totalGames || 0; const leaves = []; let learnerPositions = 0;
  const walk = (fen, path, mine) => { const b = ps.bandsFor(fen)?.[BAND]; const g = b?.totalGames || 0;
    if (!b || !b.moves?.length || g < MIN * r0 || mine >= DEPTH) { leaves.push({ path: path.join(' '), reach: g / r0, mine, stop: !b || !b.moves?.length ? 'nodata' : g < MIN * r0 ? 'rare' : 'depth' }); return; }
    const turn = fen.split(' ')[1]; const t = new Chess(fen);
    if (turn === me) { learnerPositions++; const m = b.moves[0]; t.move(m.san); walk(t.fen(), [...path, m.san], mine + 1); }
    else { const big = b.moves.filter((m) => m.games / g >= 0.1); for (const m of big) { const u = new Chess(fen); u.move(m.san); walk(u.fen(), [...path, m.san], mine); }
      const cov = big.reduce((a, m) => a + m.games, 0) / g; if (cov < 0.6) leaves.push({ path: path.join(' ') + ' (others)', reach: (g * (1 - cov)) / r0, mine, stop: 'tail' }); } };
  walk(c.fen(), [], 0);
  const ch = leaves.filter((l) => l.stop !== 'tail');
  console.log(`## ${name} (${me === 'w' ? 'White' : 'Black'}) at ${BAND}: ${ch.length} chapters, ${learnerPositions} positions to know, reach covered ${(ch.reduce((a, l) => a + l.reach, 0) * 100).toFixed(0)}%; stops: ${['nodata', 'rare', 'depth'].map((s) => s + ' ' + ch.filter((l) => l.stop === s).length).join(', ')}`);
  for (const l of ch.sort((a, b) => b.reach - a.reach).slice(0, +(process.env.SHOW || 6))) console.log(`   ${(l.reach * 100).toFixed(1)}%  ${l.mine} moves  ${l.path}`); }
