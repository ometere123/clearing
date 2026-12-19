# Evidence index

This index points to evidence already present; it does not certify that every artifact remains live. Stellar Testnet only; no independent audit, customer adoption, legal discharge opinion, or real-funds activity is claimed.

| Claim | Evidence to inspect | Status / limit |
|---|---|---|
| Product workflow and judge path | `README.md`, hosted `/demo`, `/lab`, `/proof/latest` | Current live routes should be rechecked before final submission. |
| Public contract, token, network | `deployments/testnet-usdc.json`, `apps/web/public/spec/deployment-testnet.json`, hosted `/v1/config` | Testnet only; verify IDs on public Stellar tooling. |
| Flagship settlement and receipt | `evidence/testnet/varial-extension-e2e.json`, `evidence/testnet/flagship-usdc-receipt.json`, `evidence/testnet/prod-final-flagship-bundle.json` | Historical genuine Testnet evidence; Soroban RPC retention is limited, use the documented Horizon/explorer paths where needed. |
| Independent Horizon confirmation of the recorded flagship and replacement settlement | `evidence/testnet/horizon-lookup-2026-12-19.json` | Read-only Horizon lookups confirm both historical transactions succeeded on Testnet. Created Dec 14/15, 2026; separate new disposable integration activity is listed below. |
| Fresh end-to-end settlement on disposable Testnet accounts | `evidence/testnet/integration-1797718704433.json`, `evidence/testnet/integration-run-2026-12-19.log`, Horizon transaction `cfa0758e…618ea` | New disposable contract and test asset; 3 participant approvals; missing-approval simulation rejected; exact post-state checked; replay rejected. Horizon confirms success at ledger 6339009. Testnet only; not the hosted USDC flagship or customer activity. |
| Local full-gate result and Quickstart environment block | `evidence/local-verification/5778a27f1eda-full.json`, `evidence/local-verification/localnet-quickstart-storage-2026-12-19.txt` | 19/20 local gate steps passed; the only failure is the Quickstart image exceeding managed Cloud storage. No localnet pass is claimed. |
| External live API/CLI acceptance | `evidence/external-acceptance/2026-12-19-live-services-local-tarballs.txt` | Seven read-only checks passed against live API and Testnet RPC using locally packed archives; not a new npm registry install. |
| Independent proof verification | `packages/verifier/`, `packages/stellar/src/bundle.ts`, published CLI instructions in README | Re-run against the bundle and network before relying on a current online status. |
| Benchmark inputs and outputs | `scripts/benchmark.ts`, `benchmarks/results.csv`, `benchmarks/results.json`, `benchmarks/RESULTS.md` | Synthetic seeded data; not customer or competitor-product results. |
| Independent public Mainnet payment sample | `scripts/mainnet-day-comparison.ts`, `benchmarks/mainnet-day-comparison.json`, `MATHEMATICAL_VALIDATION.md` | SetOff-published dataset, pinned by SHA-256; hypothetical batch-netting of observed payments, not invoices. |
| Independent academic settlement research | `MATHEMATICAL_VALIDATION.md` | DNB/Payments Canada study using LVTS 2018 payments; reported simulations are literature evidence only, not rerun here because the row-level dataset and simulation package were not found. |
| Contract resource observations | `docs/EVIDENCE.md` | Selected measured cases only; not arbitrary-scale capacity. |
| Security test coverage | `docs/SECURITY_MATRIX_STATUS.md`, contract/API/verifier test directories | Automated review only; independent audit pending. |
| Deployment state | `docs/ACCEPTANCE_MATRIX.md`, `deployments/hosting.json`, live `/release`, API `/v1/health` and `/v1/config` | On 2026-12-19 API health was `ok`, indexer lag was 7 ledgers with no gap. The retained historical divergence record was compared with the current projection and latest indexed event; fresh direct contract-state read not performed. |
| Development history and event timing | `docs/submission/ORIGINALITY_AND_TIMELINE.md`, `git log` | Preserve complete history and distinguish pre-window from scored-window work. |
| Fresh product and chain footage | `evidence/video/2026-12-19/README.md`, `SHA256SUMS`, `scripts/video/record/record.mjs`, `scripts/video/record/testnet-settlement.mjs` | 1080p30 /demo, certificate tamper rejection, proof receipt, two historical transaction pages and one freshly confirmed disposable Testnet integration settlement. |
| Narrated promotional video and captions | `docs/submission/media/README.md`, `docs/submission/media/clearing-demo.mp4`, `docs/submission/media/clearing-demo.srt`, vertical export | Existing founder-style narration and social cut; produced before the new route footage. See its own README for evidence scope. |

For each claim in future promotional material, identify a repository artifact, public chain record, reproducible command, or clearly labeled hypothesis. Do not convert absence of evidence into an implied positive claim.
