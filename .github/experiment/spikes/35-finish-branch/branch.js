// Spike 35: at the play-through's finish, can we offer the branch your opponents take instead?
// node branch.js <worktree with npm ci done> <landed.txt: "path\tcount" from PostHog, kept out of the repo>
const [root, landed] = process.argv.slice(2);
const fs = require('fs'), path = require('path');
process.chdir(root);
const req = (p) => require(path.join(root, p));
const { Chess } = req('node_modules/chess.js');
const esbuild = req('node_modules/esbuild');
const TreeService = req('packages/api/src/services/tree-service');
const svc = fs.readdirSync('packages/api/src/services').find((f) => /position-stats/.test(f));
const stats = req('packages/api/src/services/' + svc);
const src = esbuild.transformSync(fs.readFileSync('packages/web/src/components/detail/blackFamilies.ts', 'utf8'), { loader: 'ts', format: 'cjs' }).code;
const m = { exports: {} }; new Function('module', 'exports', src)(m, m.exports);
const { defaultSide } = m.exports;
const tree = new TreeService();
const key = (f) => f.split(' ').slice(0, 3).join(' ');
const names = new Map();
for (const f of fs.readdirSync('api/data/eco')) for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync('api/data/eco/' + f)))) if (!names.has(key(k))) names.set(key(k), { fen: k, ...v });
const fens = [...new Set(fs.readFileSync(landed, 'utf8').split('\n').slice(1).filter((l) => l.startsWith('/opening/')).map((l) => { try { return decodeURIComponent(l.split('\t')[0].slice(9)); } catch { return ''; } }))];
const pages = fens.map((f) => names.get(key(f))).filter(Boolean);
// TREE_ONLY=1: only branches the page's own tree payload names, as the client would find them.
const TREE_ONLY = !!process.env.TREE_ONLY;
const FROM = 2, MIN = Number(process.env.MIN || 0.1), out = {};
const examples = [];
for (const level of ['u1400', '1400', '1800', '2200']) {
  const r = (out[level] = { pages: 0, next: 0, branch: 0, branchWithReply: 0, noNext: 0, noNextButBranch: 0, noNextButReply: 0, shares: [], plies: [] });
  for (const p of pages) {
    const sans = p.moves.replace(/\d+\.+/g, ' ').trim().split(/\s+/);
    const side = defaultSide(p.name, p.family_id);
    const ctx = tree.getTreeContext(p.fen);
    const nodes = new Map((ctx ? [...ctx.ancestors.flatMap((a) => a.siblings), ...ctx.siblings] : []).map((n) => [key(n.fen), n]));
    const g = new Chess(); let reach = 1, best = null;
    for (let i = 0; i < sans.length; i++) {
      const opp = (i % 2 === 1) === (side === 'white');
      const b = opp && stats.bandsFor(g.fen())?.[level];
      if (b && b.totalGames >= 500) {
        const line = b.moves.find((x) => x.san === sans[i]);
        if (i >= FROM) for (const x of b.moves) {
          if (x.san === sans[i]) continue;
          const c = new Chess(g.fen()); c.move(x.san);
          const page = TREE_ONLY ? nodes.get(key(c.fen())) : names.get(key(c.fen())); if (!page) continue;
          const share = x.games / b.totalGames, met = reach * share;
          if (share >= MIN && (!best || met > best.met)) best = { ply: i, san: x.san, share, met, page };
        }
        if (i >= FROM) reach *= (line?.games ?? 0) / b.totalGames;
      }
      g.move(sans[i]);
    }
    const kids = tree.getTreeContext(p.fen)?.children ?? [];
    r.pages++; if (kids.length) r.next++; else r.noNext++;
    if (best) {
      r.branch++; if (!kids.length) r.noNextButBranch++;
      const reply = (tree.getTreeContext(best.page.fen)?.children ?? []).sort((a, b) => b.gamesPlayed - a.gamesPlayed)[0];
      if (reply) { r.branchWithReply++; if (!kids.length) r.noNextButReply++; }
      r.shares.push(best.share); r.plies.push(best.ply);
      if (level === '1400') examples.push(`${p.name} (${side}) | ply ${best.ply + 1} ${best.san} ${Math.round(best.share * 100)}% -> ${best.page.name} | reply: ${reply?.name ?? '-'} | next: ${kids.length}`);
    }
  }
  const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  r.medianShare = +med(r.shares).toFixed(2); r.medianPly = med(r.plies) + 1; delete r.shares; delete r.plies;
}
console.table(out);
console.log(examples.filter((_, i) => i % 9 === 0).join('\n'));
