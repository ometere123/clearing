# Status and acceptance

One document for release state, production acceptance and the requirement matrix. Stellar Testnet only · not audited · no real funds. Machine-readable summary: `STATUS.json`; hosting: `deployments/hosting.json`; claim-by-claim checks: [`EVIDENCE_INDEX.md`](EVIDENCE_INDEX.md).

## Current release

| Item | State |
|---|---|
| Frontend production alias (Vercel `clearing-web`) | `GET https://clearing-web.vercel.app/release` returns `abf5276f9e38ec9cebabab1550dac696143f9f04` with ref `main`; `/v1/config` returns Worker release `c67151f3941940e51676202a8035cb3adf356618`, Testnet contract/token identities and expected solver hash. See `evidence/deployments/2026-12-20-live-release-check.json`. |
| Vercel automatic production branch | **Unverified / external setting check required.** The newest Git-linked deployment observed was `CANCELED` with no target; the available Vercel read/update tool fields did not expose `productionBranch`. Current production alias is healthy, but a qualifying commit has not verified automatic production from `main`. See `evidence/deployments/2026-12-20-production-branch-check.json`. |
| Vercel automatic production branch | **Unverified / external setting check required.** The newest Git-linked deployment observed was `CANCELED` with no target; the available Vercel read/update tool fields did not expose `productionBranch`. Current production alias is healthy, but a qualifying commit has not verified automatic production from `main`. See `evidence/deployments/2026-12-20-production-branch-check.json`. |
| Workers (primary and sandbox) | deployed at `c67151f3941940e51676202a8035cb3adf356618` (primary `6e02d3e8-8b29-4301-a707-a402e418f4a0`, sandbox `305c1719-b0f2-4c9d-a782-86094686fbd1`); D1 migration 0009 on both |
| Clearing contract (USDC) | `CBYTDWS4P7RJR73UTXCF23FZ5HESZIQ7HG655Z3RWJZ2ODQABTQGBTSW` (`deployments/testnet-usdc.json`) |
| npm | `@clearing-stellar/*@0.1.0-testnet.1`, seven packages, published through Trusted Publishing with provenance |
| Current primary flagship evidence (genuine Varial, three wallets) | batch `82279f8e334e788da8d920d3b738aba4475915898b632fa4020b07295bed5182`, tx `4c6113a7c337370a59e0c4fd586cafdaaf9eaca05a857110b16909a49b719abb`, ledger 6261378 (`evidence/testnet/prod-final-flagship-bundle.json`, `prod-final-acceptance.json`, and `primary-flagship-verify-bundle-2026-12-19.json`) |
| Submission | text in `docs/submission/SUBMISSION_PACKAGE.md`; **not submitted** (owner authorization required) |

## Production dated-invoice acceptance (2026-12-20)

- The live hosted UI rejected invalid UTC date `2026-02-29` and duplicate references before submission. A two-row import signed and registered row one on Testnet, stopped on a deliberately refused wallet-protocol request for row two, restored its CSV draft after reload and resumed the remaining row. Both accepted contract records retained their due timestamps on direct Soroban reads.
- On a fresh production network snapshot, the overdue invoice received deadline weight 4 and the later invoice weight 1. Under the debtor's 20 USDC spend cap, only the urgent 20 USDC invoice was selected. Both participants independently verified and authorized the proposal in separate browser contexts. Soroban settled atomically; receipt and post-state checks show urgent remaining = 0 and later remaining = 20 USDC.
- Exact same-batch proof: tx `980fb78ba333106e15342f0aa4822f0e981bcb65f9687b6abc4f780780cb1bca`, ledger 6343595, batch `87f6ca1a76e6ef280b16f3216614cdae6fc9bd64e62b99014f1a8150ecf5b775`. The published CLI's online verifier returned `EXECUTION_VERIFIED`: 14/14 math checks and 24/24 chain checks. Snapshot, certificate, envelope, authorization entries, emitted transfer events and receipt are from this exact batch.
- Fresh read-only D1 reconciliation at 04:49:44 UTC matched the bundle receipt hashes/ledger and obligation post-state; the indexer cursor had advanced to ledger 6343696 with no gap or pending projection rows. Evidence: `evidence/operations/production-invoice-d1-reconciliation-2026-12-20.json`. D1 remains a cache, not authoritative state.
- Run record: `evidence/testnet/due-invoice-import-run-2026-12-20T04-37-40-622Z.json`; bundle: `evidence/testnet/due-invoice-import-2026-12-20T04-37-40-622Z.json`. Continuous 1080p creditor and debtor recordings and SHA-256 sums: `evidence/video/2026-12-20/due-csv-2026-12-20T04-37-40-622Z/`.
- Limitation: the transaction signatures came from two independent in-memory Testnet Keypairs behind a test-only wallet-protocol adapter, not from an installed wallet extension. This is synthetic Testnet engineering evidence, not customer use or an accounting integration.

