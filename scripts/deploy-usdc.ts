// Deploys a dedicated Clearing contract bound to Circle's Testnet USDC Stellar Asset Contract. Testnet only.
// The deployer is a disposable Testnet key generated here, funded by Friendbot, stored in gitignored .keys/ (mode 600) and never printed.
// It pays deployment fees only: it holds no USDC and has no authority over participants. Usage: pnpm exec tsx scripts/deploy-usdc.ts
import { Asset, Keypair, Networks } from "@stellar/stellar-sdk";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Chain, TESTNET, addr, u32 } from "../packages/stellar/src/index";
import { sha256Hex } from "../packages/schema/src/index";
import { ROOT } from "./lib/deploy";

const USDC = { code: "USDC", issuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5", sac: "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA" };
async function main() {
const chain = new Chain(TESTNET);
const keyFile = ROOT + ".keys/usdc-deployer.secret";
mkdirSync(ROOT + ".keys", { recursive: true });
let deployer: Keypair;
if (existsSync(keyFile)) deployer = Keypair.fromSecret(readFileSync(keyFile, "utf8").trim());
else { deployer = Keypair.random(); writeFileSync(keyFile, deployer.secret() + "\n", { mode: 0o600 }); }
console.log("deployer public key:", deployer.publicKey());

// 1. Circle asset identity: derive the SAC id from (code, issuer) and compare with the pinned value; check the issuer exists on Testnet.
const derived = new Asset(USDC.code, USDC.issuer).contractId(Networks.TESTNET);
if (derived !== USDC.sac) throw new Error(`SAC mismatch: derived ${derived} != pinned ${USDC.sac}`);
const issuerAcct = await fetch(`https://horizon-testnet.stellar.org/accounts/${USDC.issuer}`).then((r) => r.json() as Promise<{ home_domain?: string; flags?: object; id?: string }>);
if (issuerAcct.id !== USDC.issuer) throw new Error("issuer account not found on Testnet");
console.log("Circle USDC issuer exists; home_domain:", issuerAcct.home_domain, "; SAC derivation matches pinned id");

// 2. Fund + verify.
try { await chain.server.getAccount(deployer.publicKey()); } catch { await chain.fund(deployer.publicKey()); }
const acct = await fetch(`https://horizon-testnet.stellar.org/accounts/${deployer.publicKey()}`).then((r) => r.json() as Promise<{ balances: { asset_type: string; balance: string }[] }>);
console.log("deployer XLM balance:", acct.balances.find((b) => b.asset_type === "native")?.balance);

// 3. Deploy.
const wasm = readFileSync(ROOT + "target/wasm32v1-none/release/clearing.wasm");
const localHash = sha256Hex(new Uint8Array(wasm));
const wasmHash = await chain.uploadWasm(deployer, wasm);
if (wasmHash !== localHash) throw new Error("wasm hash mismatch");
const LIMITS = { clearings: 32, participants: 16 };
const dep = await chain.deploy(deployer, wasmHash, [addr(USDC.sac), u32(1), u32(LIMITS.clearings), u32(LIMITS.participants)]);
console.log("contract:", dep.contractId, "tx:", dep.txHash, "ledger:", dep.ledger);
writeFileSync(ROOT + "deployments/testnet-usdc.json", JSON.stringify({
  network: "stellar-testnet", passphrase: TESTNET.passphrase,
  note: "Primary hosted deployment: Clearing contract v2 bound to Circle-issued Testnet USDC. Testnet only; no real funds. The CLRUSD sandbox deployment is retained in deployments/testnet.json.",
  asset: { code: USDC.code, issuer: USDC.issuer, issuer_home_domain: issuerAcct.home_domain ?? null, sac: USDC.sac, sac_verified: "derived from (code, issuer, Test SDF Network ; September 2015) and compared with the pinned id" },
  contract_id: dep.contractId, wasm_sha256: wasmHash, limits: LIMITS, constructor: { token: USDC.sac, config_version: 1, max_clearings: LIMITS.clearings, max_participants: LIMITS.participants },
  deployer_public_key: deployer.publicKey(), deploy_tx: dep.txHash, deploy_ledger: dep.ledger,
  explorer_tx: `https://stellar.expert/explorer/testnet/tx/${dep.txHash}`,
}, null, 2) + "\n");
}
main().catch((e) => { console.error(e); process.exit(1); });
