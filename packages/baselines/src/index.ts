// Fair baselines. Each strategy proposes a discharge vector and is then held to EXACTLY the same hard constraints as Clearing
// (spend cap, reserve, receipt floor, indivisibility) by the independent feasibility checker. If a strategy's raw proposal
// violates a constraint, it is repaired by dropping its lowest-priority discharges that touch the violating party until feasible.
// So every baseline number is something that could actually have been executed under the same policies.
import { parseSnapshot, type Snapshot } from "@clearing/schema";
import { verifyPlanFeasibility } from "@clearing/verifier";

export type BaselineName = "gross_prefund" | "sequential_reuse" | "bilateral_netting" | "zero_cash_cycles";
export interface BaselineResult { name: BaselineName; label: string; discharged: bigint; weighted: bigint; cashMoved: bigint; repaired: boolean; executable: boolean; discharge: { id: string; amount: string }[] }

export const LABELS: Record<BaselineName, string> = {
  gross_prefund: "Pay each invoice in full from own cash (no reuse)",
  sequential_reuse: "Pay one by one, reusing cash as it arrives",
  bilateral_netting: "Net each pair of parties separately",
  zero_cash_cycles: "Cancel only cycles that need no cash",
};

type P = ReturnType<typeof parseSnapshot>;

function finish(name: BaselineName, snap: Snapshot, p: P, amounts: bigint[]): BaselineResult {
  let repaired = false;
  const amt = [...amounts];
  for (let guard = 0; guard < 10_000; guard++) {
    const f = verifyPlanFeasibility(snap, p.edges.map((e, i) => ({ id: e.id, amount: amt[i]!.toString() })));
    if (f.ok) break;
    repaired = true;
    // find a violated party and zero the cheapest discharge touching it
    const bad = new Set<number>();
    f.net.forEach((v, i) => { const q = p.parties[i]!; if (v > q.maxDebit || q.balance - v < q.reserve || (q.minReceipt > 0n && v > -q.minReceipt)) bad.add(i); });
    // indivisible partials are also violations
    p.edges.forEach((e, i) => { if (!e.partial && amt[i]! !== 0n && amt[i]! !== e.amount) amt[i] = 0n; });
    const cand = p.edges.map((e, i) => ({ e, i })).filter(({ e, i }) => amt[i]! > 0n && (bad.has(e.debtor) || bad.has(e.creditor)))
      .sort((a, b) => Number(a.e.weight - b.e.weight) || a.e.id.localeCompare(b.e.id));
    if (!cand.length) { amt.fill(0n); break; }
    amt[cand[0]!.i] = 0n;
  }
  let f = verifyPlanFeasibility(snap, p.edges.map((e, i) => ({ id: e.id, amount: amt[i]!.toString() })));
  // Under the shared policy model a party with a receipt floor must actually receive it. If a strategy cannot satisfy every
  // party even after repair, it has no executable plan for this snapshot: we say so rather than count an illegal plan.
  const executable = f.ok;
  if (!executable) { amt.fill(0n); f = verifyPlanFeasibility(snap, p.edges.map((e) => ({ id: e.id, amount: "0" }))); }
  const discharged = amt.reduce((s, x) => s + x, 0n);
  const weighted = p.edges.reduce((s, e, i) => s + BigInt(e.weight) * amt[i]!, 0n);
  const cash = f.net.reduce((s, v) => (v > 0n ? s + v : s), 0n);
  return { name, label: LABELS[name], discharged, weighted, cashMoved: cash, repaired, executable, discharge: p.edges.map((e, i) => ({ id: e.id, amount: amt[i]!.toString() })) };
}

const order = (p: P) => p.edges.map((e, i) => ({ e, i })).sort((a, b) => Number(b.e.weight - a.e.weight) || a.e.id.localeCompare(b.e.id));

function grossPrefund(snap: Snapshot, p: P): BaselineResult {
  const free = p.parties.map((q) => { const f = q.balance - q.reserve; const c = f < q.maxDebit ? f : q.maxDebit; return c < 0n ? 0n : c; });
  const amt = p.edges.map(() => 0n);
  for (const { e, i } of order(p)) {
    let pay = e.amount < free[e.debtor]! ? e.amount : free[e.debtor]!;
    if (!e.partial && pay !== e.amount) pay = 0n;
    if (pay > 0n) { amt[i] = pay; free[e.debtor]! -= pay; }
  }
  return finish("gross_prefund", snap, p, amt);
}

