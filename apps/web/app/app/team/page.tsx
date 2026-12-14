"use client";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/components/Session";
import { ROLE_HELP, ROLE_LABEL } from "@/components/AppGate";
import { api } from "@/lib/api";

const ROLES = ["owner", "treasury_approver", "accountant", "reviewer"] as const;

export default function Team() {
  const s = useSession(); const org = s.activeOrg!;
  const isOwner = org.role === "owner";
  const [members, setMembers] = useState<any[]>([]); const [invites, setInvites] = useState<any[]>([]);
  const [addr, setAddr] = useState(""); const [role, setRole] = useState<string>("accountant");
  const [name, setName] = useState(""); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const load = useCallback(async () => {
    try {
      setMembers((await api("GET", `/v1/orgs/${org.id}/members`)).members);
      if (isOwner) setInvites((await api("GET", `/v1/orgs/${org.id}/invitations`)).invitations);
    } catch (e: any) { setMsg({ ok: false, text: e.message }); }
  }, [org.id, isOwner]);
  useEffect(() => { void load(); }, [load]);
  const run = async (f: () => Promise<unknown>, done: string) => { setMsg(null); try { await f(); setMsg({ ok: true, text: done }); await load(); } catch (e: any) { setMsg({ ok: false, text: e.message }); } };

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <header><h1 className="h2">Team — {org.name}</h1><p className="label">You are signed in as <b>{ROLE_LABEL[org.role] ?? org.role}</b>. Roles limit what the Clearing app lets a wallet do; they never grant authority over funds — every payment still needs that participant's own on-chain authorization.</p></header>
      {msg && <div className={`banner ${msg.ok ? "" : "err"}`} role={msg.ok ? "status" : "alert"}>{msg.text}</div>}

      <section className="card" aria-labelledby="mem">
        <h2 className="h3" id="mem">Members</h2>
        <div style={{ overflowX: "auto" }}><table><thead><tr><th>Address</th><th>Role</th>{isOwner && <th>Change role / remove</th>}</tr></thead><tbody>
          {members.map((m) => (
            <tr key={m.address}>
              <td><code>{m.address.slice(0, 8)}…{m.address.slice(-6)}</code>{m.address === s.address && <> <span className="label">(you)</span></>}</td>
              <td>{ROLE_LABEL[m.role] ?? m.role}</td>
              {isOwner && <td style={{ display: "flex", gap: 8 }}>
                <select aria-label={`Role of ${m.address}`} value={m.role} onChange={(e) => void run(() => api("POST", `/v1/orgs/${org.id}/members`, { address: m.address, role: e.target.value }), "Role updated.")} style={{ width: "auto" }}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select>
                <button className="btn" onClick={() => void run(() => api("DELETE", `/v1/orgs/${org.id}/members/${m.address}`), "Member removed.")}>Remove</button>
              </td>}
            </tr>
          ))}
        </tbody></table></div>
        <dl className="label" style={{ marginTop: 12 }}>{ROLES.map((r) => <div key={r}><b>{ROLE_LABEL[r]}:</b> {ROLE_HELP[r]}</div>)}</dl>
      </section>

      {isOwner && (
        <section className="card" aria-labelledby="inv">
          <h2 className="h3" id="inv">Invite a wallet</h2>
          <p className="label">The person joins only after signing in with that wallet and accepting. Nothing changes before that.</p>
          <form onSubmit={(e) => { e.preventDefault(); void run(async () => { await api("POST", `/v1/orgs/${org.id}/invitations`, { address: addr.trim(), role }); setAddr(""); }, "Invitation sent."); }} style={{ display: "grid", gap: 12, maxWidth: 560 }}>
            <label className="field">Stellar address (G…)<input value={addr} onChange={(e) => setAddr(e.target.value)} pattern="G[A-Z2-7]{55}" required /></label>
            <label className="field">Role<select value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></label>
            <button className="btn btn-primary" type="submit">Send invitation</button>
          </form>
          {invites.length > 0 && <div style={{ overflowX: "auto", marginTop: 16 }}><table><thead><tr><th>Invitee</th><th>Role</th><th>Status</th><th /></tr></thead><tbody>
            {invites.map((i) => <tr key={i.id}><td><code>{i.address.slice(0, 8)}…{i.address.slice(-6)}</code></td><td>{ROLE_LABEL[i.role] ?? i.role}</td><td>{i.status}</td><td>{i.status === "pending" && <button className="btn" onClick={() => void run(() => api("DELETE", `/v1/orgs/${org.id}/invitations/${i.id}`), "Invitation revoked.")}>Revoke</button>}</td></tr>)}
          </tbody></table></div>}
        </section>
      )}

      <section className="card" aria-labelledby="neworg">
        <h2 className="h3" id="neworg">Create another organisation</h2>
        <form onSubmit={(e) => { e.preventDefault(); void run(async () => { const r = await api("POST", "/v1/orgs", { name }); setName(""); await s.refresh(); s.selectOrg(r.id); }, "Organisation created and selected."); }} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end" }}>
          <label className="field" style={{ minWidth: 260 }}>Name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required /></label>
          <button className="btn btn-primary" type="submit">Create</button>
        </form>
      </section>
    </div>
  );
}
