# Handover

## Current state

- Workspace: /workspace/clearing, branch work. Preserve the complete Git history and all disclosures. The timeline/originality disclosure is docs/submission/ORIGINALITY_AND_TIMELINE.md.
- Active target: Stellar Hacks: Full Orbit, not SCF. The official date is December 29, 2026; exact cutoff time remains unverified because the event page requires its live countdown and is behind a human-verification challenge. No submission has been made.
- Recent code milestones: e446e19 adds strict CSV validation and preserves optional UTC due dates; f4bc397 makes browser/localnet/package verification environment-aware; 5778a27 sends the docs UI's live playground check through the deployed same-origin route. The last full local gate was run clean at 5778a27. Later changes are focused verification plumbing, documentation, evidence and a Testnet transaction recorder.
- Local release gate: 19/20 steps passed on 5778a27. The only failed step is Quickstart localnet: its rootless VFS image cannot unpack in the managed 7.9 GB overlay even after freeing 4.0 GB. Evidence: evidence/local-verification/5778a27f1eda-full.json and evidence/local-verification/localnet-quickstart-storage-2026-12-19.txt. No container was left behind. A full localnet rerun needs a larger disk or a runner with more storage.
- Real Testnet integration: passed with throwaway accounts, a disposable Clearing contract and test CLRUSD asset. Missing participant authorization was rejected before submission, three participant entries signed, receipt/balances/remaining obligations matched chain state, and replay was rejected. Horizon independently confirms transaction cfa0758ebac1d7500e3fa9ef407a38462f867b1d6fcabbb6f8d1a8dc2ec618ea at ledger 6339009. Evidence: evidence/testnet/integration-1797718704433.json and evidence/testnet/integration-run-2026-12-19.log. The matching StellarExpert recording is evidence/video/2026-12-19/testnet-integration-settlement.mp4.
- The API and deployed docs playground passed live read-only acceptance. The package archive smoke is now offline and passes independently of hosted service availability. Local standalone Next rewrites ignore the environment HTTPS proxy, so the browser check uses local pages for layout and the deployed site for the same-origin live API request.
- The due-date CSV change remains source-only until the frontend preview and deployment are verified. Confirm the current public /release SHA before making a production claim. The existing production USDC flagship and the new disposable Testnet integration are separate evidence.
- Rust 1.97.0/Cargo and stellar-cli 30.0.1 are installed. Prepend /home/agent/.cargo/bin to PATH. The target/ci and target/release Cargo caches were cleaned to fit the attempted Quickstart pull; target/release/clearing-solve and target/wasm32v1-none/release/clearing.wasm were retained. A full Rust rerun will rebuild its caches.

## Start here

1. Check git status and recent commits; read EXECUTION_LOG.md, docs/ACCEPTANCE_MATRIX.md, EVIDENCE_INDEX.md and KNOWN_LIMITATIONS.md.
2. Check the live Full Orbit countdown, required fields and eligibility on the official page; do not bypass its verification challenge.
3. Build and inspect a Vercel preview of the due-date CSV source change. Test the import preview, date validation and contract registration path; only then consider the authorized production update.
4. For localnet, use scripts/run-localnet-integration.sh on a machine with enough storage, or run the CI localnet job after the current code is committed and accessible there. Do not change the recorded local gate failure to a pass.
5. Review the existing narrated launch video plus the new testnet explorer recording. Prepare final demo and submission claims from verified evidence only.
6. Owner reviews eligibility, final copy and countdown, then submits to DoraHacks if desired. Do not submit to DoraHacks or SCF on the owner's behalf.

## Guardrails

- Testnet only. No Mainnet funds, customer assets, agreements, outside outreach or submission without the appropriate owner authorization.
- Keep timeline disclosures and Git commit timestamps accurate. Do not imply that all repository work began in the scored period.
- Do not describe synthetic results as customer outcomes, Testnet transactions as production adoption, or automated security work as an independent audit.
- Never place wallet seeds, credentials or private business data in evidence, logs, screenshots or recordings.
