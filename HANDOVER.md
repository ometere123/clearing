# Handover

Updated 2026-12-20 after post-deployment Worker observation.

## Authoritative repository and release state

- Repository: `/workspace/clearing`; `main` is authoritative at `c67151f3941940e51676202a8035cb3adf356618`. `work` is an ancestor of `main`; its local ref is queued for cleanup after final evidence and deployment checks. No unique commit is outstanding on it.
- GitHub Actions CI run `50560564189` is green on `c67151f`; all seven jobs passed, including browser accessibility and Stellar Quickstart localnet integration.
- D1 migration `0009_scheduled_work_bounds.sql` is applied to both `clearing-usdc` and `clearing` sandbox databases. Five scheduler indexes and the durable `scheduler_cursors` table are present.
- Primary Worker `clearing-api`: version `6e02d3e8-8b29-4301-a707-a402e418f4a0`, deployment `2e868470-03e1-4f92-9799-3485dd740983`, release SHA `c67151f…`, cron `* * * * *`.
- Sandbox Worker `clearing-api-sandbox`: version `305c1719-b0f2-4c9d-a782-86094686fbd1`, deployment `02195dc1-2441-42b9-88fd-9d22fe93fe84`, release SHA `c67151f…`, schedule changed to `* * * * *` at 00:50:25 UTC. Cloudflare analytics shows the first new-cron run at 01:00:33 UTC; minute cadence continued through 01:11:33 UTC.
- Existing secret bindings `AUTH_ENC_KEY` and `RELAYER_SECRET` were inherited by name during Worker version upload. Secret values were neither read nor changed.
- The public frontend still reports commit `8ff1677d646ed8ea9c50d972dad96e762082a228` at `/release`. The merged app changes are not yet on the production alias. After Worker verification, make one final `[deploy]` commit and verify the Vercel alias; `apps/web/vercel.json` intentionally skips commits without `[deploy]`.
- No Full Orbit or SCF submission has been made. The official deadline date is December 29, 2026; the exact cutoff time remains unverified. Do not submit on the owner's behalf.

## Scheduled Worker design and evidence

- The Cloudflare account currently has five occupied cron slots, matching the documented Workers Free limit. Keep one minute trigger per Clearing Worker; do not add cron triggers owned by unrelated projects.
- Indexing and in-flight transaction resolution run every minute. Reconciliation runs at UTC minutes divisible by 10; housekeeping runs at minute 17. Dispatch uses `controller.scheduledTime`, not actual wake-up time.
- Per invocation bounds: two pages × 50 events, 10 pending-projection rows per drain pass, five in-flight attempts, two READY proposals, and ten reconciliation obligations. D1 cursors/queues preserve progress. Indexing/resolution, reconciliation and housekeeping have separate leases (120, 180 and 300 seconds).
- Local verification on this release: API tests 110/110, API typecheck, docs check and Wrangler dry run passed. Tests cover bounded/resumable indexing, projection draining, round-robin fairness, expired-lease takeover, exception release, concurrent lease exclusion and cron dispatch.
- Full runtime data is preserved in `evidence/operations/worker-runtime-postdeploy-2026-12-20.json`. Cloudflare returned 36 scheduled records through 01:11:58 UTC, all successful, with zero resource-exceeded. Current-cron counts are 22 primary and 12 sandbox, plus two transitional old sandbox events. Primary CPU median/p95/max: 57.295/280.499/445.165 ms; sandbox current-cron median/p95/max: 53.9145/134.205/134.205 ms.
- At 01:12:52 UTC health reported Testnet, release `c67151f`, migration 0009, no gap, and indexer lag 11 primary / 4 sandbox ledgers. Across post-transition samples, lag varied 1–11 primary and 2–12 sandbox ledgers. At the 01:11:48 UTC D1 snapshot, both databases had zero pending projections, unresolved attempts and READY proposals; projected obligations were 26/4. Reconciliation cursors advanced at :00/:10, most recently 01:10:57 UTC primary and 01:10:33 UTC sandbox. This is a small sample, not a sustained reliability guarantee.
- Historical baseline: 16 generic `exceededResources` results among 2,284 primary Worker invocations on 2026-12-19. Cloudflare's status does not identify the failed runtime limit or code phase. Keep this baseline visible and collect multiple full ten-minute cycles before making a reliability claim.

## Next actions

1. Run `pnpm docs:check`, validate the JSON evidence/status files and inspect the final diff.
2. Make one final `[deploy]` commit from `main` so the existing Vercel release convention builds the updated product; verify the production `/release` SHA and API health/config.
3. Confirm `main` contains all work, that `work` has no unique commits, then delete the redundant local and any remote `work` ref if one exists.
4. Keep the small sample and historical generic resource-error baseline visible; collect longer telemetry under realistic load before asserting reliability improvement.

## Guardrails and unresolved external work

- Testnet only. No Mainnet funds, customer assets or external agreements. The live application currently has `demo_live=false`.
- Preserve the Git history and `docs/submission/ORIGINALITY_AND_TIMELINE.md`; do not rewrite timestamps or imply all development began during the scored period.
- Do not turn synthetic results, Testnet transactions or internal reviews into customer adoption, revenue or independent-audit claims.
- Independent audit, customer interviews, legal/accounting review and exact Full Orbit cutoff remain external/pending requirements.
