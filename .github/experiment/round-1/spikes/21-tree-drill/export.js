// Night 12, idea 35 spike: export a family's tree at a band as JSON for tree.html.
// Node: { fen, you: san|null, them: [{ san, share, next }] }. Usage: WT=… node export.js "e4 c6" b > tree.json
const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js');
const BAND = process.env.BAND || '1400'; const [root, me] = process.argv.slice(2);
const c = new Chess(); for (const m of root.split(' ')) c.move(m); const r0 = ps.bandsFor(c.fen())[BAND].totalGames;
const node = (fen) => { const b = ps.bandsFor(fen)?.[BAND]; const g = b?.totalGames || 0; const t = fen.split(' ')[1];
  if (!b || !b.moves?.length || g < 0.03 * r0) return { fen, end: true };
  if (t === me) { const m = b.moves[0]; const u = new Chess(fen); u.move(m.san); return { fen, you: m.san, share: m.games / g, next: node(u.fen()) }; }
  const big = b.moves.filter((m) => m.games / g >= 0.1); const tot = big.reduce((a, m) => a + m.games, 0);
  return { fen, them: big.map((m) => { const u = new Chess(fen); u.move(m.san); return { san: m.san, share: m.games / g, w: m.games / tot, next: node(u.fen()) }; }) }; };
console.log(JSON.stringify({ root, me, band: BAND, tree: node(c.fen()) }));
