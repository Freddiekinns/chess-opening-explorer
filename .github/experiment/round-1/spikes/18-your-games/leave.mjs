// Night 12, idea 29: does a club player's own games give a "line you keep leaving" that the site
// can teach with a play-through? One Lichess CC0 shard (Hugging Face, ~1.4M games, ~half a day of
// Sept 2025). Players rated 1000-1800 in rated blitz/rapid with 20+ games in the shard.
// For each game, walk the player's own moves while the position is a named one (api/data/eco).
// "Left the book": the player's move leaves the named tree while a named move existed there.
// Recurring: the same position left in 2+ games. Covered: a popular line (pages3.json, 3+ ply,
// 5,000+ games at 1400) passes through that position and continues with a named move.
// Usage (repo root): node leave.mjs <scratchpad> > out.json
import { createRequire } from 'module'; import fs from 'fs';
const S = process.argv[2]; const req = createRequire(S + '/npm/'); const { Chess } = req('chess.js');
const { asyncBufferFromFile, parquetRead } = await import(S + '/npm/node_modules/hyparquet/src/hyparquet.js');
// Key without the en-passant field: chess.js writes it only when a capture is legal, the ECO files always.
const k4 = (f) => f.split(' ').slice(0, 3).join(' ');
// The book: every position along every named line (intermediate positions are often not named
// themselves), labelled with the deepest name reached on the way.
const named = new Map(); for (const f of fs.readdirSync('api/data/eco')) for (const [fen, o] of Object.entries(JSON.parse(fs.readFileSync('api/data/eco/' + f)))) {
  named.set(k4(fen), o.name); const c = new Chess(); for (const m of (o.moves || '').replace(/\d+\.(\.\.)?/g, ' ').split(/\s+/).filter(Boolean)) { try { c.move(m); } catch { break; } if (!named.has(k4(c.fen()))) named.set(k4(c.fen()), null); } }
// Popular lines: every position along each line -> the line(s) through it.
const pages = JSON.parse(fs.readFileSync(S + '/pages3.json')); const through = new Map();
for (const p of pages) { const c = new Chess(); for (const m of p.moves.split(' ')) { const k = k4(c.fen()); if (!through.has(k)) through.set(k, []); through.get(k).push({ name: p.name, next: m }); c.move(m); } }
// Ends of popular lines, for 'which play-through lines does this player's own game reach?'
const ends = new Map(); for (const p of pages) { const c = new Chess(); for (const m of p.moves.split(' ')) c.move(m); ends.set(k4(c.fen()), { name: p.name, n: p.moves.split(' ').length }); }
const file = await asyncBufferFromFile(S + '/games/g30.parquet');
const byPlayer = new Map(); const LIM = +(process.env.ROWS || 1404030);
for (let r = 0; r < LIM; r += 100000) { let rows = [];
  await parquetRead({ file, columns: ['Event', 'White', 'Black', 'WhiteElo', 'BlackElo', 'Result', 'movetext'], rowStart: r, rowEnd: Math.min(r + 100000, LIM), onComplete: (x) => (rows = x) });
  for (const [ev, w, b, we, be, res, mt] of rows) { if (!/Rated (Blitz|Rapid)/.test(ev || '')) continue;
    for (const [who, elo, side] of [[w, we, 'w'], [b, be, 'b']]) { if (elo < 1000 || elo > 1800) continue;
      if (!byPlayer.has(who)) byPlayer.set(who, []); byPlayer.get(who).push({ side, mt, res, elo }); } }
  if (rows.length < 100000) break; }
const players = [...byPlayer.entries()].filter(([, g]) => g.length >= 20);
console.error('players 20+', players.length);
const sanOf = (mt) => mt.replace(/\{[^}]*\}/g, '').replace(/\d+\.(\.\.)?/g, ' ').replace(/[?!]+/g, '').split(/\s+/).filter((x) => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
const out = []; const sample = players.slice(0, +(process.env.N || 300));
for (const [who, games] of sample) { const leaves = new Map(); let opp = 0, theirs = 0; const reached = new Map(); let gamesReaching = 0;
  for (const g of games) { const c = new Chess(); const sans = sanOf(g.mt).slice(0, 30);
    { const d = new Chess(); let best = null; for (const x of sans) { try { d.move(x); } catch { break; } const e = ends.get(k4(d.fen())); if (e && (!best || e.n > best.n)) best = e; }
      if (best) { gamesReaching++; if (best.n >= 6) reached.set(best.name, (reached.get(best.name) || 0) + 1); } }
    for (let i = 0; i < sans.length; i++) { const k = k4(c.fen()); const mine = (c.turn() === g.side);
      let mv; try { mv = c.move(sans[i]); } catch { break; }
      if (named.has(k4(c.fen()))) continue;
      // Left the named tree here. Was there a named move from k?
      const t = new Chess(k + ' - 0 1'); const alt = t.moves().filter((m) => { const u = new Chess(k + ' - 0 1'); u.move(m); return named.has(k4(u.fen())); });
      if (alt.length === 0) break; // the book had ended anyway
      if (!mine) { opp++; break; }
      theirs++; const e = leaves.get(k) || { n: 0, ply: i, played: {}, wins: 0, games: 0 };
      e.n++; e.played[mv.san] = (e.played[mv.san] || 0) + 1; leaves.set(k, e); break; } }
  const rec = [...leaves.entries()].filter(([, e]) => e.n >= 2).map(([k, e]) => ({ k, n: e.n, ply: e.ply, name: named.get(k), played: e.played, lines: (through.get(k) || []).slice(0, 3) }));
  out.push({ gamesReaching, deep: [...reached.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5), games: games.length, elo: games[0].elo, leftByMe: theirs, leftByOpp: opp, recurring: rec }); }
const has = out.filter((p) => p.recurring.length); const cov = out.filter((p) => p.recurring.some((r) => r.lines.length));
console.error(JSON.stringify({ players: out.length, medGames: out.map((p) => p.games).sort((a, b) => a - b)[out.length >> 1], withRecurring: has.length, withCovered: cov.length,
  medPly: has.flatMap((p) => p.recurring.map((r) => r.ply)).sort((a, b) => a - b)[has.flatMap((p) => p.recurring).length >> 1],
  leftByMe: out.reduce((a, p) => a + p.leftByMe, 0), leftByOpp: out.reduce((a, p) => a + p.leftByOpp, 0) }));
console.log(JSON.stringify(out));
