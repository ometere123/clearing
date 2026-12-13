"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "./Session";
import { api } from "@/lib/api";

export function useOrg() { const s = useSession(); return s.orgs[0] ?? null; }

export function AppGate({ children }: { children: ReactNode }) {
  const s = useSession(); const p = usePathname() ?? "";
  const [name, setName] = useState(""); const [err, setErr] = useState<string | null>(null);
  const links = [["/app", "Overview"], ["/app/obligations", "Obligations"], ["/app/engine", "Engine"], ["/app/settlements", "Settlements"]] as const;
  if (s.apiUp === null) return <div className="wrap" style={{ paddingTop: 32 }}><div className="card" aria-busy="true">Connecting to the Clearing API…</div></div>;
  if (s.apiUp === false) return <div className="wrap" style={{ paddingTop: 32 }}><div className="banner warn" role="alert"><b>The Clearing API is not reachable from this deployment.</b> The app needs it for wallet sign-in and organisation data. The <Link href="/demo">no-wallet demo</Link> and <Link href="/lab">lab</Link> still work fully.</div></div>;
  if (!s.address) return (<div className="wrap" style={{ paddingTop: 32, maxWidth: 640 }}><div className="card"><h1 className="h3">Connect your wallet</h1><p className="label" style={{ margin: "8px 0 16px", fontSize: 15 }}>Signing in proves you control a Stellar address. It signs a plain-text message, authorises no transaction and moves no funds. Use Stellar <b>Testnet</b>.</p><button className="btn btn-primary" disabled={s.busy} onClick={() => void s.signIn()}>{s.busy ? "Waiting for wallet…" : "Connect wallet"}</button>{s.error && <div className="banner err" role="alert" style={{ marginTop: 16 }}>{s.error}</div>}</div></div>);
  if (!s.orgs.length) return (<div className="wrap" style={{ paddingTop: 32, maxWidth: 640 }}><form className="card" onSubmit={async (e) => { e.preventDefault(); setErr(null); try { await api("POST", "/v1/orgs", { name }); await s.refresh(); } catch (x: any) { setErr(x.message); } }}><h1 className="h3">Create your organisation</h1><label className="field" style={{ margin: "12px 0" }}>Organisation name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required /></label><button className="btn btn-primary" type="submit">Create</button>{err && <div className="banner err" role="alert" style={{ marginTop: 16 }}>{err}</div>}</form></div>);
  return (
    <div className="wrap" style={{ paddingTop: 8, paddingBottom: 48 }}>
      <nav className="appnav" aria-label="App">{links.map(([h, l]) => <Link key={h} href={h} aria-current={h === "/app" ? (p === "/app" ? "page" : undefined) : p.startsWith(h) ? "page" : undefined}>{l}</Link>)}</nav>
      <div style={{ paddingTop: 24 }}>{children}</div>
    </div>
  );
}
