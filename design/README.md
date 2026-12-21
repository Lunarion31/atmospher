# Atmospher design reference

Approved December 14, 2026. Use [Atmosphere](../examples/dom.html) on Daylight as the visual benchmark. The references below include the approved anti-aliasing pass.

## Smoke is the default

![Smoke controls and Red heart](smoke.png)

The curved rim catches light and bends the large white letters behind it. The label on top stays crisp. Keep the thin highlights, dark translucent body and saturated Red accent. Use generous spacing, pill buttons, circular icon controls and a backdrop with enough contrast to show the refraction.

## Material variants

Clear has a thinner, untinted profile. Ice and Amber use Smoke’s geometry and change its color. Keep the red heart consistent across variants.

![Clear](clear.png)
![Ice](ice.png)
![Amber](amber.png)

## Preserve the finish

- Keep the approved material parameters in the renderer and tests. Add new variants separately.
- Preserve adaptive sampling at the rim and in areas of high distortion. The approved shader uses up to eight samples per pixel and supports up to 4× display density within its pixel budget.
- Keep foreground lettering sharp through every gesture. Use responsive springs, smooth releases, reduced-motion support and idle rendering.
- Check the curved edge of Clear against the white lettering at high zoom. Check Smoke for the reflected shapes around the sides of Next sky. Compare the red heart for saturation.

## Verification

Run `npm test` and `npm run test:design` from the library directory. The visual check uses Chrome with playwright-core, a 900 × 700 CSS pixel viewport and 2× device scale. It compares the four control crops with a small tolerance for renderer rounding. Browser and font differences can affect the result. Inspect any mismatch before changing the reference images.
