import { snapshotHash } from "@clearing/schema";
import { verifyResult } from "@clearing/verifier";
import { buildPlan } from "./build-plan";

/** A self-contained settlement proof. It carries everything needed to re-derive, WITHOUT trusting Clearing's servers:
 *  the snapshot the parties approved, the optimizer's result with its certificate, the on-chain plan, and the claimed receipt/tx. */
export interface ProofBundle {
  format: "clearing-proof-bundle/1";
  network: string; contract_id: string; token: string;
  snapshot: any; result: any;
  plan: { batch_id: string; snapshot_hash: string; cert_hash: string; expected_transfers_hash: string; expires_ledger: number; clearings: { id: string; expected_version: number; amount: string }[]; participants: { address: string; expected_policy_version: number }[]; expected_net: string[] };
  tx_hash: string | null;
  receipt: { batch_id: string; gross_discharge: string; cash_moved: string; snapshot_hash: string; cert_hash: string; transfers_hash: string; ledger: number } | null;
}
export interface BundleCheck { name: string; ok: boolean; detail?: string }

/** Offline verification: every check is recomputed locally from the bundle's own contents. */
export function verifyBundleOffline(b: ProofBundle): { ok: boolean; checks: BundleCheck[] } {
  const checks: BundleCheck[] = [];
  const add = (name: string, ok: boolean, detail?: string) => checks.push({ name, ok, detail });
  if (b?.format !== "clearing-proof-bundle/1") { add("format", false, "unknown bundle format"); return { ok: false, checks }; }
  add("format", true);
  let verdict: any;
  try { verdict = verifyResult(b.snapshot, b.result); add("optimality certificate verifies against the snapshot", !!verdict.verified && b.result.status === "OPTIMAL", verdict.verified ? undefined : JSON.stringify(verdict.errors).slice(0, 300)); }
  catch (e: any) { add("optimality certificate verifies against the snapshot", false, String(e.message)); return { ok: false, checks }; }
  add("snapshot hash matches the plan", snapshotHash(b.snapshot) === b.plan.snapshot_hash, snapshotHash(b.snapshot));
  add("certificate hash matches the plan", b.result.certificate_hash === b.plan.cert_hash);
  let rebuilt: any = null;
  try {
    rebuilt = buildPlan({ snapshot: b.snapshot, result: b.result, contractId: b.contract_id, token: b.token, expiresLedger: b.plan.expires_ledger }).plan;
    const same = rebuilt.batch_id === b.plan.batch_id && rebuilt.expected_transfers_hash === b.plan.expected_transfers_hash
      && JSON.stringify(rebuilt.clearings.map((c: any) => [c.id, c.expected_version, c.amount.toString()])) === JSON.stringify(b.plan.clearings.map((c) => [c.id, c.expected_version, String(c.amount)]))
      && JSON.stringify(rebuilt.participants) === JSON.stringify(b.plan.participants)
      && JSON.stringify(rebuilt.expected_net.map(String)) === JSON.stringify(b.plan.expected_net.map(String));
    add("the settlement plan is exactly what the certified result implies (independently rebuilt)", same);
  } catch (e: any) { add("the settlement plan is exactly what the certified result implies (independently rebuilt)", false, String(e.message)); }
  if (b.receipt) {
    const gross = b.plan.clearings.reduce((a, c) => a + BigInt(c.amount), 0n).toString();
    add("receipt is bound to this plan (batch, snapshot, certificate, transfers, gross discharge)",
      b.receipt.batch_id === b.plan.batch_id && b.receipt.snapshot_hash === b.plan.snapshot_hash && b.receipt.cert_hash === b.plan.cert_hash
      && b.receipt.transfers_hash === b.plan.expected_transfers_hash && b.receipt.gross_discharge === gross);
    add("cash moved equals the certified cash", b.receipt.cash_moved === String(b.result.cash_moved));
  } else add("receipt present", false, "bundle has no receipt: nothing is claimed as settled");
  return { ok: checks.every((c) => c.ok), checks };
}
