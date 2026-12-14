'use strict';
const $ = selector => document.querySelector(selector);
const paths = {
  check:'M4 4h16v16H4zM8 12l3 3 5-6',badge:'M3 5h10l9 9-8 8L3 11zM8 9h.5',
  dropdown:'M2 5h20v14H2zM6 12h5m4-1 2 2 2-2',menu:'M4 6h16M4 12h16M4 18h16',
  card:'M6 4h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM7 9h5M7 13h9',
  toast:'M3 5h18v14H3zM6 10h7m-7 4h5m5-5 2 2m0-2-2 2',
  external:'M6 18 18 6M7 6h11v11',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  layers:'m3 7 9-5 9 5-9 5zM3 12l9 5 9-5M3 17l9 5 9-5',
  box:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 5l9 5',
  palette:'M12 3a9 9 0 1 0 0 18c4 0-2-6 3-6h3c6 0 4-12-6-12ZM7 11h.5M10 7h.5M15 8h.5M7 15h.5',
  button:'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6Z',
  heart:'M12 21 3 12C-3 5 7 0 12 7 17 0 27 5 21 12Z',
  tabs:'M3 5h18v14H3zM3 10h18M9 5v5M15 5v5',
  slider:'M2 8h4m5 0h11M2 16h11m5 0h4M6 8a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13 16a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  toggle:'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6ZM13 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  cloud:'M7 19a5 5 0 0 1-1-10 6 6 0 0 1 12 2 4 4 0 1 1 0 8Z',
  sun:'M8 12a4 4 0 1 1 8 0 4 4 0 1 1-8 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  copy:'M9 8h11v13H9zM5 16H3V3h11v2',prev:'m15 5-7 7 7 7',down:'m6 9 6 6 6-6',expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6'
};
const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const pages = {
  checkbox:['Checkbox','Toggle the cloud layer with a click or the space bar.','Usage'],
  badge:['Badge','Small status labels that pick up the colors behind them.','Usage'],
  card:['Card','A frosted surface for weather, events, or your own content. The rim bends the backdrop while text stays sharp.','Usage'],
  toast:['Toast','Show a glass notification with a thumbnail and local time. Hover or focus it to pause dismissal.','Usage'],
  dropdown:['Dropdown','Select a sky with the keyboard or pointer. The current choice stays checked.','Usage'],
  menu:['Menu','Open the action list and change the scene. Escape returns to the trigger.','Usage'],
  overview:['Vitrum','Interactive glass controls for HTML and React, rendered with WebGL 2.','Quick start'],
  installation:['Installation','Use the browser files directly or install the local package in your React project.','Setup'],
  optics:['Optics','Compare the signature finish with a three-channel model of light passing through glass.','Optical settings'],
  materials:['Materials','Compare the same lens over identical lettering. Smoke is the default.','Choose a finish'],
  button:['Button','Press and pull the button to stretch the glass. Release to let it spring back.','Usage'],
  'icon-button':['Icon button','A compact circular action with a native button underneath.','Usage'],
  tabs:['Tabs','Drag the lens between labels or use the arrow keys to change views.','Usage'],
  slider:['Slider','Hold the thumb to open a refractive lens. Drag to adjust brightness.','Usage'],
  switch:['Switch','Tap, drag or flick the switch to change the cloud cover.','Usage']
};
const materialNotes = {
  smoke:'Smoke darkens the backdrop and keeps the highlights along the rim.',
  clear:'Clear uses a thinner, untinted lens that lets more of the sky through.',
  ice:'Ice gives the Smoke profile a cool blue tint.',
  amber:'Amber adds a warm gold tint to the same curved profile as Smoke.',
  red:'Red combines a saturated tint with an internal glow.'
};
let frost=true;
let page, ui, language='HTML', material, sky=0;
let settings={};
function opticsCode() {
  return settings.abbe ? JSON.stringify(settings) : '{}';
}
const favorites = new Set();
function snippet() {
  const group = page==='menu'?'menu':'dropdown';
  const actions = group==='menu' ? ['Previous sky','Next sky','Reset sky'] : ['Daylight','Sunset','Twilight'];
  const popup = `<div class="lg-${group}">
  <button type="button" class="lg-button" data-glass="${material}">${group==='menu'?'Sky actions':'Daylight'}</button>
  <div class="lg-options" data-glass="${material}" hidden>
${actions.map((label,i)=>'    <button type="button" value="'+i+'">'+label+'</button>').join('\n')}
  </div>
</div>`;
  const popupProps = `material="${material}" label="${group==='menu'?'Sky actions':'Sky'}"
        ${group==='menu'?'onAction':'onValueChange'}={value => console.log(value)}
        items={${JSON.stringify(actions.map((label,i)=>({label,value:String(i)})),null,2)}} />`;
  const frostAttr = frost ? '' : ' data-frost="false"';
  const widgets = `<div class="lg-widgets">
  <div class="lg-card lg-weather"${frostAttr} data-glass="${material}">
    <strong>Tromsø <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1 7 15 1 9 15 7 9Z"/></svg></strong>
    <span>−4°</span>
    <svg width="22" height="18" viewBox="0 0 24 18" aria-hidden="true"><path fill="currentColor" d="M6 17a5.5 5.5 0 0 1-1-11 7 7 0 0 1 13.7 1A5 5 0 0 1 19 17Z"/></svg>
    <strong>Scattered clouds</strong><small>H:−1° L:−7°</small>
  </div>
  <div class="lg-card lg-agenda"${frostAttr} data-glass="${material}">
    <strong>Friday <span>18</span></strong>
    <div>Dinner by the harbor<small>18:30 · Old Town</small></div>
    <div>Aurora walk<small>21:00 · Telegrafbukta</small></div>
  </div>
</div>`;
  const html = {
    card:widgets,
    checkbox:'<input type="checkbox" id="cloud" class="lg-checkbox" data-glass="'+material+'" checked> <label for="cloud">Cloud cover</label>',
    badge:'<span class="lg-badge" data-glass="'+material+'">Live</span>',
    toast:`<div class="lg-notice">
  <button type="button" class="lg-button" data-toast="notice" data-glass="${material}">Show notification</button>
  <div class="lg-toast lg-notification" id="notice" data-glass="${material}" hidden>
    <span class="lg-avatar"><img src="assets/clouds.jpg" alt=""><img src="assets/vitrum.svg" alt=""></span>
    <span class="lg-message"><strong>Atmosphere</strong><span>Sky saved to favorites</span></span>
    <time data-toast-time></time>
    <button type="button" data-dismiss aria-label="Dismiss">×</button>
  </div>
</div>`,
    dropdown:popup,menu:popup,
    button:'<button type="button" class="lg-button" data-glass="'+material+'">Next sky</button>',
    'icon-button':'<button class="lg-button lg-icon" type="button"\n  data-glass="'+material+'" aria-label="Favorite">'+icon('heart')+'</button>',
    slider:'<input type="range" class="lg-slider" id="light" aria-label="Brightness" value="65">\n<output class="lg-value" for="light" data-suffix="%"></output>',
    switch:'<label for="clouds">Clouds</label>\n<input type="checkbox" class="lg-switch" id="clouds" data-glass="'+material+'" checked>',
    tabs:'<div class="lg-tabs" aria-label="Time" data-glass="'+material+'">\n  <button aria-controls="day">Day</button>\n  <button aria-controls="sunset">Sunset</button>\n  <button aria-controls="night">Night</button>\n</div>\n<div id="day">Daylight</div>\n<div id="sunset" hidden>Sunset</div>\n<div id="night" hidden>Twilight</div>'
  };
  const react = {
    checkbox:['GlassCheckbox','material="'+material+'" aria-label="Cloud cover" defaultChecked />'],
    badge:['GlassBadge','material="'+material+'">Live</GlassBadge>'],
    dropdown:['GlassDropdown',popupProps],menu:['GlassMenu',popupProps],
    card:['GlassCard',''],
    toast:['GlassToast','id="notice" material="'+material+'" className="lg-notification">\n          <span className="lg-avatar"><img src="assets/clouds.jpg" alt="" /><img src="assets/vitrum.svg" alt="" /></span>\n          <span className="lg-message"><strong>Atmosphere</strong><span>Sky saved to favorites</span></span>\n          <time data-toast-time="" />\n        </GlassToast>'],
    button:['GlassButton','material="'+material+'">Next sky</GlassButton>'],
    'icon-button':['GlassIconButton','material="'+material+'" aria-label="Favorite">'+icon('heart')+'</GlassIconButton>'],
    slider:['GlassSlider','aria-label="Brightness" defaultValue={65} showValue suffix="%" />'],
    switch:['GlassSwitch','material="'+material+'" aria-label="Clouds" defaultChecked />'],
    tabs:['GlassTabs','aria-label="Time" material="'+material+'" items={[\n        { value: "day", label: "Day", panel: "Daylight" },\n        { value: "sunset", label: "Sunset", panel: "Sunset" },\n        { value: "night", label: "Night", panel: "Twilight" }\n      ]} />']
  };
  const item = Object.hasOwn(html,page) ? page : 'button';
  const [name,props] = react[item];
  const gradient = 'linear-gradient(125deg,#244366,#cc9278)';
  const htmlCode = `<link rel="stylesheet" href="liquid-glass-ui.css">
<section class="lg-scene" style="padding:64px 24px;min-height:300px;color:white">
  <div data-backdrop style="background:${gradient}"></div>
  <div style="position:relative;z-index:2;${item==='toast'?'display:flex;justify-content:center':''}">
    ${html[item].replaceAll('\n','\n    ')}
  </div>
</section>
<script src="liquid-glass.js"></script>
<script src="liquid-glass-dom.js"></script>
<script src="liquid-glass-ui.js"></script>
<script>
  const ui = VitrumUI.mount(document.querySelector('.lg-scene')${page==='optics'?', { settings: '+opticsCode()+' }':''});
</script>`;
  const jsx = page==='card' ? widgets.replaceAll('class=', 'className=')
    .replaceAll('<div className="lg-card ', '<GlassCard className="')
    .replaceAll('data-frost="false"', 'frost={false}').replaceAll('data-glass=', 'material=').replaceAll('\n  </div>', '\n  </GlassCard>') : page==='toast' ? `<div className="lg-notice" style={{ display: "flex", justifyContent: "center" }}>
        <GlassButton data-toast="notice" material="${material}">Show notification</GlassButton>
        <GlassToast ${props}
      </div>` : `<${name} ${props}`;
  const reactCode = `import { GlassScene, ${page==='toast'?'GlassButton, ':''}${name} } from 'vitrum/react';
import 'vitrum/styles.css';

export default function Example() {
  return (
    <GlassScene${page==='optics'?' settings={'+opticsCode()+'}':''} style={{ padding: '64px 24px', minHeight: 300, color: 'white' }}
      backdrop={<div style={{ height: '100%', background: '${gradient}' }} />}>
      ${jsx}
    </GlassScene>
  );
}`;
  return {html:html[item],code:language==='HTML'?htmlCode:reactCode};
}
function updateCode(){
  $('code').textContent = snippet().code;
  $('#detail').textContent = language==='HTML'
    ? 'Extract the download and save this example beside the four browser files.'
    : 'Install the downloaded package in a React 18 or newer project.';
  $('#note').textContent = page==='materials'?materialNotes[material]:'Each scene supports up to eight visible WebGL surfaces. Reduced motion uses the CSS controls.';
  if (page==='optics') {
    $('#detail').textContent='Lower Abbe numbers separate the color channels more. Thickness and absorption control how much light gets through the lens.';
    $('#note').textContent='The model uses Snell refraction, dielectric Fresnel reflection and Beer–Lambert attenuation. It estimates three refractive indices from the Abbe number. Distances are in CSS pixels.';
  }
  $('#copy span:last-child').textContent='Copy';
}
function showSky(n){
  sky=(n+3)%3;
  $('.word').textContent=['Daylight','Sunset','Twilight'][sky];
  $('.stage [data-backdrop]').dataset.sky=sky;
  const heart = $('#heart');
  if(heart)heart.setAttribute('aria-pressed',String(favorites.has(sky)));
}
let stopSky;
function aurora(canvas,scene){
  const ctx=canvas.getContext('2d',{alpha:false});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame,visible=true,last=-Infinity,phase=0;
  const stars=Array.from({length:220},()=>[Math.random(),Math.random(),Math.random()]);
  function paint(now){
    if(!visible)return;
    if(!reduced.matches)frame=requestAnimationFrame(paint);
    if(now-last<32)return;
    phase+=Math.min(now-last,80)*.00036;
    last=now;
    const w=canvas.width,h=canvas.height;
    const base=ctx.createLinearGradient(0,0,0,h);
    base.addColorStop(0,'#050921');base.addColorStop(.65,'#182d61');base.addColorStop(1,'#080e29');
    ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    for(let layer=0;layer<2;layer++){
      const t=phase*(layer?-.8:1)+layer*3;
      for(let x=0;x<w;x+=2){
        const u=x/w;
        const wave=5*u+t+.65*Math.sin(8*u-t);
        const y=h*(.49+.18*Math.sin(wave)+.075*Math.cos(12*u+t)+layer*.10);
        const height=h*(.54+.14*Math.sin(9*u-t));
        const light=ctx.createLinearGradient(0,y-height,0,y+h*.16);
        light.addColorStop(0,'transparent');
        light.addColorStop(.45,layer?'#4a1da044':'#004ee255');
        light.addColorStop(.68,layer?'#ba3eee99':'#00dfcdaa');
        light.addColorStop(.76,layer?'#ff70ccbb':'#62ffcfe0');
        light.addColorStop(.81,layer?'#8618c044':'#1ad7db55');
        light.addColorStop(1,'transparent');
        ctx.globalAlpha=(.5+.39*Math.cos(4*u-layer*3-1+.6*Math.sin(t)))*(.91+.07*Math.sin(x*.24+t)+.02*Math.sin(x*2));
        ctx.fillStyle=light;ctx.fillRect(x,0,2,h);
      }
    }
    ctx.fillStyle='white';
    for(const [x,y,r] of stars){
      ctx.globalAlpha=.22+.45*r+.15*Math.sin(phase*3+x*200);
      ctx.beginPath();ctx.arc(x*w,y*h,.3+r*.85,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    scene.redraw();
  }
  function restart(){
    cancelAnimationFrame(frame);
    last=-Infinity;
    paint(performance.now());
  }
  const resize=new ResizeObserver(()=>{
    canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;restart();
  });
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()});
  resize.observe(canvas);observer.observe(canvas);
  reduced.addEventListener('change',restart);
  return ()=>{cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();reduced.removeEventListener('change',restart)};
}
function render(){
  stopSky?.(); stopSky=undefined;
  ui?.destroy();
  ui=undefined;
  const id=location.hash.slice(1);
  page=Object.hasOwn(pages,id)?id:'overview';
  material=page==='icon-button'?'red':'smoke';
  const [title,summary,heading]=pages[page];
  document.title=page==='overview'?'Vitrum · Component library':title+' · Vitrum';
  $('h1').textContent=title;
  $('#summary').textContent=summary;
  $('h2').textContent=heading;
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+page) {a.setAttribute('aria-current','page');a.scrollIntoView({block:'nearest',inline:'nearest'});}
    else a.removeAttribute('aria-current');
  });
  settings={};
  const full=['overview','materials','optics'].includes(page);
  const preview=$('#preview');
  if(page==='installation'){
    preview.innerHTML='<div class="codebox"><pre>npm install ./vitrum-0.4.0.tgz</pre></div><p><a href="../dist/vitrum-0.4.0.tgz" download>Download the package</a> and put it in the root of your project before running this command. The HTML version needs no package manager.</p>';
  }else{
    const demo=full?`<button class="lg-button lg-icon" aria-label="Previous sky" id="previous">${icon('prev')}</button>
      <button class="lg-button" id="next">Next sky</button>
      <button class="lg-button lg-icon" data-glass="red" id="heart" aria-label="Favorite">${icon('heart')}</button>`:snippet().html;
    preview.innerHTML=`<div class="lg-scene stage" data-demo="${page}">
      <div data-backdrop aria-hidden="true"><img alt=""><div class="wash"></div><div class="word"></div></div>
      <div class="stage-top">Atmosphere<a href="dom.html" aria-label="Open Atmosphere">${icon('expand')}</a></div>
      <div class="controls">${demo}</div>
      <div class="stage-bottom">${page==='card'?`<label class="frost-toggle">Frost<input type="checkbox" role="switch" ${frost?'checked':''}></label>`:`<span>${full?'01 / 03':'Live preview'}</span>`}
        ${page==='slider'?'':`<label class="pick"><span></span>${icon('down')}<select aria-label="Material">${Object.keys(materialNotes).map(k=>'<option value="'+k+'">'+k[0].toUpperCase()+k.slice(1)+'</option>').join('')}</select></label>`}
      </div>
    </div>`;
    if(page==='card'){
      const skyCanvas=document.createElement('canvas');
      skyCanvas.dataset.backdrop='';
      skyCanvas.setAttribute('aria-hidden','true');
      $('.stage [data-backdrop]').replaceWith(skyCanvas);
    } else $('.stage img').src=window.PHOTO;
    if(page==='icon-button') $('.controls button').id='heart';
    function change(n){
      showSky(n);
      if(full) $('.stage-bottom span').textContent='0'+(sky+1)+' / 03';
    }
    if(page!=='card') change(0);
    if($('#heart')) $('#heart').onclick=()=>{if(!favorites.delete(sky))favorites.add(sky);$('#heart').setAttribute('aria-pressed',String(favorites.has(sky)))};
    if(full) {$('#previous').onclick=()=>change(sky-1);$('#next').onclick=()=>change(sky+1)}
    if(page==='button')$('.controls button').onclick=()=>change(sky+1);
    if(page==='checkbox')$('#cloud').onchange=e=>$('.stage img').hidden=!e.target.checked;
    if(page==='dropdown'||page==='menu')$('.controls').addEventListener('lg-select',e=>{
      const action=Number(e.detail.value);
      change(page==='dropdown'?action:[sky-1,sky+1,0][action]);
    });
    if(page==='switch')$('#clouds').onchange=e=>$('.stage img').hidden=!e.target.checked;
    if(page==='slider'){
      const adjust=()=>$('.wash').style.background='rgba(11,24,48,'+(100-$('#light').value)*.008+')';
      $('#light').oninput=adjust;adjust();
    }
    if(page==='tabs')$('.lg-tabs').addEventListener('lg-change',e=>change(['day','sunset','night'].indexOf(e.detail.panel.id)));
    if(page==='card') $('.frost-toggle input').onchange=e=>{
      frost=e.target.checked;
      document.querySelectorAll('.controls .lg-card').forEach(card=>card.dataset.frost=String(frost));
      updateCode();
    };
    const select=$('.pick select');
    if(select){
      select.value=material;
      $('.pick span').textContent=select.selectedOptions[0].text;
      select.onchange=()=>{
        material=select.value;
        $('.pick span').textContent=select.selectedOptions[0].text;
        document.querySelectorAll('.controls [data-glass]').forEach(el=>{
          if(!full||el.id!=='heart')el.dataset.glass=material;
        });
        updateCode();
      };
    }
    if(page==='optics'){
      preview.insertAdjacentHTML('beforeend',`<div class="optics">
        <label>Model<select id="model"><option>Physical</option><option>Signature</option></select></label>
        <label>Index <output></output><input type="range" min="1" max="2.4" step=".01" value="1.5" name="ior"></label>
        <label>Abbe number <output></output><input type="range" min="10" max="100" value="60" name="abbe"></label>
        <label>Thickness <output></output><input type="range" min="2" max="80" value="34" name="thick"></label>
        <label>Absorption <output></output><input type="range" min="0" max=".03" step=".001" value=".002" name="absorb"></label>
      </div>`);
      const configure=()=>{
        for (const input of document.querySelectorAll('.optics input')){
          input.disabled=$('#model').value==='Signature';
          input.previousElementSibling.value=input.value;
          if(input.disabled) delete settings[input.name];
          else settings[input.name]=input.valueAsNumber;
        }
      };
      configure();
      $('.optics').oninput=()=>{configure();ui.redraw();updateCode()};
    }
    ui=VitrumUI.mount($('.stage'),{settings});
    if(page==='card')stopSky=aurora($('.stage [data-backdrop]'),ui);
  }
  updateCode();
  window.scrollTo(0,0);
}
document.querySelectorAll('.languages button').forEach(item=>item.onclick=()=>{
  language=item.textContent;
  for(const el of item.parentElement.children)el.setAttribute('aria-pressed',String(el===item));
  updateCode();
});
$('#copy').onclick=async()=>{
  try { await navigator.clipboard.writeText($('code').textContent); }
  catch {
    const selection=getSelection();
    selection.selectAllChildren($('code'));
    if(!document.execCommand('copy')) {$('#copy span:last-child').textContent='Select & copy';return;}
    selection.removeAllRanges();
  }
  $('#copy span:last-child').textContent='Copied';
};
window.addEventListener('hashchange',render);
render();
