// Night 13, idea 35: count, in one shard of Lichess CC0 games, every position's visits and the moves
// played there, for rated blitz+rapid games where BOTH players are in a rating range (1400-1799 and
// under 1400). Keys are k4-style (first 3 FEN fields, no en-passant), as in 18-your-games/leave.mjs.
// First MAXPLY plies only. Writes positions seen in >= MINN games.
// Usage (repo root): node count.mjs <scratchpad> <out-prefix> [rowStart rowEnd]   (SHARD=g30.parquet)
import { createRequire } from 'module'; import fs from 'fs';
const [S, OUT, RS = '0', RE = '1404030'] = process.argv.slice(2); const req = createRequire(S + '/npm/'); const { Chess } = req('chess.js');
const { asyncBufferFromFile, parquetRead } = await import(S + '/npm/node_modules/hyparquet/src/hyparquet.js');
const k4 = (f) => f.split(' ').slice(0, 3).join(' '); const MAXPLY = +(process.env.MAXPLY || 26), MINN = +(process.env.MINN || 5);
const BANDS = { 1400: (e) => e >= 1400 && e < 1800, u1400: (e) => e < 1400 }; const maps = { 1400: new Map(), u1400: new Map() }; const games = { 1400: 0, u1400: 0 };
const file = await asyncBufferFromFile(S + '/games/' + (process.env.SHARD || 'g30.parquet')); const t0 = Date.now();
for (let r = +RS; r < +RE; r += 50000) { let rows = [];
  await parquetRead({ file, columns: ['Event', 'WhiteElo', 'BlackElo', 'movetext'], rowStart: r, rowEnd: Math.min(r + 50000, +RE), onComplete: (x) => (rows = x) });
  for (const [ev, we, be, mt] of rows) { if (!/Rated (Blitz|Rapid)/.test(ev || '')) continue;
    const bs = Object.keys(BANDS).filter((b) => BANDS[b](we) && BANDS[b](be)); if (!bs.length) continue; const b = bs[0]; games[b]++;
    const sans = mt.replace(/\{[^}]*\}/g, '').replace(/\d+\.(\.\.)?/g, ' ').replace(/[?!]+/g, '').split(/\s+/).filter((x) => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x)).slice(0, MAXPLY);
    const c = new Chess(); const m = maps[b];
    for (const s of sans) { const k = k4(c.fen()); let e = m.get(k); if (!e) m.set(k, (e = { n: 0, m: {} })); e.n++; e.m[s] = (e.m[s] || 0) + 1; try { c.move(s); } catch { break; } } }
  console.error(r, ((Date.now() - t0) / 1000).toFixed(0) + 's', games, maps[1400].size, maps.u1400.size); if (rows.length < 50000) break; }
for (const b of Object.keys(maps)) fs.writeFileSync(`${OUT}-${b}.json`, JSON.stringify({ games: games[b], pos: [...maps[b]].filter(([, e]) => e.n >= MINN) }));
