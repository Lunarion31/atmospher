# Atmosphēr for SwiftUI

Add this directory as a local package in Xcode and link **Atmospher**. Build with Xcode 26 or newer and its Metal toolchain. Deployment starts at iOS 17 and macOS 14.

## Try the renderer

Run `./demo.sh` on macOS. Quit any running copy before rebuilding. The finish menu switches between the five presets and toggles Physical optics. The card's frost switch controls blur independently.

## Create a scene

```swift
import SwiftUI
import Atmospher

struct Favorites: View {
    @State private var saved = false
    @State private var frost = false

    var body: some View {
        GlassScene(optics: .signature) {
            ZStack {
                LinearGradient(colors: [.indigo, .cyan],
                               startPoint: .topLeading, endPoint: .bottomTrailing)
                Text("Daylight").font(.system(size: 90, design: .serif).italic())
                    .foregroundStyle(.white)
            }
        } content: {
            VStack(spacing: 20) {
                GlassCard(.smoke, frost: frost) {
                    Toggle("Card frost", isOn: $frost).toggleStyle(.switch)
                }
                Button(saved ? "Saved" : "Save") { saved.toggle() }
                    .buttonStyle(GlassButtonStyle(.red))
                Text("Atmosphere").padding(12).atmospher(.ice)
            }.padding()
        }
    }
}
```

Surfaces are flat slabs that bend the backdrop at a tapered edge, matching the web controls. Round icon buttons stay full lenses. Frost is off unless you ask for it.

Give the first closure an opaque, full-size SwiftUI backdrop. Put controls in the second closure. The shader samples only the backdrop, keeping foreground labels sharp. Use SwiftUI images, shapes, gradients and text that support drawing groups. Embedded web views, maps and other platform views may not render in the backdrop. Keep surfaces separate. Overlaps use the nearest signed distance and do not stack.

## Optics

- `.signature` uses Atmospher's default channel offsets, Schlick reflection, artwork tints and Red glow.
- `.physical` uses an index of 1.5, Abbe number of 60 and absorption of 0.002 per point. Customize with `GlassOptics(index: 1.52, abbe: 58, absorption: 0.003)`. It uses Cauchy dispersion, unpolarized Fresnel and Beer–Lambert attenuation in linear light.
- Both modes trace Snell refraction through a curved top and flat base, with up to five internal bounces and adaptive rim sampling. One SwiftUI point corresponds to one CSS pixel. The shader samples a disk directly in place of the web renderer's mipmaps. The web lab's sunlight pass and shape merging are outside this port.

Outside a scene, the modifiers use system glass on version 26 and later and a material fallback on older systems. Reduce Transparency switches to opaque surfaces. Pressed buttons sink slightly and ease back; Reduce Motion turns that off.

## Verification

Run `swift test` on a Metal-capable Mac. The rendering test compares a 2× Smoke capsule against WebGL images in both modes, with a mean absolute tolerance of three RGB levels over the lens bounding box. The other tests check the presets, dispersion, and card layout.
