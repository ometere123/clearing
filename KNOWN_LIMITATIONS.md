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
- Cloudflare recorded 16 generic `exceededResources` outcomes on the scheduled Worker on 2026-12-19; all occurred on the previous combined one-minute trigger. The responsible runtime limit and code phase were not captured. The current design preserves one-minute indexing and resolution and dispatches bounded reconciliation every ten minutes within the same invocation, because all five account cron slots are occupied. The combined peak still requires deployment and post-deployment CPU/resource measurements before reliability can be claimed; see `evidence/operations/worker-runtime-before-2026-12-19.json` and the quota inventory.

## Current verification environment

- The historical local release-gate attempt on `5778a27` passed 19/20 steps because the managed Cloud overlay could not unpack Stellar Quickstart; its local failure evidence remains at `evidence/local-verification/5778a27f1eda-full.json` and `evidence/local-verification/localnet-quickstart-storage-2026-12-19.txt`. The current GitHub Actions CI on `e18cc8d` passed all seven jobs, including a fresh Quickstart localnet deployment and contract integration. The environment constraint is no longer an unresolved test blocker.
- The disposable Testnet integration at `evidence/testnet/integration-1797721714787.json` verifies a leap-day due timestamp survives contract registration and acceptance, then confirms optimizer/verifier agreement, rejected missing authorization, three participant signatures, exact post-state and replay refusal. It is not a customer invoice or a UI wallet journey.
- The due-date CSV interface passed browser acceptance on review preview commit `e18cc8d`, using synthetic data and mocked API responses; no wallet transaction was submitted. The separate Testnet integration verifies contract behavior, not the hosted CSV-to-wallet workflow. Production promotion is tracked in `docs/ACCEPTANCE_MATRIX.md`.
