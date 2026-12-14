"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useSession } from "@/components/Session";
import { StatusChip } from "@/components/StatusChip";

export default function Overview() {
  const s = useSession(); const org = s.activeOrg!;
  const [props, setProps] = useState<any[] | null>(null); const [err, setErr] = useState<string | null>(null);
  useEffect(() => { api("GET", `/v1/orgs/${org.id}/proposals`).then((r) => setProps(r.proposals), (e) => setErr(e.message)); }, [org.id]);
  return (<div className="stack" style={{ ["--gap" as any]: "20px" }}>
    <div className="row between"><div><span className="eyebrow">{org.kind === "demo" ? "Demo organisation" : "Organisation"}</span><h1 className="h2" style={{ marginTop: 8 }}>{org.name}</h1></div><span className="chip info">your role: {org.role}</span></div>
    <div className="banner" role="note">Stellar Testnet. Balances and obligations are read from the chain; pending receivables are never counted as spendable cash.</div>
    {err && <div className="banner err" role="alert">{err}</div>}
    <div className="grid g3">
      <div className="card"><div className="label">Wallet</div><p className="mono" style={{ wordBreak: "break-all", marginTop: 6, fontSize: 13 }}>{s.address}</p></div>
      <div className="card"><div className="label">Settlement token</div><p className="mono" style={{ wordBreak: "break-all", marginTop: 6, fontSize: 13 }}>{s.config?.settlement_token_id ?? "not configured"}</p></div>
      <div className="card"><div className="label">Clearing contract</div><p className="mono" style={{ wordBreak: "break-all", marginTop: 6, fontSize: 13 }}>{s.config?.contract_id ?? "not configured"}</p></div>
    </div>
    <div className="card"><div className="row between"><h2 className="h3">Settlement proposals</h2><Link className="btn btn-primary" href="/app/engine">New proposal</Link></div>
      {!props ? <p className="label" style={{ marginTop: 12 }} aria-busy="true">Loading…</p> : props.length === 0 ? <p className="label" style={{ marginTop: 12, fontSize: 15 }}>No proposals yet. Build a snapshot from your accepted obligations in the Engine.</p> :
        <div tabIndex={0} className="table-wrap" style={{ marginTop: 12 }}><table><thead><tr><th>Proposal</th><th>Status</th><th>Solver</th><th>Created</th></tr></thead><tbody>{props.map((p) => <tr key={p.id}><td><Link href={`/app/settlements/${p.id}`}>{p.id}</Link></td><td><StatusChip s={p.status} /></td><td>{p.solve_status}</td><td>{new Date(p.created_at * 1000).toLocaleString()}</td></tr>)}</tbody></table></div>}
    </div></div>);
}
