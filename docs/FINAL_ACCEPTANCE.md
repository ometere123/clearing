# Final acceptance matrix (100/100 mandate)

Classes: NOT_STARTED · IMPLEMENTED (code exists, not yet tested as claimed) · TESTED (automated tests pass locally/CI) · DEPLOYED (running in production) · INDEPENDENTLY_VERIFIED (checked by a mechanism separate from the implementation, against production) · BLOCKED (named external dependency).

## Release record (authoritative; reconciled 2026-12-15)

| Item | State |
|---|---|
| Repository | public, `main` is the only branch; scan `docs/PUBLIC_RELEASE_SCAN.md` |
| Source-complete revision | the commit CI-verified last on `main`; the deployed frontend and Workers are listed below |
| Workers (primary and sandbox) | **deployed** at `9bea07c451317c801f8736bd76baacafe22dcd4b` (primary `238ee6e0-e92d-4b85-80bc-50981634f4de`, sandbox `d871ba93-567e-4d07-8480-861af70d4ebc`) |
| Frontend (Vercel `clearing-web`) | **deployed at `888f589`** (`dpl_Dcab124Scw6bimB7kjASfk5XF4WK`); `GET /release` returns the sha |
| npm | **`0.1.0-testnet.1` published** (7 packages, `testnet` tag, npm provenance via Trusted Publishing, source `ccc3be1`; verifier hardening, reproducible WASM `43971620…9630`). `latest` still points at `0.1.0-testnet.0` |
| Optimizer WASM | repo/browser/worker `43971620…9630` (reproducible); published `0.1.0-testnet.0` carries `6bdc4bc6…84b6` |
| Contracts / assets | `docs/submission/SUBMISSION_PACKAGE.md` address table |
| Evidence | Varial extension, export/history, TTL, keyboard (`evidence/`) |
| Limitations | `docs/SECURITY_MATRIX_STATUS.md`, `docs/ACCEPTANCE_MATRIX.md` |
| Beta readiness | **ready**: all technical gates pass (`docs/beta/README.md`); no participant has reported yet |
| Submission | package final (`docs/submission/`); **not submitted** (owner authorization required) |

**Nothing below is a claim of completion of the mandate.** Row classes describe the evidence at the revision named in each row.

