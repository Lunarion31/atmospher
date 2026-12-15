#!/bin/sh
set -eu
cd "$(dirname "$0")"
swift build --product Atmosphere
bin=$(swift build --show-bin-path)
app="$PWD/.build/Atmosphere.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp "$bin/Atmosphere" "$app/Contents/MacOS/"
ditto "$bin/Atmospher_Atmosphere.bundle" "$app/Contents/Resources/Atmospher_Atmosphere.bundle"
ditto "$bin/Atmospher_Atmospher.bundle" "$app/Contents/Resources/Atmospher_Atmospher.bundle"
cat > "$app/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>dev.atmospher.Atmosphere</string>
<key>CFBundleExecutable</key><string>Atmosphere</string>
<key>CFBundleName</key><string>Atmosphere</string>
<key>CFBundlePackageType</key><string>APPL</string>
</dict></plist>
PLIST
codesign --force --sign - "$app"
if [ "${1:-}" != "--build-only" ]; then open "$app"; fi
