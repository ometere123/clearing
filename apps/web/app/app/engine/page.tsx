"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useSession } from "@/components/Session";
import { fmtAmount, shortAddr, shortHash } from "@/lib/format";

export default function Engine() {
  const s = useSession(); const org = s.activeOrg!; const router = useRouter();
  const [rows, setRows] = useState<any[] | null>(null); const [sel, setSel] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false); const [err, setErr] = useState<string | null>(null); const [note, setNote] = useState<any>(null);
  useEffect(() => { if (s.address) api("GET", `/v1/obligations?party=${s.address}`).then((r) => setRows(r.obligations.filter((o: any) => o.state === "Accepted" && o.remaining !== "0")), (e) => setErr(e.message)); }, [s.address]);
  const toggle = (id: string) => setSel((x) => { const n = new Set(x); n.has(id) ? n.delete(id) : n.add(id); return n; });
  async function run() {
    setBusy(true); setErr(null); setNote(null);
    try {
      const snap = await api("POST", `/v1/orgs/${org.id}/snapshots`, { obligation_ids: [...sel] });
      if (snap.excluded?.length) setNote(snap.excluded);
      const prop = await api("POST", `/v1/orgs/${org.id}/proposals`, { snapshot_id: snap.id });
      router.push(`/app/settlements/${prop.id}`);
    } catch (e: any) { setErr(`${e.code ?? ""} ${e.message}`.trim()); if (e.details?.excluded) setNote(e.details.excluded); }
    finally { setBusy(false); }
  }
  return (<div className="stack" style={{ ["--gap" as any]: "20px" }}>
    <h1 className="h2">Engine</h1>
    <p className="lede">Choose accepted obligations. Clearing builds a snapshot from live chain state, solves it, and has the independent checker verify the result. Nothing is signed or sent here.</p>
    {err && <div className="banner err" role="alert">{err}</div>}
    {note && <div className="banner warn"><b>Left out of the snapshot:</b><ul>{note.map((x: any) => <li key={x.id}>{shortHash(x.id)}: {x.reason}</li>)}</ul></div>}
    <div className="card">
      {!rows ? <p aria-busy="true">Loading…</p> : rows.length === 0 ? <p className="label" style={{ fontSize: 15 }}>No accepted, unsettled obligations involve your address.</p> :
        <div tabIndex={0} className="table-wrap"><table><thead><tr><th><span className="sr-only">Select</span></th><th>Id</th><th>Debtor</th><th>Creditor</th><th className="num">Remaining</th></tr></thead><tbody>
          {rows.map((o) => <tr key={o.id}><td><input type="checkbox" style={{ minHeight: 24, width: 24 }} aria-label={`Include obligation ${shortHash(o.id)}`} checked={sel.has(o.id)} onChange={() => toggle(o.id)} /></td><td className="mono">{shortHash(o.id)}</td><td className="mono">{shortAddr(o.debtor)}</td><td className="mono">{shortAddr(o.creditor)}</td><td className="num">{fmtAmount(o.remaining, 7)}</td></tr>)}</tbody></table></div>}
      <div className="row" style={{ marginTop: 16 }}><button className="btn btn-primary" disabled={!sel.size || busy} onClick={() => void run()}>{busy ? "Solving and verifying…" : `Build plan from ${sel.size} obligation${sel.size === 1 ? "" : "s"}`}</button>{!sel.size && <span className="label">Select at least one.</span>}</div>
    </div></div>);
}
