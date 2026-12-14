import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { Keypair, StrKey } from "@stellar/stellar-sdk";
import { loadReferenceCases, fixtureToSnapshot } from "@clearing/fixtures";
import { buildPlan } from "../src/build-plan";
import { planToScVal } from "../src/client";
import { verifyBundleOffline, type ProofBundle } from "../src/bundle";

const BIN = new URL("../../../target/release/clearing-solve", import.meta.url).pathname;
const solve = (s: unknown) => JSON.parse(spawnSync(BIN, { input: JSON.stringify(s), encoding: "utf8", maxBuffer: 1 << 28 }).stdout);
const contract = StrKey.encodeContract(Buffer.alloc(32, 1)), token = StrKey.encodeContract(Buffer.alloc(32, 2));
void planToScVal;

function makeBundle(): ProofBundle {
  for (const c of loadReferenceCases().filter((x) => x.expected.status === "OPTIMAL")) {
    const snap = fixtureToSnapshot(c); const map = new Map<string, string>();
    const a = (x: string) => map.get(x) ?? (map.set(x, Keypair.random().publicKey()), map.get(x)!);
    const snapshot = { ...snap, contract_id: contract, token_id: token, parties: snap.parties.map((p) => ({ ...p, address: a(p.address) })), edges: snap.edges.map((e) => ({ ...e, debtor: a(e.debtor), creditor: a(e.creditor) })) } as any;
    const result = solve(snapshot);
    if (result.status !== "OPTIMAL") continue;
    try {
      const { plan } = buildPlan({ snapshot, result, contractId: contract, token, expiresLedger: 9000 });
      const planJson = { ...plan, clearings: plan.clearings.map((x) => ({ ...x, amount: x.amount.toString() })), expected_net: plan.expected_net.map(String) } as any;
      const gross = plan.clearings.reduce((s, x) => s + x.amount, 0n).toString();
      return { format: "clearing-proof-bundle/1", network: "testnet", contract_id: contract, token, snapshot, result, plan: planJson, tx_hash: "ab".repeat(32),
        receipt: { batch_id: plan.batch_id, gross_discharge: gross, cash_moved: String(result.cash_moved), snapshot_hash: plan.snapshot_hash, cert_hash: plan.cert_hash, transfers_hash: plan.expected_transfers_hash, ledger: 1234 } };
    } catch { /* zero discharge etc. */ }
  }
  throw new Error("no fixture");
}

describe("proof bundle verification (offline, no trust in any server)", () => {
  it("accepts a consistent bundle", () => { const v = verifyBundleOffline(makeBundle()); expect(v.checks.filter((c) => !c.ok)).toEqual([]); expect(v.ok).toBe(true); });
  it("rejects a tampered certificate", () => { const b = makeBundle(); b.result.D = String(BigInt(b.result.D) + 1n); expect(verifyBundleOffline(b).ok).toBe(false); });
  it("rejects a plan that is not what the certified result implies", () => { const b = makeBundle(); b.plan.clearings[0]!.amount = String(BigInt(b.plan.clearings[0]!.amount) - 1n); expect(verifyBundleOffline(b).ok).toBe(false); });
  it("rejects a snapshot altered after the fact", () => { const b = makeBundle(); b.snapshot.edges[0].amount = String(BigInt(b.snapshot.edges[0].amount) + 1n); expect(verifyBundleOffline(b).ok).toBe(false); });
  it("rejects a receipt that disagrees with the plan, and claims nothing without a receipt", () => {
    const b = makeBundle(); b.receipt!.transfers_hash = "cd".repeat(32); expect(verifyBundleOffline(b).ok).toBe(false);
    const c = makeBundle(); c.receipt = null; const v = verifyBundleOffline(c); expect(v.ok).toBe(false); expect(v.checks.at(-1)!.name).toBe("receipt present");
  });
});
