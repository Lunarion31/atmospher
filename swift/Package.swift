// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Atmospher",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "Atmospher", targets: ["Atmospher"]),
        .executable(name: "Atmosphere", targets: ["Atmosphere"])
    ],
    targets: [
        .target(name: "Atmospher", resources: [.process("Optics.metal")]),
        .executableTarget(name: "Atmosphere", dependencies: ["Atmospher"],
                          resources: [.copy("clouds.jpg")]),
        .testTarget(name: "AtmospherTests", dependencies: ["Atmospher"], resources: [.copy("References")])
    ]
)
