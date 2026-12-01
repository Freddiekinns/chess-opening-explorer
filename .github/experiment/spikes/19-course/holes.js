// Night 12, idea 35: in each family's tree (tree.js rules), opponent moves the learner must answer
// but the shards give no answer for ("holes"). How many can the named lines fill, i.e. some ECO line
// passes through that position and continues with a learner move?
const fs = require('fs'); const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js'); const BAND = process.env.BAND || '1400';
const k3 = (f) => f.split(' ').slice(0, 3).join(' '); const book = new Map();
for (const f of fs.readdirSync('api/data/eco')) for (const o of Object.values(JSON.parse(fs.readFileSync('api/data/eco/' + f)))) {
  const c = new Chess(); const mv = (o.moves || '').replace(/\d+\.(\.\.)?/g, ' ').split(/\s+/).filter(Boolean);
  for (const m of mv) { const k = k3(c.fen()); try { c.move(m); } catch { break; } if (!book.has(k)) book.set(k, new Set()); book.get(k).add(m); } }
const roots = [['Caro-Kann', 'e4 c6', 'b'], ['Italian', 'e4 e5 Nf3 Nc6 Bc4', 'w'], ['London', 'd4 d5 Bf4', 'w'], ['French', 'e4 e6', 'b'], ['Scandinavian', 'e4 d5', 'b'], ['QGD', 'd4 d5 c4 e6', 'b'], ['Najdorf', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'b'], ['KID', 'd4 Nf6 c4 g6', 'b'], ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5', 'w'], ['Vienna', 'e4 e5 Nc3', 'w']];
for (const [name, mv, me] of roots) { const c = new Chess(); for (const m of mv.split(' ')) c.move(m); const r0 = ps.bandsFor(c.fen())[BAND].totalGames;
  let know = 0, holes = 0, filled = 0, holeGames = 0; const ex = [];
  const walk = (fen, line) => { const b = ps.bandsFor(fen)?.[BAND]; const g = b?.totalGames || 0; const t = fen.split(' ')[1];
    if (t === me && (!b || !b.moves?.length)) { holes++; const bm = book.get(k3(fen)); if (bm && bm.size) filled++; else if (ex.length < 3) ex.push(line.slice(-3).join(' ')); return; }
    if (!b || !b.moves?.length || g < 0.03 * r0) return;
    if (t === me) { know++; const u = new Chess(fen); u.move(b.moves[0].san); walk(u.fen(), [...line, b.moves[0].san]); }
    else for (const m of b.moves.filter((m) => m.games / g >= 0.1)) { const u = new Chess(fen); u.move(m.san); walk(u.fen(), [...line, m.san]); } };
  walk(c.fen(), []);
  console.log(`${name.padEnd(12)} know ${String(know).padStart(2)}  holes ${String(holes).padStart(2)}  named line fills ${filled}  unfilled e.g. ${ex.join(' | ')}`); }
