// Night 12, idea 30 from the named lines: a family's popular lines (pages3.json) as chapters, in
// order of games at 1400; drop a line that is a prefix of a later-kept one (the deeper line teaches
// it); per chapter, the learner's new moves beyond the longest prefix shared with earlier chapters,
// and its reach (games at its end / games at the family root). Usage: node chapters.js pages3.json
const fs = require('fs'); const pages = JSON.parse(fs.readFileSync(process.argv[2]));
const ps = require(process.cwd() + '/packages/api/src/services/position-stats-service');
const { Chess } = require(process.env.WT + '/node_modules/chess.js');
const fams = [['Caro-Kann Defense', 'e4 c6', 1], ['French Defense', 'e4 e6', 1], ['Scandinavian Defense', 'e4 d5', 1], ['Italian Game', 'e4 e5 Nf3 Nc6 Bc4', 0], ['Queen\'s Gambit Declined', 'd4 d5 c4 e6', 1], ['Sicilian Defense', 'e4 c5', 1], ['Ruy Lopez', 'e4 e5 Nf3 Nc6 Bb5', 0], ['Vienna Game', 'e4 e5 Nc3', 0]];
const gAt = (mv) => { const c = new Chess(); for (const m of mv.split(' ')) c.move(m); return ps.bandsFor(c.fen())?.['1400']?.totalGames || 0; };
for (const [f, root, side] of fams) { const r0 = gAt(root);
  let L = pages.filter((p) => p.name.startsWith(f)).sort((a, b) => b.g - a.g).slice(0, 12);
  L = L.filter((p) => !L.some((q) => q !== p && q.moves.startsWith(p.moves + ' ')));
  const done = []; const rows = [];
  for (const p of L.slice(0, 8)) { const m = p.moves.split(' '); let share = 0;
    for (const d of done) { let k = 0; while (k < m.length && k < d.length && m[k] === d[k]) k++; share = Math.max(share, k); }
    const fresh = m.slice(share).filter((_, i) => (share + i) % 2 === side).length; done.push(m);
    rows.push(`${(p.g / r0 * 100).toFixed(1).padStart(5)}%  +${fresh} new of ${Math.ceil((m.length - side) / 2)}  ${p.name.replace(f + ': ', '').slice(0, 44)}`); }
  console.log(`## ${f} (${side ? 'Black' : 'White'}), ${pages.filter((p) => p.name.startsWith(f)).length} lines; top chapters cover ${(L.slice(0, 8).reduce((a, p) => a + p.g, 0) / r0 * 100).toFixed(0)}% of root games (overlapping)`); rows.forEach((x) => console.log('  ' + x)); }
