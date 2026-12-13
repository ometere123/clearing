// Thin Soroban client around @stellar/stellar-sdk: simulate -> collect auth entries -> sign per party -> re-simulate -> submit.
// Used by the localnet/Testnet integration scripts and by the API's reconciler. Never holds user keys in production paths:
// the `signers` map is only populated by scripts using throwaway Testnet/localnet keypairs.
import {
  Account, Address, Contract, Keypair, Operation, TransactionBuilder, authorizeEntry, nativeToScVal, rpc, scValToNative, xdr, Asset, BASE_FEE, hash,
} from "@stellar/stellar-sdk";
import type { Plan } from "./plan";

export interface NetCfg { rpcUrl: string; passphrase: string; friendbot?: string }
export const TESTNET: NetCfg = { rpcUrl: "https://soroban-testnet.stellar.org", passphrase: "Test SDF Network ; September 2015", friendbot: "https://friendbot.stellar.org" };
export const LOCALNET: NetCfg = { rpcUrl: "http://localhost:8000/rpc", passphrase: "Standalone Network ; February 2017", friendbot: "http://localhost:8000/friendbot" };

export const sym = (s: string) => xdr.ScVal.scvSymbol(s);
export const i128 = (v: bigint) => nativeToScVal(v, { type: "i128" });
export const u32 = (v: number) => nativeToScVal(v, { type: "u32" });
export const u64 = (v: bigint | number) => nativeToScVal(BigInt(v), { type: "u64" });
export const bool = (v: boolean) => xdr.ScVal.scvBool(v);
export const addr = (a: string) => new Address(a).toScVal();
export const bytes32 = (hex: string) => xdr.ScVal.scvBytes(Buffer.from(hex, "hex"));
export const vec = (xs: xdr.ScVal[]) => xdr.ScVal.scvVec(xs);
/** #[contracttype] struct -> ScMap with symbol keys sorted by name (the Soroban encoding). */
export function struct(fields: Record<string, xdr.ScVal>): xdr.ScVal {
  const entries = Object.keys(fields).sort().map((k) => new xdr.ScMapEntry({ key: sym(k), val: fields[k]! }));
  return xdr.ScVal.scvMap(entries);
}

export function planToScVal(p: Plan): xdr.ScVal {
  return struct({
    version: u32(p.version), batch_id: bytes32(p.batch_id), token: addr(p.token), expires_ledger: u32(p.expires_ledger),
    snapshot_hash: bytes32(p.snapshot_hash), objective_version: u32(p.objective_version), cert_hash: bytes32(p.cert_hash),
    clearings: vec(p.clearings.map((c) => struct({ id: bytes32(c.id), expected_version: u32(c.expected_version), amount: i128(c.amount) }))),
    participants: vec(p.participants.map((x) => struct({ address: addr(x.address), expected_policy_version: u32(x.expected_policy_version) }))),
    expected_net: vec(p.expected_net.map(i128)),
    expected_transfers_hash: bytes32(p.expected_transfers_hash),
  });
}

export class Chain {
  readonly server: rpc.Server;
  constructor(readonly cfg: NetCfg) { this.server = new rpc.Server(cfg.rpcUrl, { allowHttp: cfg.rpcUrl.startsWith("http://") }); }

  async fund(publicKey: string) {
    if (!this.cfg.friendbot) throw new Error("no friendbot configured");
    for (let attempt = 0; attempt < 5; attempt++) {
      const r = await fetch(`${this.cfg.friendbot}?addr=${publicKey}`);
      try { await this.server.getAccount(publicKey); return; } catch { /* not yet funded: retry */ }
      if (attempt === 4) throw new Error(`friendbot ${r.status}: ${await r.text()}`);
      await new Promise((res) => setTimeout(res, 1500));
    }
  }

  async latestLedger(): Promise<number> { return (await this.server.getLatestLedger()).sequence; }

  private async finish(hashHex: string) {
    for (let i = 0; i < 60; i++) {
      const r = await this.server.getTransaction(hashHex);
      if (r.status === "SUCCESS") return r;
      if (r.status === "FAILED") throw new Error(`tx ${hashHex} FAILED: ${JSON.stringify(r.resultXdr?.toXDR("base64"))}`);
      await new Promise((res) => setTimeout(res, 1000));
    }
    throw new Error(`tx ${hashHex} not confirmed in time`);
  }

  /** Classic (non-Soroban) operations signed by `signers`, paid by `source`. */
  async classic(source: Keypair, ops: xdr.Operation[], signers: Keypair[] = []) {
    const acct = await this.server.getAccount(source.publicKey());
    const b = new TransactionBuilder(acct, { fee: BASE_FEE, networkPassphrase: this.cfg.passphrase }).setTimeout(60);
    ops.forEach((o) => b.addOperation(o));
    const tx = b.build();
    for (const s of [source, ...signers]) tx.sign(s);
    const sent = await this.server.sendTransaction(tx);
    if (sent.status === "ERROR") throw new Error(`classic send error: ${sent.errorResult?.toXDR("base64")}`);
    return this.finish(sent.hash);
  }

