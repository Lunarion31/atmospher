const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:1120,height:720}});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (['warning','error'].includes(m.type())) errors.push(m.text()); });
    await page.addInitScript(() => {
      window.widths = [];
      window.captures = 0;
      const serialize = XMLSerializer.prototype.serializeToString;
      XMLSerializer.prototype.serializeToString = function(node) {
        window.captures++;
        return serialize.call(this,node);
      };
      const gl = WebGL2RenderingContext.prototype;
      const upload = gl.uniform4fv;
      const use = gl.useProgram;
      let first = false;
      gl.useProgram = function(program) { first = true; return use.call(this, program); };
      gl.uniform4fv = function(location, values, ...rest) {
        // Each frame first uploads every shape, starting with Reset, then separate
        // pieces one at a time. Record Reset's half-width from that first uBox.
        if (first) widths.push(values[2]);
        first = false;
        return upload.call(this, location, values, ...rest);
      };
    });
    await page.goto(pathToFileURL(path.resolve(__dirname,'../examples','components.html')).href);
    await page.waitForSelector('[data-glass-ready]');
    const snap = async name => {
      if (process.env.SNAP) await page.screenshot({path:path.join(process.env.SNAP,name+'.png'),fullPage:true});
    };
    await snap('desktop');
    const reset = page.locator('#reset');
    const width = async () => page.evaluate(() => widths.at(-1));
    const initial = await width();
    assert.ok(initial > 30);
    await reset.hover();
    await page.mouse.down();
    await page.waitForFunction(w => widths.at(-1) < w * 0.98, initial);
    const resting = await reset.boundingBox();
    await page.mouse.move(resting.x-90,resting.y+65,{steps:5});
    await page.waitForFunction(() => parseFloat(document.querySelector('#reset').style.getPropertyValue('--lg-move')) < -3);
    await page.mouse.up();
    await page.waitForTimeout(750);
    assert.equal(await width(),initial);
    const count = await page.evaluate(() => widths.length);
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => widths.length),count);
    assert.equal(await page.locator('canvas').count(),1);
    const drag = async (selector, from, to) => {
      const control = page.locator(selector);
      const rect = await control.boundingBox();
      const pointer = fraction => page.mouse.move(rect.x+rect.width*fraction,rect.y+rect.height/2,{steps:5});
      await pointer(from);
      await page.mouse.down();
      await pointer(to);
      await page.waitForSelector(selector+'.lg-open');
      if (selector === '.lg-tabs') {
        assert.equal(await control.evaluate(el => getComputedStyle(el).filter),'none');
        await page.waitForFunction(() => parseFloat(document.querySelector('[aria-controls=dusk]').style.getPropertyValue('--lg-zoom'))>1.06);
      } else {
        assert.ok(await control.evaluate(el => getComputedStyle(el).filter.includes('lg-optics')));
      }
      await page.waitForTimeout(160);
      if (selector === '.lg-slider') {
        await page.waitForTimeout(280);
        const lens = await page.locator('.lg-range-lens').boundingBox();
        assert.ok(Math.abs(lens.width-68)<1 && Math.abs(lens.height-26)<1);
        assert.equal(await control.getAttribute('data-glass'),'clear');
      }
      await page.mouse.up();
      await page.waitForSelector(selector+'.lg-open',{state:'detached'});
    };
    await drag('.lg-tabs',.5,.86);
    assert.ok(await page.isVisible('#dusk'));
    await drag('.lg-switch',.8,.18);
    assert.equal(await page.isChecked('.lg-switch'),false);
    // Flick short of the midpoint, then cancel a full-length drag.
    const gesture = async (delta,end) => page.locator('.lg-switch').evaluate((el,[dx,type])=>{
      const x = el.getBoundingClientRect().left+17;
      for (const [name,clientX] of [['pointerdown',x],['pointermove',x+dx],[type,x+dx]]) {
        el.dispatchEvent(new PointerEvent(name,{bubbles:true,pointerId:42,isPrimary:true,clientX}));
      }
    },[delta,end]);
    await gesture(7,'pointerup');
    assert.equal(await page.isChecked('.lg-switch'),true);
    await gesture(-32,'pointercancel');
    assert.equal(await page.isChecked('.lg-switch'),true);
    await page.waitForTimeout(400);
    const beforeDrag = await page.evaluate(()=>captures);
    await drag('.lg-slider',.68,.3);
    assert.ok(await page.evaluate(()=>captures)>beforeDrag,'the glass keeps up with the brightness');
    assert.ok(await page.locator('.lg-slider').evaluate(el => el.valueAsNumber < 40));
    await reset.click();
    await page.getByRole('tab',{name:'Day'}).focus();
    const press = key => page.keyboard.press(key);
    for (const [key, id] of [['ArrowRight','dusk'],['ArrowRight','dawn'],['End','dusk'],['Home','dawn']]) {
      await press(key);
      assert.equal(await page.locator('[role=tab]:focus').getAttribute('aria-controls'),id);
      assert.equal(await page.locator('[role=tabpanel]:visible').getAttribute('id'),id);
    }
    await page.waitForSelector('.lg-tabs.lg-open',{state:'detached',timeout:2500});
    const indicator = await page.locator('.lg-indicator').boundingBox();
    const active = await page.locator('[aria-selected=true]').boundingBox();
    assert.ok(Math.abs(indicator.x-active.x)<1 && Math.abs(indicator.width-active.width)<1);
    await press('Tab');
    await press('ArrowRight');
    assert.equal(await page.locator('output').innerText(),'71%');
    assert.equal(await page.locator('.lg-value [data-old]').count(),1);
    await press('End');
    assert.equal(await page.locator('output').innerText(),'100%');
    await press('Home');
    assert.equal(await page.locator('output').innerText(),'0%');
    assert.ok(await page.isVisible('.lg-slider.lg-empty'));
    await press('Tab');
    await press('Space');
    assert.equal(await page.locator('img').isVisible(),false);
    await press('Tab');
    await press('Enter');
    assert.equal(await page.locator('#favorite').getAttribute('aria-pressed'),'true');
    await page.getByText('Reset').click();
    assert.equal(await page.locator('output').innerText(),'70%');
    assert.equal(await page.locator('img').isVisible(),true);
    assert.equal(await page.locator('#favorite').getAttribute('aria-pressed'),'false');
    await page.setViewportSize({width:375,height:812});
    await page.waitForFunction(()=>document.querySelector('canvas').width===375);
    await snap('mobile');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),375);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('canvas',{state:'hidden'});
    await page.getByRole('tab',{name:'Dusk'}).click();
    assert.equal(await page.locator('#dusk').isVisible(),true);
    await page.locator('#favorite').click();
    assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
    await page.evaluate(()=>ui.destroy());
    assert.equal(await page.locator('.lg-indicator,.lg-lens,filter[id^=lg-optics]').count(),0);
    assert.equal(await page.locator('canvas').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Component tests passed');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error); process.exitCode=1});
