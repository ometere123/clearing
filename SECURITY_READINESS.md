# Security readiness

## Current status

- Testnet only; no real customer assets or obligations. No independent professional security audit has been completed.
- Contract, API, certificate verifier, authorization, replay, stale-state, policy, idempotency, tenant isolation and recovery cases have automated tests; see `docs/SECURITY_MATRIX_STATUS.md`.
- Read-only deployed Worker health/config check at `evidence/deployments/2026-12-19-api-runtime-check.json`: HTTP 200, Testnet RPC reachable, indexer lag 3 ledgers and no detected gap. The API reports one retained reconciliation record; API documentation states that count is historical and does not mean a discrepancy remains unresolved. Contract state was not queried as part of this health check.
- Cloudflare analytics showed 16 `exceededResources` scheduled invocations out of 2,284 Worker invocations on 2026-12-19; the generic status does not identify the specific runtime limit. A bounded, resumable scheduler is on `main`. The account has five cron schedules in use; the current design keeps minute indexing/resolution and runs bounded reconciliation every ten minutes in the same scheduled invocation. Post-deployment measurement of that combined peak is still required. See `evidence/operations/worker-runtime-before-2026-12-19.json` and `evidence/operations/cloudflare-cron-quota-2026-12-20.json`.
- Contract/resource measurements exist for selected Testnet cases (including a 12-party ring). They are not a universal capacity guarantee.

## Material open items

- Independent contract and application security audit; remediation and retest.
- Live TTL archival/restoration demonstration; current retention is finite and measured near 59.5 days in prior records.
- Post-deployment per-cron CPU/resource and indexing-lag measurements; no per-endpoint CPU budget or independent sustained production load test is established.
- Broader wallet matrix and authenticated browser journey coverage.
- More exhaustive fuzzing and real Durable Object interruption/eviction behavior.
- Operational runbooks for key rotation, incident response, backups, indexer discrepancy triage and recovery.
- Privacy and threat review for obligation graph, counterparty identity, amounts and policy data.

Automated tests are evidence of tested cases only, not assurance against unknown defects. Do not call the system audited, production secure, or safe for real assets.
