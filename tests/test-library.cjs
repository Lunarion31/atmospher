const { chromium }=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try {
    const p=await b.newPage({viewport:{width:1200,height:920}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='warning')errors.push(m.text())});
    p.setDefaultTimeout(6500);
    const url=name=>pathToFileURL(path.resolve(__dirname,'../examples',name)).href;
    await p.goto(url('library.html'));
    for(const key of ['overview','materials','button','icon-button','tabs','slider','switch','card','optics']){
      await p.locator('nav a[href="#'+key+'"]').click();
      await p.waitForFunction(k=>location.hash==='#'+k && document.querySelector('nav [aria-current]').hash==='#'+k,key);
      await p.waitForSelector('[data-glass-ready]');
      assert.equal(await p.locator('canvas:not([data-backdrop])').count(),1);
      if(key==='slider') await p.locator('.lg-slider').press('ArrowLeft');
      else await p.selectOption('.pick select','ice');
      await p.getByRole('button',{name:'React'}).click();
      assert.match(await p.textContent('code'),/GlassScene/);
      if(key==='card'){
        const toggle=p.getByRole('switch',{name:'Frost'});
        assert.ok(await toggle.isChecked());
        await toggle.click();
        assert.equal(await p.locator('.lg-card[data-frost=false]').count(),2);
        assert.match(await p.textContent('code'),/frost=\{false\}/);
        await toggle.press('Space');
        assert.equal(await p.locator('.lg-card[data-frost=true]').count(),2);
        assert.equal(await p.locator('.lg-card[data-glass=ice]').count(),2);
        assert.equal((await p.textContent('code')).match(/<GlassCard /g)?.length,2);
      }
      await p.getByRole('button',{name:'HTML'}).click();
    }
    if(process.env.SNAP) await p.screenshot({path:process.env.SNAP});
    const lens=p.locator('.controls');
    const physical=await lens.screenshot();
    await p.selectOption('#model','Signature');
    await p.waitForTimeout(300);
    assert.ok(!physical.equals(await lens.screenshot()));
    const result=await p.evaluate(()=>{
      const canvas=document.createElement('canvas');
      canvas.style.cssText='position:fixed;width:100px;height:100px';
      document.body.append(canvas);
      const renderer=LiquidGlass.create(canvas);
      const background=document.createElement('canvas');
      background.width=background.height=100;
      const ctx=background.getContext('2d');
      ctx.fillStyle='#808080';ctx.fillRect(0,0,100,100);
      const gl=canvas.getContext('webgl2');
      const sample=(ior,absorb,thick=34,sun=0)=>{
        renderer.render({background,shapes:[{x:50,y:50,w:88}],settings:{ior,abbe:60,absorb,thick,sun},dpr:1});
        const px=new Uint8Array(4);
        gl.readPixels(50,50,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
        return px[0];
      };
      const values=[sample(1,0),sample(1.5,0),sample(1,Math.log(2)/34),sample(1,Math.log(2)/34,68)];
      sample(1.5,.002,34,.5);
      const err=gl.getError();
      renderer.destroy();canvas.remove();
      return {values,err};
    });
    // Uniform sRGB gray, direct transmission at normal incidence. With n=1.5,
    // the linear-light response is 0.04 + (1-0.04)^2 at two interfaces.
    console.log('Transmission samples',result);
    assert.equal(result.err,0);
    [128,126,92,66].forEach((v,i)=>assert.ok(Math.abs(result.values[i]-v)<=1));
    await p.goto(url('index.html'));
    await p.click('#ptitle');
    await p.selectOption('#model','Physical');
    await p.waitForFunction(()=>P.abbe===60);
    await p.click('#defBtn');
    assert.equal(await p.evaluate(()=>P.abbe),undefined);
    assert.deepEqual(errors,[]);
    console.log('Gallery and physical optics passed');
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
