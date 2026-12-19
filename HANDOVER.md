# Handover

## Current state

- Repository: `/workspace/clearing`; branch `work`; last committed HEAD is baseline `f7e6da6` with an active, uncommitted implementation pass. Preserve all Git timestamps and the current commit chain.
- Immediate target: Stellar Hacks: Full Orbit, not an SCF submission. Verified date is December 29, 2026; exact close time is unverified because official live access currently presents a human-verification challenge. Read the official countdown before submission.
- Hosted frontend still reports commit `8ff1677...`; API runs on Stellar Testnet. Its 2026-12-19 health read showed indexer lag of 7 ledgers and one retained historical reconciliation divergence; projected version/remaining match the later indexed event, not a fresh contract-state read.
- Rust 1.97.0/Cargo are installed. `stellar-cli 30.0.1` is installed from the official GitHub release with its published SHA-256 verified. Add `/home/agent/.cargo/bin` to PATH for Rust/CLI commands.
- Workspace cycle removed. Latest full TypeScript typecheck and suite pass: 284 tests. `stellar contract build --package clearing` and `pnpm docs:gen` pass. `scripts/verify-local.sh full` has not yet passed on this implementation candidate; run it before any deployment or release claim.
- Main code change: strict CSV import now preserves valid UTC due dates on-chain and shows them in preview; SDK date/quoting regressions are covered. The code has not been deployed. New captured footage is in `evidence/video/2026-12-19/` and Horizon lookups for the historical Testnet transactions are in `evidence/testnet/horizon-lookup-2026-12-19.json`.
- Required originality/timeline disclosures live in `docs/submission/ORIGINALITY_AND_TIMELINE.md`; Git history remains unchanged.
- No DoraHacks submission was made. Do not submit without the owner's explicit authorization. Local/Testnet evidence is not an independent audit, customer validation, legal/accounting review, or Mainnet claim.

## Start here

1. Read `WORLD_CLASS_ROADMAP.md`, `EXECUTION_LOG.md`, `FUNDING_READINESS.md`, `SECURITY_READINESS.md`, `KNOWN_LIMITATIONS.md`.
2. Review `README.md` judge path and `docs/ACCEPTANCE_MATRIX.md` / `docs/EVIDENCE_INDEX.md` for what has evidence.
3. Run the full gate from the repo root: `PATH=/home/agent/.cargo/bin:$PATH scripts/verify-local.sh full`. Resolve any failures, then update `EXECUTION_LOG.md`, `docs/ACCEPTANCE_MATRIX.md`, `EVIDENCE_INDEX.md` and this handover.
4. Commit the tested milestone without altering timestamps; push a work branch only after the local gate passes, then build and inspect a Vercel preview before deciding about production promotion.
5. If the API discrepancy is revisited, perform a fresh contract read and confirm projection parity. Earlier comparison used indexed events only.
6. Recheck the official Full Orbit countdown/rules and owner eligibility before the deadline.

## Guardrails

- Keep Testnet-only. No Mainnet funds, real customer obligations, external communications, or submission without appropriate owner authorization.
- Keep the existing Git history and `docs/submission/ORIGINALITY_AND_TIMELINE.md` disclosure. Distinguish pre-window work from work committed after opening; do not imply everything in the repository was created in the scored window.
- Never label synthetic benchmarks as customer evidence or the security review as an independent audit.
- Do not use wallet seeds or credentials from environment files in logs, artifacts, screenshots, or recordings.
