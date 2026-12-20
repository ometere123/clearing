# Handover

Updated 2026-12-20 13:31 UTC. This continues the release work from the deployed Worker observability checkpoint and records the owner's refreshed Cloudflare token validation, current local release gates, and the incomplete health observation.

## Authoritative release state

- Repository: `/workspace/clearing`, branch `main`. Runtime source SHA: `2509c4a7f5ebca9c4d458c3dc080fd8fd8fd9a6c`.
- Vercel automatically deployed qualifying main commit `2509c4a7f5ebca9c4d458c3dc080fd8fd8fd9a6c` as Production deployment `dpl_H3Re4NMVMisM34ys3XjQeat1yK7L`, target `production`, with alias `clearing-web.vercel.app`. `/release` returned the exact SHA. `/`, `/demo`, `/lab`, `/docs`, `/developers/quickstart`, `/proof/latest`, `/release`, `/v1/config`, and `/v1/health` all returned HTTP 200. No Preview was manually promoted.
- Production Worker `clearing-api`: version `305d331c-4bea-4360-8c55-cf7843139b92`, deployment `1fef8098-cd0f-4038-a6c8-195288b6c64a`, 100% traffic, Testnet. Scheduled phase logs are enabled. The `* * * * *` trigger is unchanged.
- Sandbox Worker `clearing-api-sandbox`: version `76bca938-b287-4b02-97aa-28172f636611`, deployment `6083f9eb-7558-4814-83de-e57312caf6f6`, 100% traffic, Testnet CLRUSD sandbox. The `* * * * *` trigger is unchanged. `AUTH_ENC_KEY` and `RELAYER_SECRET` binding names are present; their values are not in evidence.
- Both live Worker health endpoints report `ok`, Testnet RPC healthy, no index gap, and release SHA `2509c4a7f5ebca9c4d458c3dc080fd8fd8fd9a6c`. Read-only D1 at 12:35 UTC found zero pending projections, unresolved attempts, or READY proposals in each database; primary has 51 projected obligations and sandbox 4.
- GitHub Actions run `50621451713` completed successfully with 7/7 jobs on the exact runtime SHA. It includes TypeScript/API/SDK/CLI tests, Biome lint, Rust optimizer/differential/contract tests, Soroban host TTL regression, browser accessibility/layout/docs/playground tests, and Stellar Quickstart localnet integration.
- The updated `CLOUDFLARE_TOKEN` authenticates through Wrangler to the intended Clearing account. The sandbox Worker secret inventory lists `AUTH_ENC_KEY` and `RELAYER_SECRET`; secret values were not read, echoed, or changed in this validation. The restored sandbox deployment remains version 76 at 100%.
- A second read-only check after the owner's token update successfully listed sandbox deployment history and secret names. No remote mutation was made, so the latest token's script/secret write permission is not independently re-probed; evidence: `evidence/operations/cloudflare-auth-check-2026-12-20T13-30Z.json`.
- A production dependency audit found Varial's semver 7.8.4 pin below the patched 7.8.6 release. `pnpm-workspace.yaml` now overrides semver to 7.8.6 and the lockfile is regenerated. `pnpm audit --prod` is clean; `pnpm why semver -r` confirms only 7.8.6 is installed.
- Post-fix local release checks passed: Biome lint (324 files), workspace typecheck, TypeScript tests (292/292), `docs:check`, the Next.js production build (79 static pages), seven package archive checks, and a clean npm install/package smoke test. Exact-commit GitHub CI has not yet run for these pending changes.

## Scheduled Worker findings

