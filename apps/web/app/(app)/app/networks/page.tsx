"use client";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/components/Session";
import { api } from "@/lib/api";
import { fmtAmount, shortAddr, shortHash } from "@/lib/format";

export default function Networks() {
  const s = useSession(); const org = s.activeOrg!; const isOwner = org.role === "owner";
  const [nets, setNets] = useState<any[]>([]); const [name, setName] = useState(""); const [invite, setInvite] = useState<Record<string, string>>({});
  const [disc, setDisc] = useState<Record<string, any[]>>({}); const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const load = useCallback(async () => { try { setNets((await api("GET", `/v1/orgs/${org.id}/networks`)).networks); } catch (e: any) { setMsg({ ok: false, t: e.message }); } }, [org.id]);
  useEffect(() => { void load(); }, [load]);
  const run = async (f: () => Promise<unknown>, ok: string) => { setMsg(null); try { await f(); setMsg({ ok: true, t: ok }); await load(); } catch (e: any) { setMsg({ ok: false, t: e.message }); } };
  return (
    <div style={{ display: "grid", gap: 24 }}>
      <header><h1 className="h2">Clearing networks</h1><p className="label" style={{ maxWidth: 720 }}>A network is a group of organisations that agree to clear against each other. Members can discover obligations between any two network participants and share settlement proposals as rooms. A network never holds funds and cannot sign for anyone.</p></header>
      {msg && <div className={`banner ${msg.ok ? "ok" : "err"}`} role={msg.ok ? "status" : "alert"}>{msg.t}</div>}
      {nets.length === 0 && <div className="card"><p className="label" style={{ fontSize: 15 }}>{org.name} is not in a network yet.</p></div>}
      {nets.map((n) => (
        <section key={n.id} className="card" aria-labelledby={`n-${n.id}`}>
          <h2 className="h3" id={`n-${n.id}`}>{n.name} <span className="chip mute">{n.status}</span></h2>
          <p className="label">Organisations: {n.orgs.map((o: any) => `${o.name} (${o.status})`).join(", ")}</p>
          {n.status === "invited" && isOwner && <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => void run(() => api("POST", `/v1/orgs/${org.id}/networks/${n.id}/join`, {}), "Joined the network.")}>Accept invitation</button>}
          {n.status === "active" && (<>
            {isOwner && <form style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }} onSubmit={(e) => { e.preventDefault(); void run(() => api("POST", `/v1/orgs/${org.id}/networks/${n.id}/invite`, { org_id: invite[n.id] ?? "" }), "Organisation invited."); }}>
              <label className="field" style={{ minWidth: 280 }}>Invite an organisation by id<input value={invite[n.id] ?? ""} onChange={(e) => setInvite({ ...invite, [n.id]: e.target.value })} placeholder="org_…" required /></label><button className="btn" type="submit" style={{ alignSelf: "end" }}>Invite</button></form>}
            <button className="btn" onClick={() => void run(async () => { setDisc({ ...disc, [n.id]: (await api("GET", `/v1/networks/${n.id}/obligations`)).obligations }); }, "Network obligations loaded.")}>Discover obligations across the network</button>
            {disc[n.id] && (disc[n.id]!.length === 0 ? <p className="label" style={{ marginTop: 8 }}>No open accepted obligations between network participants were found.</p> : (
              <div tabIndex={0} className="table-wrap" style={{ marginTop: 12 }}><table><thead><tr><th>Id</th><th>Debtor</th><th>Creditor</th><th className="num">Remaining</th><th className="num">Verified ledger</th></tr></thead><tbody>
                {disc[n.id]!.map((o) => <tr key={o.id}><td className="mono">{shortHash(o.id)}</td><td className="mono">{shortAddr(o.debtor)}</td><td className="mono">{shortAddr(o.creditor)}</td><td className="num">{fmtAmount(o.remaining, 7)}</td><td className="num">{o.verified_ledger}</td></tr>)}</tbody></table></div>))}
          </>)}
        </section>
      ))}
      <section className="card" aria-labelledby="newnet"><h2 className="h3" id="newnet">Create a network</h2>
        {isOwner ? <form style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end" }} onSubmit={(e) => { e.preventDefault(); void run(async () => { await api("POST", `/v1/orgs/${org.id}/networks`, { name }); setName(""); }, "Network created."); }}>
          <label className="field" style={{ minWidth: 260 }}>Name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required /></label><button className="btn btn-primary" type="submit">Create</button></form> : <p className="label">Only an owner can create a network. Your organisation id (to give to a network owner): <code>{org.id}</code></p>}
        <p className="label" style={{ marginTop: 8 }}>Your organisation id: <code>{org.id}</code></p>
      </section>
    </div>
  );
}
