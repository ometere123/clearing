"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useSession } from "@/components/Session";
import { StatusChip } from "@/components/StatusChip";
import { shortHash } from "@/lib/format";

export default function Settlements() {
  const s = useSession(); const org = s.activeOrg!;
  const [p, setP] = useState<any[] | null>(null); const [err, setErr] = useState<string | null>(null);
  useEffect(() => { api("GET", `/v1/orgs/${org.id}/proposals`).then((r) => setP(r.proposals), (e) => setErr(e.message)); }, [org.id]);
  return (<div className="stack" style={{ ["--gap" as any]: "20px" }}><h1 className="h2">Settlements</h1>{err && <div className="banner err" role="alert">{err}</div>}
    <div className="card">{!p ? <p aria-busy="true">Loading…</p> : p.length === 0 ? <p className="label" style={{ fontSize: 15 }}>Nothing yet. Start from the <Link href="/app/engine">Engine</Link>.</p> :
      <div tabIndex={0} className="table-wrap"><table><thead><tr><th>Proposal</th><th>Status</th><th>Batch</th><th>Transaction</th></tr></thead><tbody>{p.map((x) => <tr key={x.id}><td><Link href={`/app/settlements/${x.id}`}>{x.id}</Link></td><td><StatusChip s={x.status} /></td><td className="mono">{x.batch_id ? shortHash(x.batch_id) : "—"}</td><td className="mono">{x.tx_hash ? shortHash(x.tx_hash) : "—"}</td></tr>)}</tbody></table></div>}</div></div>);
}
