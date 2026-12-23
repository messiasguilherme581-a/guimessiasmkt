// Gera os PNGs finais a partir de arte.html
// uso: node exportar.js
// parâmetros da arte: f=feed|story  t=escura|clara  g=bodoni|bebas (tipografia do título)
const { chromium } = require('playwright');
const path = require('path');

const saidas = [
  { nome: 'classicos-agendamento-feed-1080x1350.png',        f: 'feed',  t: 'escura', g: 'bodoni', h: 1350 },
  { nome: 'classicos-agendamento-story-1080x1920.png',       f: 'story', t: 'escura', g: 'bodoni', h: 1920 },
  { nome: 'classicos-agendamento-feed-bold-1080x1350.png',   f: 'feed',  t: 'escura', g: 'bebas',  h: 1350 },
  { nome: 'classicos-agendamento-feed-clara-1080x1350.png',  f: 'feed',  t: 'clara',  g: 'bodoni', h: 1350 },
];

(async () => {
  const browser = await chromium.launch();
  for (const s of saidas) {
    const page = await browser.newPage({ viewport: { width: 1080, height: s.h }, deviceScaleFactor: 1 });
    await page.goto('file://' + path.join(__dirname, 'arte.html') + `?f=${s.f}&t=${s.t}&g=${s.g}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.locator('#arte').screenshot({ path: path.join(__dirname, '..', 'export', s.nome) });
    await page.close();
    console.log('ok', s.nome);
  }
  await browser.close();
})();
