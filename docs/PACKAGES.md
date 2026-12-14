# Public package structure

> **Naming update (2026-12-14):** the `@clearing` npm scope is not controlled by the project owner, so the packages were renamed to unscoped names (`clearing-schema`, `clearing-verifier`, `clearing-optimizer`, `clearing-stellar`, `clearing-sdk`, `clearing-cli`; all free on the registry). Older references to `@clearing/*` below mean these names. **First publish attempt failed with 403**: the supplied automation token authenticates (`npm whoami`) but is not permitted to create new packages. It needs "Read and write" access to *all packages* (or Trusted Publishing).

**Status: prepared, NOT published.** No package exists on the npm registry (`npm view` returns 404 for all names below, checked 2026-12-14). Publishing is blocked on an npm credential: none exists in the build environment, and the session's credential mechanism refuses the registry host (public registries bypass the credential proxy). No npm badge, link or install command appears in the product or docs for this reason.

## Decision: six packages, not seven

| Package | Why it is separate | Browser | CJS+ESM |
|---|---|---|---|
| `clearing-schema` | Canonical snapshot/result types, exact-integer money, commitment hashing. Needed by everything | yes | yes |
| `clearing-verifier` | Independent certificate/feasibility verifier. Must be installable **without** the solver, so a verifier shares no code with the optimizer | yes | yes |
| `clearing-optimizer` | Rust optimizer as WASM (~450 KB) with a typed loader; heavy binary kept out of the verifier | main entry yes (pass bytes); `/node` entry Node only | yes |
| `clearing-stellar` | Plan building, authorization preimages/checks, proof bundle v2 verification; pulls `@stellar/stellar-sdk` | untested | yes |
| `clearing-sdk` | Convenience facade: API client, local solver, verifier, CSV import | Node (uses `fs` for `loadSolver(path)`) | yes |
| `clearing-cli` | `clearing` binary (ESM) | no | ESM only |

The original plan listed separate benchmark and "native optimizer" packages. They are **not** published: `@clearing/baselines` is benchmark tooling tied to this repository's scripts (it stays private), and the native Rust optimizer is distributed as source (`cargo build -p clearing-optimizer`) and as the WASM binary above. Publishing them would add maintenance surface without helping an integrator.

Namespace: the `@clearing` scope's availability could not be determined without credentials (404 on public lookup does not distinguish "free" from "owned by someone else"). The owner must confirm they control the scope or choose another; names are changed in each `package.json` and in `docs`.

Versioning: `0.1.0-testnet.N`, dist-tag `testnet` (never `latest`). Every package README states: experimental, Stellar Testnet only, not audited.

## What was verified before publication (tarball rehearsal)

`pnpm pack` produces each tarball (`workspace:*` is rewritten to the exact prerelease version). A scratch project outside the repository installed the tarballs (npm `overrides` mapping each `@clearing/*` dependency to its tarball, since the registry has none of them) and ran `external-acceptance/acceptance.mjs`: solve, certificate verification, tamper rejection, Frontier, receipt and transaction reads from the live API, and `clearing verify-bundle --online` returning `EXECUTION_VERIFIED`. See `docs/EXTERNAL_ACCEPTANCE.md` for the transcript and what it does not prove.

## Release automation

`.github/workflows/release.yml` (manual dispatch) builds, packs, runs the install smoke test and, only when the `publish` input is true, runs `npm publish --provenance --tag testnet` using npm Trusted Publishing (OIDC) or, if not configured, a repository secret `NPM_TOKEN`. The token is never written to the repository or logs.
