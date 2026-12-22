// Throwaway spike: inject an at-a-glance card into the real mobile page, from the real page payload.
const { chromium } = require('playwright');
const [fen, out, side] = process.argv.slice(2);
(async () => {
  const r = await fetch(`http://localhost:3010/api/openings/page/${encodeURIComponent(fen)}`);
  const d = (await r.json()).data;
  const s = d.stats, all = d.bands.all, top = all.moves[0];
  const fmt = n => n >= 1e6 ? (n/1e6).toFixed(1)+'M' : n >= 1e3 ? Math.round(n/1e3)+'k' : String(n);
  const pct = x => Math.round(x*100)+'%';
  const plan = (d.opening.common_plans||[]).find(p => p.startsWith(side)) || (d.opening.common_plans||[])[0] || '';
  const idea = plan.replace(/^(White|Black):\s*/,'').split(/[.;] /)[0].replace(/\s*\(e\.g\.[^)]*\)/,'');
  const lastMove = d.opening.moves.split(' ').slice(-1)[0];
  const card = {
    title: d.opening.name,
    lines: [
      `<b>${side === 'White' ? 'A White opening' : 'A Black defence'}</b> · ${fmt(s.games_analyzed)} Lichess games · White ${pct(s.white_win_rate)} · Draw ${pct(s.draw_rate)} · Black ${pct(s.black_win_rate)}`,
      `<b>The idea for ${side}:</b> ${idea.replace(/\.+$/,'')}.`,
      `<b>What comes next:</b> most players answer with ${fen.split(' ')[1]==='b' ? fen.split(' ')[5]+'...' : ''}${top.san} (${fmt(top.games)} games).`,
    ],
    doors: ['Practise it', 'Plans', `${d.videos.length} videos`, `${d.courses.courses.length} studies`],
  };
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto(`http://localhost:3000/opening/${encodeURIComponent(fen)}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2000);
  await p.evaluate((card) => {
    const h = [...document.querySelectorAll('h2')].find(e => e.textContent.trim() === 'Overview');
    const host = h.closest('section') || h.parentElement;
    const div = document.createElement('div');
    div.style.cssText = 'margin:0 0 12px;padding:12px 14px;border:1px solid #4a3f35;border-radius:12px;background:#2a2420;color:#e8e0d4;font-size:14px;line-height:1.45';
    div.innerHTML = `<div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#c9a27a;margin-bottom:6px">At a glance</div>` +
      card.lines.map(l => `<p style="margin:0 0 6px">${l}</p>`).join('') +
      `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">` + card.doors.map(x => `<span style="border:1px solid #6b5a4a;border-radius:999px;padding:3px 10px;font-size:13px">${x}</span>`).join('') + `</div>`;
    host.parentElement.insertBefore(div, host);
  }, card);
  await p.screenshot({ path: `${out}/glance-390.png` });
  await p.evaluate(() => scrollTo(0, 450));
  await p.screenshot({ path: `${out}/glance-390-scrolled.png` });
  console.log(JSON.stringify(card, null, 1));
  await b.close();
})();
