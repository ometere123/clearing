---
title: Proof bundles
group: Optimizer and proofs
order: 31
summary: Schema, statuses and verification.
---
Schema `clearing-proof-bundle/2`. Fetch from `GET /v1/orgs/:org/proposals/:id/bundle` or download the flagship bundles in [Downloads](/developers/downloads).

| Status | Exit code | Meaning |
|---|---|---|
| `EXECUTION_VERIFIED` | 0 | Math checks plus Stellar transaction/receipt/events verified |
| `MATHEMATICALLY_VERIFIED` | 3 | Internally consistent only |
| `UNVERIFIED` | 1 | A check failed |
| `EVIDENCE_UNAVAILABLE` | 1 | Chain evidence unavailable |

```bash
clearing verify-bundle bundle-flagship-clrusd.json
```

> **Warning:** `MATHEMATICALLY_VERIFIED` does not establish that anything executed on-chain.
