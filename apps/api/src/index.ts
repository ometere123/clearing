import { createApp } from "./app";
import type { Env } from "./env";
import { getChain } from "./hooks";
import { housekeeping, indexOnce, reconcileObligations, resolveInFlight, withLease } from "./reconcile";

export { ProposalCoordinator } from "./coordinator";
const app = createApp();

export default {
  fetch: app.fetch,
  /** Cron Triggers: every job takes a D1 lease so overlapping invocations (or retries) never run concurrently. */
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    const now = Math.floor(Date.now() / 1000);
    const chain = getChain(env);
    const contract = env.CLEARING_CONTRACT_ID;
    // One per-minute cron fans out by cadence (Workers Free allows 5 cron triggers per account, so we use a single one).
    // Legacy per-cadence cron strings are still honoured if a paid plan configures them.
    const minute = new Date(now * 1000).getUTCMinutes();
    const every = controller.cron === "* * * * *";
    const runIndexer = every || controller.cron === "* * * * *";
    const runReconcile = (every && minute % 5 === 0) || controller.cron === "*/5 * * * *";
    const runHousekeeping = (every && minute === 17) || controller.cron === "17 * * * *";
    const job = async () => {
      if (runIndexer && contract) {
        await withLease(env, "indexer", 55, now, async () => { await indexOnce(env, chain, contract, now); await resolveInFlight(env, chain, now); });
      }
      if (runReconcile && contract) {
        await withLease(env, "reconcile", 240, now, () => reconcileObligations(env, chain, contract, 20, now));
      }
      if (runHousekeeping) {
        await withLease(env, "housekeeping", 300, now, () => housekeeping(env, now));
      }
    };
    ctx.waitUntil(job().catch((e) => console.error("cron failed", controller.cron, e instanceof Error ? e.message : "error")));
  },
} satisfies ExportedHandler<Env>;
