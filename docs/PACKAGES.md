# Public package structure

> **Naming (final):** all public packages live under the `@clearing-stellar` npm organization (owned by the project owner): `@clearing-stellar/schema`, `verifier`, `optimizer`, `soroban` (the Stellar/Soroban integration; directory `packages/stellar`), `sdk`, `cli` and `baselines`. The CLI executable is `clearing`.
>
> **Current release (2026-12-14): `0.1.0-testnet.1`**, published by `release.yml` with npm Trusted Publishing and provenance (`testnet` tag), containing the proof-verification hardening and the reproducible optimizer WASM `43971620…9630`; `latest` still points at `0.1.0-testnet.0`. Details of the first release follow.
>
> **First publication status (2026-12-14): published.** All seven `0.1.0-testnet.0` versions are live under the `testnet` dist-tag (npm also set `latest` to the same prerelease because it was the first version). The first publish loop appeared to leave versions "staged" (`409 Cannot publish over previously staged version` on retry) but they became visible within minutes; the registry run is recorded in `docs/EXTERNAL_ACCEPTANCE.md`.

**Status: published (experimental, Testnet).** Install: `npm install @clearing-stellar/sdk@testnet`.

## Decision: seven packages (baselines is independently publishable)

| Package | Why it is separate | Browser | CJS+ESM |
|---|---|---|---|
| `@clearing-stellar/schema` | Canonical snapshot/result types, exact-integer money, commitment hashing. Needed by everything | yes | yes |
| `@clearing-stellar/verifier` | Independent certificate/feasibility verifier. Must be installable **without** the solver, so a verifier shares no code with the optimizer | yes | yes |
| `@clearing-stellar/optimizer` | Rust optimizer as WASM (~450 KB) with a typed loader; heavy binary kept out of the verifier | main entry yes (pass bytes); `/node` entry Node only | yes |
| `@clearing-stellar/soroban` | Plan building, authorization preimages/checks, proof bundle v2 verification; pulls `@stellar/stellar-sdk` | untested | yes |
| `@clearing-stellar/sdk` | Convenience facade: API client, local solver, verifier, strict invoice CSV parser (quoted fields and UTC due dates) | Node (uses `fs` for `loadSolver(path)`) | yes |
| `@clearing-stellar/cli` | `clearing` binary (ESM) | no | ESM only |

Seven packages are published. `@clearing-stellar/baselines` (exact comparators and baseline strategies) is publishable because it depends only on `schema` and `verifier`; the benchmark *scripts* and datasets stay in the repository. The native Rust optimizer is distributed as source (`cargo build -p clearing-optimizer`, a Cargo crate name that must never carry the npm scope) and as the WASM binary inside `@clearing-stellar/optimizer`.

Namespace: the npm organization `clearing-stellar` is owned by the project owner. Rust crate names (`clearing-optimizer`) and npm names (`@clearing-stellar/optimizer`) are independent namespaces.

Versioning: `0.1.0-testnet.N`, dist-tag `testnet` (never `latest`). Every package README states: experimental, Stellar Testnet only, not audited.

## What was verified before publication (tarball rehearsal)

The original tarball rehearsal installed the archives into a scratch project (npm `overrides` resolve each `@clearing/*` dependency to its tarball, since the registry has none of them) and ran the live `external-acceptance/acceptance.mjs` flow. It checked solve, certificate verification, tamper rejection, Frontier, receipt and transaction reads from the public API, and `clearing verify-bundle --online` returning `EXECUTION_VERIFIED`. See `docs/EXTERNAL_ACCEPTANCE.md` for the transcript and limits.

The release gate now runs `external-acceptance/package-smoke.mjs` offline after installing the archives. It checks the bundled solver, independent certificate verifier, tamper rejection, CLI demo and offline proof-bundle verification. The separate `external-acceptance/acceptance.mjs` exercises deployed APIs and Testnet RPC and must be run with external connectivity; a live-service outage does not invalidate the package-only smoke result.

## Release automation

`.github/workflows/release.yml` (manual dispatch) rebuilds the WASM from the revision, runs typecheck/tests/docs gates, packs all seven packages, validates every archive (`scripts/validate-archives.mjs`: manifests, entry files, bin shebang, WASM hash, no `workspace:` ranges, no secrets) and smoke-installs them (`scripts/smoke-install.mjs`, versions derived from the manifests). The `publish` job runs only on request, behind the `npm-release` environment, with `--provenance` through npm Trusted Publishing (OIDC) only, with no token fallback (configured by the owner for all seven packages; the 0.1.0-testnet.0 packages were published from a local session and carry **no provenance**). Tokens are never written to the repository.
