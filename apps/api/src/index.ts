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
    const job = async () => {
      if (controller.cron === "* * * * *" && contract) {
        await withLease(env, "indexer", 55, now, async () => { await indexOnce(env, chain, contract, now); await resolveInFlight(env, chain, now); });
      } else if (controller.cron === "*/5 * * * *" && contract) {
        await withLease(env, "reconcile", 240, now, () => reconcileObligations(env, chain, contract, 20, now));
      } else if (controller.cron === "17 * * * *") {
        await withLease(env, "housekeeping", 300, now, () => housekeeping(env, now));
      }
    };
    ctx.waitUntil(job().catch((e) => console.error("cron failed", controller.cron, e instanceof Error ? e.message : "error")));
  },
} satisfies ExportedHandler<Env>;