## Production dated-invoice acceptance (2026-12-20)

- The live hosted UI rejected invalid UTC date `2026-02-29` and duplicate references before submission. A two-row import signed and registered row one on Testnet, stopped on a deliberately refused wallet-protocol request for row two, restored its CSV draft after reload and resumed the remaining row. Both accepted contract records retained their due timestamps on direct Soroban reads.
- On a clean production network snapshot, the overdue invoice received deadline weight 4 and the later invoice weight 1. Under the debtor's 20 USDC spend cap, only the urgent 20 USDC invoice was selected. Both participants independently verified and authorized the proposal in separate browser contexts. Soroban settled atomically; receipt and post-state checks show urgent remaining = 0 and later remaining = 20 USDC.
- Exact same-batch proof: tx `980fb78ba333106e15342f0aa4822f0e981bcb65f9687b6abc4f780780cb1bca`, ledger 6343595, batch `87f6ca1a76e6ef280b16f3216614cdae6fc9bd64e62b99014f1a8150ecf5b775`. The published CLI's online verifier returned `EXECUTION_VERIFIED`: 14/14 math checks and 24/24 chain checks. Snapshot, certificate, envelope, authorization entries, emitted transfer events and receipt are from this exact batch.
- Run record: `evidence/testnet/due-invoice-import-run-2026-12-20T04-37-40-622Z.json`; bundle: `evidence/testnet/due-invoice-import-2026-12-20T04-37-40-622Z.json`. Continuous 1080p creditor and debtor recordings and SHA-256 sums: `evidence/video/2026-12-20/due-csv-2026-12-20T04-37-40-622Z/`.
- Limitation: the transaction signatures came from two independent in-memory Testnet Keypairs behind a test-only wallet-protocol adapter, not from an installed wallet extension. This is synthetic Testnet engineering evidence, not customer use or an accounting integration.

## Production acceptance (2026-12-15)

**Deployed.** Frontend: commit `888f589`, one Vercel build (`dpl_Dcab124Scw6bimB7kjASfk5XF4WK`), `clearing-web.vercel.app` aliased to it. Workers: code `9bea07c451317c801f8736bd76baacafe22dcd4b`, primary version `238ee6e0-e92d-4b85-80bc-50981634f4de`, sandbox `d871ba93-567e-4d07-8480-861af70d4ebc`; both `/v1/health` return 200; contract ids, asset identities and solver WASM `43971620…9630` verified through `/v1/config`; D1 databases and contracts untouched (migration state `0008`).

**Defect found by acceptance and fixed.** After a quiet period longer than the RPC `getEvents` scan window the indexer stayed behind the last stored event and missed new events. It now follows the returned end-of-scan cursor (`apps/api/src/reconcile.ts`); a regression test models the window (API suite 103/103). Both Workers were redeployed at `9bea07c`. The earlier superseded Worker revisions are not release records.

