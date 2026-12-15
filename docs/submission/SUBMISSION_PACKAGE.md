# Clearing — submission package (Stellar Hacks: Full Orbit)

**Nothing has been submitted to DoraHacks.** Submission needs the owner's explicit authorization and the owner's check of the official form. Everything below describes the final production release: frontend `888f589`, Workers `9bea07c`, packages `0.1.0-testnet.1`, Circle Testnet USDC, Varial wallet.

## Title and one-liner
**Clearing** — constraint-aware multilateral obligation clearing on Stellar. Parties that owe each other in circles discharge as much debt as every party's own limits allow, and the remaining cash settles in one atomic Soroban transaction that every affected party signs.

## The problem
Businesses owe each other across webs of invoices but each can only spend a limited amount of cash. Paying invoice by invoice ties up liquidity that circular and chained debts would cancel. Ordinary netting assumes everybody accepts full netting and ignores individual spend caps, protected reserves and receipt floors; when a limit binds, it either fails or is silently overridden.

## What makes Clearing different
The defining advantage is **constraint-aware multilateral discharge**, not ordinary circular debt cancellation. When every limit is slack, a plain multilateral net moves the same cash as Clearing (a tie in 400 of 400 benchmark instances, `benchmarks/RESULTS.md`). Clearing wins where limits bind: it finds the best *feasible* discharge under each party's spend cap, reserve and receipt floor, attaches a certificate that a separately written verifier checks, gives a checkable witness when nothing feasible exists, and settles atomically only after each affected party signed the exact plan.

## Verified flagship
Alder owes Birch 100, Birch owes Cypress 80, Cypress owes Alder 60 (total 240). Alder will spend at most 20 net; Birch and Cypress each insist on receiving at least 10.
Result: **210 discharged, 20 cash moved, 30 stays outstanding**; balance deltas A −20, B +10, C +10.
- Circle-issued Testnet USDC, genuine Varial extension (hosted app): settlement tx `bab30992ae4af68edec3a3af05cd08f0f5c1b7b843911e365dbd5576259a7ce5`, ledger 6249781 (`evidence/testnet/varial-extension-e2e.json`).
- Test-signer flagship tx `77cccf8d…3b13` (test infrastructure, not the wallet claim).
- Reference scenarios S17 (CLRUSD) and U02 (USDC) in `docs/EVIDENCE.md` with every transaction hash.

## Independent authorization
Each party with a non-zero position signs its own Soroban authorization entry for the exact plan hash. The browser re-derives the plan and checks the entries before any wallet prompt; the contract re-checks every limit on-chain. Wrong-key, non-participant, expired, superseded and replayed authorizations are refused (`apps/api/test/api.test.ts`, `apps/api/test/hardening.test.ts`, contract tests). The relayer is a disposable fee payer with no authority over funds.

## Architecture
| Layer | What | Where |
|---|---|---|
| Optimizer | Exact integer min-cost circulation in Rust, native and WASM | `crates/`, `packages/optimizer` |
| Verifier | Independent TypeScript certificate checker | `packages/verifier` |
| Contract | Soroban `clearing` v2 (28 functions) | `contracts/` |
| Backend | Cloudflare Worker + D1 (index/cache; Soroban is authoritative) | `apps/api` |
| Frontend | Next.js on Vercel; solver runs in a browser Web Worker | `apps/web` |
| Packages | Seven `@clearing-stellar/*` npm packages | `packages/` |

D1 never declares a settlement confirmed; confirmation comes from the chain, and the proof-bundle verifier re-checks it against Testnet RPC.

## Math model (integers only, no floating point)
Parties i have balance b_i, reserve r_i, spend cap m_i, receipt floor f_i. Obligations e=(d→c) have amount a_e, optional priority weight w_e and divisibility. Choose discharge x_e ∈ [0, a_e] (integral, or all-or-nothing when indivisible) to optimise **lexicographically**: (1) maximise priority-weighted discharge W, (2) maximise total discharged D, (3) minimise cash moved. Cash moved is the sum of positive net positions after discharge; a party's net outflow must respect m_i and the reserve, and its net inflow must be ≥ f_i or zero. The solver is an exact min-cost circulation with integral flows; the certificate carries the discharge vector and the objective values (or an infeasibility witness), and the verifier recomputes feasibility and the claimed objective independently; exact field definitions are in `docs/spec/CERTIFICATE_FORMAT.md`. Optimality is only claimed up to 8 indivisible obligations per snapshot; beyond that results are labelled FEASIBLE_ONLY/UNKNOWN. Specification: `docs/spec/02_OPTIMIZER_AND_CERTIFICATES.md`, `docs/spec/CERTIFICATE_FORMAT.md`.

## Soroban evidence and addresses (Testnet only)
| Item | Value |
|---|---|
| Primary USDC clearing contract | `CBYTDWS4P7RJR73UTXCF23FZ5HESZIQ7HG655Z3RWJZ2ODQABTQGBTSW` |
| Circle Testnet USDC SAC | `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA` (issuer `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`) |
| CLRUSD sandbox contract | `CAVLOS45PYAXMLD4ACFPEQEF47QL5XL3E5BO2JVZZGLUXSMH4SKMGMMA` |
| Evidence deployments (trust anchors) | `CB5IL6I2…MWJ3R` (USDC), `CAAW5J4D…XAGLB` (CLRUSD) |
| Contract WASM sha256 (all v2 deployments) | `1f2f963a…6569b` |
| Optimizer WASM sha256 (repo, reproducible) | `439716207d7a4cf6f217c8d540137e8515ffde30d4c8ed9f6982d45de2739630` |
| Hosted API (primary / sandbox) | `clearing-api.delealufejoel.workers.dev` / `clearing-api-sandbox.delealufejoel.workers.dev` |

