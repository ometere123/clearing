# Final acceptance matrix (100/100 mandate)

Classes: NOT_STARTED · IMPLEMENTED (code exists, not yet tested as claimed) · TESTED (automated tests pass locally/CI) · DEPLOYED (running in production) · INDEPENDENTLY_VERIFIED (checked by a mechanism separate from the implementation, against production) · BLOCKED (named external dependency).

Revision this matrix describes: see `git log`. Production at last check: release `795dc0b` (Worker and frontend). Later commits are not deployed until the release manifest says so. **Nothing below is a claim of completion of the mandate.**

| # | Requirement | Class | Evidence / blocker |
|---|---|---|---|
| 1 | Unified ecosystem: site, app, docs, developer portal, API, SDK, CLI, WASM optimizer, verifier, contract, Judge Lab | DEPLOYED | Vercel + Worker at 795dc0b; unified docs portals `/docs`, `/developers` generated from code |
| 2 | Design system, three distinct navigation environments, screenshot review | IMPLEMENTED (partial) | Route groups `(site)`, `(app)`, `(docs)`: marketing nav+footer, slim app header, single docs header (CI-asserted); docs use the site theme (no separate dark mode). Before/after screenshots at 7 widths in `docs/screenshots/design-review/` for 6 pages only; **the other routes (lab, proof, app sub-pages) have not been reviewed**; no global design-token document; no site-wide dark theme |
| 3 | Zero dead-end lifecycle in the web app (3 orgs, 16 steps incl. dispute resolution, mutual cancel, CSV resume, accounting export) | NOT_STARTED (partial) | Registration, acceptance, delegation, policies, proposals, approvals, execution exist; bilateral resolve/cancel (two signatures on one tx), accounting export, three-org authenticated E2E do not |
| 4 | Audit critical/high issues | BLOCKED/partial | Open: app-vs-financial-entity permissions, versioned commitments incl. due dates, archival/restore, relayer sequence coordination review, durable projection recovery tests; see `docs/ACCEPTANCE_MATRIX.md` |
| 5 | Mathematical model, certificates, exact comparators, large amounts | TESTED | Rust+TS differential tests, adversarial certificate tests (verifier 38), exact comparators in `packages/baselines` (13), `benchmarks/RESULTS.md` |
| 6 | Developer portal: every endpoint/contract fn/event/error/SDK export/CLI command documented; OpenAPI; examples | DEPLOYED (pending redeploy of latest) | `pnpm docs:check` now also compiles every generated SDK example against the real SDK and derives arguments from real signatures; **still missing**: immutable release-pinned source links, separate browser/Node/Python integration guides, playground idempotency-key control and confirmation invalidation on argument change |
| 7 | npm distribution (7 packages under `@clearing-stellar`) | DEPLOYED | Published 2026-12-14 at `0.1.0-testnet.0` (`testnet` tag); `npm audit signatures` verified; see `docs/PACKAGES.md`. Trusted Publishing / provenance **not yet configured** (published from a local session with an automation token, no provenance); token revocation pending |
| 8 | Independent developer acceptance from the registry | INDEPENDENTLY_VERIFIED (partial) | `external-acceptance/` passed against registry-installed packages with real terminal output in `docs/EXTERNAL_ACCEPTANCE.md`; covers steps 1-9 (an "external application" is a script, not an app); browser/Windows/other Node versions untested |
| 9 | Flagship 240/210/20/30 evidence, bundles, trusted contract identity, structured failures | INDEPENDENTLY_VERIFIED (Testnet) | `evidence/testnet/bundle-flagship-*.json` verified `EXECUTION_VERIFIED` online by CLI against Stellar RPC on 2026-12-14; verification depends on RPC retention (~7 days) — long-term archive strategy not implemented |
| 10 | Judge journey without wallet | IMPLEMENTED | Judge Lab, verifier playground, tamper button, downloads; no moderated judge walkthrough has been performed |
| 11 | Operational readiness: measured production resources, interruption/rate-limit/ambiguous-outcome tests | NOT_STARTED (partial) | Health endpoint, idempotency, rate limits and `SUBMISSION_UNKNOWN` exist and are unit-tested; no production interruption drills or resource measurements recorded |
| 12 | Market validation | BLOCKED | Interview instrument exists; **no interviews conducted**; requires external participants |
| 13 | Competitive analysis incl. "Cycles" | IMPLEMENTED | `docs/COMPETITIVE_MATRIX.md` covers 11 repos from READMEs; "Cycles" is **not yet assessed** (no repository identified); no competitor results reproduced |
| 14 | This matrix, with CI on the final revision | IMPLEMENTED | CI must be re-run on the final revision |
| 15 | Submission package (video, thumbnail, screenshots, copy) | NOT_STARTED (partial) | Draft exists; media must be regenerated after final deploy; no DoraHacks submission without owner approval |
| 16 | Three adversarial review passes | NOT_STARTED | |

| 17 | External beta (3–10 participants) | NOT_STARTED | Technical gates: hosted USDC three-wallet browser journey PASSED (`evidence/testnet/hosted-usdc-journey.json`, settlement tx 88c78f97…cc97a). Still open: genuine Varial (formerly Freighter) extension run, onboarding/fictional-scenario pack review, owner-provided participants |

## Owner actions needed

1. npm: provide a publish credential reachable inside the sandbox, or enable Trusted Publishing for the six packages; confirm scope ownership. Revoke it after release.
2. Set default branch `main`; delete the session branch; make the repository public after a final secret scan.
3. Provide interview/usability participants (or accept the disclosed gap).
4. Confirm competition eligibility for pre-window work; authorize any submission.
5. Revoke the temporary Cloudflare token after the final deployment.