**Acceptance on production (genuine Varial extension, three fresh disposable wallets).**
- Flagship A→B 100, B→C 80, C→A 60; A cap 20; B, C min receipt 10: **240 / 210 / 20 / 30**, proposal `prop_714201763ffe074cd33e7157`, independent verification in each browser, three real wallet approvals (counters recorded), settlement tx `4c6113a7c337370a59e0c4fd586cafdaaf9eaca05a857110b16909a49b719abb`, ledger 6261378. In-app and published `@clearing-stellar/cli@0.1.0-testnet.1 verify-bundle --online` both report `EXECUTION_VERIFIED` (math 14/14, execution 24/24). Record: `evidence/testnet/prod-final-acceptance.json`; bundle: `evidence/testnet/prod-final-flagship-bundle.json`.
- CSV interruption recovery: row 1 signed, row 2 declined in the wallet (import stopped), draft restored after reload, Resume registered the rest with two further signatures and no re-signing of row 1; ledger CSV export and invoice history checked (`evidence/testnet/prod-final-csv-recovery.json`).
- Accessibility (axe, 17 pages × 2 widths), keyboard walkthrough (22 steps, 0 problems), docs UI and playground-mutation checks pass on production.
- Wallet declines (genuine extension, production): a declined classic signature creates no row; a declined authorization entry leaves "0 of 3 approvals collected". Evidence: `evidence/testnet/prod-final-edge-cases.json`.
- Expiry and replacement (production, genuine extension, disposable wallets): the proposal with partial approvals showed `EXPIRED plan expired` after its expiry ledger 6262248. From the owning organisation's authenticated session the API answered `prepare-auth` on it with **`PLAN_EXPIRED` (HTTP 410)** and `execute` with `CONFLICT` ("proposal is EXPIRED, not READY"); it stayed `EXPIRED`. A replacement proposal (`prop_19e7124e3db81233fe868cde`) was built from the same obligations, independently verified and approved by all three participants (three further real authorization-entry approvals), and settled in tx `392654b7b71c83db383811e76f8eddd62747fb73782f87fc1751a959972433ff` (ledger 6263734, 10 USDC moved, Horizon effects match). Exactly one settlement exists for those obligations; no duplicate. Evidence: `evidence/testnet/prod-final-edge-cases.json`. Limit: the approvals endpoint was probed with an empty body, which the schema rejects (`BAD_REQUEST`) before any expiry check, so a late *signed* entry was not submitted; the expired-entry rejection rests on `PLAN_EXPIRED` at `prepare-auth`/`execute`, the contract's own expiry check and the API tests.

**Recorded production rerun.** A second flagship (240 / 210 / 20 / 30) on fresh disposable wallets was screen-recorded end to end: tx `d534b2c65098eded07a93912d437e4b4720777d405c4f263c5526b0a00bd8309`, ledger 6263851, confirmed on Stellar Expert, `EXECUTION_VERIFIED` by the published CLI (math 14/14, execution 24/24). The authoritative flagship record remains `4c6113a7…719abb`.

## Verification history: release candidate (release candidate code revision `d9cccda`)

| Check | Result |
|---|---|
| Local `scripts/verify-local.sh full` on `bb1c877` (code-identical to `d9cccda`; record `evidence/local-verification/bb1c8777118f-full.json`) | 20 steps, all exit 0: fmt, clippy, Rust tests, native solver, WASM rebuild (== committed `43971620…9630`), TS typecheck and tests, docs check, benchmark smoke, web build, no test signer in bundle, a11y, docs-ui, playground mutation, contract build, archive validation, smoke install. Localnet integration is skipped locally (no Docker) and recorded as skipped |
| GitHub Actions `ci` (manual dispatch, run 49397277921) on `d9cccda` | success, 7 of 7 jobs (actionlint, rust, contract, ts, guards, browser, localnet) |
| `release` dry run `publish=true dry_run=true` (run 49399138551) on `d9cccda` | success: rebuilt WASM == committed == packed, archives validated, clean install smoke-tested; **nothing was published** |
| Tests | API 102, stellar 97 (incl. 37 adversarial bundle tests); a11y 17 pages × 2 widths; keyboard 22 steps |
| Earlier GitHub runs (historical) | `e35917d` ci 49383878089 success; `runtimes` 49380825572 6/6 success on the published `0.1.0-testnet.0` |

