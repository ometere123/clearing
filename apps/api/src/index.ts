import { createApp } from "./app";
import type { Env } from "./env";
import { getChain } from "./hooks";
import { housekeeping, indexOnce, reconcileObligations, resolveInFlight, withLease } from "./reconcile";

export { ProposalCoordinator } from "./coordinator";
const app = createApp();

export type ScheduledJobs = { indexer: boolean; reconcile: boolean; housekeeping: boolean };

/** Cloudflare account cron slots are shared account-wide. Keep Clearing on one-minute
 * triggers and dispatch its bounded work by scheduled UTC minute: light indexing and
 * resolution every minute, reconciliation every ten minutes, housekeeping at :17. The
 * explicit dedicated-cron cases remain supported if a future account has spare slots. */
export function scheduledJobs(cron: string, now: Date): ScheduledJobs {
  const minute = now.getUTCMinutes();
  switch (cron) {
    case "* * * * *":
      return { indexer: true, reconcile: minute % 10 === 0, housekeeping: minute === 17 };
    case "*/5 * * * *":
      return { indexer: true, reconcile: minute % 10 === 0, housekeeping: minute === 0 };
    case "*/10 * * * *":
      return { indexer: false, reconcile: true, housekeeping: false };
    case "17 * * * *":
      return { indexer: false, reconcile: false, housekeeping: true };
    default:
      return { indexer: false, reconcile: false, housekeeping: false };
  }
}

const INDEX_PAGE_SIZE = 50;
const INDEX_MAX_PAGES = 2;
const INDEX_LEASE_SECONDS = 120;
const RECONCILE_LEASE_SECONDS = 180;
const HOUSEKEEPING_LEASE_SECONDS = 300;

/** Emit only phase boundaries, timings and safe numeric outcomes. Never log transaction,
 * participant, invoice, RPC response, or exception message data from scheduled work. */
export async function measureScheduledPhase<T>(
  cron: string,
  scheduledTime: number,
  phase: string,
  work: () => Promise<T>,
): Promise<T> {
  const started = Date.now();
  const base = { cron, scheduled_at: new Date(scheduledTime).toISOString(), phase };
  console.log(JSON.stringify({ ...base, event: "scheduled_phase_start" }));
  try {
    const result = await work();
    console.log(JSON.stringify({
      ...base,
      event: "scheduled_phase_finish",
      outcome: result === "LEASE_HELD" ? "lease_held" : "success",
      duration_ms: Date.now() - started,
    }));
    return result;
  } catch (error) {
    const name = error instanceof Error && /^[A-Za-z][A-Za-z0-9]{0,59}$/.test(error.name) ? error.name : "Error";
    console.error(JSON.stringify({
      ...base,
      event: "scheduled_phase_finish",
      outcome: "error",
      error_type: name,
      duration_ms: Date.now() - started,
    }));
    throw error;
  }
}

export default {
  fetch: app.fetch,
  /** Every run is bounded and lease-protected. The scheduled timestamp, not actual wake-up
   * time, selects cadence; D1 cursors and queues make interrupted work resumable. */
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    const now = Math.floor(Date.now() / 1000);
    const chain = getChain(env);
    const contract = env.CLEARING_CONTRACT_ID;
    const jobs = scheduledJobs(controller.cron, new Date(controller.scheduledTime));
    const job = async () => {
      if (jobs.indexer && contract) {
        await measureScheduledPhase(controller.cron, controller.scheduledTime, "indexer_lease", () =>
          withLease(env, "indexer", INDEX_LEASE_SECONDS, now, async () => {
            await measureScheduledPhase(controller.cron, controller.scheduledTime, "index_once", () =>
              indexOnce(env, chain, contract, now, INDEX_PAGE_SIZE, INDEX_MAX_PAGES));
            await measureScheduledPhase(controller.cron, controller.scheduledTime, "resolve_in_flight", () =>
              resolveInFlight(env, chain, now, 5, 2));
          }));
      }
      if (jobs.reconcile && contract) {
        await measureScheduledPhase(controller.cron, controller.scheduledTime, "reconcile_lease", () =>
          withLease(env, "reconcile", RECONCILE_LEASE_SECONDS, now, () =>
            measureScheduledPhase(controller.cron, controller.scheduledTime, "reconcile_obligations", () =>
              reconcileObligations(env, chain, contract, 10, now))));
      }
      if (jobs.housekeeping) {
        await measureScheduledPhase(controller.cron, controller.scheduledTime, "housekeeping_lease", () =>
          withLease(env, "housekeeping", HOUSEKEEPING_LEASE_SECONDS, now, () =>
            measureScheduledPhase(controller.cron, controller.scheduledTime, "expiry_housekeeping", () => housekeeping(env, now))));
      }
    };
    ctx.waitUntil(job().catch((error) => {
      const name = error instanceof Error && /^[A-Za-z][A-Za-z0-9]{0,59}$/.test(error.name) ? error.name : "Error";
      console.error(JSON.stringify({ event: "scheduled_job_failed", cron: controller.cron, scheduled_at: new Date(controller.scheduledTime).toISOString(), error_type: name }));
    }));
  },
} satisfies ExportedHandler<Env>;
