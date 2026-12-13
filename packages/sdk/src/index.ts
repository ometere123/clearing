// @clearing/sdk: typed client for the Clearing API, a local WASM solver, and the independent verifier — one import for integrators.
import { readFileSync } from "node:fs";
import { parseSnapshot, snapshotHash, type Snapshot } from "@clearing/schema";
import { verifyResult, type Verdict } from "@clearing/verifier";

export { parseSnapshot, snapshotHash, verifyResult };
export type { Snapshot, Verdict };
export { buildPlan, obligationId, planId, Chain, TESTNET } from "@clearing/stellar";

export class ClearingApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly details?: unknown) { super(message); }
}

export interface ClientOptions { baseUrl: string; fetch?: typeof fetch; cookie?: string; csrfToken?: string }

/** Thin typed wrapper over the public HTTP API. Authenticated org routes need a session cookie + CSRF token + Idempotency-Key per mutation. */
export class ClearingClient {
  constructor(private o: ClientOptions) {}
  private async call<T>(method: string, path: string, body?: unknown, idemKey?: string): Promise<T> {
    const h: Record<string, string> = { "content-type": "application/json" };
    if (this.o.cookie) h.cookie = this.o.cookie;
    if (method !== "GET") { if (this.o.csrfToken) h["x-csrf-token"] = this.o.csrfToken; if (idemKey) h["idempotency-key"] = idemKey; }
    const r = await (this.o.fetch ?? fetch)(this.o.baseUrl.replace(/\/$/, "") + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    const j: any = await r.json().catch(() => ({}));
    if (!r.ok) throw new ClearingApiError(r.status, j?.error?.code ?? "UNKNOWN", j?.error?.message ?? r.statusText, j?.error?.details);
    return j as T;
  }
  health() { return this.call<any>("GET", "/v1/health"); }
  config() { return this.call<any>("GET", "/v1/config"); }
  solve(snapshot: Snapshot) { return this.call<{ result: any; verdict: Verdict }>("POST", "/v1/solve", { snapshot }); }
  verifyCertificate(snapshot: Snapshot, result: unknown) { return this.call<{ verdict: Verdict }>("POST", "/v1/verify", { kind: "certificate", snapshot, result }); }
  verifyReceipt(batchId: string) { return this.call<any>("POST", "/v1/verify", { kind: "receipt", batch_id: batchId }); }
  frontier(snapshot: Snapshot, party: string, caps: string[]) { return this.call<any>("POST", "/v1/frontier", { snapshot, party, caps }); }
  receipt(batchId: string) { return this.call<any>("GET", `/v1/receipts/${batchId}`); }
  transaction(hash: string) { return this.call<any>("GET", `/v1/transactions/${hash}`); }
  events(after = "", limit = 50) { return this.call<any>("GET", `/v1/events?after=${encodeURIComponent(after)}&limit=${limit}`); }
  obligations(party: string) { return this.call<any>("GET", `/v1/obligations?party=${party}`); }
  // org-scoped (session required)
  createSnapshot(org: string, obligationIds: string[], key: string) { return this.call<any>("POST", `/v1/orgs/${org}/snapshots`, { obligation_ids: obligationIds }, key); }
  createProposal(org: string, snapshotId: string, key: string) { return this.call<any>("POST", `/v1/orgs/${org}/proposals`, { snapshot_id: snapshotId }, key); }
  proposal(org: string, id: string) { return this.call<any>("GET", `/v1/orgs/${org}/proposals/${id}`); }
  prepareAuth(org: string, id: string, key: string) { return this.call<any>("POST", `/v1/orgs/${org}/proposals/${id}/prepare-auth`, {}, key); }
  approve(org: string, id: string, a: { address: string; entry_xdr: string; valid_until: number; signature_b64: string }, key: string) { return this.call<any>("POST", `/v1/orgs/${org}/proposals/${id}/approvals`, a, key); }
  execute(org: string, id: string, key: string) { return this.call<any>("POST", `/v1/orgs/${org}/proposals/${id}/execute`, {}, key); }
}

// ---- local solver: the same Rust optimizer the Worker runs, as WASM, no server needed.
interface Exports extends WebAssembly.Exports { memory: WebAssembly.Memory; clearing_alloc(n: number): number; clearing_free(p: number, c: number): void; clearing_solve(p: number, n: number): number; clearing_result_len(): number }
export function loadSolver(wasm: Uint8Array | string) {
  const bytes = typeof wasm === "string" ? readFileSync(wasm) : wasm;
  const mod = new WebAssembly.Module(bytes as unknown as BufferSource);
  return (snapshot: Snapshot) => {
    parseSnapshot(snapshot);
    const x = new WebAssembly.Instance(mod, {}).exports as Exports;
    const input = new TextEncoder().encode(JSON.stringify(snapshot));
    const ip = x.clearing_alloc(input.length);
    new Uint8Array(x.memory.buffer, ip, input.length).set(input);
    const op = x.clearing_solve(ip, input.length), ol = x.clearing_result_len();
    const out = JSON.parse(new TextDecoder().decode(new Uint8Array(x.memory.buffer, op, ol).slice()));
    x.clearing_free(op, ol); x.clearing_free(ip, input.length);
    if (out.error) throw new Error(`${out.error.code}: ${out.error.message}`);
    return out;
  };
}

// ---- CSV import: strict canonical decimals; refuses to guess.
export interface CsvObligation { ref: string; debtor: string; creditor: string; amount: string; weight: number; partial_allowed: boolean }
export function parseObligationCsv(text: string): { rows: CsvObligation[]; errors: { line: number; message: string }[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
  const errors: { line: number; message: string }[] = []; const rows: CsvObligation[] = [];
  if (!lines.length) return { rows, errors: [{ line: 0, message: "empty file" }] };
  const head = lines[0]!.split(",").map((s) => s.trim().toLowerCase());
  const need = ["ref", "debtor", "creditor", "amount"];
  for (const n of need) if (!head.includes(n)) errors.push({ line: 1, message: `missing column ${n}` });
  if (errors.length) return { rows, errors };
  const col = (r: string[], n: string) => (r[head.indexOf(n)] ?? "").trim();
  const seen = new Set<string>();
  lines.slice(1).forEach((l, i) => {
    const ln = i + 2, r = l.split(",");
    const ref = col(r, "ref"), debtor = col(r, "debtor"), creditor = col(r, "creditor"), amount = col(r, "amount");
    const weightS = head.includes("weight") ? col(r, "weight") : "1", partialS = head.includes("partial") ? col(r, "partial").toLowerCase() : "true";
    if (!ref) return void errors.push({ line: ln, message: "ref required" });
    if (seen.has(`${creditor}|${ref}`)) return void errors.push({ line: ln, message: `duplicate ref ${ref} for creditor` });
    if (!/^G[A-Z2-7]{55}$/.test(debtor) || !/^G[A-Z2-7]{55}$/.test(creditor)) return void errors.push({ line: ln, message: "debtor/creditor must be Stellar G… addresses" });
    if (debtor === creditor) return void errors.push({ line: ln, message: "debtor and creditor are the same" });
    if (!/^(0|[1-9][0-9]{0,38})$/.test(amount) || amount === "0") return void errors.push({ line: ln, message: "amount must be a positive canonical integer in base units (no decimals/exponent)" });
    const weight = Number(weightS);
    if (!Number.isInteger(weight) || weight < 0 || weight > 1_000_000) return void errors.push({ line: ln, message: "weight must be an integer 0..1000000" });
    if (!["true", "false"].includes(partialS)) return void errors.push({ line: ln, message: "partial must be true|false" });
    seen.add(`${creditor}|${ref}`);
    rows.push({ ref, debtor, creditor, amount, weight, partial_allowed: partialS === "true" });
  });
  return { rows, errors };
}
