# Atmosphēr

Glass components for HTML and React. Atmospher bends the backdrop around curved edges in WebGL 2 while text and controls stay sharp in the DOM. One canvas supports up to eight visible glass surfaces.

[Landing page](index.html) · [How it works](examples/explainer.html) · [Browser starter](dist/atmospher-0.4.0-browser.zip) · [npm package](dist/atmospher-0.4.0.tgz) · [Components](#components) · [Rendering](#rendering) · [Development](#development)

![Smoke glass buttons over the Daylight backdrop](design/smoke.png)

## Quick start

### Plain HTML

Unzip the [browser starter](dist/atmospher-0.4.0-browser.zip) and open `starter.html` to try the frost switch. To use Atmospher on another page, copy the stylesheet and three scripts alongside your HTML.

```html
<link rel="stylesheet" href="liquid-glass-ui.css">

<section class="lg-scene" style="padding:40px">
  <div data-backdrop style="background:linear-gradient(120deg,#13437a,#e6ad83)"></div>
  <div class="lg-card">Hello, glass.</div>
</section>

<script src="liquid-glass.js"></script>
<script src="liquid-glass-dom.js"></script>
<script src="liquid-glass-ui.js"></script>
<script>
  const ui = AtmospherUI.mount(document.querySelector('.lg-scene'));
</script>
```

Mount once after the controls exist. Call `ui.destroy()` before removing the scene or replacing its controls.

### React

Download [atmospher-0.4.0.tgz](dist/atmospher-0.4.0.tgz) into your project root. The React adapter requires React 18 or later. TypeScript declarations are included.

```sh
npm install ./atmospher-0.4.0.tgz
```

```tsx
import { GlassCard, GlassScene } from 'atmospher/react';
import 'atmospher/styles.css';

export default function Greeting() {
  return (
    <GlassScene
      style={{ padding: 40 }}
      backdrop={<div style={{ height: '100%', background: 'linear-gradient(120deg,#13437a,#e6ad83)' }} />}
    >
      <GlassCard>Hello, glass.</GlassCard>
    </GlassScene>
  );
}
```

`GlassScene` manages the canvas and cleanup. In either example, put decorative content in the backdrop and interactive content above it.

## Components

Components default to **Smoke**. Set `data-glass="ice"` in HTML or `material="ice"` in React to change the finish. Ice and Amber tint the Smoke profile. Clear uses a thinner, untinted lens. Red adds a saturated glow.

| React | HTML class | Usage |
| --- | --- | --- |
| `GlassCard` | `lg-card` | Clear by default; add frost with `frost` or `data-frost="true"`. |
| `GlassButton` | `lg-button` | Accepts native button props and form events. |
| `GlassIconButton` | `lg-button lg-icon` | Give the icon an accessible name with `aria-label`. |
| `GlassBadge` | `lg-badge` | Wrap a short status label. |
| `GlassCheckbox` | `lg-checkbox` | Set `indeterminate` on the input for mixed selections. |
| `GlassSwitch` | `lg-switch` | Toggle a checkbox by clicking, dragging, or flicking. |
| `GlassSlider` | `lg-slider` | Use a range input. React supports `showValue` and `suffix`. |
| `GlassTabs` | `lg-tabs` | Select a panel by dragging, clicking, or using arrow keys. |
| `GlassDropdown` | `lg-dropdown` | Choose one item and read it with `onValueChange`. |
| `GlassMenu` | `lg-menu` | Run an action with `onAction`. |
| `GlassToast` | `lg-toast` | Dismisses after 4 seconds. Set `duration={0}` or `data-duration="0"` for manual dismissal. |

<details>
<summary>Tabs, menus, and form controls</summary>

In React, pass `items` with unique string values, labels, and optional `disabled` flags. Tabs also accept a `panel` per item. Tabs and dropdowns support `defaultValue` and `onValueChange`. Set a dropdown's `name` to include it in form submissions.

In HTML, connect tab buttons to panels with `aria-controls`. Listen for `lg-change` on the tab list to read `detail.tab` and `detail.panel`. Menus and dropdowns emit `lg-select` with `detail.value` and `detail.item`. Use a named hidden input to submit a dropdown selection.

After setting a range value in JavaScript, dispatch an `input` event or call `ui.refresh()`. Customize switch tint with `--lg-accent`.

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
  const ui = AtmospherUI.mount(document.querySelector('.lg-scene'));
</script>
```

</details>

<details>
<summary>Toasts and notifications</summary>

Wrap the trigger and toast in `lg-notice`. Match the trigger's `data-toast` to the toast ID. You can also call `ui.showToast(id)`. Hover or focus pauses dismissal. Leaving restarts the timer.

```tsx
import { GlassButton, GlassToast } from 'atmospher/react';

export function Confirmation() {
  return (
    <div className="lg-notice">
      <GlassButton data-toast="saved">Show confirmation</GlassButton>
      <GlassToast id="saved">Settings saved</GlassToast>
    </div>
  );
}
```

Add `lg-notification` to a toast (React `className="lg-notification"`) for the wider, two-line layout. Place an optional `lg-avatar` span with a thumbnail and badge image before an `lg-message` span containing a strong title and message span. Include `<time data-toast-time></time>` to show the local time whenever the toast appears. The gallery uses clouds.jpg and atmospher.svg as example images. Supply your own image paths when copying it.

</details>

<details>
<summary>Motion and gestures</summary>

Pass `{ bendLabels: true }` to `AtmospherUI.mount` to let tab labels bend through the moving lens. Add `settings: { disp: 0.04, spectrum: 10 }` for a rainbow fringe.

A shared spring loop preserves velocity when a gesture interrupts a return. It stops at rest. System reduced motion keeps the native controls and gestures available without the spring effects.

- Buttons swell on hover and lift on press. Pull away while holding for a resisted stretch. Release to settle. WebGL adjusts the material during lift and restores the original preset afterward.
- Hold and slide across tabs to preview the selection. Release to choose the nearest enabled tab.
- Switches accept a click, drag or short flick. Pointer cancellation abandons the drag.
- Range inputs retain native value handling. The 50 × 26 px thumb turns into a 68 × 26 px lens while held. Lenses on tabs, sliders and switches stay inside their control. Set --lg-fill and --lg-rail to customize track colors. An optional output.lg-value linked by the input ID rolls changed digits individually. Set data-suffix on the output for a unit. During slider input the HTML backdrop updates live. Other glass controls reuse the previous texture until input pauses for 150 ms, then capture the new backdrop once.

The moving tab uses the same WebGL smoke material as the Next sky button in [Atmosphere](examples/dom.html). Its lens refracts the backdrop while the foreground labels magnify as whole words. Switches and sliders use SVG displacement filters and a separate rim positioned relative to the viewport. They require SVG filters and data images for the displacement map. Use the supplied horizontal control dimensions for thumb alignment.

For custom position or scale animations on a raw DOM adapter, pass the Web Animation to `scene.track(animation)` on the instance returned by `AtmospherDOM.mount`. Use finite animations and check the system reduced-motion preference before starting them. Call `scene.redraw()` for a single geometry update without recapturing the backdrop.

</details>

### Glass over the live page

| | `AtmospherUI.mount` | `AtmospherUI.live` |
|---|---|---|
| Bends | A backdrop you give it | The real page, including scrolling |
| Browsers | Any with WebGL 2 | Chromium only |
| Edges | Smooth | Slightly pixelated |
| Bounces and sunlight | Yes | No |

`AtmospherUI.mount` bends a backdrop you hand it. For glass that floats over your real page, such as a command palette or a chart overlay, use `live` instead:

```js
const glass = AtmospherUI.live(document.querySelector('.palette'), { finish: 'smoke' });
// round icon buttons: { finish: 'red', lens: true }
// later
glass.destroy();
```

It bends whatever is behind the element, including scrolling content and canvases, and follows the element's size and corner radius. Give the element a transparent or lightly tinted background. It has no sunlight, reflections or internal bounces, and only Chromium-based browsers support it: elsewhere `glass.live` is `false` and the element is left as you styled it.

## Rendering

| Entry point | Browser global | Purpose |
| --- | --- | --- |
| `atmospher` | `Atmospher` | Draw shapes directly on a WebGL 2 canvas. |
| `atmospher/dom` | `AtmospherDOM` | Capture a backdrop for custom HTML elements. |
| `atmospher/ui` | `AtmospherUI` | Mount native controls and their interactions. |
| `atmospher/react` | — | Compose components inside `GlassScene`. |
| `atmospher/styles.css` | — | Load component styles. |

The JavaScript entry points support CommonJS and ES module bundlers. The core has no runtime dependencies. The browser scripts also expose the legacy `LiquidGlass`, `LiquidGlassDOM`, and `LiquidGlassUI` names.

**Browser support.** Tested in Chrome. The DOM adapter uses CSS fallbacks when reduced motion is enabled or rendering fails. HTML capture works best with mostly static content and same-origin images.

<details>
<summary>Canvas API and render options</summary>

Serve this snippet alongside the script and an image named clouds.jpg.

```html
<canvas id="glass" style="width:360px;height:220px"></canvas>
<script src="liquid-glass.js"></script>
<script>
  const renderer = Atmospher.create(document.querySelector('#glass'));
  const photo = new Image();
  photo.onload = () => {
    renderer.render({
      background: photo,
      shapes: [
        { x: 85, y: 110, w: 96, material: Atmospher.materials.red },
        { x: 245, y: 110, w: 160, h: 80, r: 24, material: Atmospher.materials.smoke }
      ]
    });
  };
  photo.src = 'clouds.jpg';
</script>
```

Give the canvas explicit CSS dimensions. Call `render(options)` after resize or changes. The renderer sizes its drawing buffer automatically and draws once. For animation, call it from your own requestAnimationFrame loop. Call `destroy()` to release GPU resources when unmounting.

- `background` accepts a loaded image, canvas or ready video frame. It fills the canvas by stretching to fit. For cover cropping, draw into a matching 2D canvas first. Supply the source on first draw and whenever its pixels change. Omit it to reuse the previous upload. Use same-origin or CORS-enabled sources. For HTML, use the adapter below.
- `shapes` is the complete array for this frame. Coordinates are CSS pixels from the canvas top left. Each shape needs center `x, y` and width `w`. Height `h` defaults to width, radius `r` to half the shorter side, and corner exponent `n` to 2. Use 2.4 for softer squircle corners.
- `material` on a shape defaults to clear. The frozen presets are `Atmospher.materials.smoke`, `.clear`, `.ice`, `.amber` and `.red`. Customize by copying, e.g. `{ ...Atmospher.materials.red, glow: 0.12 }`. Tint is [red, green, blue, strength] in 0–1. Thickness, rounding and gap are multipliers.
- `settings` overrides individual keys in `Atmospher.defaults` for this draw. Try `{ merge: 24, sun: 0.5 }`. Inspect `Atmospher.parameters` for [key, label, min, max, step, default]. Focused sunlight requires float render targets. The default sun value of zero skips the light-map pass.
- `sunPos` is an optional [x, y] light position in CSS pixels. Omit for a fixed upper-left light. The lab computes its own position from the brightest area.
- `dpr` tracks device pixel ratio up to 4×. Above 2× the default limits the drawing buffer to roughly 8.3 million pixels. The shader samples high-distortion regions up to eight times per pixel to reduce stair-stepping along curved rims. Set it to 1 for lower GPU load. Set `debug` to 1 for normals or 2 for total internal reflection.

The host owns interaction and accessible controls. The example overlays native buttons. The lab adds dragging, collision handling and scrolling.

</details>

<details>
<summary>Custom HTML backdrops and animation</summary>

Open [dom.html](examples/dom.html) for a working scene with native buttons, an image and changing text and gradients. The optional adapter takes a snapshot of the styled backdrop using SVG foreignObject. A single transparent canvas renders all the glass between that backdrop and your controls.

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
  const scene = AtmospherDOM.mount(document.querySelector('.scene'));
</script>
```

- Mount once per positioned scene. Use one full-size direct child with `data-backdrop`. Keep up to eight `data-glass` controls outside that subtree, above the canvas at z-index 2. Choose smoke, clear, ice, amber or red. Use a uniform corner radius.
- Keep fallback styles in CSS. The adapter removes `data-glass-ready` for reduced motion or capture/render failures. Pass `{ settings, onError }` as the second argument to configure rendering and error reporting, and `supersample: 2` for smoother edges at about four times the rendering cost. Page lighting outside the controls stays unchanged.
- DOM changes, image loads, element resize and scrolling inside the backdrop schedule updates. Use a child wrapper for scrolling content. Call `scene.refresh()` after external stylesheet or position changes and `scene.destroy()` on unmount. There is no idle animation loop.
- Use bounded scenes and mostly static content. Each backdrop update serializes the subtree and decodes an image asynchronously, so rapid scrolling can lag. Use a live `source` (below) for continuous video or canvas frames.
- Images need data URLs or fetchable same-origin/CORS URLs; an image that can't be fetched is left out of the snapshot. A `<canvas>` or `<video>` inside the backdrop appears as a still of its current frame. The page must allow data images. Use system fonts. Pseudo-elements, shadow DOM, fixed/sticky positioning, transforms on the scene, live form state and custom web fonts may differ or be missing. Tested in Chrome.

For a moving backdrop, use a full-size `<canvas data-backdrop>` as the direct child and call `scene.redraw()` after painting each frame. The adapter uploads the canvas pixels directly.

To supply pixels some other way, pass `source` in the options. A function is called whenever the backdrop changes; an object with `live: true` is read on every draw. Each call receives `{ backdrop, scene, width, height, dpr }` and returns anything WebGL can upload (an image, canvas, video frame or bitmap), or a promise of one. `AtmospherDOM.sources.snapshot()` and `AtmospherDOM.sources.canvas()` are the built-in sources.

```js
// Refract a playing video, uploading its current frame on every draw.
const scene = AtmospherDOM.mount(el, { source: { live: true, read: () => video } });
video.requestVideoFrameCallback(function tick() { scene.redraw(); video.requestVideoFrameCallback(tick); });
```

</details>

<details>
<summary>Signature and Physical optics</summary>

The default Signature mode preserves the approved appearance. To enable Physical mode, pass `settings: { ior: 1.5, abbe: 60, absorb: 0.002 }` to render or mount, or use the same object as the React scene's settings prop. Remove abbe to return to Signature. The gallery and the lab also offer a model selector.

- Both modes use Snell refraction and handle total internal reflection. Physical uses unpolarized dielectric Fresnel at entry and exit. It replaces the artistic reflection gain, manual dispersion and material glow.
- `dispersionIndices(nd, Vd)` fits a two-term Cauchy curve through the d-line index with the C–F difference constrained to (nd − 1) / Vd. The view traces C, d and F as proxies for RGB. A lower Vd increases color separation.
- Physical interprets the mixed tint as sRGB transmittance through a 34 CSS pixel reference slab. It converts to linear light, derives per-channel extinction and applies Beer–Lambert attenuation along the ray. The absorb parameter adds uniform extinction per CSS pixel.
- This is an approximation for interfaces. It uses screen-space reflections, a five-bounce limit, direct transmission at partial exits and a single reference index for the sunlight grid. Three wavelengths cannot reproduce a measured spectrum. The model does not calibrate CSS pixels to real thickness.

The equations follow [PBRT on refraction and Fresnel](https://www.pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission), [PBRT on transmittance](https://www.pbr-book.org/4ed/Volume_Scattering/Transmittance) and [SCHOTT on refractive index and dispersion](https://media.schott.com/api/public/content/aaa572afd854434fb7b3faa4bc46103f?v=c0f4fa52#page=2).

</details>

## Development

Open [library.html](examples/library.html) locally from the source checkout for interactive demos and copyable examples. Use [Atmosphere](examples/dom.html) to compare materials, [Skyroom](examples/components.html) to try the controls together, and the [optics lab](examples/index.html) to adjust the renderer. The [design reference](design/README.md) documents the visual baselines.

| Folder | Contents |
| --- | --- |
| [src](src/) | WebGL renderer, DOM and React adapters, styles, and type declarations |
| [swift](swift/) | Native SwiftUI package and Atmosphere demo |
| [examples](examples/) | Gallery, starter, optics demos, and their assets |
| [design](design/) | Material guidelines and visual baselines |
| [tests](tests/) | Unit, browser, and visual regression tests |
| [scripts](scripts/) | Release tooling |
| [dist](dist/) | Versioned downloads and checksums |

Use Node.js 20 or later, npm, Chrome, and `zip`.

```sh
npm ci
npm run verify
```

`npm run verify` runs the unit, visual, interaction, DOM, and gallery checks. `npm run release` repeats those checks and writes the npm archive, browser ZIP, and SHA-256 checksums to `dist/`. It does not publish to a registry.
