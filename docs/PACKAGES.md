# Public package structure

> **Naming (final):** all public packages live under the `@clearing-stellar` npm organization (owned by the project owner): `@clearing-stellar/schema`, `verifier`, `optimizer`, `soroban` (the Stellar/Soroban integration; directory `packages/stellar`), `sdk`, `cli` and `baselines`. The CLI executable is `clearing`.
>
> **Publication status (2026-12-14):** all seven versions `0.1.0-testnet.0` were submitted with the owner's token and are **staged**, not live: the registry answers `409 Cannot publish over previously staged version`, `npm view` still shows only the placeholder `0.0.0-stage`, and installs of `@testnet` fail. The owner must approve the staged versions on npmjs.com. Until then there is no registry verification and no install command is advertised.

**Status: prepared, NOT published.** No package exists on the npm registry (`npm view` returns 404 for all names below, checked 2026-12-14). Publishing is blocked on an npm credential: none exists in the build environment, and the session's credential mechanism refuses the registry host (public registries bypass the credential proxy). No npm badge, link or install command appears in the product or docs for this reason.

## Decision: seven packages (baselines is independently publishable)

| Package | Why it is separate | Browser | CJS+ESM |
|---|---|---|---|
| `@clearing-stellar/schema` | Canonical snapshot/result types, exact-integer money, commitment hashing. Needed by everything | yes | yes |
| `@clearing-stellar/verifier` | Independent certificate/feasibility verifier. Must be installable **without** the solver, so a verifier shares no code with the optimizer | yes | yes |
| `@clearing-stellar/optimizer` | Rust optimizer as WASM (~450 KB) with a typed loader; heavy binary kept out of the verifier | main entry yes (pass bytes); `/node` entry Node only | yes |
| `@clearing-stellar/soroban` | Plan building, authorization preimages/checks, proof bundle v2 verification; pulls `@stellar/stellar-sdk` | untested | yes |
| `@clearing-stellar/sdk` | Convenience facade: API client, local solver, verifier, CSV import | Node (uses `fs` for `loadSolver(path)`) | yes |
| `@clearing-stellar/cli` | `clearing` binary (ESM) | no | ESM only |

The original plan listed separate benchmark and "native optimizer" packages. They are **not** published: `@clearing-stellar/baselines` is benchmark tooling tied to this repository's scripts (it stays private), and the native Rust optimizer is distributed as source (`cargo build -p @clearing-stellar/optimizer`) and as the WASM binary above. Publishing them would add maintenance surface without helping an integrator.

Namespace: the `@clearing` scope's availability could not be determined without credentials (404 on public lookup does not distinguish "free" from "owned by someone else"). The owner must confirm they control the scope or choose another; names are changed in each `package.json` and in `docs`.

Versioning: `0.1.0-testnet.N`, dist-tag `testnet` (never `latest`). Every package README states: experimental, Stellar Testnet only, not audited.

## What was verified before publication (tarball rehearsal)

`pnpm pack` produces each tarball (`workspace:*` is rewritten to the exact prerelease version). A scratch project outside the repository installed the tarballs (npm `overrides` mapping each `@clearing/*` dependency to its tarball, since the registry has none of them) and ran `external-acceptance/acceptance.mjs`: solve, certificate verification, tamper rejection, Frontier, receipt and transaction reads from the live API, and `clearing verify-bundle --online` returning `EXECUTION_VERIFIED`. See `docs/EXTERNAL_ACCEPTANCE.md` for the transcript and what it does not prove.

## Release automation

`.github/workflows/release.yml` (manual dispatch) builds, packs, runs the install smoke test and, only when the `publish` input is true, runs `npm publish --provenance --tag testnet` using npm Trusted Publishing (OIDC) or, if not configured, a repository secret `NPM_TOKEN`. The token is never written to the repository or logs.
