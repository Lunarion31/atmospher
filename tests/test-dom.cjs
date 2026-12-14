// Run with playwright-core installed and Chrome available.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (['warning','error'].includes(msg.type())) errors.push(msg.text()); });
    await page.addInitScript(() => {
      window.draws = 0;
      const gl = WebGL2RenderingContext.prototype;
      const draw = gl.drawArrays;
      gl.drawArrays = function(...args) { window.draws++; return draw.apply(this, args); };
    });
    await page.goto(pathToFileURL(path.resolve(__dirname,'../examples', 'dom.html')).href);
    const ready = () => page.waitForSelector('[data-glass-ready]', {timeout:6000});
    await ready();
    const count = () => page.evaluate(() => draws);
    async function updated(change) {
      const before = await count();
      await change();
      await page.waitForFunction(n => draws > n, before, {timeout:5000});
      await page.waitForTimeout(300);
    }
    await page.waitForTimeout(600);
    const idle = await count();
    await page.waitForTimeout(500);
    assert.equal(await count(), idle);
    const nav = page.locator('nav');
    const reference = await nav.screenshot();
    for (const name of ['Clear','Ice','Amber','Smoke']) {
      await updated(() => page.getByRole('radio',{name}).check());
      assert.equal((await nav.screenshot()).equals(reference),name === 'Smoke');
      assert.equal(await page.getAttribute('[aria-label=Favorite]','data-glass'),'red');
    }
    await updated(() => page.getByText('Next sky').click());
    assert.equal(await page.textContent('h1'), 'Sunset');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    assert.equal(await page.getAttribute('[aria-label=Favorite]', 'aria-pressed'), 'true');
    await updated(() => page.setViewportSize({width:390,height:760}));
    assert.equal(await page.evaluate(() => document.querySelector('canvas').width),390);
    await updated(() => page.evaluate(() => {
      article.style.overflow = 'auto';
      article.innerHTML = '<div style="height:1520px;background:linear-gradient(red,blue)"></div>';
    }));
    const crop = () => page.screenshot({clip:{x:82,y:352,width:42,height:40}});
    const top = await crop();
    await updated(() => page.evaluate(() => article.scrollTop = 740));
    assert.ok(!(await crop()).equals(top));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('[data-glass-ready]',{state:'detached',timeout:3000});
    assert.ok(await page.isHidden('canvas'));
    await page.emulateMedia({reducedMotion:'no-preference'});
    await ready();
    assert.equal(await page.evaluate(() => document.querySelector('canvas').getContext('webgl2').getError()),0);
    await page.evaluate(() => scene.destroy());
    assert.equal(await page.locator('canvas').count(),0);
    assert.deepEqual(errors,[]);
    console.log('DOM smoke test passed');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
