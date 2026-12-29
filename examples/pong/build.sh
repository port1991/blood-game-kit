#!/bin/sh
# Build the Pong example to WebAssembly and copy the browser host next to it.
set -eu
cd "$(dirname "$0")"
blood build pong.root -o pong.wasm --release --cdylib --target wasm32-unknown-unknown
cp ../../host/blood-game-host.js web/blood-game-host.js
cp pong.wasm web/pong.wasm
echo "built web/pong.wasm - serve examples/pong/web and open index.html"
