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

## Scheduled Worker budgets and recovery

The previous production measurement did not expose per-trigger results. Cloudflare's account analytics check on 2026-12-19 found 16 `exceededResources` invocations among 2,284 `clearing-api` invocations (0.70%). All 16 were scheduled events from `* * * * *`, with HTTP status 0; their CPU samples ranged from 50.0 to 216.7 ms. The failed events include minutes outside the five-minute reconciliation cadence, so reconciliation alone does not account for the failures. Cloudflare's outcome is generic and does not identify CPU versus memory/startup/another runtime limit. The worker had no logpush and no configured observability; no phase-level logs were available. Full rows and the exact limitation are in `evidence/operations/worker-runtime-before-2026-12-19.json`.

The work-branch scheduler changes separate the jobs and cap each invocation:

| Trigger | Work | Bound and durable progress |
|---|---|---|
| `* * * * *` | Index events and resolve in-flight settlements | At most 2 event pages × 50 events; at most 10 queued projections per drain pass; at most 5 pending attempts plus 2 READY proposals. Event cursor, projection queue and proposal round-robin cursor are persisted. |
| `*/10 * * * *` | Re-read projected obligations against Soroban state | At most 10 obligations per run; persistent round-robin cursor prevents missing rows from starving later rows. Separate lease and invocation. |
| `17 * * * *` | Expiry housekeeping | One hourly batch under its own lease. |
| sandbox `*/5 * * * *` | Indexing/resolution; reconciliation at minutes divisible by 10; housekeeping at minute 0 | Explicitly tested dispatch for every configured expression. |

The page cap allows up to 100 new events per minute; excess backlog advances from the durable cursor over later runs. D1 indexes bound the scheduled queries for queued projections, pending attempts, ready proposals, settlement events and reconciliation rows. Leases last 120 seconds for indexing and 180 seconds for reconciliation, exceeding the one-minute trigger interval; after a hard interruption, the lease expires and persisted cursors/queues resume the work. Local tests cover pagination, interruption/replay, queue limits, round-robin fairness and dispatch. These are workload bounds, not a Cloudflare CPU guarantee.

**Post-deployment measurement is required.** Record per-cron invocation counts, CPU-time quantiles, resource-exceeded outcomes, health/indexer lag, pending-projection count and unresolved attempts after deploying the change. The previous mixed `/v1/solve` p99 cannot substitute for this measurement.
