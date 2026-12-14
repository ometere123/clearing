#!/usr/bin/env bash
# Builds the Rust optimizer as a dependency-free wasm32 module for the Worker (C ABI, no wasm-bindgen).
set -euo pipefail
cd "$(dirname "$0")/.."
cargo build -p @clearing-stellar/optimizer --release --target wasm32-unknown-unknown --lib --locked
install -m 0644 target/wasm32-unknown-unknown/release/clearing_optimizer.wasm apps/api/src/solver/clearing_optimizer.wasm
install -m 0644 apps/api/src/solver/clearing_optimizer.wasm packages/optimizer/clearing_optimizer.wasm
sha256sum apps/api/src/solver/clearing_optimizer.wasm | tee apps/api/src/solver/clearing_optimizer.wasm.sha256
(cd packages/optimizer && sha256sum clearing_optimizer.wasm > clearing_optimizer.wasm.sha256)
