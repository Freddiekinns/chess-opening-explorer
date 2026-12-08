const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const url = 'http://localhost:3000/opening/rnbqkbnr%2Fppp2ppp%2F8%2F3p4%2F3P4%2F5N2%2FPPP2PPP%2FRNBQKB1R%20b%20KQkq%20-%201%204?lab=playthrough';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
  let p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.locator('button', { hasText: 'Practice' }).first().click(); await p.waitForTimeout(1000);
  await p.screenshot({ path: `${out}/desktop.png` });
  await p.close();
  p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.evaluate(() => window.scrollTo(0, 120));
  const practice = p.locator('button', { hasText: 'Practice' }).first();
  await practice.click(); await p.waitForTimeout(800);
  console.log('1 open:', await p.locator('[role=dialog]').count(), p.url().endsWith('playthrough'));
  await p.goBack(); await p.waitForTimeout(800);
  console.log('2 after Back: dialog', await p.locator('[role=dialog]').count(), 'still on page', p.url().includes('/opening/'), 'scrollY', await p.evaluate(() => scrollY));
  await practice.click(); await p.waitForTimeout(800);
  await p.locator('[role=dialog] button[aria-label=Close]').click(); await p.waitForTimeout(800);
  console.log('3 after ×: dialog', await p.locator('[role=dialog]').count(), 'on page', p.url().includes('/opening/'), 'focus', await p.evaluate(() => document.activeElement.textContent.trim().slice(0, 30)));
  await p.goBack(); await p.waitForTimeout(800);
  console.log('4 Back after ×: url', p.url());
  await p.goForward(); await p.waitForTimeout(800);
  console.log('5 Forward: url', p.url().slice(0, 40), 'dialog', await p.locator('[role=dialog]').count());
  // reload with dialog open
  await practice.click(); await p.waitForTimeout(500);
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  console.log('6 reload while open: dialog', await p.locator('[role=dialog]').count());
  if (await p.locator('[role=dialog]').count()) { await p.locator('[role=dialog] button[aria-label=Close]').click(); await p.waitForTimeout(800);
    console.log('7 × after reload: dialog', await p.locator('[role=dialog]').count(), 'url', p.url().slice(0, 40)); }
  // skip link
  await practice.click(); await p.waitForTimeout(1500);
  await p.locator('[role=dialog] button', { hasText: 'Skip to playing' }).click(); await p.waitForTimeout(800);
  console.log('8 skip:', (await p.locator('[role=dialog] section').innerText()).replace(/\s+/g, ' ').slice(0, 120));
  await p.screenshot({ path: `${out}/skip.png` });
  console.log('errors', errs);
  await b.close();
})();