## Repository, documentation, packages
- Repository (public, default branch `main`): https://github.com/ometere123/clearing — scan record `docs/PUBLIC_RELEASE_SCAN.md`.
- Documentation and developer portal: `/docs` and `/developers` in the frontend (source `apps/web/content`).
- Packages: `@clearing-stellar/{schema,verifier,optimizer,soroban,sdk,cli,baselines}`; `0.1.0-testnet.1` published with npm provenance (`docs/PACKAGES.md`).

## Benchmarks
800 seeded synthetic instances against five constraint-fair baselines (`benchmarks/RESULTS.md`); 3000-seed differential test against a brute-force oracle; 12-party atomic settlement measured at 32.1 M Soroban instructions (`docs/PERFORMANCE.md`). Synthetic data; no competitor software was run; no capital-saved claim.

## Security limits (state these)
Testnet only; not independently audited; no production-grade security claim; wallet support is Varial only (Albedo, xBull, LOBSTR not supported); optimality bounded as above; archival/restoration (I27) partially mitigated (measured TTLs ≈ 59.5 days, no restore flow demonstrated); bulk import chunking assessed and intentionally not implemented; no customer interviews conducted. Full list: `docs/SECURITY_MATRIX_STATUS.md`, `docs/ACCEPTANCE_MATRIX.md`.

## Reproducibility
```
git clone https://github.com/ometere123/clearing && cd clearing && pnpm install --frozen-lockfile
bash scripts/verify-local.sh full        # build, tests, guards, evidence record under evidence/local-verification/
pnpm exec tsx scripts/beta-scenarios.ts  # flagship + beta exercise results
npx @clearing-stellar/cli@0.1.0-testnet.1 verify-bundle evidence/testnet/prod-final-flagship-bundle.json --online
bash scripts/build-solver-wasm.sh        # rebuilt WASM must equal 43971620…9630 (path-independent)
```
CI: GitHub Actions `ci` (actionlint, rust, contract, ts, guards, browser, localnet); manual `runtimes` (Node 20/22/24 × Linux/Windows) and `release`.

## DoraHacks field responses (draft text)
- **Short description (≤ 200 chars):** Constraint-aware multilateral clearing on Stellar: an exact optimizer, an independent verifier and one atomic Soroban settlement that every affected party signs.
- **Track / category:** Payments and settlement infrastructure (confirm against the official form).
- **What did you build during the hackathon:** Everything in this repository; early scaffolding predates the scored window and AI assistance is disclosed in `PROVENANCE.md` — confirm eligibility with the organizers (owner action).
- **How does it use Stellar/Soroban:** Soroban contract holds obligations, per-party policies and settles plans atomically with per-party authorization entries; settlement asset is Circle Testnet USDC via its SAC.
- **What's next:** pilot with a willing real network, legal/compliance review, independent audit, mainnet only after those.
- **Demo / video:** `docs/submission/media/clearing-demo-full.mp4` (2:32) and `clearing-demo-cut.mp4` (1:31), thumbnail `thumbnail.png`, captions and transcript in the same folder (see its README).

## Evidence index
| Claim | Evidence |
|---|---|
| Flagship on genuine Varial | `evidence/testnet/varial-extension-e2e.json` |
| 19+ Testnet scenarios | `docs/EVIDENCE.md`, `evidence/testnet/` |
| Export/invoice history vs chain and Horizon | `evidence/testnet/export-history-verification.json` |
| Contract TTLs | `evidence/testnet/ttl-report.json` |
| Keyboard walkthrough (22 steps, 0 problems) | `evidence/keyboard-walkthrough.json` |
| Local verification records | `evidence/local-verification/` |
| Runtimes matrix on the published `0.1.0-testnet.1` (6/6 green) | GitHub Actions run 49415813069 |
| CI green on the Worker release revision `9bea07c` | GitHub Actions `ci` run for `9bea07c` (success) |
| Production flagship settlement (genuine Varial, three wallets) | tx `4c6113a7c337370a59e0c4fd586cafdaaf9eaca05a857110b16909a49b719abb`, ledger 6261378; `evidence/testnet/prod-final-acceptance.json`, `prod-final-flagship-bundle.json` |
| Recorded production rerun (moving footage, same outcome) | tx `d534b2c65098eded07a93912d437e4b4720777d405c4f263c5526b0a00bd8309`, ledger 6263851; `evidence/testnet/prod-recorded-rerun-bundle.json` |
| Expired proposal refused, replacement settled | `PLAN_EXPIRED` (HTTP 410) on the expired proposal; replacement tx `392654b7b71c83db383811e76f8eddd62747fb73782f87fc1751a959972433ff`, ledger 6263734; `evidence/testnet/prod-final-edge-cases.json` |
| CSV interruption recovery on production | `evidence/testnet/prod-final-csv-recovery.json` |
| Proof-bundle hardening | `packages/stellar/test/bundle-adversarial.test.ts` |
| Security-matrix regressions | `apps/api/test/hardening.test.ts` |
| Playground mutation behaviour | `apps/web/qa/playground-mutation.cjs` (controlled mock API, not live Testnet) |

## Still pending before submission (owner / external)
External beta results (none exist yet); owner eligibility confirmation and explicit authorization to submit; owner review of the official DoraHacks field list and media limits against `docs/submission/SUBMISSION_FIELDS.md`.
