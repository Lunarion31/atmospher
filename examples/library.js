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
  which:['Which glass?','There are two kinds. Pick by what needs to be behind it.',''],
  checkbox:['Checkbox','A glass checkbox. Click it or press space.','Usage'],
  badge:['Badge','A small glass label for short status text.','Usage'],
  card:['Card','A glass panel for any content. The edge bends the background and the text stays sharp.','Usage'],
  toast:['Toast','A glass notification that disappears after a few seconds. Hovering over it keeps it open.','Usage'],
  dropdown:['Dropdown','Pick one option from a list, with the mouse or the keyboard.','Usage'],
  menu:['Menu','A list of actions. Press Escape to close it.','Usage'],
  overview:['Atmosphēr','Glass buttons, sliders and other controls for HTML and React.','Quick start'],
  installation:['Installation','Use the plain browser files, or install the package in a React project.','Setup'],
  optics:['Optics','The default look next to a more physically accurate mode.','Settings'],
  materials:['Materials','The same glass in each finish. Smoke is the default.','Pick a finish'],
  button:['Button','Press to sink the glass in, or pull to stretch it. Let go and it eases back.','Usage'],
  'icon-button':['Icon button','A round button for a single icon.','Usage'],
  tabs:['Tabs','Drag between labels or use the arrow keys to switch.','Usage'],
  slider:['Slider','Hold the handle and it turns into a lens. Drag to change the value.','Usage'],
  switch:['Switch','Click, drag or flick it.','Usage']
};
const materialNotes = {
  smoke:'Smoke is dark, see-through glass.',
  clear:'Clear is thinner and has no tint, so more of the background shows through.',
  ice:'Ice is Smoke with a cool blue tint.',
  amber:'Amber is Smoke with a warm gold tint.',
  red:'Red is a strong red tint that glows slightly.'
};
let frost=false;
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
  const frostAttr = frost ? ' data-frost="true"' : '';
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
    <span class="lg-avatar"><img src="assets/avatar.jpg" alt=""><img src="assets/atmospher.svg" alt=""></span>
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
    toast:['GlassToast','id="notice" material="'+material+'" className="lg-notification">\n          <span className="lg-avatar"><img src="assets/avatar.jpg" alt="" /><img src="assets/atmospher.svg" alt="" /></span>\n          <span className="lg-message"><strong>Atmosphere</strong><span>Sky saved to favorites</span></span>\n          <time data-toast-time="" />\n        </GlassToast>'],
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
  const ui = AtmospherUI.mount(document.querySelector('.lg-scene')${page==='optics'?', { settings: '+opticsCode()+' }':''});
</script>`;
  const jsx = page==='card' ? widgets.replaceAll('class=', 'className=')
    .replaceAll('<div className="lg-card ', '<GlassCard className="')
    .replaceAll('data-frost="true"', 'frost').replaceAll('data-glass=', 'material=').replaceAll('\n  </div>', '\n  </GlassCard>') : page==='toast' ? `<div className="lg-notice" style={{ display: "flex", justifyContent: "center" }}>
        <GlassButton data-toast="notice" material="${material}">Show notification</GlassButton>
        <GlassToast ${props}
      </div>` : `<${name} ${props}`;
  const reactCode = `import { GlassScene, ${page==='toast'?'GlassButton, ':''}${name} } from 'atmospher/react';
