# Handover

## Current state

- Repository: `/workspace/clearing`; branch `work`; baseline HEAD `8ff1677d646ed8ea9c50d972dad96e762082a228`; was clean at inspection.
- Immediate target: Stellar Hacks: Full Orbit, not an SCF submission. Event close date shown as December 29, 2026. Official page countdown is the source for exact time.
- Hosted frontend currently reports commit `8ff1677...`; API runs on Stellar Testnet, reachable, with indexer seven ledgers behind and one retained historical reconciliation divergence. Current D1 version/remaining match the later indexed discharge event; this was not a fresh contract-state read.
- No DoraHacks submission was made during this work. Do not submit without the owner's explicit authorization.
- Local and Testnet evidence is extensive but not an independent audit, customer validation, legal/accounting review, or Mainnet claim.

## Start here

1. Read `WORLD_CLASS_ROADMAP.md`, `EXECUTION_LOG.md`, `FUNDING_READINESS.md`, `SECURITY_READINESS.md`, `KNOWN_LIMITATIONS.md`.
2. Review `README.md` judge path and `docs/ACCEPTANCE_MATRIX.md` / `docs/EVIDENCE_INDEX.md` for what has evidence.
3. If the discrepancy is revisited, perform a fresh contract read and confirm projection parity. Prior check found current D1 version/remaining match the latest indexed discharge event, but did not read the contract directly.
4. Run local tests/build before changing or promoting the release; see README run commands and `scripts/verify-local.sh`. This environment has no `cargo`; API, web build, docs, schema, optimizer-WASM and CLI checks passed, but native-solver-dependent suites remain unverified here.
5. Recheck official Full Orbit countdown/rules and owner eligibility before the submission deadline.

## Guardrails

- Keep Testnet-only. No Mainnet funds, real customer obligations, external communications, or submission without appropriate owner authorization.
- Keep the existing Git history and provenance. Distinguish pre-window work from work committed after opening; do not imply everything in the repository was created in the scored window.
- Never label synthetic benchmarks as customer evidence or the security review as an independent audit.
- Do not use wallet seeds or credentials from environment files in logs, artifacts, screenshots, or recordings.