| # | Requirement | Class | Evidence / blocker |
|---|---|---|---|
| 1 | Unified ecosystem: site, app, docs, developer portal, API, SDK, CLI, WASM optimizer, verifier, contract, Judge Lab | DEPLOYED | Vercel + Worker at 795dc0b; unified docs portals `/docs`, `/developers` generated from code |
| 2 | Design system, three distinct navigation environments, screenshot review | IMPLEMENTED (partial) | Route groups `(site)`, `(app)`, `(docs)`: marketing nav+footer, slim app header, single docs header (CI-asserted); docs use the site theme (no separate dark mode). Before/after screenshots at 7 widths in `docs/screenshots/design-review/` for 6 pages only; **the other routes (lab, proof, app sub-pages) have not been reviewed**; no global design-token document; no site-wide dark theme |
| 3 | Zero dead-end lifecycle in the web app (3 orgs, 16 steps incl. dispute resolution, mutual cancel, CSV resume, accounting export) | NOT_STARTED (partial) | Registration, acceptance, delegation, policies, proposals, approvals, execution exist; bilateral resolve/cancel (two signatures on one tx), accounting export, three-org authenticated E2E do not |
| 4 | Audit critical/high issues | BLOCKED/partial | Open: app-vs-financial-entity permissions, versioned commitments incl. due dates, archival/restore, relayer sequence coordination review, durable projection recovery tests; see `docs/ACCEPTANCE_MATRIX.md` |
| 5 | Mathematical model, certificates, exact comparators, large amounts | TESTED | Rust+TS differential tests, adversarial certificate tests (verifier 38), exact comparators in `packages/baselines` (13), `benchmarks/RESULTS.md` |
| 6 | Developer portal: every endpoint/contract fn/event/error/SDK export/CLI command documented; OpenAPI; examples | DEPLOYED (pending redeploy of latest) | `pnpm docs:check` now also compiles every generated SDK example against the real SDK and derives arguments from real signatures; **still missing**: immutable release-pinned source links, separate browser/Node/Python integration guides, playground idempotency-key control and confirmation invalidation on argument change |
| 7 | npm distribution (7 packages under `@clearing-stellar`) | INDEPENDENTLY_VERIFIED | `0.1.0-testnet.1` published 2026-12-14 through Trusted Publishing with provenance; clean install, `npm audit signatures`, WASM identity, historical bundles online and the Node 20/22/24 × Linux/Windows matrix all passed (see `STATUS.json`). `0.1.0-testnet.0` was published earlier from a local session without provenance. Temporary npm token revocation pending (owner) |
| 8 | Independent developer acceptance from the registry | INDEPENDENTLY_VERIFIED (partial) | `external-acceptance/` passed against registry-installed packages with real terminal output in `docs/EXTERNAL_ACCEPTANCE.md`; covers steps 1-9 (an "external application" is a script, not an app); registry runtimes matrix later passed on Node 20/22/24 × Ubuntu/Windows (`runtimes` workflow run 49380825572); an installed-package browser run is not recorded |
| 9 | Flagship 240/210/20/30 evidence, bundles, trusted contract identity, structured failures | INDEPENDENTLY_VERIFIED (Testnet) | `evidence/testnet/bundle-flagship-*.json` verified `EXECUTION_VERIFIED` online by CLI against Stellar RPC on 2026-12-14; verification depends on RPC retention (~7 days) — long-term archive strategy not implemented |
| 10 | Judge journey without wallet | IMPLEMENTED | Judge Lab, verifier playground, tamper button, downloads; no moderated judge walkthrough has been performed |
| 11 | Operational readiness: measured production resources, interruption/rate-limit/ambiguous-outcome tests | NOT_STARTED (partial) | Health endpoint, idempotency, rate limits and `SUBMISSION_UNKNOWN` exist and are unit-tested; no production interruption drills or resource measurements recorded |
| 12 | Market validation | BLOCKED | Interview instrument exists; **no interviews conducted**; requires external participants |
| 13 | Competitive analysis incl. "Cycles" | IMPLEMENTED | `docs/COMPETITIVE_MATRIX.md` covers 11 repos from READMEs; "Cycles" is **not yet assessed** (no repository identified); no competitor results reproduced |
| 14 | This matrix, with CI on the final revision | IMPLEMENTED | CI must be re-run on the final revision |
| 15 | Submission package (video, thumbnail, screenshots, copy) | NOT_STARTED (partial) | Draft exists; media must be regenerated after final deploy; no DoraHacks submission without owner approval |
| 16 | Three adversarial review passes | NOT_STARTED | |

| 17 | External beta (3–10 participants) | NOT_STARTED | Technical gates: hosted USDC three-wallet browser journey PASSED (`evidence/testnet/hosted-usdc-journey.json`, settlement tx 88c78f97…cc97a). Still open: genuine Varial (formerly Freighter) extension run, onboarding/fictional-scenario pack review, owner-provided participants |

## Final verification (release candidate code revision `d9cccda`)

| Check | Result |
|---|---|
| Local `scripts/verify-local.sh full` on `bb1c877` (code-identical to `d9cccda`; record `evidence/local-verification/bb1c8777118f-full.json`) | 20 steps, all exit 0: fmt, clippy, Rust tests, native solver, WASM rebuild (== committed `43971620…9630`), TS typecheck and tests, docs check, benchmark smoke, web build, no test signer in bundle, a11y, docs-ui, playground mutation, contract build, archive validation, smoke install. Localnet integration is skipped locally (no Docker) and recorded as skipped |
| GitHub Actions `ci` (manual dispatch, run 49397277921) on `d9cccda` | success, 7 of 7 jobs (actionlint, rust, contract, ts, guards, browser, localnet) |
| `release` dry run `publish=true dry_run=true` (run 49399138551) on `d9cccda` | success: rebuilt WASM == committed == packed, archives validated, clean install smoke-tested; **nothing was published** |
| Tests | API 102, stellar 97 (incl. 37 adversarial bundle tests); a11y 17 pages × 2 widths; keyboard 22 steps |
| Earlier GitHub runs (historical) | `e35917d` ci 49383878089 success; `runtimes` 49380825572 6/6 success on the published `0.1.0-testnet.0` |

Commits after `d9cccda` change documentation and evidence records only. The first full-CI attempt on `546f54e` failed the test-signer guard because a committed evidence record contained the hook name; fixed in `d9cccda` (guard unchanged).

## Owner actions needed

