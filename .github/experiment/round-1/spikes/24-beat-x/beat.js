// Night 13, idea 33 ("how do I beat X?"): at the position where the learner first answers an
// opponent's system, do the position-stats shards show a reply that scores clearly better for the
// learner than the most played one, at each Lichess band? Score = (wins + draws/2) / games, mover's side.
// Clear: gap >= 3 points and both replies have 2,000+ games (95% CI on a score ~ +-2.2 pts at 2,000).
// Usage (repo root): WT=<dir with node_modules/chess.js> node beat.js
const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js');
const systems = [['London (as Black)', 'd4 d5 Bf4'], ['London after 1...Nf6', 'd4 Nf6 Bf4'], ['Caro-Kann (as White)', 'e4 c6'],
  ['French (as White)', 'e4 e6'], ['Scandinavian (as White)', 'e4 d5'], ['Sicilian (as White)', 'e4 c5'],
  ['Italian (as Black)', 'e4 e5 Nf3 Nc6 Bc4'], ['Scotch (as Black)', 'e4 e5 Nf3 Nc6 d4'], ["Queen's Gambit (as Black)", 'd4 d5 c4'],
  ['Jobava London (as Black)', 'd4 d5 Nc3 Nf6 Bf4'], ['Vienna (as Black)', 'e4 e5 Nc3'], ['Englund (as White)', 'd4 e5'],
  ['Stafford (as White)', 'e4 e5 Nf3 Nf6 Nxe5 Nc6'], ['Alapin (as Black)', 'e4 c5 c3'], ['Smith-Morra (as Black)', 'e4 c5 d4 cxd4 c3']];
for (const [name, mv] of systems) {
  const c = new Chess(); for (const m of mv.split(' ')) c.move(m); const me = c.turn();
  const out = [];
  for (const band of ['u1400', '1400', '1800', '2200']) {
    const b = ps.bandsFor(c.fen())?.[band]; if (!b) { out.push(`${band}: no stats`); continue; }
    const rs = b.moves.filter((m) => m.games >= 2000).map((m) => ({ san: m.san, g: m.games, share: m.games / b.totalGames,
      s: (me === 'w' ? m.whitePct : m.blackPct) + m.drawPct / 2 }));
    if (!rs.length) { out.push(`${band}: thin`); continue; }
    const top = rs[0]; const best = rs.reduce((a, r) => (r.s > a.s ? r : a));
    const clear = best !== top && best.s - top.s >= 3;
    out.push(`${band}: most ${top.san} ${top.s.toFixed(0)}% (${(top.share * 100).toFixed(0)}%) best ${best.san} ${best.s.toFixed(0)}% (${(best.share * 100).toFixed(0)}%, ${best.g}g)${clear ? ' CLEAR' : ''}`);
  }
  console.log(`${name.padEnd(26)} ${out.join(' | ')}`);
}