Commits after `d9cccda` change documentation and evidence records only. The first full-CI attempt on `546f54e` failed the test-signer guard because a committed evidence record contained the hook name; fixed in `d9cccda` (guard unchanged).

## Requirement matrix

Status words are literal: **Done** = implemented, tested and (where applicable) deployed; **Partial** = some of it exists; **Open** = not implemented; **Blocked** = needs an external party.

| § | Requirement | Status | Implementation / tests / evidence | Remaining limitation |
|---|---|---|---|---|
| 3 | Consolidate on `main`, no history rewrite | Done | `main` is the default and only branch; no force-push | none |
| 3 | README, SECURITY, CONTRIBUTING, CHANGELOG, originality/timeline disclosure, license | Done | root files, `docs/submission/ORIGINALITY_AND_TIMELINE.md`, MIT metadata in manifests | verify `LICENSE` text and third-party notices at release |
| 3 | Repository public after secret scan | Done | full-history secret scan found nothing (`docs/PUBLIC_RELEASE_SCAN.md`) | — |
| 4 | Web obligation lifecycle (register/accept/reject/cancel/dispute/pay, CSV import/export) | Done | `apps/web/lib/tx.ts`, `app/app/obligations`; browser builds Soroban txs and Freighter signs | extensive wallet matrix not exercised (see §12) |
| 4 | Browser-side tx construction | Done | `lib/tx.ts` (user is source/fee payer); server `prepare` endpoints deliberately point to SDK path | — |
| 5 | Multi-org: switching, invitations, roles (owner/accountant/treasury approver/reviewer), last-owner guard | Done | migrations 0003; API tests incl. concurrent last-owner test; `AppGate`, `team` page | no email delivery of invitations (in-app inbox only) |
| 5 | Networks, shared settlement rooms, approval inbox, network-wide discovery | Done | migration 0004; API tests (shared room, discovery); `networks`, `inbox` pages, `?room=` settlement page | notifications are in-app only |
| 6 | Liquidity module, cumulative budgets, policy versioning/revocation | Done | contract v2 `set_policy_v2`/`get_budget` (34 contract tests); `liquidity` page; Testnet S13 | budget counts net settlement payments only; direct payments are not counted (documented) |
| 7 | Smart-account / delegated authorization | Partial | scoped delegation in contract v2 + tests; `contracts/smart-account`; Testnet S14 (delegate) and S16 (contract-account participant) | delegation grant/read/revoke UI exists (Liquidity page, `DelegationPanel`, not exercised with a real wallet); no web UI for contract-account (C…) participants; CAP-71 delegates only as supported by SDK | **Limits:** the smart account enforces a per-`transfer` limit only (no aggregate/allowance/signer-rotation policy; not a production firewall); the browser has a delegation grant/revoke panel but not yet acting-as-delegate register/accept/dispute screens.
| 8 | Optimizer exact certificates; feasible-only / zero-discharge handling | Done | `crates/optimizer`, `packages/verifier`, API/stellar tests | branch-and-bound for indivisible >8 not implemented (not claimed) |
| 8 | Deadline-aware priorities | Done (v1) | `deadline-v1` weights in `packages/schema`, enforced by `trust.ts`; weights part of snapshot hash; S05 | due dates themselves are not in the snapshot hash (derived from on-chain data and checked by the browser); full v2 certificate format not done |
| 8 | Fuzz / differential / extreme-value tests | Done for the stated bounds | 1000-network random feasibility/optimality checks (`packages/baselines/test`), shuffled-input determinism, extreme-value suite (`extreme.test.ts`: 2^98-scale amounts, max weights, 200 parallel edges, explicit rejection of totals over 2^100, unmeetable receipt floors) | no long-running coverage-guided fuzzing |
| 9 | ID-based result matching, stale invalidation, cancellable Web Worker solver | Done | `lib/results.ts`, `lib/solver.worker.ts`, `lib/solver.ts` | — |
| 10 | Clearing Frontier on live snapshots | Done (settlement page) | `components/FrontierPanel.tsx` | not on Engine page |
| 11 | Independent browser-side authorization verification before signing | Done | `apps/web/lib/trust.ts`, `packages/stellar/src/authcheck.ts`; malicious-backend regression tests | — |
| 12 | Wallet matrix, session recovery | Done (Varial); others Not supported | Genuine Varial (formerly Freighter) 5.54.0 extension driven in three isolated profiles: connection, Testnet, SEP-53 sign-in, classic signing, auth-entry signing, declined signatures, account change, session recovery, CSV import recovery, flagship settlement `4c6113a7…9b719abb`. Evidence `evidence/testnet/prod-final-acceptance.json` and `evidence/testnet/varial-extension-e2e.json`. Test-signer run kept separately (`apps/web/qa/freighter-shim.cjs`, test-only, guarded out of production bundles). | Albedo, xBull, LOBSTR evaluated from documentation only: no documented Soroban auth-entry signing, so Not supported. Not an independent audit |
| 13 | Contract adversarial review | Done for testable classes | 34 contract tests incl. replay, stale, tamper, auth, delegation, budgets | **archival/restoration not demonstrated** (test env cannot expire TTLs) |
| 14 | Circle USDC deployment + evidence scenarios | Done | U01 uses real Circle Testnet USDC; S01–S16 pass on Testnet | — |
| 14 | Resource measurements / practical limits | Partial | R03/R06(/R12) rings, S13 | limits stated only for measured sizes |
| 15 | D1 reliability: scoped idempotency, event cursor, rebuild, relayer sequencing | Done | cursor verified against real Testnet events (`event-cursor-check.json`); wipe-and-rebuild test; relayer lease + sequence hint (migration 0005, concurrency test) | tx↔receipt binding strengthened only by receipt+hash checks; invocation/event binding open |
| 16 | Endpoint hardening / scheduled Worker | Partial | schemas, rate limits, body caps; bounded one-minute index/resolution; ten-minute reconciliation on the one-minute trigger due to account cron-slot limit; durable cursors and leases; API suite 110/110 and cron dispatch tests. Post-deploy Cloudflare analytics returned 22 primary + 12 sandbox one-minute rows and 2 transitional rows, all successful/0 resource-exceeded; D1 queues empty and :00/:10 cursors advanced. Full evidence: `evidence/operations/worker-runtime-postdeploy-2026-12-20.json`. | sample is short, primary peak 445.165 ms; sustained/load reliability not established; HTTP per-endpoint CPU budgets unavailable |
| 17 | Evidence bundles / proof page | Done for primary flagship | `GET /v1/orgs/:org/proposals/:id/bundle`, `verifyBundleOffline` (`packages/stellar/src/bundle.ts`), CLI `verify-bundle`; `/proof/latest` now points to the same-batch snapshot, certificate, genuine wallet approvals, receipt and transaction evidence, checked by `scripts/verify-flagship-evidence.mjs`; online CLI verifies against public Testnet | Arbitrary historical `/proof/:batch` receipts still require a separately retained complete bundle for the same batch; the primary flagship path is complete |
| 18 | Benchmarks | Partial | equal-outcome table, baselines | cash-cap-only baseline, priority metrics, chain cost integration, competitor reproductions open |
| 19 | Judge Lab incl. live Testnet run | Done | `app/lab` Testnet tab; real browser run `judge-lab-browser-run-1.json` | — |
| 20 | Full UI surface | Partial | overview, obligations, liquidity, engine, settlements, inbox, networks, team | activity/settings page, delegation UI |
| 21 | Testing & CI | Partial | CI jobs: guards, rust, contract, ts, browser (layout + console + **axe-core a11y audit, 7 pages × 2 widths: 0 violations**), localnet; 51 API, 18 schema, 34+3 contract, 9 baseline/extreme, 5 bundle tests | authenticated multi-org browser journeys (Playwright against signed-in state) not automated; automated a11y is a subset of WCAG, manual screen-reader pass not done |
| 22 | Hosting | Partial | Both Workers on Testnet release `c67151f`, D1 migration 0009, live health/config verified; Vercel production alias reports READY main build `abf5276`. Latest Git-linked deployment is `CANCELED` with target `null`. Evidence: `evidence/deployments/2026-12-20-production-branch-check.json`. | Vercel project details and the available update API do not expose the Production Branch setting; the shared desktop browser path is unavailable in this environment. Set and verify Settings → Git → Production Branch = `main`, then make a qualifying commit and confirm a production target. Automatic deployment remains unverified. |
| 23 | Commercial validation | Not done | supplier scenarios in `docs/market` | **no interviews conducted; none fabricated** |
| 25 | Demo video, screenshots, thumbnail, submission text | Done | `docs/submission/media/`, `docs/submission/SUBMISSION_PACKAGE.md` | **no DoraHacks submission without owner approval** |


