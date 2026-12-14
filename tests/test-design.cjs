// Compare the actual Daylight controls with the approved 2x Chrome captures.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:900,height:700},deviceScaleFactor:2});
    await page.goto(pathToFileURL(path.join(__dirname,'../examples','dom.html')).href);
    await page.waitForSelector('[data-glass-ready]', { timeout:6000 });
    for (const variant of ['smoke','clear','ice','amber']) {
      await page.check('[value="' + variant + '"]');
      await page.waitForTimeout(500);
      const actual = await page.screenshot({clip:{x:291,y:327,width:318,height:94}});
      const file = path.join(__dirname,'../design',variant+'.png');
      if (process.argv.includes('--capture-missing') && !fs.existsSync(file)) {
        fs.writeFileSync(file, actual, {flag:'wx'});
      }
      const urls = [actual,fs.readFileSync(file)].map(b=>'data:image/png;base64,'+b.toString('base64'));
      const delta = await page.evaluate(async sources => {
        const [a,b] = await Promise.all(sources.map(async src => {
          const img = new Image();
          img.src = src;
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img,0,0);
          return ctx.getImageData(0,0,img.width,img.height).data;
        }));
        if (a.length !== b.length) throw new Error('Reference size changed');
        // Ignore single-level rounding differences. Count visible channel changes.
        let changed = 0;
        for (let i=0;i<a.length;i++) if (Math.abs(a[i]-b[i])>5) changed++;
        return changed/a.length;
      },urls);
      console.log(variant, (100*delta).toFixed(3)+'% changed channels');
      assert.ok(delta < .005, variant+' differs from the approved Atmosphere reference');
    }
  } finally { await browser.close(); }
})().catch(error=>{console.error(error); process.exitCode=1});
