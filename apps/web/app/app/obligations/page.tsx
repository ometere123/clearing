"use client";
import { useEffect, useState } from "react";
import { parseObligationCsv } from "@clearing-stellar/sdk/src/csv";
import { api } from "@/lib/api";
import { DelegateActions } from "@/components/DelegateActions";
import { useSession } from "@/components/Session";
import { fmtAmount, shortAddr, shortHash } from "@/lib/format";
import { acceptObligation, cancelObligation, disputeObligation, obligationIdFor, parseUnits, payDirect, registerObligation, rejectObligation, readObligation, hashFile } from "@/lib/tx";

export default function Obligations() {
  const s = useSession();
  const [rows, setRows] = useState<any[] | null>(null); const [err, setErr] = useState<string | null>(null);
  const [csv, setCsv] = useState(""); const [parsed, setParsed] = useState<ReturnType<typeof parseObligationCsv> | null>(null);
  const load = () => { if (s.address) api("GET", `/v1/obligations?party=${s.address}`).then((r) => setRows(r.obligations), (e) => setErr(e.message)); };
  useEffect(load, [s.address]); // eslint-disable-line react-hooks/exhaustive-deps
  const [busy, setBusy] = useState<string | null>(null); const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [live, setLive] = useState<Record<string, any>>({});
  const [f, setF] = useState({ debtor: "", ref: "", amount: "", priority: "1", partial: true, due: "", doc: "" });
  const [progress, setProgress] = useState("");
  const importRows = async () => {
    if (!parsed || !s.address) return;
    const mine = parsed.rows.filter((r) => r.creditor === s.address); const done: string[] = [];
    setBusy("csv"); setNote(null);
    try {
      for (const [i, r] of mine.entries()) {
        setProgress(`${i + 1}/${mine.length}`);
        await registerObligation(s.address, { debtor: r.debtor, ref: r.ref, amount: BigInt(r.amount), partial: r.partial_allowed, priority: r.weight }); done.push(r.ref);
      }
      setNote({ ok: true, text: `Registered ${done.length} obligation(s). ${parsed.rows.length - mine.length} row(s) belong to other creditors and were skipped.` }); setTimeout(load, 8000);
    } catch (e: any) { setNote({ ok: false, text: `Stopped after ${done.length} of ${mine.length}: ${e.message}. Already registered: ${done.join(", ") || "none"}.` }); }
    finally { setBusy(null); setProgress(""); }
  };
  const exportCsv = () => {
    const head = "id,debtor,creditor,original_amount,remaining,state,version,due\n";
    const body = (rows ?? []).map((o) => [o.id, o.debtor, o.creditor, o.original_amount, o.remaining, o.state, o.version, o.due].join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([head + body + "\n"], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "clearing-obligations.csv"; a.click(); URL.revokeObjectURL(url);
  };
  const [pay, setPay] = useState<Record<string, string>>({});
  /** Run one wallet-signed call, then re-read that obligation straight from Soroban so the row never shows a stale state. */
  const act = async (key: string, id: string | null, fn: () => Promise<{ hash: string }>, done: string) => {
    setBusy(key); setNote(null);
    try { const r = await fn(); setNote({ ok: true, text: `${done} Transaction ${r.hash.slice(0, 12)}…` }); if (id) readObligation(id).then((o) => setLive((l) => ({ ...l, [id]: o })), () => {}); setTimeout(load, 8000); }
    catch (e: any) { setNote({ ok: false, text: e.message }); }
    finally { setBusy(null); }
  };
  const stateOf = (o: any) => { const l = live[o.id]; const st = l ? (Array.isArray(l.state) ? l.state[0] : String(l.state)) : o.state; return { state: st as string, version: l ? Number(l.version) : Number(o.version), remaining: l ? String(l.remaining) : String(o.remaining) }; };
  return (<div className="stack" style={{ ["--gap" as any]: "20px" }}>
    <h1 className="h2">Obligations</h1>
    <div className="banner">Indexed from contract events and re-verified against Soroban by the reconciler. Amounts are token base units shown with 7 decimals.</div>
    {err && <div className="banner err" role="alert">{err}</div>}
    {note && <div className={`banner ${note.ok ? "ok" : "err"}`} role={note.ok ? "status" : "alert"}>{note.text}</div>}
    <div className="card"><h2 className="h3">Register an obligation you are owed</h2>
      <p className="label" style={{ margin: "6px 0 12px", fontSize: 15 }}>You are the creditor and sign this call with your wallet; the debtor must then accept it before it can be cleared. Only a hash of the reference is stored on-chain. Your wallet pays the Testnet network fee.</p>
      <form style={{ display: "grid", gap: 12, maxWidth: 560 }} onSubmit={(e) => { e.preventDefault(); void act("register", null, async () => { const amount = parseUnits(f.amount); const r = await registerObligation(s.address!, { debtor: f.debtor.trim(), ref: f.ref.trim(), amount, partial: f.partial, priority: Number(f.priority), dueUnix: f.due ? BigInt(Math.floor(Date.parse(f.due + "T00:00:00Z") / 1000)) : 0n, docCommitment: f.doc || undefined }); const oid = await obligationIdFor(s.address!, f.ref.trim()); if (oid) readObligation(oid).then((o) => setLive((l) => ({ ...l, [oid]: o })), () => {}); return r; }, "Registered; the debtor can now accept it."); }}>
        <label className="field">Debtor address (G…)<input value={f.debtor} onChange={(e) => setF({ ...f, debtor: e.target.value })} pattern="G[A-Z2-7]{55}" required /></label>
        <label className="field">Reference (for example an invoice number; must be unique per creditor)<input value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value })} maxLength={200} required /></label>
        <label className="field">Amount (settlement token, up to 7 decimals)<input inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} required /></label>
        <label className="field">Priority weight (0–1,000,000; higher is discharged first when liquidity is short)<input type="number" min={0} max={1000000} value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })} required /></label>
        <label className="field">Due date (optional; sets how urgent the invoice becomes as it nears or passes)<input type="date" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></label>
        <label className="field">Invoice document (optional; hashed in this browser, only the SHA-256 goes on-chain{f.doc ? ` · ${f.doc.slice(0, 16)}…` : ""})<input type="file" onChange={(e) => { const file = e.target.files?.[0]; if (!file) { setF({ ...f, doc: "" }); return; } hashFile(file).then((h) => setF((x) => ({ ...x, doc: h })), () => setF((x) => ({ ...x, doc: "" }))); }} /></label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" style={{ width: 20, minHeight: 20 }} checked={f.partial} onChange={(e) => setF({ ...f, partial: e.target.checked })} /> Allow partial discharge</label>
        <button className="btn btn-primary" type="submit" disabled={busy === "register"}>{busy === "register" ? "Waiting for wallet…" : "Sign & register"}</button>
      </form>
    </div>
    <div className="card"><div className="row between"><h2 className="h3">Involving your address</h2><button className="btn" disabled={!rows?.length} onClick={exportCsv}>Export CSV</button></div>
      {!rows ? <p className="label" style={{ marginTop: 12 }} aria-busy="true">Loading…</p> : rows.length === 0 ? <p className="label" style={{ marginTop: 12, fontSize: 15 }}>No indexed obligations for this address yet. Register one with the SDK or CLI; it appears here after the indexer sees the event.</p> :
        <div tabIndex={0} className="table-wrap" style={{ marginTop: 12 }}><table><thead><tr><th>Id</th><th>You are</th><th>Counterparty</th><th className="num">Remaining</th><th className="num">Original</th><th>State</th><th className="num">Verified at ledger</th><th>Actions</th></tr></thead><tbody>
          {rows.map((o) => { const v = stateOf(o); const me = s.address; const isD = o.debtor === me, isC = o.creditor === me; return <tr key={o.id}><td className="mono" title={o.id}>{shortHash(o.id)}</td><td>{o.debtor === s.address ? "debtor" : "creditor"}</td><td className="mono">{shortAddr(o.debtor === s.address ? o.creditor : o.debtor)}</td><td className="num">{fmtAmount(v.remaining, 7)}</td><td className="num">{fmtAmount(o.original_amount, 7)}</td><td><span className={`chip ${v.state === "Accepted" ? "info" : v.state === "Settled" ? "ok" : "mute"}`}>{v.state}</span></td><td className="num">{o.verified_ledger}</td>
            <td style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {v.state === "Proposed" && isD && <><button className="btn" disabled={!!busy} onClick={() => void act("a" + o.id, o.id, () => acceptObligation(me!, o.id, v.version), "Accepted.")}>Accept</button><button className="btn" disabled={!!busy} onClick={() => void act("r" + o.id, o.id, () => rejectObligation(me!, o.id, v.version), "Rejected.")}>Reject</button></>}
              {v.state === "Proposed" && isC && <button className="btn" disabled={!!busy} onClick={() => void act("c" + o.id, o.id, () => cancelObligation(me!, o.id, v.version), "Cancelled.")}>Cancel</button>}
              {v.state === "Accepted" && (isD || isC) && <button className="btn" disabled={!!busy} onClick={() => void act("d" + o.id, o.id, () => disputeObligation(me!, o.id, v.version), "Disputed; it is excluded from clearing until both parties resolve it.")}>Dispute</button>}
              {v.state === "Accepted" && isD && <span style={{ display: "flex", gap: 6 }}><input aria-label="Direct payment amount" style={{ width: 120 }} placeholder="amount" value={pay[o.id] ?? ""} onChange={(e) => setPay({ ...pay, [o.id]: e.target.value })} /><button className="btn" disabled={!!busy || !pay[o.id]} onClick={() => void act("p" + o.id, o.id, () => payDirect(me!, o.id, v.version, parseUnits(pay[o.id]!)), "Direct payment recorded; the residual and version were updated on-chain.")}>Pay directly</button></span>}
              {v.state === "Disputed" && <span className="label">Needs both parties to resolve</span>}
            </td></tr>; })}</tbody></table></div>}
    </div>
    <div className="card"><h2 className="h3">Validate a CSV before registering</h2>
      <p className="label" style={{ margin: "6px 0 12px", fontSize: 15 }}>Columns: <code>ref,debtor,creditor,amount[,weight,partial]</code>. Amounts are positive whole base units (no decimals, no exponents). Rows where you are the creditor can be registered from here, one wallet signature each; rows for other creditors must be registered by them.</p>
      <label className="field">CSV<textarea value={csv} onChange={(e) => { setCsv(e.target.value); setParsed(null); }} spellCheck={false} placeholder="ref,debtor,creditor,amount&#10;inv-001,G…,G…,1000000000" /></label>
      <button className="btn" style={{ marginTop: 12 }} disabled={!csv.trim()} onClick={() => setParsed(parseObligationCsv(csv))}>Validate</button>
      {parsed && parsed.errors.length === 0 && <div style={{ marginTop: 12 }}><button className="btn btn-primary" disabled={!!busy} onClick={() => void importRows()}>{busy === "csv" ? `Registering… ${progress}` : `Register the ${parsed.rows.filter((r) => r.creditor === s.address).length} row(s) where I am the creditor`}</button></div>}
      {parsed && <div style={{ marginTop: 12 }} aria-live="polite">{parsed.errors.length === 0 ? <div className="banner ok">All {parsed.rows.length} rows are valid.</div> : <div className="banner err" role="alert"><b>{parsed.errors.length} problem(s):</b><ul>{parsed.errors.map((e, i) => <li key={i}>Line {e.line}: {e.message}</li>)}</ul></div>}</div>}
    </div>
    <DelegateActions /></div>);
}
