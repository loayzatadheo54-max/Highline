const { chromium } = require('playwright');
const fs = require('fs');
const A = JSON.parse(fs.readFileSync(__dirname + '/assets.json'));
(async () => {
  const b = await chromium.launch();
  // 1) SVG -> PNG (fondo transparente)
  const p = await b.newPage();
  for (const j of A.jobs) {
    const svg = fs.readFileSync(j.svg, 'utf8');
    const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    const h = Math.round(j.w * vb[3] / vb[2]);
    await p.setViewportSize({ width: j.w, height: h });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${j.w}" height="${h}" `)}</body></html>`);
    await p.screenshot({ path: j.png, omitBackground: true, clip: { x: 0, y: 0, width: j.w, height: h } });
  }
  console.log('png', A.jobs.length);
  // 2) capturas de la página web
  const shots = __dirname + '/shots/'; fs.mkdirSync(shots, { recursive: true });
  const site = 'file:///home/user/Highline/index.html';
  const d = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await d.goto(site); await d.waitForTimeout(5200);
  await d.screenshot({ path: shots + 'web-intro.png' });
  await d.evaluate(() => document.documentElement.style.scrollBehavior = 'auto');
  await d.evaluate(() => scrollTo(0, innerHeight * 2.2 * 0.38)); await d.waitForTimeout(1500);
  await d.screenshot({ path: shots + 'web-cumbre.png' });
  for (const [sel, n] of [['#web', 'web-paginas'], ['#contenido', 'web-contenido'], ['#plantillas', 'web-plantillas'], ['.statement', 'web-statement'], ['#contacto', 'web-contacto']]) {
    await d.evaluate(s => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY - 72); }, sel);
    await d.waitForTimeout(1500); await d.screenshot({ path: shots + n + '.png' });
  }
  // fondo sin textos (para el kit)
  const f = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await f.goto(site); await f.waitForTimeout(5200);
  await f.addStyleTag({ content: '.hero__brand,.hero__meta,.hero__foot,.sum__label,.sum__tick,.nav,.navbar-bg{visibility:hidden!important}' });
  await f.waitForTimeout(300);
  await f.screenshot({ path: '/home/user/Highline/marca/HIGHLINE-Marca/04-Graficos/fondo-illimani-1920x1080.png' });
  const v = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await v.goto(site); await v.waitForTimeout(5200);
  await v.addStyleTag({ content: '.hero__brand,.hero__meta,.hero__foot,.sum__label,.sum__tick,.nav,.navbar-bg{visibility:hidden!important}' });
  await v.waitForTimeout(300);
  await v.screenshot({ path: '/home/user/Highline/marca/HIGHLINE-Marca/04-Graficos/fondo-illimani-1080x1920.png' });
  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await m.goto(site); await m.waitForTimeout(5200);
  await m.screenshot({ path: shots + 'movil-intro.png' });
  await m.evaluate(() => document.documentElement.style.scrollBehavior = 'auto');
  await m.evaluate(() => { const e = document.querySelector('#web'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 60); }); await m.waitForTimeout(1500);
  await m.screenshot({ path: shots + 'movil-web.png' });
  await m.evaluate(() => { const e = document.querySelector('#contacto'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 60); }); await m.waitForTimeout(1500);
  await m.screenshot({ path: shots + 'movil-contacto.png' });
  console.log('capturas ok');
  await b.close();
})();