- Production observability deployment is recorded in `evidence/deployments/2026-12-20-worker-observability-deployment.json`. Per-phase data and the D1 snapshots are in `evidence/operations/worker-phase-observation-2026-12-20T12-12-12-57Z.json`.
- The extended primary post-deployment log query through 12:56:50 UTC contained 284 events: 44 complete minute-phase cycles, 4 successful ten-minute reconciliations and 1 successful housekeeping run. Cloudflare analytics through 12:55:59 returned 44 successes and 0 errors; CPU min/median/p95/p99/max was 22.766/52.528/153.768/250.089/250.089 ms over 216 subrequests.
- Sandbox version 76 had 23 complete minute-phase cycles and 2 successful reconciliations in the same observation interval. Analytics returned 22 successes and 0 errors; CPU min/median/p95/p99/max was 20.433/35.380/103.499/142.134/142.134 ms over 84 subrequests. The earlier phase count appeared short because the latest finish records had not ingested; a repeat query found all expected pairs. These short windows are not a sustained reliability/capacity claim.
- `/v1/health` and `/v1/config` returned healthy Testnet configuration. Read-only D1 showed no pending work. No production D1 rows were changed during checks.
- Historical `exceededResources` outcomes remain unresolved: 16/2,284 on 2026-12-19 and five in the 10:00–10:30 UTC window on 2026-12-20. They predate phase logs; generic Cloudflare status and available CPU samples do not identify the runtime limit or responsible phase. Current short clean windows do not prove remediation. Keep this unresolved.
- At 13:18:51 UTC the separate 24-hour public health monitor (PID 109267) had 278 of 1,440 expected samples, zero failed health checks, zero index gaps, and zero sampling gaps. Latency p50/p95/p99/max was 586/702/815/1001 ms; index lag p50/p95/p99/max was 11/11/59/83 ledgers. The complete sample snapshot is recorded with SHA-256 in the supervision file. It remains incomplete. The process can continue while the managed Cloud environment remains alive; environment teardown can still stop it. Do not wait solely for it to finish.
- Follow up after its intended end with `pnpm worker:health:summary evidence/operations/worker-health-2026-12-20T08-41-51.366Z.jsonl`. Preserve the summary and query the matching 24-hour scheduled analytics by Worker version and cron. Take read-only D1 snapshots of both databases and compare queue depths/cursors. Report sampling gaps and version boundaries; the public health sampler does not measure CPU or D1 queue depth.

## Recovery, security, and product evidence

- The sandbox observability upload at 12:03 briefly omitted secret bindings. The rollback restored old code but not those bindings. The owner subsequently updated the Cloudflare token; Wrangler account identity and versioned secret-write access were verified. Two disposable Testnet sandbox secrets were written without displaying values, and version 76 was deployed. The disposable relayer public key is in the deployment evidence; private key material was not recorded in Git.
- The dated-invoice flow was already exercised with genuine Varial/Freighter extensions in two isolated browser profiles. The 09:21 run covers invalid dates, duplicate rows, declined registration and settlement signatures, reload/resume, due-date persistence, deadline-aware optimization, atomic settlement, and online proof verification. Transaction, bundle, verification output, and video manifest are indexed in `docs/EVIDENCE_INDEX.md`.
- Soroban TTL host regression passed the exact-commit CI run. It simulates ledger advancement in the SDK host; it is not a public Testnet archive/restore demonstration. Public Testnet TTL remained about 54 days at the latest report.
- The primary security and mathematical invariants remain covered by Rust/contract tests, API replay/authorization tests, and independent certificate verification. No independent professional security audit is claimed.

## npm release gate

- Registry reads confirm all seven published `@clearing-stellar/*` packages have `0.1.0-testnet.1` on the `testnet` tag; `latest` remains `.0`.
- The workspace now stages `@clearing-stellar/sdk` and `@clearing-stellar/cli` `0.1.0-testnet.2`; this carries the post-.1 due-date-aware CSV parser and the CLI's matching SDK dependency. Other packages remain `.1` and should not be republished without changes.
- Release automation was updated to validate heterogeneous package versions and smoke-install the seven actual tarballs. It remains Trusted Publishing/OIDC only. Nothing has been published as `.2` yet.
- Local preflight is recorded in `evidence/releases/2026-12-20-npm-preflight.json`: candidate archive hashes, clean-install smoke, WASM digest, and the fact that the local `NPM_TOKEN` was not used. The workflow still must run on the exact pushed commit, then actual published artifacts need online Testnet receipt verification.
- Run the release workflow only after pushing these changes and confirming all seven CI jobs are green on the exact main commit. The workflow itself rebuilds and checks WASM, typechecks/tests/docs, validates tarballs for exports/declarations/bin/license/secrets/workspace specifiers, installs candidate archives in a clean project, then publishes only versions missing from npm. After publication, install the actual registry artifacts in another clean directory and run the CLI online verifier against a genuine public Testnet settlement bundle. Add package-specific tags only after registry checks succeed.

## Remaining external or time-dependent work

- Complete the running 24-hour observation; do not claim it complete until its summarizer exits 0 with no sampling gaps.
- The historical Worker resource-limit cause cannot be recovered from pre-observability invocations; future telemetry may catch recurrence but cannot reconstruct past phases.
- Public-network Soroban archive/restore and provider-controlled Durable Object eviction remain unverified; host/runtime tests cover the available deterministic paths.
- Customer interviews, external adoption, independent professional audit, legal/accounting review, and hackathon submission require external participation or owner action.
- No Full Orbit or SCF submission has been made. Preserve accurate repository history and chronology.