  /** Invoke a contract. Every required auth entry must be signable by an entry of `signers`. Returns the decoded return value and the tx hash. */
  async invoke(source: Keypair, contractId: string, method: string, args: xdr.ScVal[], signers: Keypair[] = []) {
    const op = new Contract(contractId).call(method, ...args);
    return this.invokeOp(source, op, signers);
  }

  async invokeOp(source: Keypair, op: xdr.Operation, signers: Keypair[] = []) {
    const acct = await this.server.getAccount(source.publicKey());
    const seq = acct.sequenceNumber();
    // TransactionBuilder mutates the Account it is given (sequence + 1), so every build gets a fresh copy.
    const build = (o: xdr.Operation) => new TransactionBuilder(new Account(source.publicKey(), seq), { fee: "1000000", networkPassphrase: this.cfg.passphrase }).addOperation(o).setTimeout(120).build();
    const sim1 = await this.server.simulateTransaction(build(op));
    if (rpc.Api.isSimulationError(sim1)) throw new ContractCallError(sim1.error);
    const invoke = (op.body as any).invokeHostFunctionOp as xdr.InvokeHostFunctionOp;
    const latest = await this.latestLedger();
    const signed: xdr.SorobanAuthorizationEntry[] = [];
    for (const entry of sim1.result!.auth) {
      const pending = pendingSigners(entry.credentials);
      if (pending.length === 0) { signed.push(entry); continue; }
      const who = pending[0]!;
      const kp = signers.find((s) => s.publicKey() === who);
      if (!kp) throw new Error(`no signer available for required auth of ${who}`);
      signed.push(await authorizeEntry(entry, kp, latest + 100, this.cfg.passphrase));
    }
    const op2 = Operation.invokeHostFunction({ func: invoke.hostFunction, auth: signed });
    const sim2 = await this.server.simulateTransaction(build(op2));
    if (rpc.Api.isSimulationError(sim2)) throw new ContractCallError(sim2.error);
    const tx = rpc.assembleTransaction(build(op2), sim2).build();
    tx.sign(source);
    const sent = await this.server.sendTransaction(tx);
    if (sent.status === "ERROR") throw new Error(`send error: ${sent.errorResult?.toXDR("base64")}`);
    const done = await this.finish(sent.hash);
    return { txHash: sent.hash, ledger: done.ledger, returnValue: done.returnValue ? scValToNative(done.returnValue) : undefined };
  }

  /** Read-only call via simulation (no signing, no fee). */
  async read<T = unknown>(source: string, contractId: string, method: string, args: xdr.ScVal[]): Promise<T> {
    const acct = await this.server.getAccount(source);
    const tx = new TransactionBuilder(acct, { fee: BASE_FEE, networkPassphrase: this.cfg.passphrase })
      .addOperation(new Contract(contractId).call(method, ...args)).setTimeout(30).build();
    const sim = await this.server.simulateTransaction(tx);
    if (rpc.Api.isSimulationError(sim)) throw new ContractCallError(sim.error);
    return scValToNative(sim.result!.retval) as T;
  }

  async tokenBalance(token: string, holder: string): Promise<bigint> {
    return BigInt(await this.read<bigint>(holder, token, "balance", [addr(holder)]));
  }

  async uploadWasm(source: Keypair, wasm: Uint8Array): Promise<string> {
    const op = Operation.uploadContractWasm({ wasm: Buffer.from(wasm) });
    const { txHash } = await this.invokeOp(source, op);
    void txHash;
    return Buffer.from(hash(Buffer.from(wasm))).toString("hex");
  }

  async deploy(source: Keypair, wasmHashHex: string, ctorArgs: xdr.ScVal[]): Promise<{ contractId: string; txHash: string; ledger: number }> {
    const salt = Buffer.from(crypto.getRandomValues(new Uint8Array(32)));
    const op = Operation.createCustomContract({ wasmHash: Buffer.from(wasmHashHex, "hex"), address: Address.fromString(source.publicKey()), salt, constructorArgs: ctorArgs });
    const r = await this.invokeOp(source, op, [source]);
    return { contractId: String(r.returnValue), txHash: r.txHash, ledger: r.ledger };
  }

  async deployAssetContract(source: Keypair, asset: Asset): Promise<string> {
    const op = Operation.createStellarAssetContract({ asset });
    const r = await this.invokeOp(source, op);
    return String(r.returnValue);
  }
}

export class ContractCallError extends Error {
  /** Contract error code if the failure was `Error(Contract, #n)`. */
  readonly code?: number;
  constructor(msg: string) {
    super(msg);
    const m = /Error\(Contract, #(\d+)\)/.exec(msg);
    if (m) this.code = Number(m[1]);
  }
}

/** Address that must still sign this credential (empty for source-account credentials). */
function pendingSigners(c: xdr.SorobanCredentials): string[] {
  const t = (c as any).type as string;
  if (t === "sorobanCredentialsSourceAccount") return [];
  if (t === "sorobanCredentialsAddress" || t === "sorobanCredentialsAddressV2") {
    return [Address.fromScAddress((c as any).value.address).toString()];
  }
  throw new Error(`unsupported credential type ${t}`);
}
