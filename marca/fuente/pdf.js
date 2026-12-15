const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/manual.html'); await p.waitForTimeout(1500);
  const n = await p.evaluate(() => document.querySelectorAll('.page').length);
  const els = await p.$$('.page');
  for (let i = 0; i < n; i++) await els[i].screenshot({ path: __dirname + `/prev/p${String(i + 1).padStart(2, '0')}.png` });
  await p.pdf({ path: '/home/user/Highline/marca/HIGHLINE-Marca/HIGHLINE-Manual-de-marca.pdf', width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  console.log('ok', n); await b.close();
})();
