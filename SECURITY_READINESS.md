# Security readiness

## Current status

- Testnet only; no real customer assets or obligations. No independent professional security audit has been completed.
- Contract, API, certificate verifier, authorization, replay, stale-state, policy, idempotency, tenant isolation and recovery cases have automated tests; see `docs/SECURITY_MATRIX_STATUS.md`.
- Current deployed Worker health was reachable at the 2026-12-19 check, indexer lag was 7 ledgers with no detected gap, and one historical reconciliation divergence was retained. Current projection version/remaining match the latest indexed discharge event; a fresh contract read remains a stronger verification step.
- Contract/resource measurements exist for selected Testnet cases (including a 12-party ring). They are not a universal capacity guarantee.

## Material open items

- Independent contract and application security audit; remediation and retest.
- Live TTL archival/restoration demonstration; current retention is finite and measured near 59.5 days in prior records.
- Production Worker CPU/endpoint budgets and sustained load measurements.
- Broader wallet matrix and authenticated browser journey coverage.
- More exhaustive fuzzing and real Durable Object interruption/eviction behavior.
- Operational runbooks for key rotation, incident response, backups, indexer discrepancy triage and recovery.
- Privacy and threat review for obligation graph, counterparty identity, amounts and policy data.

Automated tests are evidence of tested cases only, not assurance against unknown defects. Do not call the system audited, production secure, or safe for real assets.
