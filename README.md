# Clearing

**Companies owe each other in circles. Clearing finds the payments that cancel out, discharges as much as each party's own limits allow, and moves only the cash that is left — in one atomic Soroban transaction that every affected party signs.**

Built for Stellar Hacks: Full Orbit. **Stellar Testnet only. Not audited. No real funds.** Disclosure of prior planning, timing and AI assistance: [`PROVENANCE.md`](PROVENANCE.md).

## What is real today (and how to check it)
| Claim | Evidence |
|---|---|
| Exact optimizer (integer min-cost circulation, lexicographic weighted-discharge → count → cash) with a checkable optimality certificate | `crates/optimizer`; 3000-seed differential test against a brute-force oracle; 12 reference fixtures |
| An independently written TypeScript verifier rejects any tampered certificate | `packages/verifier` (mutation tests on every field; 1000 seeded networks) |
| Soroban contract enforces feasibility itself: signer-authorised, exact plan, per-party spend cap / reserve / minimum receipt, replay and stale-version protection | `contracts/clearing` (30 tests, invariants I01–I40 mapped in [`docs/SECURITY_MATRIX_STATUS.md`](docs/SECURITY_MATRIX_STATUS.md)) |
| A real settlement on **public Stellar Testnet** with three distinct participant signatures: 310 discharged, 10 cash moved | [`deployments/testnet.json`](deployments/testnet.json), [`evidence/testnet`](evidence/testnet), tx `0743cdd7…52c0` at ledger 6236355 — re-check it yourself on `/proof/latest` or with the Soroban RPC |
| Cloudflare Worker + **D1** API where D1 can never declare a settlement confirmed — only chain evidence read by the reconciler can | `apps/api`, `packages/db` (36 tests incl. forged-evidence, tenant-isolation, concurrency) |
| Fair baselines, same constraints, honest ties | [`benchmarks/RESULTS.md`](benchmarks/RESULTS.md) (generated; synthetic data only) |

The settlement asset in the Testnet run is **CLRUSD, a disposable test asset** issued by a throwaway key. It has no value.

## What is *not* done (read before trusting anything)
- Hosting is partial (`deployments/hosting.json`): the D1 database is created and migrated and the Next.js frontend is on Vercel (behind Vercel login), but the **API Worker is not deployed** (no Cloudflare API token was available), so wallet flows are local-only. Everything else runs locally (Wrangler/Next) or against public Testnet.
- Matrix items I27 (archive/restore), I29 (delegated / smart-account auth), I51 (wipe-and-rebuild), I52 (bulk import) are **not implemented**; several others are partial. See the status file.
- No market validation and no customer evidence exist. Benchmarks are synthetic. No competitor software was executed.
- Optimality is guaranteed only with ≤ 8 indivisible obligations; otherwise results are labelled `FEASIBLE_ONLY`/`UNKNOWN`.
- CI is defined in `.github/workflows/ci.yml`; its status on the final commit is whatever GitHub shows, not something this README asserts.

## Run it
Requirements: Node 22, pnpm 10, Rust (stable) with `wasm32-unknown-unknown`, `wasm32v1-none`, and `stellar-cli` 30.0.1 for contract builds.

```bash
pnpm install
cargo build --release -p clearing-optimizer       # native solver used by tests/benchmarks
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

CLI: `pnpm --filter @clearing/cli clearing demo` verifies all 12 reference fixtures; `solve`, `verify-certificate`, `verify-receipt`, `inspect-xdr`, `import-csv` are also available.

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
Apache-2.0. See [`docs/ACKNOWLEDGEMENTS.md`](docs/ACKNOWLEDGEMENTS.md).
