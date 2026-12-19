# Known limitations

- Testnet only; not independently audited and not ready for real customer funds.
- No market interviews, customers, pilots, revenue, or external beta outcomes are evidenced.
- Performance/comparison benchmark uses synthetic seeded networks; no competitor executable or real invoice dataset was compared.
- Exact optimality for indivisible obligations is bounded at 8 per snapshot; beyond the boundary, solver statuses do not claim optimality and are not executable.
- Atomic transaction size is bounded by measured Soroban resource results; measurements on 3/6/12-party examples do not imply arbitrary-scale support.
- Ledger archival/restoration after TTL expiry has not been demonstrated; recorded TTL is finite (about 59.5 days in prior measurements).
- One wallet (Varial/formerly Freighter) has genuine extension evidence. Other wallet compatibility is not established.
- Hosted API health at the 2026-12-19 check reported one retained historical reconciliation divergence. D1 projection version and remaining amount match the later indexed discharge event; no fresh contract-state read was made in this review.
- On-chain settlement of token transfers does not itself settle or novate a real-world invoice. Legal, tax, accounting, dispute and insolvency treatment require qualified review and participant agreements.
- Invoice/counterparty data and policies are sensitive. Confidentiality requirements and privacy-preserving design have not received external customer or legal validation.
- Full administrative/business workflow integrations and large-scale batch obligation registration are incomplete or bounded as documented in acceptance/security matrices.
- A failed or expired RPC history window may prevent online proof retrieval; preserve independent evidence bundles and understand public ledger retention limits.

## Current verification environment

- The clean local release gate on source commit 5778a27 passed 19 of 20 steps; only the disposable Quickstart localnet could not start. The managed 7.9 GB overlay could not unpack the image even after 4.0 GB was free. The failure records are in evidence/local-verification/5778a27f1eda-full.json and evidence/local-verification/localnet-quickstart-storage-2026-12-19.txt. No container was left running.
- The equivalent Rust-solver/TypeScript-verifier/Soroban settlement integration completed on public Stellar Testnet with disposable accounts and a throwaway contract; Horizon independently confirmed the transaction. This does not relabel the localnet gate as passed.
- The due-date CSV source change is deployed to a Vercel review preview and passed browser validation using a synthetic CSV and mocked API responses. It has not been promoted to the production frontend, whose release is recorded in docs/ACCEPTANCE_MATRIX.md. The preview check did not execute a wallet transaction or verify the imported due date on chain.
