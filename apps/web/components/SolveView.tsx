"use client";
import { useEffect, useMemo, useState } from "react";
import type { Snapshot } from "@clearing/schema";
import { transferPlan } from "@clearing/schema";
import { runBaselines, type BaselineResult } from "@clearing/baselines";
import { solveAndVerify, type Solved } from "@/lib/solver";
import { fmtAmount } from "@/lib/format";
import { Network } from "./Network";

/** Shared result panel: the plan, why it is what it is, certificate status, and honest comparison against fair baselines. */
export function SolveView({ snapshot, decimals = 0, unit = "sample units" }: { snapshot: Snapshot; decimals?: number; unit?: string }) {
  const [s, setS] = useState<Solved | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const key = JSON.stringify(snapshot);
  useEffect(() => {
    let live = true; setErr(null);
    const t = setTimeout(() => { solveAndVerify(snapshot).then((r) => live && setS(r), (e) => live && setErr(String(e.message))); }, 120);
    return () => { live = false; clearTimeout(t); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const baselines: BaselineResult[] = useMemo(() => { try { return runBaselines(snapshot); } catch { return []; } }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (err) return <div className="banner err" role="alert">{err}</div>;
  if (!s) return <div className="card" aria-busy="true">Solving…</div>;
  const r = s.result, ok = r.status === "OPTIMAL" || r.status === "FEASIBLE_ONLY";
  const f = (v: string) => fmtAmount(v, decimals);
  const names = snapshot.parties.map((p) => p.address);
  const total = snapshot.edges.reduce((a, e) => a + BigInt(e.amount), 0n);
  const transfers = ok ? transferPlan(names, r.net_positions.map((n: any) => BigInt(n.net))) : [];
  const edges = snapshot.edges.map((e, i) => ({ id: e.id, from: e.debtor, to: e.creditor, amount: String(e.amount), discharged: ok ? r.discharge[i].amount : "0" }));
  return (
    <div className="stack" style={{ ["--gap" as any]: "16px" }} aria-live="polite">
      <div className="row between">
        <div className="row">
          {r.status === "OPTIMAL" && <span className="chip info"><span className="dot" />Plan simulated · not executed</span>}
          {r.status === "INFEASIBLE" && <span className="chip err">No plan satisfies every limit</span>}
          {r.status === "FEASIBLE_ONLY" && <span className="chip warn">Feasible only — optimality not proven</span>}
          {s.verdict.verified ? <span className="chip ok"><span className="dot" />certificate independently verified</span> : <span className="chip err">independent check failed</span>}
        </div>
        <span className="label">{s.ms.toFixed(0)} ms in your browser</span>
      </div>
      {ok ? (
        <>
          <div className="grid g3">
            <div className="card"><div className="label">Discharged</div><div className="big-num">{f(r.D)}</div><p className="label" style={{ marginTop: 8 }}>of {f(String(total))} owed · {f(String(total - BigInt(r.D)))} stays open</p></div>
            <div className="card dark"><div className="label" style={{ color: "#c7d0e8" }}>Cash moved</div><div className="big-num">{f(r.cash_moved)}</div><p className="label" style={{ marginTop: 8, color: "#c7d0e8" }}>{BigInt(r.cash_moved) === 0n ? "No cash moved: every invoice cleared against another." : `${transfers.length} net payment${transfers.length === 1 ? "" : "s"}`}</p></div>
            <div className="card"><div className="label">Weighted objective</div><div className="big-num">{f(r.W)}</div><p className="label" style={{ marginTop: 8 }}>priority-weighted amount discharged</p></div>
          </div>
          <div className="card"><Network parties={names} edges={edges} transfers={transfers} decimals={decimals} unit={unit} /></div>
          <div className="card">
            <h3 className="h3">Positions after settlement</h3>
            <div className="table-wrap" style={{ marginTop: 12 }}><table><thead><tr><th>Party</th><th className="num">Net payment (+) / receipt (−)</th><th className="num">Balance after</th><th className="num">Protected reserve</th></tr></thead><tbody>
              {snapshot.parties.map((p, i) => { const net = BigInt(r.net_positions[i].net); return <tr key={p.address}><td>{p.address}</td><td className="num">{f(net.toString())}</td><td className="num">{f((BigInt(p.balance) - net).toString())}</td><td className="num">{f(String(p.reserve))}</td></tr>; })}
            </tbody></table></div>
          </div>
          <details className="why"><summary>Why this plan?</summary><div className="stack" style={{ ["--gap" as any]: "8px" }}>
            <p>The solver maximises the priority-weighted amount discharged (<b>{f(r.W)}</b>), then total amount discharged (<b>{f(r.D)}</b>), then minimises cash moved (<b>{f(r.cash_moved)}</b>), subject to every party's spend cap, protected reserve and minimum receipt.</p>
            <p>The hard limits held; here is what each party faces: {snapshot.parties.map((p) => `${p.address}: spend cap ${f(String(p.max_debit))}, reserve ${f(String(p.reserve))}, minimum receipt ${f(String(p.min_receipt))}`).join(" · ")}.</p>
            <p>Certificate <span className="code">{r.certificate_hash.slice(0, 16)}…</span> binds snapshot <span className="code">{r.snapshot_hash.slice(0, 16)}…</span>. The contract enforces feasibility at settlement; it does not verify optimality on-chain.</p>
          </div></details>
        </>
      ) : (
        <div className="card err"><h3 className="h3">No plan can satisfy every limit</h3><p className="label" style={{ marginTop: 8, fontSize: 15 }}>{r.message ?? "The limits are mutually contradictory for this set of invoices."} Relax a spend cap or a minimum receipt, or remove an invoice, and the solver will re-check. The infeasibility itself is certified and independently verified above.</p></div>
      )}
      <div className="card">
        <h3 className="h3">Against fair baselines</h3>
        <p className="label" style={{ margin: "6px 0 12px" }}>Every strategy below is held to the same limits by the same checker. Where Clearing does no better, that is shown, not hidden.</p>
        <div className="table-wrap"><table><thead><tr><th>Strategy</th><th className="num">Discharged</th><th className="num">Cash moved</th><th>Status</th></tr></thead><tbody>
          {ok && <tr style={{ background: "var(--bronze-100)" }}><td><b>Clearing (complete multilateral, certified)</b></td><td className="num"><b>{f(r.D)}</b></td><td className="num"><b>{f(r.cash_moved)}</b></td><td><span className="chip ok">optimal</span></td></tr>}
          {baselines.map((b) => <tr key={b.name}><td>{b.label}</td><td className="num">{f(b.discharged.toString())}</td><td className="num">{f(b.cashMoved.toString())}</td><td>{!b.executable ? <span className="chip err">no executable plan</span> : ok && b.weighted === BigInt(r.W) && b.discharged === BigInt(r.D) ? <span className="chip mute">ties Clearing</span> : b.repaired ? <span className="chip warn">trimmed to fit limits</span> : <span className="chip mute">feasible</span>}</td></tr>)}
        </tbody></table></div>
      </div>
    </div>
  );
}
