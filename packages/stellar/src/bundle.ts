import { snapshotHash } from "@clearing-stellar/schema";
import { verifyResult } from "@clearing-stellar/verifier";
import { rpc } from "@stellar/stellar-sdk";
import { sha256Hex } from "@clearing-stellar/schema";
import { buildPlan } from "./build-plan";
import { verifySettlementExecution, type TxEvidence } from "./execution";
import type { Plan } from "./plan";

/** A self-contained settlement proof. It carries everything needed to re-derive, WITHOUT trusting Clearing's servers:
 *  the snapshot the parties approved, the optimizer's result with its certificate, the on-chain plan, and the claimed receipt/tx. */
export interface InvoiceState { id: string; before_remaining: string; discharged: string; after_remaining: string }
export interface ProofBundle {
  /** v1 carried only the mathematics and receipt; v2 adds the executing transaction itself, the contract code identity and invoice-level states. */
  format: "clearing-proof-bundle/1" | "clearing-proof-bundle/2";
  /** v2 */ tx_evidence?: TxEvidence | null;
  /** v2: sha256 of the contract WASM the settlement ran on (checkable online against the deployed instance). */ contract_wasm_sha256?: string;
  /** v2: per-invoice before / after, derived from the certified snapshot and the plan (cross-checked against the discharged events). */ invoice_states?: InvoiceState[];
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
  if (b?.format !== "clearing-proof-bundle/1" && b?.format !== "clearing-proof-bundle/2") { add("format", false, "unknown bundle format"); return { ok: false, checks }; }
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

export type BundleStatus = "MATHEMATICALLY_VERIFIED" | "EXECUTION_VERIFIED" | "UNVERIFIED" | "EVIDENCE_UNAVAILABLE";
export interface BundleVerdict { status: BundleStatus; math: { ok: boolean; checks: BundleCheck[] }; execution: { status: "EXECUTION_VERIFIED" | "EVIDENCE_UNAVAILABLE" | "UNVERIFIED" | "NOT_CHAIN_CONFIRMED" | "UNTRUSTED_CONTRACT"; checks: BundleCheck[]; note: string } }

function planOf(b: ProofBundle): Plan {
  return { version: 1, batch_id: b.plan.batch_id, token: b.token, expires_ledger: b.plan.expires_ledger, snapshot_hash: b.plan.snapshot_hash, objective_version: Number(b.snapshot.objective_version), cert_hash: b.plan.cert_hash,
    clearings: b.plan.clearings.map((c) => ({ id: c.id, expected_version: c.expected_version, amount: BigInt(c.amount) })), participants: b.plan.participants, expected_net: b.plan.expected_net.map((x) => BigInt(x)), expected_transfers_hash: b.plan.expected_transfers_hash };
}

/** Full offline verdict. Distinguishes what the file proves by itself (mathematics + internal consistency) from what only the chain can confirm.
 *  An internally consistent offline bundle is NEVER reported as EXECUTION_VERIFIED: that status needs `confirmExecutionOnline`. */
export function verifyBundle(b: ProofBundle, passphrase = "Test SDF Network ; September 2015"): BundleVerdict {
  const math = verifyBundleOffline(b);
  const mathOk = math.ok || (math.checks.every((c) => c.ok || c.name === "receipt present")); // a bundle without receipt can still be mathematically sound
  const exec: BundleVerdict["execution"] = { status: "EVIDENCE_UNAVAILABLE", checks: [], note: "" };
  if (!mathOk) return { status: "UNVERIFIED", math, execution: { ...exec, status: "UNVERIFIED", note: "the mathematics or plan failed verification" } };
  if (b.format !== "clearing-proof-bundle/2" || !b.tx_evidence) { exec.note = "no transaction evidence in this bundle: nothing is claimed about on-chain execution"; return { status: "MATHEMATICALLY_VERIFIED", math, execution: exec }; }
  const r = verifySettlementExecution(b.tx_evidence, { passphrase, contractId: b.contract_id, tokenId: b.token, plan: planOf(b), receiptLedger: b.receipt?.ledger });
  exec.checks = r.checks;
  const inv: BundleCheck[] = [];
  if (b.invoice_states) {
    const byId = new Map(b.plan.clearings.map((c) => [c.id, BigInt(c.amount)]));
    const edges = new Map<string, any>((b.snapshot.edges as any[]).map((e) => [e.id, e]));
    const ok = b.invoice_states.every((s) => { const e = edges.get(s.id), d = byId.get(s.id) ?? 0n; return !!e && s.before_remaining === String(e.amount) && BigInt(s.discharged) === d && BigInt(s.after_remaining) === BigInt(e.amount) - d; })
      && b.invoice_states.length === (b.snapshot.edges as any[]).length;
    inv.push({ name: "invoice-level before/after states match the certified snapshot and the plan", ok });
  }
  exec.checks = [...r.checks, ...inv];
  if (!exec.checks.every((c) => c.ok)) { exec.status = "UNVERIFIED"; exec.note = "the embedded transaction evidence contradicts the plan"; return { status: "UNVERIFIED", math, execution: exec }; }
  exec.status = "NOT_CHAIN_CONFIRMED"; exec.note = "the embedded transaction is internally consistent with the plan, but this offline check cannot prove the chain contains it (run the online confirmation)";
  return { status: "MATHEMATICALLY_VERIFIED", math, execution: exec };
}

/** A Clearing deployment the verifier already trusts, independent of any bundle. A bundle cannot create its own anchor by supplying a matching hash. */
export interface TrustAnchor { label: string; contractId: string; tokenId: string; wasmSha256: string }
const V2 = "1f2f963a3c34e402f5472d51ee837e75dae0762d7a7ae2289c7f5f7d08c6569b";
/** Deployments published by this project (Stellar Testnet only; see deployments/*.json and evidence/). Pass your own list to verify other deployments. */
export const KNOWN_DEPLOYMENTS: readonly TrustAnchor[] = [
  { label: "Primary hosted deployment (Circle Testnet USDC)", contractId: "CBYTDWS4P7RJR73UTXCF23FZ5HESZIQ7HG655Z3RWJZ2ODQABTQGBTSW", tokenId: "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA", wasmSha256: V2 },
  { label: "CLRUSD sandbox deployment", contractId: "CAVLOS45PYAXMLD4ACFPEQEF47QL5XL3E5BO2JVZZGLUXSMH4SKMGMMA", tokenId: "CDKZBYEH5Z6MYPUEORZC6WQIPYODL5HPNQL2TVBMLL4EYKHZYWXGPRBN", wasmSha256: V2 },
  { label: "Evidence deployment (Circle Testnet USDC)", contractId: "CB5IL6I2OAMB4MU56WBW7YMLG3PSNBMLDTMFH77YUJ3HF4PQMOAMWJ3R", tokenId: "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA", wasmSha256: V2 },
  { label: "Evidence deployment (CLRUSD)", contractId: "CAAW5J4DTVVHKRREPLUTANCPYGDLBJ2CKIE525SGEBD2MN5PSE3XAGLB", tokenId: "CB46X6Y6IB3AUN6QZJEW5JUU7EOXNJ6QOKSBRUIGLJX2ZMBVDZ3UYBIP", wasmSha256: V2 },
];

/** Ask the public RPC whether the chain really holds exactly this transaction and runs exactly this contract code. NOT_FOUND is never a pass. */
export async function confirmExecutionOnline(b: ProofBundle, v: BundleVerdict, rpcUrl: string, fetchImpl: typeof fetch = fetch, trusted: readonly TrustAnchor[] = KNOWN_DEPLOYMENTS): Promise<BundleVerdict> {
  if (v.execution.status !== "NOT_CHAIN_CONFIRMED" || !b.tx_evidence) return v;
  // The strongest status needs a contract identity established OUTSIDE the bundle: the (contract, token) pair must be a trusted anchor and the bundle must declare that anchor's code hash.
  const anchor = trusted.find((a) => a.contractId === b.contract_id && a.tokenId === b.token);
  if (!anchor) return { ...v, status: "MATHEMATICALLY_VERIFIED", execution: { ...v.execution, status: "UNTRUSTED_CONTRACT", note: "this contract and token are not a deployment the verifier trusts; execution is not verified (supply the deployment as a trust anchor if you trust it)" } };
  if (b.contract_wasm_sha256 !== anchor.wasmSha256) return { ...v, status: "UNVERIFIED", execution: { ...v.execution, status: "UNVERIFIED", checks: [...v.execution.checks, { name: "bundle declares the trusted contract code hash", ok: false }], note: "the bundle does not declare the trusted code hash for this deployment" } };
  const checks: BundleCheck[] = [];
  let live: any = null;
  try {
    const res = await fetchImpl(rpcUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getTransaction", params: { hash: b.tx_evidence.tx_hash } }) });
    live = (await res.json() as any).result;
  } catch { return { ...v, status: "MATHEMATICALLY_VERIFIED", execution: { ...v.execution, status: "EVIDENCE_UNAVAILABLE", note: "the public RPC could not be reached; the chain was not consulted" } }; }
  if (!live || live.status === "NOT_FOUND") return { ...v, status: "MATHEMATICALLY_VERIFIED", execution: { ...v.execution, status: "EVIDENCE_UNAVAILABLE", note: "the public RPC does not hold this transaction (never executed, or older than its retention window): not verified" } };
  const evs = ((live.events?.contractEventsXdr ?? []) as string[][]).flat();
  checks.push({ name: "chain reports SUCCESS at the bundle's ledger", ok: live.status === "SUCCESS" && Number(live.ledger) === b.tx_evidence.ledger });
  checks.push({ name: "chain's envelope equals the bundle's envelope", ok: live.envelopeXdr === b.tx_evidence.envelope_xdr });
  checks.push({ name: "chain's emitted events equal the bundle's events", ok: JSON.stringify(evs) === JSON.stringify(b.tx_evidence.contract_events_xdr) });
  {
    try {
      const wasm = await new rpc.Server(rpcUrl).getContractWasmByContractId(b.contract_id);
      checks.push({ name: "deployed contract code hash equals the trusted anchor's code hash", ok: sha256Hex(new Uint8Array(wasm)) === anchor.wasmSha256 });
    } catch (e: any) { checks.push({ name: "deployed contract code hash equals the trusted anchor's code hash", ok: false, detail: String(e.message).slice(0, 100) }); }
  }
  const ok = checks.every((c) => c.ok);
  return { ...v, status: ok ? "EXECUTION_VERIFIED" : "UNVERIFIED", execution: { status: ok ? "EXECUTION_VERIFIED" : "UNVERIFIED", checks: [...v.execution.checks, ...checks], note: ok ? "the public chain confirms this exact transaction, its events and the contract code" : "the chain disagrees with the bundle" } };
}
