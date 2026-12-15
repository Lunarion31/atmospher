import SwiftUI

public enum GlassFinish: String, CaseIterable, Sendable {
    case smoke, clear, ice, amber, red

    var tint: Color {
        if self == .clear { return .clear }
        let c = rgba
        return Color(red: c[0], green: c[1], blue: c[2]).opacity(c[3])
    }
}

/// How a surface is shaped. Flat slabs bend at a tapered edge; round icon
/// buttons stay full lenses; cards have a wider, deeper edge.
enum GlassShape { case flat, lens, card }

public extension View {
    /// Applies the finish to the receiver's current bounds. Add padding first.
    func atmospher(_ finish: GlassFinish = .smoke, radius: CGFloat = 28,
                frost: Bool = false) -> some View {
        modifier(Surface(finish: finish, radius: radius, frost: frost))
    }
}

struct Surface: ViewModifier {
    @Environment(\.accessibilityReduceTransparency) private var opaque
    @Environment(\.atmospherScene) private var scene
    let finish: GlassFinish
    let radius: CGFloat
    let frost: Bool
    var shape = GlassShape.flat

    func body(content: Content) -> some View {
        let outline = RoundedRectangle(cornerRadius: max(0, radius), style: .continuous)
        let blur = frost && finish != .clear
        Group {
            if opaque {
                content.background(finish.tint, in: outline)
                    .background(.black, in: outline)
            } else if scene {
                content.anchorPreference(key: SurfaceList.self, value: .bounds) {
                    [OpticalSurface(bounds: $0, finish: finish, radius: radius, frost: frost, shape: shape)]
                }
            } else if #available(iOS 26, macOS 26, *) {
                content.glassEffect((blur ? Glass.regular : Glass.clear).tint(finish.tint), in: outline)
            } else {
                content.background {
                    outline.fill(blur ? AnyShapeStyle(.ultraThinMaterial) : AnyShapeStyle(Color.black.opacity(0.13)))
                        .overlay(outline.fill(finish.tint))
                        .overlay(outline.strokeBorder(.white.opacity(0.35), lineWidth: 0.75))
                }
            }
        }
        .foregroundStyle(.white)
        .contentShape(outline)
    }
}

public struct GlassButtonStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private let finish: GlassFinish
    private let icon: Bool

    public init(_ finish: GlassFinish = .smoke, icon: Bool = false) {
        self.finish = finish
        self.icon = icon
    }

    public func makeBody(configuration: Configuration) -> some View {
        SinkingPress(pressed: configuration.isPressed) {
            configuration.label
                .font(.body.weight(.semibold))
                .padding(.horizontal, icon ? 0 : 22)
                .frame(minWidth: 52, minHeight: 52)
                .modifier(Surface(finish: finish, radius: 999, frost: false, shape: icon ? .lens : .flat))
        }
    }
}

/// The web press: sink a few percent and ease back without bouncing. A quick
/// tap still finishes sinking before it rises, so it reads as one motion.
private struct SinkingPress<Label: View>: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var sunk = false
    @State private var since = ContinuousClock.now
    let pressed: Bool
    @ViewBuilder let label: Label

    var body: some View {
        label
            .scaleEffect(sunk && !reduceMotion ? 0.965 : 1)
            .animation(reduceMotion ? nil : .spring(response: 0.42, dampingFraction: 0.9), value: sunk)
            .task(id: pressed) {
                if pressed {
                    since = .now
                    sunk = true
                } else if sunk {
                    let left = Duration.milliseconds(160) - (ContinuousClock.now - since)
                    if left > .zero { try? await Task.sleep(for: left) }
                    if !Task.isCancelled { sunk = false }
                }
            }
    }
}

public struct GlassCard<Content: View>: View {
    private let finish: GlassFinish
    private let frost: Bool
    private let content: Content

    public init(_ finish: GlassFinish = .smoke, frost: Bool = false,
                @ViewBuilder content: () -> Content) {
        self.finish = finish
        self.frost = frost
        self.content = content()
    }

    public var body: some View {
        content.padding(20).modifier(Surface(finish: finish, radius: 28, frost: frost, shape: .card))
    }
}
