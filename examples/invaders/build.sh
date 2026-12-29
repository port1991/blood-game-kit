#!/bin/sh
# Build the Space Invaders example to WebAssembly and copy the browser host next to it.
set -eu
cd "$(dirname "$0")"
blood build invaders.root -o invaders.wasm --release --cdylib --target wasm32-unknown-unknown
cp ../../host/blood-game-host.js web/blood-game-host.js
cp invaders.wasm web/invaders.wasm
echo "built web/invaders.wasm - serve examples/invaders/web and open index.html"
