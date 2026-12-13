"use client";
// The same Rust optimizer the Worker and CLI run, compiled to WASM and executed in the browser, plus the independent TS verifier.
import { parseSnapshot, type Snapshot } from "@clearing/schema";
import { verifyResult, type Verdict } from "@clearing/verifier";

interface Exports extends WebAssembly.Exports { memory: WebAssembly.Memory; clearing_alloc(n: number): number; clearing_free(p: number, c: number): void; clearing_solve(p: number, n: number): number; clearing_result_len(): number }
let mod: Promise<WebAssembly.Module> | undefined;
const load = () => (mod ??= fetch("/solver/clearing_optimizer.wasm").then(async (r) => { if (!r.ok) throw new Error("solver unavailable"); return WebAssembly.compile(await r.arrayBuffer()); }));

export interface Solved { result: any; verdict: Verdict; ms: number }
export async function solveAndVerify(snapshot: Snapshot): Promise<Solved> {
  parseSnapshot(snapshot);
  const m = await load();
  const t0 = performance.now();
  const x = (await WebAssembly.instantiate(m, {})).exports as Exports;
  const input = new TextEncoder().encode(JSON.stringify(snapshot));
  const ip = x.clearing_alloc(input.length);
  new Uint8Array(x.memory.buffer, ip, input.length).set(input);
  const op = x.clearing_solve(ip, input.length), ol = x.clearing_result_len();
  const result = JSON.parse(new TextDecoder().decode(new Uint8Array(x.memory.buffer, op, ol).slice()));
  x.clearing_free(op, ol); x.clearing_free(ip, input.length);
  if (result.error) throw new Error(result.error.message);
  const ms = performance.now() - t0;
  return { result, verdict: verifyResult(snapshot, result), ms };
}
