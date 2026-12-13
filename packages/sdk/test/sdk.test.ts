import { describe, it, expect } from "vitest";
import { Keypair } from "@stellar/stellar-sdk";
import { existsSync } from "node:fs";
import { loadSolver, parseObligationCsv, verifyResult, ClearingClient, ClearingApiError } from "../src/index";
import { fixtureToSnapshot, loadReferenceCases } from "@clearing/fixtures";

const WASM = new URL("../../../apps/api/src/solver/clearing_optimizer.wasm", import.meta.url).pathname;

describe("local WASM solver", () => {
  it.skipIf(!existsSync(WASM))("solves every reference fixture and the independent verifier accepts", () => {
    const solve = loadSolver(WASM);
    for (const c of loadReferenceCases()) { const s = fixtureToSnapshot(c); expect(verifyResult(s, solve(s)).verified, c.name).toBe(true); }
  });
});
describe("CSV import", () => {
  const a = Keypair.random().publicKey(), b = Keypair.random().publicKey();
  it("accepts canonical rows and rejects bad ones with line numbers", () => {
    const ok = parseObligationCsv(`ref,debtor,creditor,amount,weight,partial\ninv1,${a},${b},1000,2,false\n`);
    expect(ok.errors).toEqual([]); expect(ok.rows[0]).toMatchObject({ amount: "1000", weight: 2, partial_allowed: false });
    const bad = parseObligationCsv(`ref,debtor,creditor,amount\ninv1,${a},${b},10.5\ninv2,${a},${a},5\ninv3,${a},${b},1e3\ninv1,${a},${b},7\n,${a},${b},1\ninv9,X,${b},1\n`);
    expect(bad.rows).toHaveLength(1); // only the duplicate-checked first-seen row can survive; here inv1 (10.5) is invalid so the later inv1 is the first valid one
    expect(bad.errors.map((e) => e.line)).toEqual([2, 3, 4, 6, 7]);
  });
  it("requires the mandatory columns", () => { expect(parseObligationCsv("ref,debtor\n").errors[0]!.message).toMatch(/missing column/); });
});
describe("API client", () => {
  it("maps typed API errors", async () => {
    const f = (async () => new Response(JSON.stringify({ error: { code: "INFEASIBLE", message: "nope" } }), { status: 422 })) as unknown as typeof fetch;
    await expect(new ClearingClient({ baseUrl: "http://x", fetch: f }).solve({} as any)).rejects.toMatchObject({ code: "INFEASIBLE", status: 422 });
    void ClearingApiError;
  });
});