## Third-audit status (honest, evidence-driven)

Items below override any "Done" above where they conflict.

| Area | Status | Evidence / limit |
|---|---|---|
| Execution binding, proof bundle v2, online confirmation | Done | `packages/stellar/test/execution.test.ts`, `bundle.test.ts` (real flagship fixture); API tests |
| Flagship 210/20/30 on Testnet (CLRUSD and USDC) | Done | `docs/EVIDENCE.md` S17/U02, `apps/web/public/evidence/` |
| Exact benchmark comparators, sequential replay | Done | `benchmarks/RESULTS.md`, baselines tests |
| Browser trust gaps | Done | `authcheck.test.ts` adversarial cases; wasm identity check in `trust.ts` (not exercised in CI against live RPC) |
| Delegate acting UI | Partial | UI added; contract scope/expiry/revocation tested in contract tests and S14; no automated browser test with two wallets |
| Smart account | Partial | per-transfer limit only; not a production firewall |
| Bilateral dispute resolution / mutual cancel in browser | Not done | contract supports both; needs two-party co-signing flow |
| Network access control redesign, 3-org authenticated browser E2E | Not done | |
| Snapshot hash includes due date / reference day | Not done | weights are hashed; due dates are not |
| TTL-expiry archival test, capacity beyond 12, per-endpoint limits | Not done | stated limitations |
| Commercial interviews | Not done | no interviews exist; none are claimed |


