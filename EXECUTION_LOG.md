# Execution log

## 2026-12-19 — Full Orbit readiness pass

- Established baseline at repository commit `8ff1677d646ed8ea9c50d972dad96e762082a228`; working tree was clean.
- Confirmed the repository already includes product, local-run instructions, demo video/captions/source, benchmark data/scripts, proof bundles, contract references, security/acceptance matrices, and deployment records. No submission is recorded in repository materials.
- Read official event details and rules via the public DoraHacks pages (links in `FUNDING_READINESS.md`). Confirmed the December 29, 2026 closing date, public source/README requirement, a working Stellar deployment with verifiable contract or transactions, clear run steps/live link, optional demo video, and 30/25/25/20 judging categories. Rules state only work done in the submission period is scored.
- Compared provenance against Git history: the recorded initial implementation commit is `ba668acf...`, timestamped `2026-12-13T23:06:40Z`; submission opening is listed as `2026-12-14T16:00Z`. Current history contains 77 commits since opening. Kept the provenance file and history; this is material information for owner eligibility/review.
- Verified live frontend `/release`: `8ff1677d...`, `main`. Verified Worker `/v1/health`: status `ok`, Testnet RPC reachable, indexer lag 7 ledgers, no detected event gap, and `recorded_discrepancies: 1`. Read the retained discrepancy metadata and compared the current D1 projection with the latest indexed on-chain obligation event: it is a historical divergence record; the projection version and remaining amount match the later discharge event. No contract write or private obligation values were retrieved. This check relied on indexed events, not a fresh contract read. Verified `/v1/config`: expected contract/token/network and solver hash are reported. This is not proof of a new live settlement; published transaction evidence is separately recorded in repo.
- Read baseline test/acceptance records. The most recent full recorded CI is earlier than current HEAD, and current HEAD has not yet been reverified during this pass. Run appropriate local checks before a release claim.
- No runtime behavior change, deployment, external submission, paid service, or financial action performed in this pass; the API/OpenAPI reference and local package-manager build-script allowlist changed as described below.
- Corrected the API reference for `recorded_discrepancies`: it is a retained historical record count, not an unresolved-alert count. Regenerated API/OpenAPI docs from source; `docs-check` passes (40 articles, 60 endpoints/operations, 28 contract functions, 7 CLI commands, 9 SDK examples).
- Installed workspace dependencies with the declared lockfile. Because this environment supplied pnpm 11 rather than the repository-pinned 10.28, explicitly permitted only the existing `esbuild` and `workerd` postinstall scripts (platform binary selection/validation); `pnpm-workspace.yaml` records that allowlist.
- Verification on current tree: web production build passes; API typecheck passes; API tests pass (103); optimizer package tests pass (4); schema tests pass (18); CLI tests pass (3); SDK tests pass (3, 1 skipped). `pnpm -r test` initially reports the existing fixtures/schema task cycle; with cycles allowed, Rust-dependent verifier, Soroban, and baselines suites cannot execute correctly without the native `target/release/clearing-solve` binary because Rust/cargo is not installed. Soroban run: 60 passed, 12 failed for missing native solver, 25 skipped; baselines: 6 passed, 7 blocked for the same reason. This is an environment verification gap, not a green full-suite result.
- Live read-only checks: frontend `/`, `/demo`, `/lab`, `/proof/latest`, `/developers`, `/release` all returned HTTP 200. `/release` matches HEAD `8ff1677...`. Horizon independently reports the documented replacement settlement successful at ledger 6263734.
- `pnpm docs:gen` could not complete because it requires the Rust-built `target/wasm32v1-none/release/clearing.wasm`; it did regenerate API/OpenAPI artifacts before reaching that missing input. Follow-up `docs-check` passes.

## Next actions

1. If further operational assurance is needed, perform a fresh contract read and compare it with the current projection.
2. Run full Rust-enabled verification on final candidate and compare current live release SHA.
3. Owner checks registration/eligibility and final DoraHacks form; submission remains owner-authorized only.
4. Refresh `EVIDENCE_INDEX.md` and save final commit/recording manifest before deadline.
