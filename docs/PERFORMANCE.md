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

The earlier mixed production aggregate did not expose per-trigger results. A later Cloudflare scheduled-event query for 2026-12-19 found 16 `exceededResources` invocations among 2,284 `clearing-api` invocations (0.70%). All 16 were scheduled events from `* * * * *`, with HTTP status 0; their CPU samples ranged from 50.0 to 216.7 ms. The failed events include minutes outside the five-minute reconciliation cadence, so reconciliation alone does not account for the failures. Cloudflare's outcome is generic and does not identify CPU versus memory/startup/another runtime limit. The worker had no logpush and no configured observability; no phase-level logs were available. Full rows and the exact limitation are in `evidence/operations/worker-runtime-before-2026-12-19.json`.

The scheduler keeps a one-minute Cloudflare tick and caps each invocation. Cloudflare's live
account inventory showed all five available cron-trigger slots in use across five Workers;
the documented Workers Free limit is five. Separate production triggers for the ten-minute
reconciliation and hourly housekeeping were therefore not deployable. The dispatcher uses
`controller.scheduledTime` (UTC) so delayed execution does not shift cadence:

| Configured trigger / due minute | Work | Bound and durable progress |
|---|---|---|
| `* * * * *`, every minute | Index events and resolve in-flight settlements | At most 2 event pages × 50 events; at most 10 queued projections per drain pass; at most 5 pending attempts plus 2 READY proposals. Event cursor, projection queue and proposal round-robin cursor are persisted. Both production and sandbox use this tick. |
| Same trigger, UTC minutes divisible by 10 | Also re-read projected obligations against Soroban state | At most 10 obligations; persistent round-robin cursor prevents missing rows from starving later rows. A distinct lease protects this work. It shares the scheduled invocation with minute indexing, so the combined bound—not a separate invocation—is the operational limit. |
| Same trigger, UTC minute 17 | Also run expiry housekeeping | One hourly batch under its own lease, alongside the minute index/resolve pass. |
| Supported dedicated expressions | `*/10 * * * *` dispatches reconciliation; `17 * * * *` dispatches housekeeping; legacy `*/5 * * * *` dispatches indexing plus its minute-based maintenance cadence | Unit tests cover each expression, including the currently configured one-minute trigger and every dedicated/legacy case. |

The page cap allows up to 100 new events per minute; excess backlog advances from the durable cursor over later runs. D1 indexes bound the scheduled queries for queued projections, pending attempts, ready proposals, settlement events and reconciliation rows. Leases last 120 seconds for indexing and 180 seconds for reconciliation; after a hard interruption, a lease expires and persisted cursors/queues resume the work. Local tests cover pagination, interruption/replay, queue limits, round-robin fairness, concurrent claims and dispatch. These are workload bounds, not a Cloudflare CPU guarantee. The ten-minute run still combines bounded reconciliation with indexing; live telemetry must confirm that this peak is safe.

**Post-deployment measurement.** The first short sample is preserved at `evidence/operations/worker-runtime-after-start-2026-12-20.json`. The full Cloudflare GraphQL event rows and live health/D1 snapshots are in `evidence/operations/worker-runtime-postdeploy-2026-12-20.json`.

The follow-up query covered 2026-12-20 00:50–01:15 UTC and returned 36 scheduled records through 01:11:58 UTC. The current `* * * * *` cron produced 22 primary and 12 sandbox events; the sandbox also had two `*/5 * * * *` events during trigger propagation. Every returned event succeeded; there were zero `exceededResources` outcomes in the 36 rows. CPU time (Cloudflare `cpuTimeUs`) was:

| Worker and observed cron | Runs | CPU min / median / p95 / max |
|---|---:|---:|
| `clearing-api`, `* * * * *` | 22 | 28.568 / 57.295 / 280.499 / 445.165 ms |
| `clearing-api-sandbox`, `* * * * *` | 12 | 22.760 / 53.915 / 134.205 / 134.205 ms |
| `clearing-api-sandbox`, transitional `*/5 * * * *` | 2 | 58.831 / 101.272 / 143.713 / 143.713 ms |

