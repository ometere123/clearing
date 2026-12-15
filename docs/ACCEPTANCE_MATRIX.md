# Acceptance matrix — final completion mandate

Status words are literal: **Done** = implemented, tested and (where applicable) deployed; **Partial** = some of it exists; **Open** = not implemented; **Blocked** = needs an external party or the repository owner. Nothing is marked Done because a placeholder, disabled control or paragraph exists. Evidence for Testnet claims is in [`EVIDENCE.md`](EVIDENCE.md) and `evidence/testnet/`.

| § | Requirement | Status | Implementation / tests / evidence | Remaining limitation |
|---|---|---|---|---|
| 3 | Consolidate on `main`, no history rewrite | Done | `main` is the default and only branch; no force-push | none |
| 3 | README, SECURITY, CONTRIBUTING, CHANGELOG, provenance, license | Done | root files, `PROVENANCE.md`, MIT metadata in manifests | verify `LICENSE` text and third-party notices at release |
| 3 | Repository public after secret scan | Blocked | full-history secret scan found nothing | owner/proxy: visibility change refused (403); do after final scan |
| 3 | Rules / window / eligibility | Blocked | `PROVENANCE.md` discloses pre-window work | organizer clarification required |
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
| 12 | Wallet matrix, session recovery | Done (Varial); others Not supported | Genuine Varial (formerly Freighter) 5.54.0 extension driven in three isolated profiles: connection, Testnet, SEP-53 sign-in, classic signing, auth-entry signing, declined signatures, account change, session recovery, CSV import recovery, flagship settlement `bab30992…7ce5`. Evidence `evidence/testnet/varial-extension-e2e.json`. Test-signer run kept separately (`apps/web/qa/freighter-shim.cjs`, test-only, guarded out of production bundles). | Albedo, xBull, LOBSTR evaluated from documentation only: no documented Soroban auth-entry signing, so Not supported. Not an independent audit |
| 13 | Contract adversarial review | Done for testable classes | 34 contract tests incl. replay, stale, tamper, auth, delegation, budgets | **archival/restoration not demonstrated** (test env cannot expire TTLs) |
| 14 | Circle USDC deployment + evidence scenarios | Done | U01 uses real Circle Testnet USDC; S01–S16 pass on Testnet | — |
| 14 | Resource measurements / practical limits | Partial | R03/R06(/R12) rings, S13 | limits stated only for measured sizes |
| 15 | D1 reliability: scoped idempotency, event cursor, rebuild, relayer sequencing | Done | cursor verified against real Testnet events (`event-cursor-check.json`); wipe-and-rebuild test; relayer lease + sequence hint (migration 0005, concurrency test) | tx↔receipt binding strengthened only by receipt+hash checks; invocation/event binding open |
| 16 | Endpoint hardening | Partial | schemas, rate limits, body caps, 49 API tests | production Worker CPU measurement and per-endpoint budgets open |
| 17 | Evidence bundles / proof page | Done | `GET /v1/orgs/:org/proposals/:id/bundle`, `verifyBundleOffline` (`packages/stellar/src/bundle.ts`), CLI `verify-bundle`, in-browser verify + download on the settlement page; tests (5 + API) | in-browser check of the chain itself (tx/receipt) only via CLI `--online`; proof page for arbitrary batches not bundle-based |
| 18 | Benchmarks | Partial | equal-outcome table, baselines | cash-cap-only baseline, priority metrics, chain cost integration, competitor reproductions open |
| 19 | Judge Lab incl. live Testnet run | Done | `app/lab` Testnet tab; real browser run `judge-lab-browser-run-1.json` | — |
| 20 | Full UI surface | Partial | overview, obligations, liquidity, engine, settlements, inbox, networks, team | activity/settings page, delegation UI |
| 21 | Testing & CI | Partial | CI jobs: guards, rust, contract, ts, browser (layout + console + **axe-core a11y audit, 7 pages × 2 widths: 0 violations**), localnet; 51 API, 18 schema, 34+3 contract, 9 baseline/extreme, 5 bundle tests | authenticated multi-org browser journeys (Playwright against signed-in state) not automated; automated a11y is a subset of WCAG, manual screen-reader pass not done |
| 22 | Hosting | Done (verify per release) | Worker `clearing-api` (D1, cron, DO); Vercel `clearing-web`, auth protection disabled; unauthenticated curl 200 | Vercel "production branch" setting still names the Claude branch (deployments are made from main via tool) |
| 23 | Commercial validation | Blocked on external parties | instrument + supplier scenarios in `docs/market` | **no interviews conducted; none fabricated** |
| 24 | Competitive matrix | Done (with stated limits) | `docs/COMPETITIVE_MATRIX.md` | competitors not independently verified (no public pages found) |
| 25 | Demo video, screenshots, thumbnail, submission draft | Partial | `docs/media/*`, `walkthrough.webm`, `docs/SUBMISSION_DRAFT.md` | refresh media after final UI; **no DoraHacks submission without owner approval** |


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
| 64 | Invoice history | Fixed in Worker, frontend pending | D (Worker) | Root cause: D1 rejects LIKE patterns over 50 bytes, so history returned HTTP 500 and the UI showed "No indexed events yet". Fixed with `instr()`, CI guard added; endpoint returns events in production. The UI error message ships with the next frontend deploy |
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
