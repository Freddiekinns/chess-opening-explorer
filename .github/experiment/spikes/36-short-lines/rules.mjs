// Spike 36: compare rules for playing a short line on. For each short page and
// rule: how many learner moves practice asks for, how often the level meets the
// added moves, and what the added moves lose by Stockfish.
// node rules.mjs <pages.txt> <stockfish> ; needs the API on :3010.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import readline from 'node:readline';
import { createRequire } from 'node:module';
const { Chess } = createRequire(process.cwd() + '/')('chess.js');
const API = 'http://localhost:3010', DEPTH = 16, MAX = 6, MIN_SHARE = 0.15, LEVEL = process.env.LEVEL || '1400';
const memo = new Map();
const once = (k, f) => (memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k)));
const get = async (u) => (await fetch(API + u)).json();
const kids = (fen) => once('k' + fen, async () => (await get(`/api/openings/fen/${encodeURIComponent(fen)}/tree/children`)).data?.children ?? []);
const bands = (fen) => once('b' + fen, async () => (await get('/api/openings/line-bands?fens=' + encodeURIComponent(fen))).data[0].bands);
const plies = (m) => m.replace(/\d+\./g, '').split(/\s+/).filter((x) => x && !x.includes('.'));
const plyOf = (fen) => { const f = fen.split(' '); return (Number(f[5]) - 1) * 2 + (f[1] === 'b' ? 1 : 0); };
const share = (b, lvl, san) => { const r = b?.[lvl]; if (!r || r.totalGames < 500) return 0; return (r.moves.find((m) => m.san === san)?.games ?? 0) / r.totalGames; };

const sf = spawn(process.argv[3]); const rl = readline.createInterface({ input: sf.stdout });
const send = (s) => sf.stdin.write(s + '\n'); send('setoption name Threads value 4'); send('setoption name Hash value 256');
let onLine = () => {}; rl.on('line', (l) => onLine(l));
const evalFen = (fen) => once('e' + fen, () => new Promise((res) => { let cp = 0; onLine = (l) => { const m = l.match(/score (cp|mate) (-?\d+)/); if (m) cp = m[1] === 'cp' ? +m[2] : 1000 * Math.sign(+m[2]); if (l.startsWith('bestmove')) res(cp); }; send('position fen ' + fen); send('go depth ' + DEPTH); }));
let chain = Promise.resolve(); const ev = (fen) => (chain = chain.then(() => evalFen(fen)));

async function extend(fen, rule) {
  const added = [];
  while (added.length < MAX) {
    const cs = await kids(fen); if (!cs.length) break;
    const b = await bands(fen);
    const lastSan = (c) => plies(c.moves).at(-1);
    const one = cs.filter((c) => plyOf(c.fen) === plyOf(fen) + 1);
    let pick;
    if (rule === 'old') pick = [...cs].sort((a, z) => (z.gamesPlayed || 0) - (a.gamesPlayed || 0))[0];
    else {
      const lvl = rule === 'expert' ? '2200' : LEVEL;
      pick = one.map((c) => [share(b, lvl, lastSan(c)), c]).sort((a, z) => z[0] - a[0])[0];
      if (!pick || pick[0] < MIN_SHARE) break;
      pick = pick[1];
    }
    const jump = plies(pick.moves).slice(plyOf(fen));
    const g = new Chess(fen);
    try { for (const san of jump) { if (added.length >= MAX) break; const before = g.fen(); g.move(san); added.push({ san, before, after: g.fen(), share: share(await bands(before), LEVEL, san) }); } } catch { break; }
    fen = pick.fen;
  }
  return added;
}
const pages = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t')).map(([p, v, pr]) => ({ fen: decodeURIComponent(p.replace('/opening/', '')), v: +v, pr: +pr })).filter((p) => { const n = plyOf(p.fen); return n > 0 && n < 8; });
for (const rule of ['old', 'level', 'expert']) {
  let ext = 0, moves = 0, big = 0, mid = 0, pagesBig = 0, tot = 0, prExt = 0; const shares = []; const bad = new Map(); const shown = [];
  for (const p of pages) {
    const a = await extend(p.fen, rule);
    if (a.length) { ext++; prExt += p.pr; } tot += a.length;
    let pb = false;
    for (const m of a) { shares.push(m.share); moves++; const loss = (await ev(m.before)) + (await ev(m.after)); if (loss >= 100) { big++; pb = true; bad.set(m.san + ' in ' + m.before, loss); } else if (loss >= 50) mid++; }
    pagesBig += pb; if (p.pr >= 2) shown.push(`${plyOf(p.fen)}+ ${a.map((m) => m.san).join(' ')}`);
  }
  shares.sort((x, y) => x - y);
  console.log(`\n${rule}: ${ext}/${pages.length} pages extended (${prExt} practisers), mean +${(tot / ext).toFixed(1)} plies; added moves ${moves}: >=100cp ${big} (${pagesBig} pages), 50-99cp ${mid}; median share at ${LEVEL} ${shares[shares.length >> 1]?.toFixed(2)}`);
  console.log([...bad].slice(0, 6).map(([k, v]) => `  ${v} ${k}`).join('\n')); console.log(shown.join('\n'));
}
send('quit');
