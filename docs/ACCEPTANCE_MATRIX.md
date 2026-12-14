# Acceptance matrix — final completion mandate

Status words are literal: **Done** = implemented, tested, verified; **Partial** = some of it exists; **Open** = not implemented; **Blocked** = needs an external party. Nothing here is marked Done because a placeholder, disabled control or paragraph exists. Updated with each commit; the commit hash in `STATUS.json` is authoritative.

| § | Requirement | Status | Where / evidence | Remaining |
|---|---|---|---|---|
| 3 | Consolidate on `main`, no history rewrite | Done (see commit log) | `main` created from the working branch, no force-push | PAPITO identity not configured in this environment (not faked); default branch on GitHub unchanged |
| 3 | README, SECURITY, CONTRIBUTING, CHANGELOG, provenance | Done | root files, `PROVENANCE.md` | **LICENSE absent: owner must choose a license** |
| 3 | Rules / window / eligibility resolved | Blocked | `PROVENANCE.md` | official rules page not retrievable; organizer confirmation on pre-window work needed |
| 4 | Web-first obligation lifecycle (create/accept/reject/dispute/cancel/pay, CSV import, exports) | Open | contract supports registration/accept/dispute/pay; UI covers parts | browser flows, CSV import, exports, due dates/priorities in UI |
| 4 | Wallet tx construction/simulation/signing from browser | Partial | SDK builds locally; server prep endpoints return `NOT_IMPLEMENTED` by design | browser-side SDK path for every action |
| 5 | Multi-org / network management, roles, invitations, shared rooms | Partial | org + members + last-owner guard + removal (`apps/api`, tests) | org switcher (UI still uses first org), invitations, networks, treasury-approver role, network-wide discovery |
| 6 | Liquidity module, cumulative budgets | Open | contract has per-settlement `max_debit`, reserve, min receipt (documented as such) | cumulative-period budgets, policy UI, versioning UI |
| 7 | Smart-account / delegated authorization | Open | — | not started |
| 8 | Optimizer correctness & exact certificates | Done for the supported classes | `crates/optimizer`, `packages/verifier`, 38 verifier tests incl. shuffled-input determinism | deadline-aware priorities, certificate-commitment widening (format v2), fuzzing/extreme-value suites, B&B for >8 indivisible |
| 8 | FEASIBLE_ONLY never executable; zero-discharge builds no batch | Done | `packages/stellar` `buildPlan`, API `/proposals`, tests | — |
| 8 | Objective documentation (amount, not count) | Done | README, draft, spec | — |
| 9 | ID-based result matching, stale-result invalidation, status honesty | Done for SolveView/WorkedExample | `apps/web/lib/results.ts`, `SolveView` | Web Worker + cancellation for solving; audit of remaining pages |
| 10 | Clearing Frontier on live snapshots | Open | fixed Judge Lab example only | live-snapshot frontier, alternatives, marginal value |
| 11 | Browser-side authorization preimage verification | Open | server verifies after signing | independent browser decode/compare, malicious-backend tests |
| 12 | Wallet matrix (Freighter etc.), session recovery | Open | — | real extension testing, multi-wallet, session edge cases |
| 13 | Contract adversarial review, archival/restore tests | Partial | 30 contract tests, localnet integration | checked version increments, TTL/archival test, formal review write-up |
| 14 | Circle USDC deployment + 15 evidence scenarios | Partial | one CLRUSD settlement recorded (`evidence/testnet`); Testnet USDC availability unverified | USDC deployment, 14 further scenarios, resource measurements |
| 15 | D1 reliability: scoping, cursors, rebuild, relayer sequencing | Partial | actor-scoped bootstrap idempotency (done), cron lease, reconciler | event-cursor pagination, gap handling, wipe/rebuild test, relayer sequence coordination, stronger confirmation binding |
| 16 | Endpoint hardening & measured limits | Partial | schemas, rate limits, body caps, 36+2 API tests | production CPU measurement, per-endpoint budgets, dependency audit |
| 17 | Evidence bundles, proof page verifies full chain | Partial | proof page + raw logs | downloadable bundle, in-browser chain verification, NOT_FOUND ≠ verified |
| 18 | Benchmark correctness | Partial → improved | `packages/baselines` (real payment sequences, bilateral, multilateral, sequential orders), `benchmarks/RESULTS.md` with equal-outcome cash table | cash-cap-only baseline, priority metrics, fees/resources, competitor reproductions, historical Stellar data |
| 19 | Judge Lab complete incl. live Testnet run | Partial | wallet-free solve/verify, baselines, certificate tamper | live run, authorization inspector, frontier |
| 20 | Full UI surface | Partial | landing, demo, lab, app (engine, settlements), docs | liquidity, frontier, approval inbox, org/network mgmt, activity/settings |
| 21 | Testing & CI | Partial | CI green on earlier commit; QA gate now fails on problems | authenticated browser journeys, a11y/contrast, multi-org E2E, clean-checkout Worker deploy test, CI on final commit |
| 22 | Hosting | Partial | D1, Worker, Vercel live and wired (`deployments/hosting.json`) | **Vercel Authentication still on — judges cannot open the site until the owner turns it off**; unauthenticated verification pending |
| 23 | Commercial validation | Open | none — no interviews exist | interview instrument + report; revenue model |
| 24 | Competitive matrix | Open | `docs/spec/01_*` has initial notes | evidence-based matrix |
| 25 | Demo video, thumbnail, final submission draft | Open / Blocked | draft exists (`docs/SUBMISSION_DRAFT.md`) | video needs owner; **no submission without owner approval** |
