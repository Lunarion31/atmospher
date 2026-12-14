# Vitrum

A dependency-free WebGL 2 renderer for up to eight glass shapes on a dedicated canvas.
Open [example.html](example.html) to try the materials or [index.html](index.html) for the optical controls.
Both work directly from disk. The core requires only **liquid-glass.js**. Add **liquid-glass-dom.js** for HTML backdrops.

Browser scripts expose `Vitrum`, `VitrumDOM` and `VitrumUI`. The existing LiquidGlass globals and filenames remain compatible.

## Library 0.4.0

Open [the gallery](library.html) locally for working controls, material choices, the [optics comparison](library.html#optics) and copyable HTML and React examples. The gallery and tests live in the source workspace. The installable archive contains the runtime, styles, type declarations and this guide.

Install the local archive from the project that will use the library.

```sh
npm install ./vitrum-0.4.0.tgz
```

Use `vitrum` for the renderer, `vitrum/dom` for the backdrop adapter, `vitrum/ui` for native controls, and `vitrum/styles.css` for their styles. Each entry supports ES modules and CommonJS. The optional `vitrum/react` entry requires React 18 or later. TypeScript declarations ship with the package.

```tsx
import { GlassScene, GlassButton, GlassSwitch } from 'vitrum/react';
import 'vitrum/styles.css';

export default function Toolbar() {
  return (
    <GlassScene style={{ padding: 60, display: 'flex', gap: 12, alignItems: 'center' }}
      backdrop={<div style={{ height: '100%', background: 'linear-gradient(140deg,#13437a,#e6ad83)' }} />}>
      <GlassButton onClick={() => console.log('Saved')}>Save</GlassButton>
      <GlassSwitch aria-label="Notifications" defaultChecked />
    </GlassScene>
  );
}
```

GlassScene owns the canvas and cleanup. Give it decorative backdrop content. GlassButton, GlassIconButton, GlassSwitch and GlassSlider accept native button or input props. GlassSlider also supports showValue and suffix. GlassTabs uses an array of items with value, label, optional panel and optional disabled. Set defaultValue for the initial selection and listen with onValueChange. The tab list manages its own selection.

## Additional controls

All five use Smoke by default and accept the other material presets. Mount inside a scene. See the gallery for a runnable HTML and React example of each control.

| HTML class | React component | Behavior |
| --- | --- | --- |
| lg-checkbox | GlassCheckbox | Native checkbox with checked, disabled and form support. Set indeterminate on the input ref for a mixed selection. |
| lg-badge | GlassBadge | Inline status label. Supply the content as children. |
| lg-dropdown | GlassDropdown | Single selection. Supply label, items, optional defaultValue, optional form field name and onValueChange. |
| lg-menu | GlassMenu | Actions. Supply label, items and onAction. |
| lg-toast | GlassToast | Status message with a dismiss button. The default duration is 4000 ms. Use duration={0} for manual dismissal. |

Dropdown and menu items have a string label, unique string value and optional disabled flag. The HTML group emits a bubbling lg-select event with detail.value and detail.item. Include a hidden input with a name in an HTML dropdown to submit the selection. Arrow keys, Home, End and letter keys move focus. Escape closes the popup. Menus and dropdowns expand the trigger itself into a single glass surface, opening upward when space below is limited. A visible toast uses one additional glass surface.

Wrap a toast and its trigger in an lg-notice container. Give the trigger a data-toast attribute matching the toast id. HTML callers can also call ui.showToast(id). Set data-duration on the HTML toast in milliseconds. Hovering or focusing pauses dismissal and leaving restarts the timer.

```tsx
import { GlassButton, GlassToast } from 'vitrum/react';

export function Confirmation() {
  return (
    <div className="lg-notice">
      <GlassButton data-toast="saved">Show confirmation</GlassButton>
      <GlassToast id="saved">Settings saved</GlassToast>
    </div>
  );
}
```

Run `npm run test:controls` to check these controls in the gallery.

## Optics

The default Signature mode preserves the approved appearance. To enable Physical mode, pass `settings: { ior: 1.5, abbe: 60, absorb: 0.002 }` to render or mount, or use the same object as the React scene's settings prop. Remove abbe to return to Signature. The gallery and the lab also offer a model selector.

- Both modes use Snell refraction and handle total internal reflection. Physical uses unpolarized dielectric Fresnel at entry and exit. It replaces the artistic reflection gain, manual dispersion and material glow.
- `dispersionIndices(nd, Vd)` fits a two-term Cauchy curve through the d-line index with the C–F difference constrained to (nd − 1) / Vd. The view traces C, d and F as proxies for RGB. A lower Vd increases color separation.
- Physical interprets the mixed tint as sRGB transmittance through a 34 CSS pixel reference slab. It converts to linear light, derives per-channel extinction and applies Beer–Lambert attenuation along the ray. The absorb parameter adds uniform extinction per CSS pixel.
- This is an approximation for interfaces. It uses screen-space reflections, a five-bounce limit, direct transmission at partial exits and a single reference index for the sunlight grid. Three wavelengths cannot reproduce a measured spectrum. The model does not calibrate CSS pixels to real thickness.

The equations follow [PBRT on refraction and Fresnel](https://www.pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission), [PBRT on transmittance](https://www.pbr-book.org/4ed/Volume_Scattering/Transmittance) and [SCHOTT on refractive index and dispersion](https://media.schott.com/api/public/content/aaa572afd854434fb7b3faa4bc46103f?v=c0f4fa52#page=2).

## Material reference

See the [approved design reference](design/README.md) for the locked appearance and visual regression checks.

[Atmosphere](dom.html) is the visual reference for Smoke. Switch materials over the same lettering to compare their refraction. The heart keeps the approved Red preset. Smoke is the component default. Ice and Amber change only Smoke’s tint. Clear keeps the original thinner, untinted profile for compatibility with existing scenes.

## Components

Open [Skyroom](components.html) for an interactive example. Use these four files in order. No build step is needed.

```html
<link rel="stylesheet" href="liquid-glass-ui.css">
<section class="lg-scene" style="padding:32px;color:white">
  <div data-backdrop style="background:linear-gradient(120deg,#275684,#89476a)"></div>
  <div style="position:relative;z-index:2;display:grid;gap:16px;max-width:320px">
    <div class="lg-tabs" aria-label="View">
      <button aria-controls="day-panel">Day</button>
      <button aria-controls="week-panel">Week</button>
    </div>
    <div id="day-panel" tabindex="0">Daily overview</div>
    <div id="week-panel" tabindex="0" hidden>Weekly overview</div>
    <label for="brightness">Brightness</label>
    <output class="lg-value" for="brightness" data-suffix="%"></output>
    <input id="brightness" class="lg-slider" type="range" value="70">
    <label>Notifications <input class="lg-switch" type="checkbox" checked></label>
    <button class="lg-button" type="button" data-glass="red">Save</button>
  </div>
</section>
<script src="liquid-glass.js"></script>
<script src="liquid-glass-dom.js"></script>
<script src="liquid-glass-ui.js"></script>
<script>
  const ui = VitrumUI.mount(document.querySelector('.lg-scene'));
</script>
```

Mount once after the controls exist. This includes the DOM adapter. Buttons, switches and whole tab lists use one glass shape each. Sliders use a separate thumb lens and consume no WebGL shape slots by default. The scene supports eight visible shapes. The default material is smoke. Set data-glass to smoke, clear, ice, amber or red to override it.

| Component | Behavior |
| --- | --- |
| .lg-button | Native click, disabled and form semantics. Add .lg-icon for a round icon button and give it an accessible label. |
| .lg-switch | Native checkbox with switch semantics. Read checked on change. Customize the checked tint with --lg-accent. |
| .lg-slider | Native range with min, max and step. Read valueAsNumber on input. After assigning value in JS, dispatch input or call ui.refresh(). |
| .lg-tabs | Give each direct button a unique panel target via aria-controls. Mark the initial selection with aria-selected="true". Arrow keys wrap and skip disabled buttons. Home and End jump to the first and last available tabs. |

Listen for the bubbling lg-change event on the tab list. Its detail contains tab and panel elements. Put labels and panels outside the backdrop. Call ui.destroy() when removing a scene. To replace the control set, destroy and remount. Run npm run test:ui with Chrome and playwright-core available for the interaction tests.

### Motion

A shared spring loop preserves velocity when a gesture interrupts a return. It stops at rest. System reduced motion keeps the native controls and gestures available without the spring effects.

- Buttons swell on hover and lift on press. Pull away while holding for a resisted stretch. Release to settle. WebGL adjusts the material during lift and restores the original preset afterward.
- Hold and slide across tabs to preview the selection. Release to choose the nearest enabled tab.
- Switches accept a click, drag or short flick. Pointer cancellation abandons the drag.
- Range inputs retain native value handling. The 50 × 26 px thumb opens into a 90 × 46 px lens. Moving faster stretches it along the 12 px track. Set --lg-fill and --lg-rail to customize track colors. An optional output.lg-value linked by the input ID rolls changed digits individually. Set data-suffix on the output for a unit. During slider input the HTML backdrop updates live. Other glass controls reuse the previous texture until input pauses for 150 ms, then capture the new backdrop once.

The moving tab uses the same WebGL smoke material as the Next sky button in [Atmosphere](dom.html). Its lens refracts the backdrop while the foreground labels magnify as whole words. Switches and sliders use SVG displacement filters and a separate rim positioned relative to the viewport. They require SVG filters and data images for the displacement map. Use the supplied horizontal control dimensions for thumb alignment.

For custom position or scale animations on a raw DOM adapter, pass the Web Animation to `scene.track(animation)` on the instance returned by `VitrumDOM.mount`. Use finite animations and check the system reduced-motion preference before starting them. Call `scene.redraw()` for a single geometry update without recapturing the backdrop.

## First render

Serve this snippet alongside the script and an image named clouds.jpg.

```html
<canvas id="glass" style="width:360px;height:220px"></canvas>
<script src="liquid-glass.js"></script>
<script>
  const renderer = Vitrum.create(document.querySelector('#glass'));
  const photo = new Image();
  photo.onload = () => {
    renderer.render({
      background: photo,
      shapes: [
        { x: 85, y: 110, w: 96, material: Vitrum.materials.red },
        { x: 245, y: 110, w: 160, h: 80, r: 24, material: Vitrum.materials.smoke }
      ]
    });
  };
  photo.src = 'clouds.jpg';
</script>
```

CommonJS bundlers can also use `const Vitrum = require('liquid-glass')` after installing this folder locally.

## Rendering

Give the canvas explicit CSS dimensions. Call `render(options)` after resize or changes. The renderer sizes its drawing buffer automatically and draws once. For animation, call it from your own requestAnimationFrame loop. Call `destroy()` to release GPU resources when unmounting.

- `background` accepts a loaded image, canvas or ready video frame. It fills the canvas by stretching to fit. For cover cropping, draw into a matching 2D canvas first. Supply the source on first draw and whenever its pixels change. Omit it to reuse the previous upload. Use same-origin or CORS-enabled sources. For HTML, use the adapter below.
- `shapes` is the complete array for this frame. Coordinates are CSS pixels from the canvas top left. Each shape needs center `x, y` and width `w`. Height `h` defaults to width, radius `r` to half the shorter side, and corner exponent `n` to 2. Use 2.4 for softer squircle corners.
- `material` on a shape defaults to clear. The frozen presets are `Vitrum.materials.smoke`, `.clear`, `.ice`, `.amber` and `.red`. Customize by copying, e.g. `{ ...Vitrum.materials.red, glow: 0.12 }`. Tint is [red, green, blue, strength] in 0–1. Thickness, rounding and gap are multipliers.
- `settings` overrides individual keys in `Vitrum.defaults` for this draw. Try `{ merge: 24, sun: 0.5 }`. Inspect `Vitrum.parameters` for [key, label, min, max, step, default]. Focused sunlight requires float render targets. The default sun value of zero skips the light-map pass.
- `sunPos` is an optional [x, y] light position in CSS pixels. Omit for a fixed upper-left light. The lab computes its own position from the brightest area.
- `dpr` tracks device pixel ratio up to 4×. Above 2× the default limits the drawing buffer to roughly 8.3 million pixels. The shader samples high-distortion regions up to eight times per pixel to reduce stair-stepping along curved rims. Set it to 1 for lower GPU load. Set `debug` to 1 for normals or 2 for total internal reflection.

The host owns interaction and accessible controls. The example overlays native buttons. The lab adds dragging, collision handling and scrolling.

## HTML backdrops

Open [dom.html](dom.html) for a working scene with native buttons, an image and changing text and gradients. The optional adapter takes a snapshot of the styled backdrop using SVG foreignObject. A single transparent canvas renders all the glass between that backdrop and your controls.

```html
<style>
  .scene { position:relative; isolation:isolate; height:320px; overflow:hidden }
  .scene > [data-backdrop] {
    position:absolute; inset:0; background:linear-gradient(120deg,#204077,#ee9652);
    display:grid; place-items:center; font:italic 88px Georgia; color:white;
  }
  .scene button {
    position:absolute; z-index:2; top:52%; left:40%;
    padding:16px 28px; border:0; border-radius:30px;
    color:white; background:#da1927; font:bold 18px system-ui;
  }
  .scene[data-glass-ready] button { background:transparent }
</style>
<section class="scene">
  <div data-backdrop>Daylight</div>
  <button data-glass="red">Save</button>
</section>
<script src="liquid-glass.js"></script>
<script src="liquid-glass-dom.js"></script>
<script>
  const scene = VitrumDOM.mount(document.querySelector('.scene'));
</script>
```

- Mount once per positioned scene. Use one full-size direct child with `data-backdrop`. Keep up to eight `data-glass` controls outside that subtree, above the canvas at z-index 2. Choose smoke, clear, ice, amber or red. Use a uniform corner radius.
- Keep fallback styles in CSS. The adapter removes `data-glass-ready` for reduced motion or capture/render failures. Pass `{ settings, onError }` as the second argument to configure rendering and error reporting. Page lighting outside the controls stays unchanged.
- DOM changes, image loads, element resize and scrolling inside the backdrop schedule updates. Use a child wrapper for scrolling content. Call `scene.refresh()` after external stylesheet or position changes and `scene.destroy()` on unmount. There is no idle animation loop.
- Use bounded scenes and mostly static content. Each backdrop update serializes the subtree and decodes an image asynchronously, so rapid scrolling can lag. Use the core API for continuous video or canvas frames.
- Images need data URLs or fetchable same-origin/CORS URLs. The page must allow data images. Use system fonts. Pseudo-elements, shadow DOM, fixed/sticky positioning, transforms on the scene, live form state and custom web fonts may differ or be missing. Tested in Chrome.

## Verification

Run `npm test` to check the locked Smoke and End materials and optical defaults. Open the lab in a WebGL 2 browser to check rendering and toggle sunlight.

From the source checkout, use Node 20+, npm, Chrome and zip. Run `npm ci` then `npm run release` to verify and package the npm archive and browser ZIP in dist. Open starter.html from the extracted ZIP for a minimal browser example.

Run `npm run test:library` for the gallery, model switch and normal-incidence optical checks. Use `npm pack --pack-destination dist` to rebuild the archive.

### Glass notifications

Add `lg-notification` to a toast (React `className="lg-notification"`) for the wider, two-line layout. Place an optional `lg-avatar` span with a thumbnail and badge image before an `lg-message` span containing a strong title and message span. Include `<time data-toast-time></time>` to show the local time whenever the toast appears. The gallery uses clouds.jpg and vitrum.svg as example images. Supply your own image paths when copying it.

### Cards

Inside a mounted scene, wrap content in `<div class="lg-card">…</div>` or use `<GlassCard material="smoke">…</GlassCard>` from `vitrum/react`. The card sizes to its content. Set padding and border radius with CSS. The gallery's weather and agenda examples use static sample data.

Card frost is on by default. Use `data-frost="false"` in HTML or `frost={false}` on GlassCard to remove the card blur while preserving material tint and edge refraction.
