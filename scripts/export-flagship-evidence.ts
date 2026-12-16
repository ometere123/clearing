// Write the public JSON that /proof/latest renders for the USDC flagship (genuine Varial run, tx bab30992…).
// Pure extraction: the receipt and the transaction status are read back from the public API / Soroban RPC and
// saved under evidence/testnet/ first, so every field on the page traces to a committed file or to the chain.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { ROOT } from "./lib/deploy";

const API = "https://clearing-api.delealufejoel.workers.dev";
const RPC = "https://soroban-testnet.stellar.org";
const dep = JSON.parse(readFileSync(`${ROOT}deployments/testnet-usdc.json`, "utf8"));
const run = JSON.parse(readFileSync(`${ROOT}evidence/testnet/varial-extension-e2e.json`, "utf8"));
const tx: string = run.flagship.tx;
const batch = process.argv[2];
if (!batch) throw new Error("usage: tsx scripts/export-flagship-evidence.ts <batch_id>");
(async () => {
const rc = (await (await fetch(`${API}/v1/receipts/${batch}`)).json()).receipt;
const st = (await (await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getTransaction", params: { hash: tx } }) })).json()).result;
if (!rc || rc.batch_id !== batch) throw new Error("receipt not found");
if (st?.status !== "SUCCESS" || st.ledger !== rc.ledger) throw new Error(`chain status ${st?.status} at ${st?.ledger} does not match receipt ledger ${rc.ledger}`);
const captured = new Date().toISOString();
const evFile = "evidence/testnet/flagship-usdc-receipt.json";
writeFileSync(`${ROOT}${evFile}`, JSON.stringify({ schema: "clearing.evidence.receipt/1", captured_at: captured, tx_hash: tx, rpc_status: st.status, rpc_ledger: st.ledger, contract_id: dep.contract_id, receipt: { ...rc, raw: undefined } }, null, 2) + "\n");
const out = {
  network: "testnet", passphrase: dep.passphrase, captured_at: captured, source_file: evFile,
  contract_id: dep.contract_id, settlement_token_contract: dep.settlement_token_contract,
  settlement_asset_note: "Circle-issued Testnet USDC: a test asset with no monetary value.", asset_label: "USDC (Circle Testnet)",
  wasm_sha256: dep.wasm_sha256, deploy_tx: dep.deploy_tx, deploy_ledger: dep.deploy_ledger,
  batch_id: rc.batch_id, settle_tx: tx, settle_ledger: rc.ledger, chain_status: st.status,
  gross_discharge_base_units: rc.gross_discharge, cash_moved_base_units: rc.cash_moved, decimals: 7,
  snapshot_hash: rc.snapshot_hash, certificate_hash: rc.cert_hash, parties: run.accounts,
};
mkdirSync(`${ROOT}apps/web/public/evidence`, { recursive: true });
writeFileSync(`${ROOT}apps/web/public/evidence/testnet-latest.json`, JSON.stringify(out, null, 2) + "\n");
console.log("wrote", evFile, "and apps/web/public/evidence/testnet-latest.json", tx);
})().catch((e) => { console.error(e); process.exit(1); });