## Hosted USDC application verification

| # | Requirement | Status | Evidence | Gap |
|---|---|---|---|---|
| 52 | Hosted USDC business journey (3 wallets, 3 orgs, network, register/accept, policies, discovery, optimise, independent approvals, atomic settlement, residual 0) | Done (test-signer) | `evidence/testnet/hosted-usdc-journey.json`; settlement tx `88c78f97…cc97a` ledger 6247764; USDC balances 160/220/220 verified on Horizon | Signing used the Freighter protocol shim, not the extension |
| 53 | Hosted mutual dispute resolution and mutual cancellation (two independent browser signatures) | Done (test-signer) | txs `f92df53a…00b9`, `1f900aee…48ec3` on Testnet | same caveat |
| 54 | Authenticated app visual verification at 390/430/768/1024/1280/1440/1920, no overflow, axe WCAG A/AA at 390 and 1280 | Done | `docs/screenshots/app/`, `apps/web/qa/populated-shots.cjs`, `app-a11y.cjs` | keyboard-only walkthrough not yet recorded |
| 55 | Release workflow GitHub dry run | Done | `workflow_dispatch publish=true dry_run=true` run 49368253493 on `c8861da`: ci-gate, verify-and-pack, publish all succeeded; `npm-tarballs` artifact uploaded; `npm publish --dry-run` in dependency order; nothing published | Owner: configure npm Trusted Publishing before a real release |

## Final-phase additions (2026-12-14)

