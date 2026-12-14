#!/usr/bin/env -S npx tsx
// clearing: command-line access to the optimizer, the independent verifier, XDR inspection and receipt checks.
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";
import { xdr } from "@stellar/stellar-sdk";
import { verifyBundleOffline } from "@clearing/stellar";
import { ClearingClient, loadSolver, parseObligationCsv, verifyResult } from "@clearing/sdk";
import { loadReferenceCases, fixtureToSnapshot } from "@clearing/fixtures";

const DEFAULT_WASM = fileURLToPath(new URL("../../../apps/api/src/solver/clearing_optimizer.wasm", import.meta.url));
const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const out = (o: unknown) => console.log(JSON.stringify(o, null, 2));
const USAGE = `clearing <command>

  solve <snapshot.json> [--wasm file]        solve with the Rust optimizer (WASM) and independently verify the result
  verify-certificate <snapshot.json> <result.json>
                                             re-check a certificate with the independent TypeScript verifier (exit 1 if it fails)
  verify-receipt <batch_id> --api <url>      fetch and show a settlement receipt as read from Soroban by the API
  verify-bundle <bundle.json> [--online]     verify a downloaded proof bundle offline (certificate, plan, receipt binding); --online also checks the tx on Testnet RPC
  inspect-xdr <base64> --type <T>            decode XDR (TransactionEnvelope | SorobanAuthorizationEntry | ScVal | HashIdPreimage)
  import-csv <file.csv>                      validate an obligation CSV (canonical integer amounts, G… addresses)
  demo                                       run all reference fixtures end to end and print a verification table
`;

export async function run(argv: string[]): Promise<number> {
  const [cmd, ...rest] = argv;
  const { values, positionals } = parseArgs({ args: rest, allowPositionals: true, options: { wasm: { type: "string" }, api: { type: "string" }, type: { type: "string" } } });
  switch (cmd) {
    case "solve": {
      if (!positionals[0]) { console.error(USAGE); return 2; }
      const snap = read(positionals[0]);
      const result = loadSolver(values.wasm ?? DEFAULT_WASM)(snap);
      const verdict = verifyResult(snap, result);
      out({ result, verdict: { verified: verdict.verified, status: verdict.status, errors: verdict.errors } });
      return verdict.verified ? 0 : 1;
    }
    case "verify-certificate": {
      if (positionals.length < 2) { console.error(USAGE); return 2; }
      const v = verifyResult(read(positionals[0]!), read(positionals[1]!));
      out(v);
      return v.verified ? 0 : 1;
    }
    case "verify-receipt": {
      if (!positionals[0] || !values.api) { console.error(USAGE); return 2; }
      out(await new ClearingClient({ baseUrl: values.api }).verifyReceipt(positionals[0]));
      return 0;
    }
    case "verify-bundle": {
      if (!positionals[0]) { console.error(USAGE); return 2; }
      const b = read(positionals[0]) as any;
      const v = verifyBundleOffline(b);
      if (process.argv.includes("--online") && b.tx_hash) {
        const rpc = b.network === "testnet" ? "https://soroban-testnet.stellar.org" : null;
        if (!rpc) v.checks.push({ name: "online transaction check", ok: false, detail: `no public RPC known for network ${b.network}` });
        else {
          const r: any = await (await fetch(rpc, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getTransaction", params: { hash: b.tx_hash } }) })).json();
          const st = r.result?.status, led = r.result?.ledger;
          // NOT_FOUND is NOT verification: it only means this RPC does not (or no longer) holds the transaction
          v.checks.push({ name: "transaction SUCCESS on the public RPC at the receipt's ledger", ok: st === "SUCCESS" && (!b.receipt || Number(led) === b.receipt.ledger), detail: `rpc says ${st} at ledger ${led}` });
          v.ok = v.checks.every((c) => c.ok);
        }
      }
      out(v);
      return v.ok ? 0 : 1;
    }
    case "inspect-xdr": {
      if (!positionals[0] || !values.type) { console.error(USAGE); return 2; }
      const T = (xdr as any)[values.type];
      if (!T || typeof T.fromXDR !== "function") { console.error(`unknown XDR type ${values.type}`); return 2; }
      const v = T.fromXDR(positionals[0], "base64");
      out(JSON.parse(JSON.stringify(v.toXdrObject?.() ?? v, (_k, x) => (typeof x === "bigint" ? x.toString() : x instanceof Uint8Array ? Buffer.from(x).toString("hex") : x))));
      return 0;
    }
    case "import-csv": {
      if (!positionals[0]) { console.error(USAGE); return 2; }
      const r = parseObligationCsv(readFileSync(positionals[0], "utf8"));
      out(r);
      return r.errors.length ? 1 : 0;
    }
    case "demo": {
      const solve = loadSolver(values.wasm ?? DEFAULT_WASM);
      const rows = loadReferenceCases().map((c) => {
        const s = fixtureToSnapshot(c); const r = solve(s); const v = verifyResult(s, r);
        return { case: c.name, status: r.status, discharged: r.D, cash_moved: r.cash_moved, verified: v.verified };
      });
      console.table(rows);
      return rows.every((r) => r.verified) ? 0 : 1;
    }
    default: console.error(USAGE); return cmd ? 2 : 0;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) run(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
