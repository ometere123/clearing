// Bounded read-only load probe for the deployed Worker solver. Requests contain
// deterministic synthetic snapshots and never register obligations or submit
// transactions. Cloudflare CPU is measured separately from scheduled analytics.
import { mkdirSync, writeFileSync } from "node:fs";
import { Rng, SAMPLE_NETWORK } from "@clearing/fixtures";

const API = process.env.API ?? "https://clearing-api.delealufejoel.workers.dev";
const requestCount = Number(process.env.LOAD_REQUESTS_PER_CASE ?? 10);
if (!Number.isInteger(requestCount) || requestCount < 1 || requestCount > 20) throw new Error("LOAD_REQUESTS_PER_CASE must be an integer from 1 to 20");

function snapshot(n: number) {
  const rng = new Rng(20261220 + n);
  const names = Array.from({ length: n }, (_, i) => `LOAD-P${String(i).padStart(3, "0")}`);
  const edges = Array.from({ length: Math.round(n * 2.5) }, (_, i) => {
    let debtor = rng.range(0, n - 1), creditor = rng.range(0, n - 1);
    if (debtor === creditor) creditor = (creditor + 1) % n;
    return { id: `load-${String(i).padStart(4, "0")}`, debtor: names[debtor]!, creditor: names[creditor]!, amount: String(rng.range(10, 1000)), version: 1, weight: rng.range(1, 4), partial_allowed: true };
  });
  const parties = names.map((address) => ({ address, balance: "100000", reserve: "0", max_debit: "100000", min_receipt: "0", policy_version: 1 }));
  return { network: SAMPLE_NETWORK, contract_id: "SYNTHETIC_LOAD", token_id: "SYNTHETIC_LOAD", ledger: 1, objective_version: 1, parties, edges };
}

const pct = (values: number[], p: number) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(sorted.length * p) - 1)] ?? null;
};
async function main() {
const groups: any[] = [];
const started = new Date().toISOString();
for (const parties of [10, 50]) {
  const body = JSON.stringify({ snapshot: snapshot(parties) });
  for (const concurrency of [1, 5, 10]) {
    const observations: any[] = [];
    let next = 0;
    const waveStart = performance.now();
    await Promise.all(Array.from({ length: Math.min(concurrency, requestCount) }, async () => {
      while (true) {
        const index = next++;
        if (index >= requestCount) return;
        const start = performance.now();
        try {
          const response = await fetch(`${API}/v1/solve`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body, signal: AbortSignal.timeout(30_000), cache: "no-store" });
          const json: any = await response.json().catch(() => null);
          observations[index] = { status: response.status, latency_ms: +(performance.now() - start).toFixed(2), solved: json?.result?.status ?? null, verified: json?.verdict?.verified ?? null };
        } catch (error) {
          observations[index] = { status: null, latency_ms: +(performance.now() - start).toFixed(2), error: error instanceof Error ? error.name : "fetch_error" };
        }
      }
    }));
    const elapsed = performance.now() - waveStart;
    const latencies = observations.map((x) => x.latency_ms).filter(Number.isFinite);
    const ok = observations.filter((x) => x.status === 200 && x.solved === "OPTIMAL" && x.verified === true).length;
    groups.push({ parties, obligations: Math.round(parties * 2.5), concurrency, requests: requestCount, successful_verified: ok, errors: requestCount - ok,
      wave_wall_ms: +elapsed.toFixed(2), requests_per_second: +(requestCount / (elapsed / 1000)).toFixed(2), latency_ms: { p50: pct(latencies, 0.5), p95: pct(latencies, 0.95), p99: pct(latencies, 0.99), max: latencies.length ? Math.max(...latencies) : null }, observations });
    console.log(JSON.stringify(groups.at(-1)));
  }
}
const result = { format: "clearing-production-worker-solver-burst/1", api: API, started_at: started, finished_at: new Date().toISOString(),
  scope: "Bounded read-only POST /v1/solve bursts with synthetic inputs; no auth, D1 mutation, obligation registration, proposal, wallet, or settlement. Client wall time includes network. This is not a sustained-load or production-capacity result.",
  max_participants: 50, max_obligations: 125, max_concurrency: 10, request_count_per_case: requestCount, groups };
mkdirSync("evidence/operations", { recursive: true });
const file = `evidence/operations/worker-solver-burst-${started.replaceAll(":", "-")}.json`;
writeFileSync(file, JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify({ file, finished_at: result.finished_at, total_requests: groups.reduce((sum, x) => sum + x.requests, 0), successful_verified: groups.reduce((sum, x) => sum + x.successful_verified, 0) }));
if (groups.some((group) => group.errors > 0)) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "load probe failed");
  process.exitCode = 1;
});
