---
title: Independent proof verification
group: Verification
order: 40
summary: Proof bundles, statuses, and what each proves.
---
A **proof bundle** (`clearing-proof-bundle/2`) packages the snapshot, solver result, certificate, plan, transaction hash, receipt and events.

| Status | Meaning |
|---|---|
| `MATHEMATICALLY_VERIFIED` | Bundle is internally consistent and the certificate checks; no chain evidence was verified |
| `EXECUTION_VERIFIED` | The above, plus the transaction, receipt and events were verified against Stellar evidence |
| `UNVERIFIED` | A check failed |
| `EVIDENCE_UNAVAILABLE` | Chain evidence could not be retrieved (for example, outside RPC retention) |

> **Warning:** An internally consistent bundle does **not** independently establish that anything executed on a blockchain. Only `EXECUTION_VERIFIED` does.

CLI: `verify-bundle <file>` exits 0 for `EXECUTION_VERIFIED`, 3 for `MATHEMATICALLY_VERIFIED`, 1 otherwise. Flagship bundles for CLRUSD and Circle USDC are in [Downloads](/developers/downloads).
