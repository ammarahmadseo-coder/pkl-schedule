const { chromium } = require('playwright');
const B = process.env.BASE || 'http://localhost:3200';
const pages = ['/', '/schedule/', '/points-table/', '/teams/', '/teams/patna-pirates/', '/players/', '/players/ayan-lohchab/', '/stats/', '/stats/player-raid-points/', '/records/most-tackle-points/', '/auction/', '/auction/season-12/', '/seasons/season-12/', '/seasons/season-1/', '/blog/', '/blog/do-or-die-raid-explained/', '/blog/pkl-top-10-raiders-hindi/', '/news/pkl-season-13-start-date-latest/', '/category/pkl-news/', '/matches/18/', '/kabaddi-rules/', '/about-us/'];
const widths = [320, 360, 390, 768, 1024, 1440];
const shots = new Set(['390:/', '390:/blog/do-or-die-raid-explained/', '390:/stats/player-raid-points/', '390:/matches/18/', '1440:/', '1440:/stats/player-raid-points/', '1440:/category/pkl-news/', '1024:/seasons/season-12/', '390:/blog/', '1440:/blog/pkl-top-10-raiders-hindi/', '320:/kabaddi-rules/', '768:/teams/']);
(async () => {
  const br = await chromium.launch();
  const out = { issues: [], images: {} };
  for (const w of widths) {
    const ctx = await br.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: w < 800 ? 2 : 1 });
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error' && !/googletagmanager|ERR_TUNNEL/.test(m.text())) errs.push(m.text()); });
    for (const p of pages) {
      errs.length = 0;
      const r = await page.goto(B + p, { waitUntil: 'networkidle' });
      const res = await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300));
        const imgs = [...document.images].filter((i) => i.offsetParent !== null);
        const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
        const stretched = imgs.filter((i) => i.naturalWidth > 0 && i.clientWidth > 0 && Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight) > 0.03 && getComputedStyle(i).objectFit !== 'cover' && getComputedStyle(i).objectFit !== 'contain').map((i) => i.currentSrc);
        const feat = imgs.filter((i) => /featured|articles\//.test(i.currentSrc)).map((i) => ({ src: i.currentSrc.split('/').pop(), cw: i.clientWidth, loading: i.loading, fp: i.fetchPriority }));
        return { overflow: document.documentElement.scrollWidth > window.innerWidth + 1, sw: document.documentElement.scrollWidth, broken, stretched, feat };
      });
      if (r.status() !== 200 || res.overflow || res.broken.length || res.stretched.length || errs.length) out.issues.push({ w, p, status: r.status(), ...res, errs: [...errs] });
      out.images[`${w}:${p}`] = res.feat;
      if (shots.has(`${w}:${p}`)) await page.screenshot({ path: `${process.env.OUT}/v${w}${p.replace(/\//g, '_')}.png`, fullPage: false });
    }
    await ctx.close();
  }
  await br.close();
  console.log(JSON.stringify(out.issues, null, 1));
  require('fs').writeFileSync(process.env.OUT + '/viewport-images.json', JSON.stringify(out.images, null, 1));
})();