The p95 uses nearest-rank over the small sample. The primary peak was 445.165 ms at 01:10:57 UTC; it completed successfully. The sandbox switched from observed `*/5` events at 00:50:27 and 00:55:27 to one-minute events beginning 01:00:33. The API health snapshots showed no event gap; after transition, sampled lag varied from 1–11 ledgers (primary) and 2–12 (sandbox). At 01:12:52, lag was 11 and 4 ledgers respectively. The 01:11:48 D1 snapshot had 0 pending projections, 0 unresolved attempts and 0 READY proposals in both databases (26 and 4 projected obligations); reconciliation cursors had advanced at 01:10:57 and 01:10:33 UTC.

The prior baseline remains 16 generic `exceededResources` results among 2,284 primary invocations on 2026-12-19 (0.70%). The current 36-row sample is too small to establish that the historical failure rate is eliminated. Cloudflare's generic error does not identify CPU versus another runtime limit, and this observation does not establish an account CPU budget or prove the cause of the earlier failures. The 445 ms peak merits continued monitoring under higher workload. Cloudflare documents that Cron Trigger changes can take up to 15 minutes to propagate: <https://developers.cloudflare.com/workers/configuration/cron-triggers/>.

**One-hour follow-up (2026-12-20 03:27:15–04:27:15 UTC).** Cloudflare's `workersInvocationsScheduled` returned 59 primary Worker records, all `success`, with no `exceededResources`. CPU was p50 67.572 ms, p95 209.638 ms, p99/max 271.263 ms (nearest-rank percentiles). Exact returned rows and query window are in `evidence/operations/worker-runtime-hourly-2026-12-20-0427.json`. The last returned event was 04:25:57 although the production D1 cursor showed an update at 04:26:57, so Cloudflare analytics ingestion was incomplete at query time or one event was absent from the analytics response. Recheck after the ingestion window before interpreting it as a missed scheduled invocation. This is still a one-hour observation, not a 24-hour reliability or capacity claim.

**Live projection queue observation.** At 04:26:59.222 UTC, direct read-only D1 showed two durable pending projection rows (`max_attempts = 0`) enqueued at 04:26:57. A nearby health read at 04:27:08 reported RPC healthy, no index gap and 11-ledger lag. At 04:28:52.478 the same D1 count was zero, 113 seconds after the first query. See `evidence/operations/pending-projection-drain-2026-12-20.json`. This one observation is consistent with the bounded scheduled drain recovering a small queue over subsequent runs; it does not establish a sustained backlog bound.

The low-rate public health sampler started at 04:15:36 UTC and is configured for 24 hours at one sample per minute. At 05:28:38 UTC it had 74 samples with zero HTTP/status failures; public health endpoint latency p50/max was 592.5/927 ms and reported indexer lag ranged 7–44 ledgers (latest 8), with no detected gap. Its JSONL stream is under `evidence/operations/worker-health-*.jsonl`; the run is **in progress**, so no 24-hour result is claimed. The endpoint does not expose pending-projection counts; those are separate D1 snapshots above. A conservative config-read concurrency probe (1, 5 and 10 concurrent clients, 20 requests per phase) is recorded separately and is not a maximum-capacity claim.

**Conservative public API probe (2026-12-20 04:39 UTC).** `scripts/load-test-public-api.mjs` issued 20 GETs to the lightweight `/v1/config` endpoint at concurrency 1, 5 and 10. All 60 returned valid configuration with no errors. Throughput was 4.78 / 14.08 / 32.10 requests/s; p50 was 199 / 338 / 252 ms and p95 was 309 / 423 / 363 ms, respectively (nearest-rank). Exact per-request results are in `evidence/operations/public-api-load-2026-12-20T04-39-02-901Z.json`. This modest burst is not sustained load and does not exercise indexing, settlement or expensive solve routes; it must not be presented as maximum sustainable throughput.
