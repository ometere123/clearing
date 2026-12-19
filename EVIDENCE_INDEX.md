# Evidence index

This index points to evidence already present; it does not certify that every artifact remains live. Stellar Testnet only; no independent audit, customer adoption, legal discharge opinion, or real-funds activity is claimed.

| Claim | Evidence to inspect | Status / limit |
|---|---|---|
| Product workflow and judge path | `README.md`, hosted `/demo`, `/lab`, `/proof/latest` | Current live routes should be rechecked before final submission. |
| Public contract, token, network | `deployments/testnet-usdc.json`, `apps/web/public/spec/deployment-testnet.json`, hosted `/v1/config` | Testnet only; verify IDs on public Stellar tooling. |
| Flagship settlement and receipt | `evidence/testnet/varial-extension-e2e.json`, `evidence/testnet/flagship-usdc-receipt.json`, `evidence/testnet/prod-final-flagship-bundle.json` | Historical genuine Testnet evidence; Soroban RPC retention is limited, use the documented Horizon/explorer paths where needed. |
| Independent proof verification | `packages/verifier/`, `packages/stellar/src/bundle.ts`, published CLI instructions in README | Re-run against the bundle and network before relying on a current online status. |
| Benchmark inputs and outputs | `scripts/benchmark.ts`, `benchmarks/results.csv`, `benchmarks/results.json`, `benchmarks/RESULTS.md` | Synthetic seeded data; not customer or competitor-product results. |
| Contract resource observations | `docs/EVIDENCE.md` | Selected measured cases only; not arbitrary-scale capacity. |
| Security test coverage | `docs/SECURITY_MATRIX_STATUS.md`, contract/API/verifier test directories | Automated review only; independent audit pending. |
| Deployment state | `docs/ACCEPTANCE_MATRIX.md`, `deployments/hosting.json`, live `/release`, API `/v1/health` and `/v1/config` | On 2026-12-19 API health was `ok`, indexer lag was 7 ledgers with no gap. The retained historical divergence record was compared with the current projection and latest indexed event; fresh direct contract-state read not performed. |
| Development history and event timing | `PROVENANCE.md`, `git log` | Preserve complete history and distinguish pre-window from scored-window work. |
| Video material | `docs/submission/media/README.md`, `docs/submission/media/`, `scripts/video/` | Existing recording/artwork sources and scripts; footage is dated/historical, not newly captured in this pass. |

For each claim in future promotional material, identify a repository artifact, public chain record, reproducible command, or clearly labeled hypothesis. Do not convert absence of evidence into an implied positive claim.
