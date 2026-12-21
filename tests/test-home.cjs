const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try {
    for (const width of [1280, 320]) {
      const page = await browser.newPage({viewport:{width,height:760}});
      page.setDefaultTimeout(6500);
      const errors = [];
      page.on('pageerror',e => errors.push(e.message));
      await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
      await page.waitForSelector('[data-glass-ready]');
      for (const finish of ['Ice','Amber','Red','Clear','Smoke']) {
        await page.click('[aria-label="'+finish+'"]');
        assert.equal(await page.getAttribute('.explore','data-glass'),finish.toLowerCase());
      }
      await page.click('#heart');
      await page.click('[aria-label="Next sky"]');
      await page.waitForFunction(() => document.querySelector('.skies span').textContent === 'Sunset');
      assert.equal(await page.getAttribute('#heart','aria-pressed'),'false');
      await page.click('[aria-label="Previous sky"]');
      await page.waitForFunction(() => document.querySelector('#heart').getAttribute('aria-pressed') === 'true');
      const [download] = await Promise.all([page.waitForEvent('download'),page.click('.download')]);
      assert.equal(await download.failure(),null);
      await page.click('.explore');
      await page.waitForSelector('[data-glass-ready] .controls .lg-button');
      assert.match(page.url(),/library\.html#button$/);
      assert.deepEqual(errors,[]);
      await page.close();
    }
    console.log('Desktop and mobile landing page passed');
  } finally { await browser.close(); }
})();
