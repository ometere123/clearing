# Clearing

**Companies owe each other in circles. Clearing finds the payments that cancel out, discharges as much as each party's own limits allow, and moves only the cash that is left — in one atomic Soroban transaction that every affected party signs.**

Built for Stellar Hacks: Full Orbit. **Stellar Testnet only. Not audited. No real funds.** Disclosure of prior planning, timing and AI assistance: [`PROVENANCE.md`](PROVENANCE.md).

## What is real today (and how to check it)
| Claim | Evidence |
|---|---|
| Exact optimizer (integer min-cost circulation, lexicographic priority-weighted discharge → total amount discharged → least cash moved) with a checkable optimality certificate | `crates/optimizer`; 3000-seed differential test against a brute-force oracle; 12 reference fixtures |
| An independently written TypeScript verifier rejects any tampered certificate | `packages/verifier` (mutation tests on every field; 1000 seeded networks) |
| Soroban contract enforces feasibility itself: signer-authorised, exact plan, per-party spend cap / reserve / minimum receipt, replay and stale-version protection | `contracts/clearing` (34 tests incl. cumulative budgets and scoped delegation; invariants I01–I40 mapped in [`docs/SECURITY_MATRIX_STATUS.md`](docs/SECURITY_MATRIX_STATUS.md)) |
| A real settlement on **public Stellar Testnet** with three distinct participant signatures: 310 discharged, 10 cash moved | [`deployments/testnet.json`](deployments/testnet.json), [`evidence/testnet`](evidence/testnet), tx `0743cdd7…52c0` at ledger 6236355 — re-check it yourself on `/proof/latest` or with the Soroban RPC |
| Cloudflare Worker + **D1** API where D1 can never declare a settlement confirmed — only chain evidence read by the reconciler can | `apps/api`, `packages/db` (51 API tests incl. forged-evidence, receipt-binding, tenant-isolation, last-owner and relayer-sequence concurrency, D1 wipe-and-rebuild) |
| Fair baselines (incl. a cash-cap-only, priority-blind one), same constraints, honest ties | [`benchmarks/RESULTS.md`](benchmarks/RESULTS.md) (generated; synthetic data only) |
| 19 Testnet evidence scenarios (replay, tamper, stale, revoked policy, budgets, delegation, smart-account participant, **real Circle Testnet USDC**, 3/6/12-party resource rings) | [`docs/EVIDENCE.md`](docs/EVIDENCE.md), `evidence/testnet/` |
| Downloadable settlement proof bundle that anyone can verify offline without trusting our servers | `clearing verify-bundle`, `packages/stellar/src/bundle.ts`, settlement page |
| Independent browser-side verification of the authorization (network, contract, token, nonce, expiry, nested transfers) before any wallet signature, with malicious-backend tests | `apps/web/lib/trust.ts`, `packages/stellar/src/authcheck.ts` |

The settlement asset in the Testnet run is **CLRUSD, a disposable test asset** issued by a throwaway key. It has no value.

## What is *not* done (read before trusting anything)
- Full status per requirement, with limits: [`docs/ACCEPTANCE_MATRIX.md`](docs/ACCEPTANCE_MATRIX.md). Hosting state: `deployments/hosting.json` (Worker on Cloudflare with D1, frontend on Vercel, both built from `main`).
- Ledger-entry archival/restoration is **not demonstrated** (the Soroban test environment cannot expire TTLs). Wallet compatibility: **Varial (formerly Freighter)** only; see the wallet page for what was and was not tested. Contract-account (C…) addresses and delegation grant/revoke have no web UI yet.
- **No market validation and no customer evidence exist.** The interview instrument is in `docs/market`; no interviews have been conducted. Benchmarks are synthetic and no competitor software was executed (`docs/COMPETITIVE_MATRIX.md` states what is and is not verified).
- Optimality is guaranteed only with ≤ 8 indivisible obligations; otherwise results are labelled `FEASIBLE_ONLY`/`UNKNOWN` and are never executable. The solver rejects totals above 2^100.
- Not audited. Testnet only.
- CI is defined in `.github/workflows/ci.yml`; its status on the final commit is whatever GitHub shows, not something this README asserts.

## Run it
Requirements: Node 22, pnpm 10, Rust (stable) with `wasm32-unknown-unknown`, `wasm32v1-none`, and `stellar-cli` 30.0.1 for contract builds.

```bash
pnpm install
cargo build --release -p @clearing-stellar/optimizer       # native solver used by tests/benchmarks
bash scripts/build-solver-wasm.sh                 # WASM solver for the Worker/browser/CLI
cp .env.example .env.local        # no secrets needed for the demo

pnpm -r test && cargo test --workspace --profile ci  # full test suite
pnpm exec tsx scripts/benchmark.ts                # regenerate benchmarks/
pnpm --filter @clearing/web build && pnpm --filter @clearing/web start   # UI on :3000 (no-wallet demo and Judge Lab work offline)

# API with a local D1 database
cd apps/api && npx wrangler d1 migrations apply DB --local && npx wrangler dev --test-scheduled
```

End-to-end scripts (throwaway keypairs only, funded by Friendbot):
```bash
pnpm exec tsx scripts/integration.ts              # local Stellar Quickstart (docker run stellar/quickstart --local)
NETWORK=testnet pnpm exec tsx scripts/integration.ts
pnpm exec tsx scripts/e2e-api.ts                  # Worker + D1 + real Soroban client (localnet or NETWORK=testnet)
node apps/web/qa/qa.cjs                           # browser layout/console checks at 4 widths (needs `next start -p 3100`)
```

CLI: `pnpm --filter @clearing-stellar/cli clearing demo` verifies all 12 reference fixtures; `solve`, `verify-certificate`, `verify-receipt`, `inspect-xdr`, `import-csv` are also available.

## Architecture
```
Browser (Next.js, WASM solver + TS verifier)  ──/v1──▶  Cloudflare Worker (Hono)
                                                          │  D1: proposals, approvals (AES-GCM), idempotency, audit, projections
                                                          │  Durable Object: single-flight execute lock
                                                          │  Cron: event indexer + reconciler (only path to CONFIRMED)
                                                          ▼
                                       Soroban RPC ◀── Clearing contract (authoritative) + one Stellar Asset Contract
```
Soroban is authoritative; D1 is a cache and workflow store. Details: [`docs/spec/`](docs/spec/) and [`docs/adr/0001-cloudflare-d1.md`](docs/adr/0001-cloudflare-d1.md).

## Repository map
`crates/optimizer` solver · `crates/reference` brute-force oracle · `contracts/clearing` Soroban contract · `packages/{schema,verifier,stellar,db,sdk,cli,baselines,fixtures}` · `apps/api` Worker · `apps/web` UI · `scripts/` integration, e2e, benchmark, guards · `evidence/` raw run logs · `benchmarks/` generated results.

## License
MIT (original code; see `LICENSE` and `THIRD_PARTY_NOTICES.md` for dependencies). See [`docs/ACKNOWLEDGEMENTS.md`](docs/ACKNOWLEDGEMENTS.md).

## Documentation portals

Product documentation lives at `/docs` and the developer reference at `/developers` (both served by `apps/web`, content in `apps/web/content`). The API, contract, SDK and CLI references are **generated** from the Worker's route registry and zod schemas, the Soroban contract spec, TypeScript exports and CLI usage: `pnpm docs:gen -- --capture` regenerates them (the `--capture` flag re-records example responses from the real Worker); `pnpm docs:check` runs the documentation gates (links, OpenAPI 3.1 validity, endpoint/SDK/contract/CLI coverage). The OpenAPI document is served at `/spec/openapi.json`.
