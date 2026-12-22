/**
 * Gera public/og-edclebia.jpg (prévia do link no WhatsApp/Instagram) a partir do
 * próprio hero: fios, modelo e logo reais, com texto feito para ser lido pequeno.
 * Uso: com o site rodando em `npm run dev`, `node brand/gerar-og.js` (precisa do Playwright).
 */
const { chromium } = require('playwright');
const path = require('path');
const url = process.argv[2] || 'http://localhost:3001/edclebiacroche/';

(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
  await page.goto(url, { waitUntil: 'load' });
  await page.addStyleTag({
    content: `
    header, #inicio [class*=content], #inicio [class*=Content], #inicio aside, #inicio [class*=band], #inicio [class*=dot],
    a[aria-label="Encomendar pelo WhatsApp"], nextjs-portal { display: none !important }
    #inicio { min-height: 0 !important; height: 630px !important }
    #inicio [class*=photoWrap] { height: 118% !important; bottom: -27% !important; right: 60px !important }
    /* os fios só aparecem do meio para a direita: o texto fica limpo */
    #inicio canvas { -webkit-mask-image: linear-gradient(90deg, transparent 41%, #000 51%); mask-image: linear-gradient(90deg, transparent 41%, #000 51%) }
    #og { position: absolute; inset: 0; z-index: 9; padding: 0 0 0 64px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start }
    #og img { width: 330px; height: auto; margin: 0 0 44px -8px }
    #og p { font: 400 62px/1.04 var(--font-display); letter-spacing: -.02em; color: #2e1229; white-space: nowrap }
    #og em { color: #e8447c }
    #og span { margin-top: 32px; padding: 17px 30px; border-radius: 99px; background: #1fa855; color: #fff; font: 500 27px/1 var(--font-ui) }`,
  });
  await page.evaluate(() => {
    const logo = document.querySelector('header img').src;
    const el = document.createElement('div');
    el.id = 'og';
    el.innerHTML = `<img src="${logo}"><p>Crochê feito à mão,<br><em>sob medida</em> para você.</p><span>Encomende pelo WhatsApp</span>`;
    document.querySelector('#inicio').append(el);
  });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(__dirname, '../public/og-edclebia.jpg'), type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await browser.close();
})();
