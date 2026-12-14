"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { shortHash } from "@/lib/format";

export default function Inbox() {
  const [rows, setRows] = useState<any[] | null>(null); const [err, setErr] = useState<string | null>(null);
  useEffect(() => { api("GET", "/v1/me/inbox").then((r) => setRows(r.inbox), (e) => setErr(e.message)); }, []);
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <header><h1 className="h2">Approval inbox</h1><p className="label">Settlements that are waiting for <b>your</b> wallet signature, from your own organisations and from networks you belong to. Opening one runs the independent in-browser verification before anything reaches your wallet.</p></header>
      {err && <div className="banner err" role="alert">{err}</div>}
      <div className="card">
        {!rows ? <p aria-busy="true">Loading…</p> : rows.length === 0 ? <p className="label" style={{ fontSize: 15 }}>Nothing is waiting for your approval.</p> :
          <div tabIndex={0} className="table-wrap"><table><thead><tr><th>Proposal</th><th>Coordinator</th><th>Source</th><th className="num">Participants</th><th className="num">Expires at ledger</th><th /></tr></thead><tbody>
            {rows.map((r) => <tr key={r.proposal_id}><td className="mono">{shortHash(r.proposal_id)}</td><td>{r.org_name}</td><td>{r.network_id ? "Shared room" : "Your organisation"}</td><td className="num">{r.participants}</td><td className="num">{r.expires_ledger}</td>
              <td><Link className="btn" href={r.network_id ? `/app/settlements/${r.proposal_id}?room=${r.network_id}&org=${r.org_id}` : `/app/settlements/${r.proposal_id}`}>Review &amp; approve</Link></td></tr>)}
          </tbody></table></div>}
      </div>
    </div>
  );
}