Verification tiers: **L** tested locally, **A** tested in GitHub Actions, **D** deployed, **T** verified against Testnet.

| # | Item | Status | Tier | Evidence / limits |
|---|---|---|---|---|
| 60 | Public repository, secret scan | Done | | `docs/PUBLIC_RELEASE_SCAN.md`; repository is public; not an independent audit |
| 61 | Runtime compatibility of the published packages | Done | A | `runtimes` run 49380825572: registry install and acceptance on Node 20/22/24, ubuntu-24.04 and windows-2022, all green (the first run found a Windows-only defect in the acceptance script, fixed). Other OSes and browsers: untested |
| 62 | Optimizer WASM reproducibility | Done in repository; published package differs | L, A | Build now remaps absolute paths; identical bytes from two checkout paths. New hash `43971620…9630` differs from the published `0.1.0-testnet.0` bytes (`6bdc4bc6…84b6`, built with host paths); behaviour identical. Release workflow now requires rebuilt == committed == browser copy == packed tarball. Worker reports `solver_wasm_sha256` declared at deploy (a deploy-time declaration, not self-measured) |
| 63 | Proof bundle trust anchors | Done | L, A, T | `EXECUTION_VERIFIED` needs a trusted (contract, token, code hash); tests in `packages/stellar`; the three evidence bundles still verify online. Unpublished: lives in the repository, not in `0.1.0-testnet.0` |
| 64 | Invoice history | Fixed and deployed | D (Worker), FE (current production release) | Root cause: D1 rejects LIKE patterns over 50 bytes, so history returned HTTP 500 and the UI showed "No indexed events yet". Fixed with `instr()`, CI guard added; endpoint and updated UI error messaging are in the current releases. |
| 65 | Docs playground safety | Done | L | Confirmation bound to the exact request, reusable idempotency key per operation, stale-response notice. Typecheck and docs checks only; no automated browser test of the mutation path |
| 66 | Keyboard-only walkthrough | Done | T | `evidence/keyboard-walkthrough.json` (22 steps, automated keyboard events, test-signer wallet, deployed app). Not a screen-reader test |
| 67 | CLRUSD sandbox Worker | Done | D | `clearing-api-sandbox`, own D1, relayer and contract; `deployments/hosting.json` |
| 68 | Integration guides (browser, Node.js, Python) | Done | L | `apps/web/content/developers/guide-*.md`; Python guide covers read/solve/verify and the session protocol; no Python SDK exists |
| 69 | Final frontend deployment | Done | D | Deployed 2026-12-15 at `888f589` (`dpl_Dcab124Scw6bimB7kjASfk5XF4WK`), one build; `/release` returns the sha. Earlier Hobby-allowance block is historical. |
| 70 | Proof-bundle verifier hardening | Done | T | Exact unique invoice coverage, authoritative result-XDR comparison, structured failures on malformed evidence, trust anchors; `packages/stellar/test/bundle-adversarial.test.ts` (37 regressions); historical bundles still EXECUTION_VERIFIED online |
| 71 | Playground request identity and in-flight state | Done | T | Canonical JSON identity, confirmation cleared by any change, key reuse only for the same request, endpoint-switch fix; `apps/web/qa/playground-mutation.cjs` runs in CI against a controlled mock API (not live Testnet) |
| 72 | Security matrix I25/I33/I34/I38/I42/I49/I50 regressions | Done / partial | T | `apps/api/test/hardening.test.ts`; I50 partial, I27 partial (measured TTLs), I52 assessed and intentionally not implemented; see `docs/SECURITY_MATRIX_STATUS.md` |
| 73 | CSV export and invoice history vs chain | Done | I | `evidence/testnet/export-history-verification.json`: 7 rows, 0 mismatches, 21 history events confirmed on Horizon |
| 74 | Expired and superseded authorizations | Done (production) | T | Expired approvals refused with `PLAN_EXPIRED`; replacement plan approvable; old entries refused on other plans (`apps/api/test/api.test.ts`) |
| 75 | Runtimes matrix | Done | I | Node 20/22/24 × Ubuntu/Windows on registry packages, 6/6 |
| 76 | npm `0.1.0-testnet.1` | Done | I | Published by `release.yml` through Trusted Publishing with provenance; registry clean install, signatures, WASM `43971620…9630`, historical bundles EXECUTION_VERIFIED with the published CLI, runtimes 6/6 (run 49415813069) |
| 77 | Beta assignments and submission package | Done (drafts) | L | `docs/beta/ASSIGNMENTS.md`, `docs/submission/`; no participants, no submission |

