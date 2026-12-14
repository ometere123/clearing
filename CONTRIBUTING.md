# Contributing

Clearing is a Stellar **Testnet-only** project. Never commit secrets, seeds or mainnet material.

- Toolchain: Rust 1.97.0 (`rust-toolchain.toml`), Node 22, pnpm. Contract WASM must reproduce the hash in `deployments/testnet.json`.
- Before opening a change: `cargo fmt --all --check`, `cargo clippy --workspace -- -D warnings`, `cargo test --workspace --profile ci --locked`, `pnpm typecheck`, `pnpm test`, `bash scripts/check-no-legacy-db.sh`.
- Money is always `bigint`/decimal strings. No floating point in any financial path.
- D1 is the only application database and is never authoritative for settlement state; only the reconciler, reading chain evidence, may write `CONFIRMED`.
- Report security issues privately; see `SECURITY.md`.
