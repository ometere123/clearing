"use client";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/components/Session";
import { api } from "@/lib/api";
import { fmtAmount } from "@/lib/format";
import { parseUnits, revokePolicy, setPolicyV2 } from "@/lib/tx";
import { trustedLatestLedger } from "@/lib/trust";
import { DelegationPanel } from "@/components/DelegationPanel";

const BLANK = { maxDebit: "", minBalance: "0", minReceipt: "0", validDays: "30", budget: "", budgetDays: "1" };
const LEDGERS_PER_DAY = 17280; // ~5 s per ledger

export default function Liquidity() {
  const s = useSession();
  const [pol, setPol] = useState<any | null | undefined>(undefined);
  const [f, setF] = useState(BLANK); const [busy, setBusy] = useState(false); const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const load = useCallback(async () => {
    try { setPol((await api("GET", `/v1/policies/${s.address}`)).policy); } catch (e: any) { setPol(e.status === 404 ? null : null); }
  }, [s.address]);
  useEffect(() => { if (s.address) void load(); }, [s.address, load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setNote(null); setBusy(true);
    try {
      const ledger = await trustedLatestLedger();
      const budget = f.budget.trim() ? parseUnits(f.budget) : 0n;
      const periodLedgers = budget > 0n ? Math.round(Number(f.budgetDays) * LEDGERS_PER_DAY) : 0;
      const r = await setPolicyV2(s.address!, {
        expectedVersion: pol ? Number(pol.version) : 0, maxDebit: parseUnits(f.maxDebit), minBalance: f.minBalance.trim() === "0" ? 0n : parseUnits(f.minBalance), minReceipt: f.minReceipt.trim() === "0" ? 0n : parseUnits(f.minReceipt),
        validUntilLedger: ledger + Math.round(Number(f.validDays) * LEDGERS_PER_DAY), periodBudget: budget, periodLedgers,
      });
      setNote({ ok: true, text: `Policy ${pol ? "updated" : "created"} on-chain in ledger ${r.ledger}. Transaction ${r.hash.slice(0, 12)}…` }); setTimeout(load, 1500);
    } catch (x: any) { setNote({ ok: false, text: x.message }); } finally { setBusy(false); }
  };
  const revoke = async () => {
    setNote(null); setBusy(true);
    try { const r = await revokePolicy(s.address!, Number(pol.version)); setNote({ ok: true, text: `Policy revoked on-chain (ledger ${r.ledger}). No settlement can use your funds until you set a new one.` }); setTimeout(load, 1500); }
    catch (x: any) { setNote({ ok: false, text: x.message }); } finally { setBusy(false); }
  };

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <header><h1 className="h2">Liquidity policy</h1>
        <p className="label" style={{ maxWidth: 720 }}>Your policy is stored in the Clearing contract and enforced there, not by this app. A settlement can only ever move your funds within these limits, and only with your own signature.</p></header>
      {note && <div className={`banner ${note.ok ? "ok" : "err"}`} role={note.ok ? "status" : "alert"}>{note.text}</div>}

      <section className="card" aria-labelledby="cur">
        <h2 className="h3" id="cur">Current on-chain policy</h2>
        {pol === undefined ? <p className="label" aria-busy="true">Reading from Soroban…</p> : !pol ? <p className="label">No policy on chain for this address. Without one you cannot be included in a settlement.</p> : (
          <dl className="kv">
            <><dt>Status</dt><dd>{pol.enabled ? "Active" : "Revoked"} · version {pol.version}</dd></>
            <><dt>Per-settlement cap</dt><dd>{fmtAmount(pol.max_debit, 7)} — the most one settlement may take from you in net cash</dd></>
            <><dt>Cumulative budget</dt><dd>{pol.period_budget && pol.period_budget !== "0" ? `${fmtAmount(pol.period_budget, 7)} per ${(Number(pol.period_ledgers) / LEDGERS_PER_DAY).toFixed(2)} day window; ${pol.budget_remaining != null ? fmtAmount(pol.budget_remaining, 7) : "—"} left in the current window` : "none"}</dd></>
            <><dt>Protected reserve</dt><dd>{fmtAmount(pol.min_balance, 7)} — your balance may never fall below this after a settlement</dd></>
            <><dt>Minimum receipt</dt><dd>{fmtAmount(pol.min_receipt, 7)} — smallest net inflow you will accept (0 = no minimum)</dd></>
            <><dt>Valid until ledger</dt><dd>{pol.valid_until_ledger}</dd></>
          </dl>
        )}
        {pol?.enabled && <button className="btn" style={{ marginTop: 12 }} disabled={busy} onClick={() => void revoke()}>Revoke policy</button>}
      </section>

      <section className="card" aria-labelledby="set">
        <h2 className="h3" id="set">{pol ? "Replace policy" : "Create policy"}</h2>
        <p className="label">The per-settlement cap limits one settlement. The cumulative budget limits <b>all</b> settlements in a rolling window, so several individually-valid settlements cannot add up to more than you intended. Re-setting a policy does not reset what you already spent in the window.</p>
        <form onSubmit={submit} style={{ display: "grid", gap: 12, maxWidth: 560, marginTop: 12 }}>
          <label className="field">Per-settlement cap<input inputMode="decimal" value={f.maxDebit} onChange={(e) => setF({ ...f, maxDebit: e.target.value })} required /></label>
          <label className="field">Cumulative budget per window (optional)<input inputMode="decimal" value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value })} placeholder="leave empty for none" /></label>
          <label className="field">Budget window (days)<input type="number" min={0.01} max={364} step="any" value={f.budgetDays} onChange={(e) => setF({ ...f, budgetDays: e.target.value })} disabled={!f.budget.trim()} /></label>
          <label className="field">Protected reserve<input inputMode="decimal" value={f.minBalance} onChange={(e) => setF({ ...f, minBalance: e.target.value })} required /></label>
          <label className="field">Minimum net receipt<input inputMode="decimal" value={f.minReceipt} onChange={(e) => setF({ ...f, minReceipt: e.target.value })} required /></label>
          <label className="field">Valid for (days)<input type="number" min={0.01} max={364} step="any" value={f.validDays} onChange={(e) => setF({ ...f, validDays: e.target.value })} required /></label>
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Waiting for wallet…" : "Sign & publish policy"}</button>
        </form>
      </section>
      <DelegationPanel />
    </div>
  );
}