| 78 | Production expiry and replacement | Done | V | Expired proposal refused `PLAN_EXPIRED` (410), execute refused `CONFLICT`, replacement proposal approved by all three and settled `392654b7…433ff`; `evidence/testnet/prod-final-edge-cases.json` |
| 79 | Recorded production rerun with moving wallet footage | Done | V | tx `d534b2c6…8309`; `evidence/testnet/prod-recorded-rerun-bundle.json`; `docs/submission/media/footage/` |

## Full Orbit verification continuation (2026-12-19)

| Area | Status | Evidence | Limit |
|---|---|---|---|
| Local source release gate | Partial: 19/20 steps passed | Clean run on source commit `5778a27f1eda4102e9d30de7db8f6bd7cba62f0c`: `evidence/local-verification/5778a27f1eda-full.json`. Rust fmt/clippy/tests, native solver, reproducible WASM, 284 TypeScript tests/typecheck, docs, 800-network benchmark smoke, web build, signer guard, axe audit (34 page/viewport runs), docs UI, controlled mutation, contract build, archive validation and offline package smoke passed. | Only the disposable Quickstart localnet failed because the managed 7.9 GB overlay could not unpack its VFS image layer even with 4.0 GB free. Details: `evidence/local-verification/localnet-quickstart-storage-2026-12-19.txt`. No container remained. |
| External live acceptance | Done for this read-only run | `evidence/external-acceptance/2026-12-19-live-services-local-tarballs.txt`; all seven SDK/CLI acceptance checks passed against the public API and Testnet RPC. | Installed local packed archives, not a new npm registry install. |
| Fresh Testnet end-to-end settlement | Done | `evidence/testnet/integration-1797718704433.json`; Rust solver and independent TypeScript certificate verifier; missing participant authorization rejected before submit; three participant entries; receipt, balances and remaining obligations reconciled; replay rejected. Horizon reports transaction `cfa0758e…618ea` successful at ledger 6339009. | Disposable contract `CCX72ZIK…OAUM` and throwaway CLRUSD asset `CBU3AVR…MRZ23`; not the hosted Circle USDC flagship, not a customer payment, and no Mainnet action. |
| Testnet transaction recording | Done | `evidence/video/2026-12-19/testnet-integration-settlement.mp4`, JSON sidecar and SHA256SUMS; captured at 1920×1080, 30 fps from StellarExpert after Horizon confirmation. | Engineering evidence without narration; the transaction was submitted before the recording. |
| Dated invoice CSV through settlement | Done on Testnet | `apps/web/qa/testnet-due-csv.cjs`; disposable independent Keypairs; Soroban due timestamps, debtor acceptance, deadline weights, constrained proposal, two local verification/authorization journeys, atomic settlement, direct receipt check and downloadable proof bundle. Run JSON and same-batch bundle under `evidence/testnet/due-invoice-import-*`; continuous recordings under `evidence/video/2026-12-20/`. | Wallet signatures use the documented test-only protocol adapter, not an installed wallet extension; no customer invoice or accounting connector is claimed. |

The historical local gate record above is 19/20 because that environment could not unpack Quickstart. The later GitHub Actions run on `c67151f` passed all seven jobs, including the Quickstart localnet and contract integration job (`50560564189`). The hosted dated-invoice run uses the production alias at `abf5276`; the current repository edits are QA tooling and records rather than production application changes. Vercel automatic production promotion from `main` remains unverified as documented in requirement 22.
