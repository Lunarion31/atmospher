#!/bin/sh
# Assemble the public site into ./public (no Swift, tests or notes).
set -eu
cd "$(dirname "$0")/.."
version=$(node -p "require('./package.json').version")
rm -rf public
mkdir -p public/dist
cp -R index.html site src examples public/
cp dist/atmospher-"$version"* public/dist/
rm public/examples/engine-port.html public/examples/painted-caustics.html
find public -name .DS_Store -delete
