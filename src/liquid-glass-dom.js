// Optional HTML adapter for Vitrum. One renderer per scene.
(function (glass) {
'use strict';

// Inline an image as a data URL. Resolves to null when the image can't be
// fetched (for example a cross-origin URL without CORS), so one bad asset
// drops out of the snapshot instead of failing the whole scene.
async function inlineImage(url) {
  if (url.startsWith('data:')) return url;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch { return null; }
}

// Pixels a <canvas> or <video> shows right now, as a data URL. Tainted or
// empty media gives null.
function mediaFrame(node) {
  try {
    if (node instanceof HTMLCanvasElement) return node.width && node.height ? node.toDataURL() : null;
    if (!node.videoWidth || node.readyState < 2) return null;
    const c = document.createElement('canvas');
    c.width = node.videoWidth; c.height = node.videoHeight;
    c.getContext('2d').drawImage(node, 0, 0);
    return c.toDataURL();
  } catch { return null; }
}

// Browser default styles per element type, read from a blank frame. A copied
// property can be left out when it equals both this default and the parent's
// value: the copy then ends up with the same value whether the property
// inherits or not.
const defaultStyles = new Map();
let defaultFrame;
function defaults(node) {
  const key = node.namespaceURI + ' ' + node.localName;
  if (defaultStyles.has(key)) return defaultStyles.get(key);
  if (!defaultFrame?.isConnected) {
    defaultFrame = document.createElement('iframe');
    defaultFrame.setAttribute('aria-hidden', 'true');
    defaultFrame.tabIndex = -1;
    defaultFrame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    document.documentElement.append(defaultFrame);
  }
  const doc = defaultFrame.contentDocument;
  const el = doc.createElementNS(node.namespaceURI, node.localName);
  doc.body.append(el);
  const css = doc.defaultView.getComputedStyle(el), values = {};
  for (const name of css) values[name] = css.getPropertyValue(name);
  el.remove();
  defaultStyles.set(key, values);
  return values;
}

// Give the browser a self-contained copy of the styled subtree to rasterize.
// A detached XML document keeps copied elements out of the live page.
async function capture(root, width, height, dpr) {
  const xml = document.implementation.createDocument('http://www.w3.org/2000/svg', 'svg');
  const svg = xml.documentElement;
  svg.setAttribute('width', Math.round(width * dpr));
  svg.setAttribute('height', Math.round(height * dpr));
  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
  const box = xml.createElementNS(svg.namespaceURI, 'foreignObject');
  box.setAttribute('width', '100%');
  box.setAttribute('height', '100%');
  svg.append(box);
  const pending = [];
  const assets = new Map();
  function asset(url) {
    if (!assets.has(url)) assets.set(url, inlineImage(url));
    return assets.get(url);
  }
  function copy(node, parent, parentStyle) {
    if (node.nodeType === 3) { parent.append(node.data); return; }
    if (node.nodeType !== 1 || node.matches('script,style,link,iframe,object,embed,source,track')) return;
    const css = getComputedStyle(node);
    if (css.display === 'none') return;
    const media = node instanceof HTMLCanvasElement || node instanceof HTMLVideoElement;
    // A canvas or video can't be serialized; stand in a still of its frame.
    const el = media ? xml.createElementNS('http://www.w3.org/1999/xhtml', 'img') : xml.importNode(node, false);
    for (const attr of [...el.attributes]) {
      if (/^(on|src|srcset|href|style|xlink:href|poster)/i.test(attr.name)) el.removeAttribute(attr.name);
    }
    parent.append(el);
    const base = node === root ? null : defaults(node);
    const rules = [], style = {};
    for (const key of css) {
      if (/^(--|animation|transition|pointer-events|cursor|will-change)/.test(key)) continue;
      const value = style[key] = css.getPropertyValue(key);
      if (base && base[key] === value && parentStyle?.[key] === value) continue;
      rules.push(key + ':' + value);
    }
    el.setAttribute('style', rules.join(';'));
    if (node === root) {
      Object.assign(el.style, { position: 'relative', inset: 'auto', margin: '0', transform: 'none' });
    }
    // Serialized elements start at scroll offset zero. Move their content
    // inside the original clipping box without changing the layout flow.
    const scroller = node.parentElement;
    if (node !== root && (scroller.scrollLeft || scroller.scrollTop) && css.position !== 'fixed') {
      el.style.translate = -scroller.scrollLeft + 'px ' + -scroller.scrollTop + 'px';
    }
    if (media) {
      const frame = mediaFrame(node);
      if (frame) el.setAttribute('src', frame);
      if (node instanceof HTMLVideoElement) el.style.objectFit = css.objectFit || 'contain';
      return;
    }
    if (node instanceof HTMLImageElement && (node.currentSrc || node.src)) {
      pending.push(asset(node.currentSrc || node.src).then(src => { if (src) el.setAttribute('src', src); }));
    }
    const bg = css.backgroundImage;
    const urls = [...bg.matchAll(/url\("([^"]+)"\)/g)];
    if (urls.length) pending.push(Promise.all(urls.map(m => asset(m[1]))).then(data => {
      let i = 0;
      // A layer that failed to load becomes transparent; the others stay.
      el.style.backgroundImage = bg.replace(/url\("([^"]+)"\)/g, () => {
        const src = data[i++];
        return src ? 'url("' + src + '")' : 'linear-gradient(transparent,transparent)';
      });
    }));
    for (const child of node.childNodes) copy(child, el, style);
  }
  copy(root, box, null);
  await Promise.all(pending);
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await image.decode();
  return image;
}

// Backdrop sources. Each returns pixels for the renderer: { live } sources
// are read on every draw, others only when the backdrop changes.
const sources = Object.freeze({
  snapshot: () => ({ live: false, read: ({ backdrop, width, height, dpr }) => capture(backdrop, width, height, dpr) }),
  canvas: () => ({ live: true, read: ({ backdrop }) => backdrop }),
});

function mount(scene, { lifts, foreground, surfaces, source, settings = {}, onError = console.warn } = {}) {
  const backdrop = scene.querySelector(':scope > [data-backdrop]');
  if (!backdrop) throw new Error('Expected a direct child with data-backdrop');
  source ??= backdrop instanceof HTMLCanvasElement ? sources.canvas() : sources.snapshot();
  if (typeof source === 'function') source = { live: false, read: source };
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
  scene.append(canvas);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer, frame, busy = false, dirty = true, queued = false, disposed = false;
  let controls = [], lastView;
  // Follow moving surfaces using the cached backdrop. Draw once more when
  // motion ends so the canvas and the DOM settle at exactly the same bounds.
  const moving = new Set();
  function track(animation) {
    if (disposed || motion.matches) return;
    moving.add(animation);
    const settle = () => {
      moving.delete(animation);
      schedule();
    };
    animation.finished.then(settle, settle);
    schedule();
  }
  const resize = new ResizeObserver(entries => schedule(entries.some(e => e.target === scene || e.target === backdrop)));
  resize.observe(scene);
  resize.observe(backdrop);

  function fallback() {
    canvas.hidden = true;
    scene.removeAttribute('data-glass-ready');
  }
  function schedule(recapture = false) {
    if (disposed) return;
    dirty ||= recapture;
    queued = true;
    if (!busy && !frame) frame = requestAnimationFrame(draw);
  }
  async function draw() {
    frame = 0;
    queued = false;
    if (motion.matches || !scene.clientWidth || !scene.clientHeight) return fallback();
    busy = true;
    try {
      renderer ??= glass.create(canvas, { overlay: true });
      const dpr = glass.pixelRatio(scene.clientWidth, scene.clientHeight);
      let background;
      // A live source (such as a full-scene canvas) supplies pixels on
      // every redraw; others only when the backdrop has changed.
      if (source.live || dirty) {
        dirty = false;
        background = await source.read({ backdrop, scene, width: scene.clientWidth, height: scene.clientHeight, dpr });
        if (disposed || motion.matches) return fallback();
      }
      const bounds = scene.getBoundingClientRect();
      const shapes = [];
      for (const el of controls) {
        const mapped = surfaces?.get(el);
        if (mapped === null) continue;
        const surface = mapped || el;
        const rect = surface.getBoundingClientRect();
        const css = getComputedStyle(surface);
        if (!rect.width || !rect.height || css.visibility === 'hidden') continue;
        const radius = css.borderTopLeftRadius;
        const half = Math.min(rect.width, rect.height) / 2;
        const r = Math.min(half, parseFloat(radius) * (radius.endsWith('%') ? half / 50 : 1));
        const lift = lifts?.get(el) || 0;
        let material = glass.materials[el.dataset.glass] || glass.materials.clear;
        if (lift) {
          const [red,green,blue,strength] = material.tint;
          material = { ...material, gap:material.gap + lift*.9,
            thickness:material.thickness*(1+.15*lift), glow:material.glow+.095*lift,
            tint:[red,green,blue,strength*(1-.14*lift)] };
        }
        // Blend the pill into a shallower panel. Limit the bevel to the
        // corner radius so opposing rounded sides don't pinch the image.
        const expansion = el.classList.contains('lg-notification') ? 1 :
          mapped ? Number(css.getPropertyValue('--lg-expansion')) : 0;
        let softness = expansion*2.2;
        if (el.classList.contains('lg-card')) {
          // A broad frosted face with a narrow, inward-bending rim.
          const bevel = Math.max(1, Math.min(half, r) * .95);
          material = { ...material,
            rounding:Math.min(material.rounding, bevel/(settings.round ?? glass.defaults.round)),
            thickness:material.thickness*.94, gap:material.gap*1.5 };
          softness = el.dataset.frost === 'false' ? 0 : 3.5;
        } else if (mapped?.classList.contains('lg-indicator')) {
          // Keep the full curved profile. Scale depth and clearance with
          // the moving lens so the backdrop bands follow its deformation.
          const scale = Math.min(1, half / 36);
          material = { ...material, thickness:material.thickness*scale, gap:material.gap*scale };
          softness = .65;
        } else if (el.classList.contains('lg-checkbox')) {
          // Keep the bevel inside the small corners and scale the optical
          // path to the control so the rim doesn't fold over the center.
          const scale = Math.min(1, half / 34);
          material = { ...material,
            rounding:Math.min(material.rounding, Math.max(1,r*.66)/(settings.round ?? glass.defaults.round)),
            thickness:material.thickness*scale, gap:material.gap*scale };
          softness = .8;
        } else if (expansion > 0) {
          const bevel = Math.min(material.rounding, r / (settings.round ?? glass.defaults.round));
          material = { ...material,
            rounding:material.rounding + expansion*(bevel-material.rounding),
            thickness:material.thickness*(1-.32*expansion),
            gap:material.gap*(1-.30*expansion) };
        }
        shapes.push({ softness, x: rect.left - bounds.left - scene.clientLeft + rect.width / 2,
          y: rect.top - bounds.top - scene.clientTop + rect.height / 2,
          w: rect.width, h: rect.height, r, material });
      }
      canvas.hidden = false;
      // A foreground lens can move without changing any WebGL surface.
      // Only reuse the existing pixels when the entire view is unchanged.
      const view = JSON.stringify([scene.clientWidth, scene.clientHeight, dpr, shapes, settings]);
      if (!background && view === lastView && scene.hasAttribute('data-glass-ready')) return;
      renderer.render({ background, shapes, dpr, settings });
      lastView = view;
      if (!scene.hasAttribute('data-glass-ready')) scene.setAttribute('data-glass-ready', '');
    } catch (error) {
      dirty = true;
      fallback();
      onError(error);
    } finally {
      busy = false;
      if (queued || moving.size) schedule();
    }
  }
  function refresh() {
    if (disposed) return;
    for (const el of controls) resize.unobserve(el);
    controls = [...scene.querySelectorAll('[data-glass]')];
    for (const el of controls) resize.observe(el);
    schedule(true);
  }
  // Range inputs can change a large backdrop every frame. Keep the live
  // HTML visible, then capture its final state after the input stream pauses.
  let settleTimer, pendingCapture = false;
  function deferBackdrop() {
    if (disposed) return;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      settleTimer = undefined;
      if (pendingCapture) schedule(true);
      pendingCapture = false;
    }, 150);
  }
  const changes = new MutationObserver(records => {
    records = records.filter(r => {
      if (backdrop.contains(r.target)) {
        if (!settleTimer) return true;
        pendingCapture = true;
        return false;
      }
      if (r.attributeName === 'data-glass') return true;
      return !foreground?.has(r.target) && !foreground?.has(r.target.parentElement);
    });
    if (records.some(r => r.type === 'childList' || r.attributeName === 'data-glass')) refresh();
    else if (records.some(r => r.target !== canvas && r.attributeName !== 'data-glass-ready'))
      schedule(records.some(r => backdrop.contains(r.target) || r.target === scene));
  });
  changes.observe(scene, { attributes:true, childList:true, subtree:true, characterData:true });
  const events = new AbortController();
  const options = { signal: events.signal };
  motion.addEventListener('change', refresh, options);
  window.addEventListener('resize', refresh, options);
  backdrop.addEventListener('load', refresh, { ...options, capture:true });
  scene.addEventListener('scroll', event => schedule(backdrop.contains(event.target)), { ...options, capture:true });
  refresh();
  return {
    // The UI spring has already advanced in this frame. Use the same pose
    // for the glass and labels instead of waiting for the observer's frame.
    flushPose() {
      if (!renderer || disposed || busy || dirty || motion.matches) return;
      if (frame) cancelAnimationFrame(frame);
      draw();
    },
    refresh, track, deferBackdrop, redraw: () => { lastView = undefined; schedule(); },
    destroy() {
      disposed = true;
      clearTimeout(settleTimer);
      moving.clear();
      events.abort();
      changes.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      renderer?.destroy();
      fallback();
      canvas.remove();
    }
  };
}
const api = Object.freeze({ mount, sources });
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else globalThis.VitrumDOM = globalThis.LiquidGlassDOM = api;
})(typeof module !== 'undefined' && module.exports ? require('./liquid-glass.js') : globalThis.LiquidGlass);