import 'atmospher/styles.css';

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
    ? 'Unzip the download and put this file next to the four browser files.'
    : 'Install the downloaded package in a project using React 18 or newer.';
  $('#note').textContent = page==='materials'?materialNotes[material]:'Each scene can show up to eight glass controls at once. If reduced motion is on, plain CSS controls are used instead.';
  if (page==='optics') {
    $('#detail').textContent='A lower Abbe number spreads colours apart more at the edges. Thickness and absorption control how much light gets through.';
    $('#note').textContent='This mode follows how light really bends, reflects and dims in glass. Sizes are in CSS pixels.';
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
let stopSky, backdrop='blobs';
const backdrops={photo:'Sky photo',blobs:'Colour blobs',stripes:'Stripes'};
// The card page's backgrounds. Blobs and stripes drift slowly so the edges have something moving to bend.
function paintBackdrop(canvas,scene){
  const ctx=canvas.getContext('2d',{alpha:false});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const photo=new Image();
  let frame,visible=true,last=-Infinity,phase=0;
  function paint(now){
    if(!visible)return;
    if(!reduced.matches)frame=requestAnimationFrame(paint);
    if(now-last<32)return;
    phase+=Math.min(now-last||0,80)*.001;
    last=now;
    const w=canvas.width,h=canvas.height;
    ctx.fillStyle=backdrop==='stripes'?'#1b1f3b':'#101330';ctx.fillRect(0,0,w,h);
    if(backdrop==='photo'){
      const k=Math.max(w/photo.width,h/photo.height);
      if(photo.width)ctx.drawImage(photo,(w-photo.width*k)/2,(h-photo.height*k)/2,photo.width*k,photo.height*k);
    }else if(backdrop==='blobs'){
      [['#ff5f6d',.16,.35,.2],['#ffb347',.36,.8,.17],['#2bd9c6',.52,.2,.18],['#4f7cff',.7,.7,.22],['#c455ff',.88,.3,.18]].forEach(([color,x,y,r],n)=>{
        ctx.fillStyle=color;ctx.beginPath();
        ctx.arc((x+.04*Math.sin(phase*.5+n*2))*w,(y+.09*Math.cos(phase*.4+n))*h,r*w*.62,0,Math.PI*2);ctx.fill();
      });
    }else{
      const colors=['#ff6b6b','#ffd166','#06d6a0','#4ea8de','#9b5de5'],step=Math.max(w,h)/14;
      ctx.save();ctx.translate(w/2,h/2);ctx.rotate(.5);
      const shift=phase*12%(step*5);
      for(let n=-20;n<20;n++){ctx.fillStyle=colors[(n%5+5)%5];ctx.fillRect(n*step+shift,-w-h,step/2,2*(w+h))}
      ctx.restore();
    }
    scene.redraw();
  }
  function restart(){
    cancelAnimationFrame(frame);
    last=-Infinity;
    paint(performance.now());
  }
  photo.onload=restart;
  photo.src=window.PHOTO;
  const resize=new ResizeObserver(()=>{
    canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;restart();
  });
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()});
  resize.observe(canvas);observer.observe(canvas);
  reduced.addEventListener('change',restart);
  return {restart,stop:()=>{cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();reduced.removeEventListener('change',restart)}};
}
function render(){
  stopSky?.stop(); stopSky=undefined;
  ui?.destroy();
  ui=undefined;
  const id=location.hash.slice(1);
  page=Object.hasOwn(pages,id)?id:'overview';
  material=page==='icon-button'?'red':'smoke';
  const [title,summary,heading]=pages[page];
  document.title=page==='overview'?'Atmosphēr · Component library':title+' · Atmosphēr';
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
  // The comparison is a page of text, with no preview or code sample of its own.
  $('#examples').hidden=page==='which';
  if(page==='which'){
    const rows=[
      ['What it bends','A background you give it','Your real page, including scrolling'],
      ['Browsers','Any with WebGL 2, including Safari and Firefox','Chrome, Edge, Helium and other Chromium only'],
      ['Edge quality','Smooth','Slightly pixelated, fainter colour fringe'],
      ['Bounces and sunlight','Yes','No'],
      ['Reflections','Of your background','Studio light only, not your page'],
      ['Use it for','Controls over art, photos and gradients you control','Menus, palettes and overlays floating over a page'],
      ['How','<code>AtmospherUI.mount(scene)</code>','<code>AtmospherUI.live(element)</code>']];
    preview.innerHTML='<div class="compare"><table><thead><tr><th></th><th scope="col">Full glass</th><th scope="col">Live glass</th></tr></thead><tbody>'+
      rows.map(([name,full,live])=>'<tr><th scope="row">'+name+'</th><td>'+full+'</td><td>'+live+'</td></tr>').join('')+
      '</tbody></table></div><p><a href="live.html">Try the live glass demo</a></p>';
    window.scrollTo(0,0);
    return;
  }
  if(page==='installation'){
    preview.innerHTML='<div class="codebox"><pre>npm install ./atmospher-0.4.0.tgz</pre></div><p><a href="../dist/atmospher-0.4.0.tgz" download>Download the package</a> and put it in the root of your project before running this command. The HTML version needs no package manager.</p>';
  }else{
    const demo=full?`<button class="lg-button lg-icon" aria-label="Previous sky" id="previous">${icon('prev')}</button>
      <button class="lg-button" id="next">Next sky</button>
      <button class="lg-button lg-icon" data-glass="red" id="heart" aria-label="Favorite">${icon('heart')}</button>`:snippet().html;
    preview.innerHTML=`<div class="lg-scene stage" data-demo="${page}">
      <div data-backdrop aria-hidden="true"><img alt=""><div class="wash"></div><div class="word"></div></div>
      <div class="stage-top">${page==='card'?`<div class="lg-dropdown backdrop-pick"><button class="lg-button" type="button" data-glass="smoke">${backdrops[backdrop]}</button><div class="lg-options" data-glass="smoke" hidden>${Object.entries(backdrops).map(([key,label])=>`<button type="button" value="${key}" aria-checked="${key===backdrop}">${label}</button>`).join('')}</div></div>`:'<span></span>'}<a href="dom.html" aria-label="Open full demo">${icon('expand')}</a></div>
      <div class="controls">${demo}</div>
      <div class="stage-bottom">${page==='card'?`<label class="frost-toggle">Frost<input type="checkbox" role="switch" ${frost?'checked':''}></label>`:`<span></span>`}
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
    // Cross-fade between skies, so the glass doesn't visibly catch up a frame late.
    function change(n){
      if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(()=>showSky(n));
      else showSky(n);
    }
    if(page!=='card') showSky(0);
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
    // The previews use the sharper edge, thin rim line and colour fringe.
    Object.assign(settings,{sharp:1,rim:.4,disp:.035,spectrum:10});
    ui=AtmospherUI.mount($('.stage'),{settings,bendLabels:true});
    if(page==='card'){
      stopSky=paintBackdrop($('.stage [data-backdrop]'),ui);
      $('.backdrop-pick').addEventListener('lg-select',e=>{backdrop=e.detail.value;stopSky.restart()});
    }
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