1. npm: Trusted Publishing is configured and proven for all seven packages; revoke both temporary npm tokens and remove the obsolete `NPM_TOKEN` GitHub secret. Optionally move `latest` to `0.1.0-testnet.1` (`npm dist-tag add @clearing-stellar/<pkg>@0.1.0-testnet.1 latest` for each package, needs an owner login).
2. (done: the repository is public)
3. Provide interview/usability participants (or accept the disclosed gap).
4. Confirm competition eligibility for pre-window work; authorize any submission.
5. Revoke the temporary Cloudflare token after the final deployment.

## Production release and acceptance (2026-12-15)

**Deployed.** Frontend: commit `888f589`, one Vercel build (`dpl_Dcab124Scw6bimB7kjASfk5XF4WK`), `clearing-web.vercel.app` aliased to it. Workers: code `9bea07c451317c801f8736bd76baacafe22dcd4b`, primary version `238ee6e0-e92d-4b85-80bc-50981634f4de`, sandbox `d871ba93-567e-4d07-8480-861af70d4ebc`; both `/v1/health` return 200; contract ids, asset identities and solver WASM `43971620…9630` verified through `/v1/config`; D1 databases and contracts untouched (migration state `0008`).

**Defect found by acceptance and fixed.** After a quiet period longer than the RPC `getEvents` scan window the indexer stayed behind the last stored event and missed new events. It now follows the returned end-of-scan cursor (`apps/api/src/reconcile.ts`); a regression test models the window (API suite 103/103). Both Workers were redeployed at `9bea07c`. The earlier superseded Worker revisions are not release records.

**Acceptance on production (genuine Varial extension, three fresh disposable wallets).**
- Flagship A→B 100, B→C 80, C→A 60; A cap 20; B, C min receipt 10: **240 / 210 / 20 / 30**, proposal `prop_714201763ffe074cd33e7157`, independent verification in each browser, three real wallet approvals (counters recorded), settlement tx `4c6113a7c337370a59e0c4fd586cafdaaf9eaca05a857110b16909a49b719abb`, ledger 6261378. In-app and published `@clearing-stellar/cli@0.1.0-testnet.1 verify-bundle --online` both report `EXECUTION_VERIFIED` (math 14/14, execution 24/24). Record: `evidence/testnet/prod-final-acceptance.json`; bundle: `evidence/testnet/prod-final-flagship-bundle.json`.
- CSV interruption recovery: row 1 signed, row 2 declined in the wallet (import stopped), draft restored after reload, Resume registered the rest with two further signatures and no re-signing of row 1; ledger CSV export and invoice history checked (`evidence/testnet/prod-final-csv-recovery.json`).
- Accessibility (axe, 17 pages × 2 widths), keyboard walkthrough (22 steps, 0 problems), docs UI and playground-mutation checks pass on production.
- Wallet declines (genuine extension, production): a declined classic signature creates no row; a declined authorization entry leaves "0 of 3 approvals collected". Evidence: `evidence/testnet/prod-final-edge-cases.json`.
- Expiry and replacement (production, genuine extension, disposable wallets): the proposal with partial approvals showed `EXPIRED plan expired` after its expiry ledger 6262248. From the owning organisation's authenticated session the API answered `prepare-auth` on it with **`PLAN_EXPIRED` (HTTP 410)** and `execute` with `CONFLICT` ("proposal is EXPIRED, not READY"); it stayed `EXPIRED`. A replacement proposal (`prop_19e7124e3db81233fe868cde`) was built from the same obligations, independently verified and approved by all three participants (three further real authorization-entry approvals), and settled in tx `392654b7b71c83db383811e76f8eddd62747fb73782f87fc1751a959972433ff` (ledger 6263734, 10 USDC moved, Horizon effects match). Exactly one settlement exists for those obligations; no duplicate. Evidence: `evidence/testnet/prod-final-edge-cases.json`. Limit: the approvals endpoint was probed with an empty body, which the schema rejects (`BAD_REQUEST`) before any expiry check, so a late *signed* entry was not submitted; the expired-entry rejection rests on `PLAN_EXPIRED` at `prepare-auth`/`execute`, the contract's own expiry check and the API tests.

**Media.** `docs/submission/media/` (see its README for what is real and what is illustrated).

**Recorded production rerun.** A second flagship (240 / 210 / 20 / 30) on fresh disposable wallets was screen-recorded end to end: tx `d534b2c65098eded07a93912d437e4b4720777d405c4f263c5526b0a00bd8309`, ledger 6263851, confirmed on Stellar Expert, `EXECUTION_VERIFIED` by the published CLI (math 14/14, execution 24/24). The authoritative flagship record remains `4c6113a7…719abb`.
