// Night 13, idea 35: spike 21's complaint was that most drill rounds end at a hole ("your book ends
// here"). Simulate rounds on the tree as spike 21 built it (shards only) and with spike 22's games
// filling the shards' gaps, and count how each round ends. A round: from the family root, the
// opponent plays a move in proportion to how often your level does (10%+ moves only), you answer,
// until the tree ends. Ends: 'hole' (your move, no answer known), 'rare' (under 3% of the root's games:
// an honest end of book), 'cap' (6 of your moves). Games data: ../22-tree-holes count files, merged.
// Usage (repo root): WT=<chess.js dir> N13=<count files dir> node rounds.js
const fs = require('fs'); const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js'); const BAND = '1400';
const k4 = (f) => f.split(' ').slice(0, 3).join(' ');
const games = new Map(); let gTotal = 0;
for (const s of ['c30', 'c31']) { const j = JSON.parse(fs.readFileSync(`${process.env.N13}/${s}-${BAND}.json`)); gTotal += j.games;
  for (const [k, e] of j.pos) { const o = games.get(k) || { n: 0, m: {} }; o.n += e.n; for (const [mv, c] of Object.entries(e.m)) o.m[mv] = (o.m[mv] || 0) + c; games.set(k, o); } }
// Moves at a position as [{san, share}], from the shards, else (if FILL) from the games (30+ games).
const movesAt = (fen, fill) => { const b = ps.bandsFor(fen)?.[BAND];
  if (b && b.moves?.length) return { g: b.totalGames, src: 'shard', mv: b.moves.map((m) => ({ san: m.san, share: m.games / b.totalGames })) };
  const e = fill && games.get(k4(fen)); if (!e || e.n < 30) return null;
  return { g: e.n, src: 'games', mv: Object.entries(e.m).sort((a, b) => b[1] - a[1]).map(([san, c]) => ({ san, share: c / e.n })) }; };
const roots = [['Caro-Kann', 'e4 c6', 'b'], ['Italian', 'e4 e5 Nf3 Nc6 Bc4', 'w'], ['London', 'd4 d5 Bf4', 'w'], ['French', 'e4 e6', 'b'],
  ['Scandinavian', 'e4 d5', 'b'], ['QGD', 'd4 d5 c4 e6', 'b'], ['Najdorf', 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'b'],
  ['KID', 'd4 Nf6 c4 g6', 'b'], ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5', 'w'], ['Vienna', 'e4 e5 Nc3', 'w']];
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (const fill of [false, true]) { console.log(fill ? '\nWith games filling the gaps' : 'Shards only (spike 21)');
  for (const [name, mv, me] of roots) { const c = new Chess(); for (const m of mv.split(' ')) c.move(m);
    const r0 = movesAt(c.fen(), fill).g; const ends = { hole: 0, rare: 0, cap: 0 }; const know = new Set(); let yours = 0, fromGames = 0; const flatRounds = new Set();
    for (let r = 0; r < 2000; r++) { const g = new Chess(c.fen()); let mine = 0;
      for (;;) { const at = movesAt(g.fen(), fill); const fen = g.fen();
        // A position's games relative to the root, in the same source as the root when possible.
        const rel = at ? (at.src === 'shard' ? at.g / r0 : at.g / (games.get(k4(c.fen()))?.n || 1)) : 0;
        if (g.turn() === me) { if (!at) { ends.hole++; break; } if (mine >= 6) { ends.cap++; break; }
          know.add(k4(fen)); const [a, b2] = at.mv; const clear = a.share >= 0.4 || (a.share >= 0.25 && a.share - (b2?.share || 0) >= 0.1);
          if (!clear) flatRounds.add(r); if (at.src === 'games') fromGames++; g.move(a.san); mine++; yours++; continue; }
        if (!at || rel < 0.03) { ends.rare++; break; }
        const big = at.mv.filter((m) => m.share >= 0.1); const tot = big.reduce((a, m) => a + m.share, 0); let x = rnd() * tot;
        const pick = big.find((m) => (x -= m.share) <= 0) || big[big.length - 1]; g.move(pick.san); } }
    console.log(`${name.padEnd(12)} positions ${String(know.size).padStart(2)}  your moves/round ${(yours / 2000).toFixed(1)}  ends: hole ${(ends.hole / 20).toFixed(0)}%  rare ${(ends.rare / 20).toFixed(0)}%  cap ${(ends.cap / 20).toFixed(0)}%  rounds with a split answer ${(flatRounds.size / 20).toFixed(0)}%  your moves from games ${((100 * fromGames) / (yours || 1)).toFixed(0)}%`); } }
