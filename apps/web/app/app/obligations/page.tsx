"use client";
import { useEffect, useState } from "react";
import { parseObligationCsv } from "@clearing/sdk/src/csv";
import { api } from "@/lib/api";
import { useSession } from "@/components/Session";
import { fmtAmount, shortAddr, shortHash } from "@/lib/format";

export default function Obligations() {
  const s = useSession();
  const [rows, setRows] = useState<any[] | null>(null); const [err, setErr] = useState<string | null>(null);
  const [csv, setCsv] = useState(""); const [parsed, setParsed] = useState<ReturnType<typeof parseObligationCsv> | null>(null);
  useEffect(() => { if (s.address) api("GET", `/v1/obligations?party=${s.address}`).then((r) => setRows(r.obligations), (e) => setErr(e.message)); }, [s.address]);
  return (<div className="stack" style={{ ["--gap" as any]: "20px" }}>
    <h1 className="h2">Obligations</h1>
    <div className="banner">Indexed from contract events and re-verified against Soroban by the reconciler. Amounts are token base units shown with 7 decimals.</div>
    {err && <div className="banner err" role="alert">{err}</div>}
    <div className="card"><h2 className="h3">Involving your address</h2>
      {!rows ? <p className="label" style={{ marginTop: 12 }} aria-busy="true">Loading…</p> : rows.length === 0 ? <p className="label" style={{ marginTop: 12, fontSize: 15 }}>No indexed obligations for this address yet. Register one with the SDK or CLI; it appears here after the indexer sees the event.</p> :
        <div className="table-wrap" style={{ marginTop: 12 }}><table><thead><tr><th>Id</th><th>You are</th><th>Counterparty</th><th className="num">Remaining</th><th className="num">Original</th><th>State</th><th className="num">Verified at ledger</th></tr></thead><tbody>
          {rows.map((o) => <tr key={o.id}><td className="mono" title={o.id}>{shortHash(o.id)}</td><td>{o.debtor === s.address ? "debtor" : "creditor"}</td><td className="mono">{shortAddr(o.debtor === s.address ? o.creditor : o.debtor)}</td><td className="num">{fmtAmount(o.remaining, 7)}</td><td className="num">{fmtAmount(o.original_amount, 7)}</td><td><span className={`chip ${o.state === "Accepted" ? "info" : o.state === "Settled" ? "ok" : "mute"}`}>{o.state}</span></td><td className="num">{o.verified_ledger}</td></tr>)}</tbody></table></div>}
    </div>
    <div className="card"><h2 className="h3">Validate a CSV before registering</h2>
      <p className="label" style={{ margin: "6px 0 12px", fontSize: 15 }}>Columns: <code>ref,debtor,creditor,amount[,weight,partial]</code>. Amounts are positive whole base units (no decimals, no exponents). This checks the file; registering on-chain needs each creditor's signature and is done with the SDK or CLI.</p>
      <label className="field">CSV<textarea value={csv} onChange={(e) => { setCsv(e.target.value); setParsed(null); }} spellCheck={false} placeholder="ref,debtor,creditor,amount&#10;inv-001,G…,G…,1000000000" /></label>
      <button className="btn" style={{ marginTop: 12 }} disabled={!csv.trim()} onClick={() => setParsed(parseObligationCsv(csv))}>Validate</button>
      {parsed && <div style={{ marginTop: 12 }} aria-live="polite">{parsed.errors.length === 0 ? <div className="banner ok">All {parsed.rows.length} rows are valid.</div> : <div className="banner err" role="alert"><b>{parsed.errors.length} problem(s):</b><ul>{parsed.errors.map((e, i) => <li key={i}>Line {e.line}: {e.message}</li>)}</ul></div>}</div>}
    </div></div>);
}
