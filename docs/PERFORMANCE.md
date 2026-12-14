# Production Worker performance

Measured against the deployed Worker `clearing-api` (Cloudflare account analytics, GraphQL `workersInvocationsAdaptive`, last hour at measurement time, 93 requests, 0 errors, all status `success`).

| Metric | Value |
|---|---|
| CPU time p50 | 42.5 ms |
| CPU time p99 | 257.8 ms |
| Wall time p50 | 380.8 ms |
| Wall time p99 | 5,991 ms |

These include every request in the hour (config reads, scheduled/cron invocations, and 28 `/v1/solve` calls from `scripts/measure-prod-solve.ts`), so they are a mixture, not a per-endpoint figure. The p99 wall time is dominated by cron invocations that wait on Stellar RPC.

Client-observed `/v1/solve` round trips from the build container (`evidence/prod-solve-latency.json`, 7 samples per size, includes network): 50 parties / 125 obligations: median 113 ms, max 136 ms; smaller sizes are faster. Every response verified.

**Limits and caveats.** The CPU limit that applies depends on the Workers plan of the account; this document does not claim headroom against it beyond the observed p99. Per-endpoint CPU budgets are not enforced in code; protection is body-size caps, schema bounds on party/edge counts and rate limiting. Larger networks should be solved in the browser Web Worker (the API solve endpoint is a convenience).
