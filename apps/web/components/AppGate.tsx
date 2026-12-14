"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "./Session";
import { api } from "@/lib/api";

export function useOrg() { const s = useSession(); return s.activeOrg; }

export const ROLE_LABEL: Record<string, string> = { owner: "Owner", treasury_approver: "Treasury approver", accountant: "Accountant", reviewer: "Reviewer" };
export const ROLE_HELP: Record<string, string> = {
  owner: "Manages members and invitations; can do everything below.",
  treasury_approver: "Approves on behalf of the organisation's addresses and releases settlements.",
  accountant: "Registers obligations, builds snapshots and proposals; cannot release a settlement.",
  reviewer: "Read-only, plus signing their own approval.",
};

/** Pending invitations addressed to the signed-in wallet. Accepting changes membership only after this wallet's own session says so. */
function Invitations({ onChange }: { onChange: () => void }) {
  const [list, setList] = useState<any[]>([]); const [err, setErr] = useState<string | null>(null);
  const load = useCallback(async () => { try { setList((await api("GET", "/v1/me/invitations")).invitations); } catch {} }, []);
  useEffect(() => { void load(); }, [load]);
  if (!list.length) return null;
  const act = async (id: string, verb: "accept" | "decline") => { setErr(null); try { await api("POST", `/v1/invitations/${id}/${verb}`, {}); await load(); onChange(); } catch (e: any) { setErr(e.message); } };
  return (
    <section className="banner" aria-label="Invitations" style={{ margin: "16px 0" }}>
      <b>You have {list.length} pending invitation{list.length > 1 ? "s" : ""}</b>
      <ul style={{ listStyle: "none", padding: 0, margin: "8px 0 0", display: "grid", gap: 8 }}>
        {list.map((i) => (
          <li key={i.id} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <span>Join <b>{i.org_name}</b> as <b>{ROLE_LABEL[i.role] ?? i.role}</b></span>
            <button className="btn btn-primary" onClick={() => void act(i.id, "accept")}>Accept</button>
            <button className="btn" onClick={() => void act(i.id, "decline")}>Decline</button>
          </li>
        ))}
      </ul>
      {err && <div className="banner err" role="alert" style={{ marginTop: 8 }}>{err}</div>}
    </section>
  );
}

export function AppGate({ children }: { children: ReactNode }) {
  const s = useSession(); const p = usePathname() ?? "";
  const [name, setName] = useState(""); const [err, setErr] = useState<string | null>(null);
  const links = [["/app", "Overview"], ["/app/obligations", "Obligations"], ["/app/liquidity", "Liquidity"], ["/app/engine", "Engine"], ["/app/settlements", "Settlements"], ["/app/inbox", "Inbox"], ["/app/networks", "Networks"], ["/app/team", "Team"]] as const;
  if (s.apiUp === null) return <div className="wrap" style={{ paddingTop: 32 }}><div className="card" aria-busy="true">Connecting to the Clearing API…</div></div>;
  if (s.apiUp === false) return <div className="wrap" style={{ paddingTop: 32 }}><div className="banner warn" role="alert"><b>The Clearing API is not reachable from this deployment.</b> The app needs it for wallet sign-in and organisation data. The <Link href="/demo">no-wallet demo</Link> and <Link href="/lab">lab</Link> still work fully.</div></div>;
  if (!s.address) return (<div className="wrap" style={{ paddingTop: 32, maxWidth: 640 }}><div className="card"><h1 className="h3">Connect your wallet</h1><p className="label" style={{ margin: "8px 0 16px", fontSize: 15 }}>Signing in proves you control a Stellar address. It signs a plain-text message, authorises no transaction and moves no funds. Use Stellar <b>Testnet</b>.</p><button className="btn btn-primary" disabled={s.busy} onClick={() => void s.signIn()}>{s.busy ? "Waiting for wallet…" : "Connect wallet"}</button>{s.error && <div className="banner err" role="alert" style={{ marginTop: 16 }}>{s.error}</div>}</div></div>);
  if (!s.orgs.length) return (<div className="wrap" style={{ paddingTop: 32, maxWidth: 640 }}><Invitations onChange={() => void s.refresh()} /><form className="card" onSubmit={async (e) => { e.preventDefault(); setErr(null); try { await api("POST", "/v1/orgs", { name }); await s.refresh(); } catch (x: any) { setErr(x.message); } }}><h1 className="h3">Create your organisation</h1><label className="field" style={{ margin: "12px 0" }}>Organisation name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required /></label><button className="btn btn-primary" type="submit">Create</button>{err && <div className="banner err" role="alert" style={{ marginTop: 16 }}>{err}</div>}</form></div>);
  return (
    <div className="wrap" style={{ paddingTop: 8, paddingBottom: 48 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", paddingTop: 8 }}>
        <label className="field" style={{ gridAutoFlow: "column", alignItems: "center", gap: 8, margin: 0 }}>
          <span>Organisation</span>
          <select aria-label="Active organisation" value={s.activeOrg?.id ?? ""} onChange={(e) => s.selectOrg(e.target.value)} style={{ minWidth: 220, width: "auto" }}>
            {s.orgs.map((o) => <option key={o.id} value={o.id}>{o.name} · {ROLE_LABEL[o.role] ?? o.role}</option>)}
          </select>
        </label>
        <Link href="/app/team" className="label">Members, invitations &amp; new organisation</Link>
      </div>
      <Invitations onChange={() => void s.refresh()} />
      <nav className="appnav" aria-label="App">{links.map(([h, l]) => <Link key={h} href={h} aria-current={h === "/app" ? (p === "/app" ? "page" : undefined) : p.startsWith(h) ? "page" : undefined}>{l}</Link>)}</nav>
      <div style={{ paddingTop: 24 }}>{children}</div>
    </div>
  );
}
