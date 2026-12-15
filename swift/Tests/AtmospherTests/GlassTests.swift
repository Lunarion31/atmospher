import SwiftUI
import Testing
@testable import Atmospher

@Test func finishesMatchWebPresets() {
    #expect(GlassFinish.allCases.map(\.rawValue) == ["smoke", "clear", "ice", "amber", "red"])
    #expect(GlassFinish.smoke.tint == Color(red: 0.32, green: 0.32, blue: 0.35).opacity(0.55))
    #expect(GlassFinish.clear.tint == .clear)
}

@Test @MainActor func cardInsetsSurviveFinishChanges() {
    for finish in GlassFinish.allCases {
        for frost in [true, false] {
            let card = GlassCard(finish, frost: frost) { Color.white.frame(width: 80, height: 32) }
            let renderer = ImageRenderer(content: card)
            #expect(renderer.cgImage?.width == 120)
            #expect(renderer.cgImage?.height == 72)
        }
    }
}

@Test func opticalPresets() {
    let indices = GlassOptics.physical.indices
    #expect(indices.y == 1.5)
    #expect(abs(indices.z - indices.x - 0.5 / 60) < 1e-6)
    #expect(GlassOptics.signature.indices == SIMD3<Float>(1.488, 1.5, 1.512))
    let box = CGRect(x: 0, y: 0, width: 120, height: 56)
    let row = GlassFinish.smoke.row(box, radius: 999, frost: false, shape: .lens)
    #expect(row == [60,28,60,28,28,68,28,42,0.32,0.32,0.35,0.55,0,0])
}

// Chrome, 2x, #336699 backdrop with a 16pt white stripe through a
// centered 120 x 56 Smoke capsule. Only compare the lens and its AA rim.
@Test(arguments: [GlassShape.lens, .flat]) @MainActor
func webParity(shape: GlassShape) throws {
    for mode in [GlassOptics.signature, .physical] {
        let scene = GlassScene(optics: mode) {
            ZStack {
                Color(red: 0.2, green: 0.4, blue: 0.6)
                Rectangle().fill(.white).frame(width: 16)
            }
        } content: {
            Color.clear.frame(width: 120, height: 56)
                .modifier(Surface(finish: .smoke, radius: 28, frost: false, shape: shape))
        }.frame(width: 240, height: 120)
        let renderer = ImageRenderer(content: scene)
        renderer.scale = 2
        let image = try #require(renderer.cgImage)
        let name = (shape == .flat ? "flat-" : "") + (mode.abbe == nil ? "signature" : "physical")
        let url = try #require(Bundle.module.url(forResource: name, withExtension: "png", subdirectory: "References"))
        let source = try #require(CGImageSourceCreateWithURL(url as CFURL, nil))
        let reference = try #require(CGImageSourceCreateImageAtIndex(source, 0, nil))
        let actual = try pixels(image)
        let expected = try pixels(reference)
        let errors = zip(actual, expected).map { abs(Int($0) - Int($1)) }
        let mean = Double(errors.reduce(0,+)) / Double(errors.count)
        print(name, "mean absolute RGB error", mean, "peak", errors.max() ?? 0)
        #expect(mean < 3)
    }
}

private func pixels(_ image: CGImage) throws -> [UInt8] {
    let rect = CGRect(x: 118, y: 62, width: 244, height: 116)
    let crop = try #require(image.cropping(to: rect))
    let color = try #require(CGColorSpace(name: CGColorSpace.sRGB))
    let context = try #require(CGContext(data: nil, width: crop.width, height: crop.height,
        bitsPerComponent: 8, bytesPerRow: crop.width*4, space: color,
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
    context.draw(crop, in: CGRect(origin: .zero, size: rect.size))
    let data = try #require(context.data).assumingMemoryBound(to: UInt8.self)
    return (0 ..< crop.width*crop.height*4).compactMap { $0 % 4 == 3 ? nil : data[$0] }
}
