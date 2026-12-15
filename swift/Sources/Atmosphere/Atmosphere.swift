import SwiftUI
import Atmospher

@main
struct Atmosphere: App {
    var body: some Scene {
        WindowGroup { Playground() }
    }
}

struct Playground: View {
    @State private var finish = GlassFinish.smoke
    @State private var physical = false
    @State private var sky = 0
    @State private var favorites = Set<Int>()
    @State private var frost = false
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    private let names = ["Daylight", "Sunset", "Twilight"]
    private let washes = [Color.black.opacity(0.12), .orange.opacity(0.36), .indigo.opacity(0.65)]

    private static let clouds: Image = {
        let file = Bundle.module.url(forResource: "clouds", withExtension: "jpg")!
        #if os(macOS)
        return Image(nsImage: NSImage(contentsOf: file)!)
        #else
        return Image(uiImage: UIImage(contentsOfFile: file.path)!)
        #endif
    }()

    var body: some View {
        GeometryReader { proxy in
            GlassScene(optics: physical ? .physical : .signature) {
                ZStack {
                    Color.clear.background {
                        Self.clouds.resizable().scaledToFill()
                            .frame(width: proxy.size.width, height: proxy.size.height).clipped()
                            .overlay(washes[sky])
                            .overlay(LinearGradient(colors: [.black.opacity(0.25), .clear, .black.opacity(0.45)],
                                                    startPoint: .top, endPoint: .bottom))
                    }.accessibilityHidden(true)
                    Text(names[sky])
                        .font(.system(size: min(proxy.size.width * 0.24, proxy.size.height * 0.4), design: .serif).italic())
                        .lineLimit(1).minimumScaleFactor(0.4)
                        .offset(y: -proxy.size.height * 0.075)
                }
            } content: {
                VStack {
                    HStack {
                        Text("Atmospher").font(.title2.bold())
                        Spacer()
                        Menu {
                            Toggle("Physical optics", isOn: $physical)
                            Divider()
                            Picker("Finish", selection: $finish) {
                                ForEach(GlassFinish.allCases, id: \.self) { value in
                                    Text(value.rawValue.capitalized).tag(value)
                                }
                            }
                        } label: { Label(finish.rawValue.capitalized, systemImage: "circle.lefthalf.filled") }
                        .fixedSize().menuStyle(.borderlessButton)
                    }
                    Spacer()
                    HStack(spacing: 12) {
                        Button { step(-1) } label: { Image(systemName: "chevron.left") }
                            .accessibilityLabel("Previous sky").buttonStyle(GlassButtonStyle(finish, icon: true))
                        Button("Next sky") { step(1) }.buttonStyle(GlassButtonStyle(finish))
                        Button {
                            if !favorites.insert(sky).inserted { favorites.remove(sky) }
                        } label: { Image(systemName: favorites.contains(sky) ? "heart.fill" : "heart") }
                        .accessibilityLabel(favorites.contains(sky) ? "Remove favorite" : "Add favorite")
                        .buttonStyle(GlassButtonStyle(.red, icon: true))
                    }
                    Spacer()
                    GlassCard(finish, frost: frost) {
                        Toggle("Card frost", isOn: $frost).toggleStyle(.switch).frame(width: 192)
                    }
                }.padding(24)
            }
            .foregroundStyle(.white)
            .animation(reduceMotion ? nil : .easeInOut(duration: 0.65), value: sky)
        }
        #if os(macOS)
        .frame(minWidth: 420, minHeight: 440)
        #endif
    }

    private func step(_ delta: Int) { sky = (sky + delta + names.count) % names.count }
}