function sequentialReuse(snap: Snapshot, p: P): BaselineResult {
  // spend cap is on the NET position (paid minus received), exactly as the contract enforces it, so incoming payments restore headroom
  const bal = p.parties.map((q) => q.balance), spent = p.parties.map(() => 0n);
  const amt = p.edges.map(() => 0n);
  for (let round = 0; round < p.edges.length + 2; round++) {
    let progress = false;
    for (const { e, i } of order(p)) {
      const rem = e.amount - amt[i]!;
      if (rem === 0n) continue;
      const d = p.parties[e.debtor]!;
      const room = [bal[e.debtor]! - d.reserve, d.maxDebit - spent[e.debtor]!, rem].reduce((m, x) => (x < m ? x : m));
      let pay = room > 0n ? room : 0n;
      if (!e.partial && pay !== rem) pay = 0n;
      if (pay > 0n) { amt[i]! += pay; bal[e.debtor]! -= pay; bal[e.creditor]! += pay; spent[e.debtor]! += pay; spent[e.creditor]! -= pay; progress = true; }
    }
    if (!progress) break;
  }
  return finish("sequential_reuse", snap, p, amt);
}

function bilateral(snap: Snapshot, p: P): BaselineResult {
  const amt = p.edges.map(() => 0n);
  const pairs = new Map<string, number[]>();
  p.edges.forEach((e, i) => { const k = e.debtor < e.creditor ? `${e.debtor}|${e.creditor}` : `${e.creditor}|${e.debtor}`; (pairs.get(k) ?? pairs.set(k, []).get(k)!).push(i); });
  for (const idxs of pairs.values()) {
    const ab = idxs.filter((i) => p.edges[i]!.debtor === p.edges[idxs[0]!]!.debtor), ba = idxs.filter((i) => !ab.includes(i));
    let cancel = [ab, ba].map((g) => g.reduce((s, i) => s + p.edges[i]!.amount, 0n)).reduce((m, x) => (x < m ? x : m));
    for (const g of [ab, ba]) { let c = cancel; for (const i of g) { const t = p.edges[i]!.amount < c ? p.edges[i]!.amount : c; if (p.edges[i]!.partial || t === p.edges[i]!.amount) { amt[i] = t; c -= t; } } }
  }
  return finish("bilateral_netting", snap, p, amt);
}

function zeroCashCycles(snap: Snapshot, p: P): BaselineResult {
  const rem = p.edges.map((e) => e.amount), amt = p.edges.map(() => 0n);
  const out = p.parties.map((_, n) => p.edges.map((e, i) => ({ e, i })).filter(({ e }) => e.debtor === n));
  for (let iter = 0; iter < 1000; iter++) {
    // DFS for any cycle over edges with remaining > 0
    let found: number[] | null = null;
    const state = new Map<number, number>(), stack: number[] = [];
    const dfs = (n: number): boolean => {
      state.set(n, 1);
      for (const { e, i } of out[n]!) {
        if (rem[i]! <= 0n) continue;
        stack.push(i);
        const s = state.get(e.creditor) ?? 0;
        if (s === 1) { const start = stack.findIndex((j) => p.edges[j]!.debtor === e.creditor); found = stack.slice(start); return true; }
        if (s === 0 && dfs(e.creditor)) return true;
        stack.pop();
      }
      state.set(n, 2); return false;
    };
    for (let n = 0; n < p.parties.length && !found; n++) if ((state.get(n) ?? 0) === 0) { stack.length = 0; dfs(n); }
    if (!found) break;
    const cyc: number[] = found;
    let b = cyc.map((i) => rem[i]!).reduce((m, x) => (x < m ? x : m));
    // indivisible edges can only move in full
    for (const i of cyc) if (!p.edges[i]!.partial && rem[i]! > b) { b = 0n; }
    if (b === 0n) { // cannot cancel this cycle: block its smallest edge and continue searching
      const blk = cyc.reduce((m, i) => (rem[i]! < rem[m]! ? i : m)); rem[blk] = 0n; continue;
    }
    for (const i of cyc) { rem[i]! -= b; amt[i]! += b; }
  }
  return finish("zero_cash_cycles", snap, p, amt);
}

export function runBaselines(snap: Snapshot): BaselineResult[] {
  const p = parseSnapshot(snap);
  return [grossPrefund(snap, p), sequentialReuse(snap, p), bilateral(snap, p), zeroCashCycles(snap, p)];
}
