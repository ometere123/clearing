"use client";
import { useMemo, useState } from "react";
import { useSession } from "@/components/Session";
import { highlight } from "@/lib/docs/highlight";
import { Copy } from "./CodeTabs";

export interface PgEndpoint { id: string; tag: string; method: string; path: string; summary: string; auth: string; role?: string; idempotency: string; pathParams?: Record<string, string>; query?: { name: string; description: string; optional?: boolean }[]; example?: unknown; notImplemented?: boolean }
type Result = { status: number; ms: number; headers: [string, string][]; body: string } | { error: string };

/** A real client for the real API (same-origin /v1, which Vercel rewrites to the Worker). Nothing is simulated.
 *  Stateless maths and chain reads send immediately. Anything that changes server state needs a signed-in wallet session AND an explicit confirmation. */
export function Playground({ endpoints }: { endpoints: PgEndpoint[] }) {
  const s = useSession();
  const [id, setId] = useState("getConfig"); const ep = endpoints.find((e) => e.id === id)!;
  const [params, setParams] = useState<Record<string, string>>({}); const [body, setBody] = useState<string>(""); const [loadedFor, setLoadedFor] = useState("");
  const [confirm, setConfirm] = useState(false); const [typed, setTyped] = useState(""); const [res, setRes] = useState<Result | null>(null); const [busy, setBusy] = useState(false);
  if (loadedFor !== id) { setLoadedFor(id); setParams({}); setBody(ep.example !== undefined ? JSON.stringify(ep.example, null, 2) : ""); setConfirm(false); setTyped(""); setRes(null); }
  const stateful = ep.auth !== "none" && ep.method !== "GET";            // changes server state
  const statelessPost = ep.auth === "none" && ep.method === "POST" && !ep.notImplemented;
  const isExecute = ep.id === "executeProposal";
  const path = useMemo(() => {
    let p = ep.path; for (const k of Object.keys(ep.pathParams ?? {})) p = p.replace(`:${k}`, encodeURIComponent(params[k] || `<${k}>`));
    const q = (ep.query ?? []).filter((x) => params[x.name]).map((x) => `${x.name}=${encodeURIComponent(params[x.name]!)}`).join("&");
    return q ? `${p}?${q}` : p;
  }, [ep, params]);
  const missing = Object.keys(ep.pathParams ?? {}).some((k) => !params[k]) || (ep.query ?? []).some((x) => !x.optional && !params[x.name]);
  let bodyErr = ""; if (body.trim() && ep.method !== "GET") { try { JSON.parse(body); } catch (e: any) { bodyErr = `Body is not valid JSON: ${e.message}`; } }
  const needSession = ep.auth !== "none" && !s.address;
  const okToSend = !busy && !missing && !bodyErr && !needSession && (!stateful || (confirm && (!isExecute || typed === "EXECUTE")));

  async function send() {
    setBusy(true); setRes(null);
    const h: Record<string, string> = {}; const t0 = performance.now();
    if (ep.method !== "GET" && body.trim()) h["content-type"] = "application/json";
    if (ep.method !== "GET" && ep.auth !== "none") h["x-csrf-token"] = sessionStorage.getItem("clearing_csrf") ?? "";
    if (ep.idempotency === "required") h["idempotency-key"] = `playground-${crypto.randomUUID()}`;
    try {
      const r = await fetch(path, { method: ep.method, headers: h, credentials: "same-origin", body: ep.method === "GET" || !body.trim() ? undefined : body });
      const text = await r.text(); let pretty = text; try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch { /* not json */ }
      setRes({ status: r.status, ms: Math.round(performance.now() - t0), headers: [...r.headers.entries()].filter(([k]) => ["content-type", "idempotent-replay", "retry-after"].includes(k)), body: pretty });
    } catch (e: any) { setRes({ error: `Network error: ${e.message}. The API may be unreachable.` }); } finally { setBusy(false); }
  }
  const curl = `curl -sS -X ${ep.method} 'https://clearing-api.delealufejoel.workers.dev${path}'${ep.auth !== "none" ? " -b cookies.txt" : ""}${ep.auth !== "none" && ep.method !== "GET" ? ` -H 'x-csrf-token: '"$CSRF"` : ""}${ep.idempotency === "required" ? " -H 'Idempotency-Key: <8-128 chars>'" : ""}${body.trim() && ep.method !== "GET" && !bodyErr ? ` -H 'content-type: application/json' -d '${JSON.stringify(JSON.parse(body)).replace(/'/g, "'\\''")}'` : ""}`;
  return (
    <div className="pg">
      <div className="callout info"><p><b>Testnet.</b> Requests go to the live Clearing API for Stellar Testnet. Read-only and stateless endpoints send immediately. Endpoints that change state require your wallet session and an explicit confirmation; nothing is ever sent automatically, and no secret or key is entered here.</p></div>
      <label className="field">Endpoint
        <select value={id} onChange={(e) => setId(e.target.value)}>
          {[...new Set(endpoints.map((e) => e.auth === "none" ? "Public" : "Needs wallet session"))].map((g) => <optgroup key={g} label={g}>{endpoints.filter((e) => (e.auth === "none" ? "Public" : "Needs wallet session") === g).map((e) => <option key={e.id} value={e.id}>{e.method} {e.path}</option>)}</optgroup>)}
        </select>
      </label>
      <p className="label">{ep.summary} · <a href={`/developers/api/${tagOf(ep)}#${ep.id}`}>full reference</a></p>
      {ep.notImplemented && <div className="callout warn"><p><b>Not implemented.</b> This route always answers 501; try it to see the typed error.</p></div>}
      {needSession && <div className="callout warn"><p><b>Wallet session required.</b> Connect your Testnet wallet with the button in the page header, then return here. Role needed: {ep.role ?? "any signed-in wallet"}. The server enforces this regardless of what this page allows.</p></div>}
      <div className="grid g2">
        {[...Object.entries(ep.pathParams ?? {}).map(([k, d]) => ({ k, d, req: true })), ...(ep.query ?? []).map((q) => ({ k: q.name, d: q.description, req: !q.optional }))].map(({ k, d, req }) => (
          <label key={k} className="field">{k}{req ? " *" : ""}<input className="mono" value={params[k] ?? ""} onChange={(e) => setParams({ ...params, [k]: e.target.value.trim() })} placeholder={d} /></label>))}
      </div>
      {ep.method !== "GET" && ep.method !== "DELETE" && <label className="field">Request body (JSON){bodyErr && <span className="err-t" role="alert"> — {bodyErr}</span>}<textarea className="mono pg-body" spellCheck={false} value={body} onChange={(e) => setBody(e.target.value)} rows={12} aria-invalid={!!bodyErr} /></label>}
      <p className="label mono small">Will send: {ep.method} {path}{ep.idempotency === "required" ? " · fresh Idempotency-Key" : ""}</p>
      {stateful && <div className="callout warn"><label className="row"><input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} /> I understand this changes state on the Clearing Testnet deployment{isExecute ? " and submits a Stellar Testnet transaction" : ""}.</label>
        {isExecute && <label className="field">Type EXECUTE to enable<input value={typed} onChange={(e) => setTyped(e.target.value)} /></label>}</div>}
      <div className="row"><button className="btn btn-primary" disabled={!okToSend} onClick={() => void send()}>{busy ? "Sending…" : statelessPost || !stateful ? "Send request" : "Send (confirmed)"}</button><Copy text={curl} label="Copy as cURL" /></div>
      <div aria-live="polite" className="pg-out">
        {!res && !busy && <p className="label">No request sent yet. The response appears here.</p>}
        {busy && <p className="label" aria-busy="true">Waiting for the API…</p>}
        {res && "error" in res && <div className="callout err" role="alert"><p>{res.error}</p></div>}
        {res && "status" in res && <>
          <p><span className={`chip ${res.status < 300 ? "ok" : res.status < 500 ? "warn" : "err"}`}>HTTP {res.status}</span> <span className="label">{res.ms} ms {res.headers.map(([k, v]) => `· ${k}: ${v}`).join(" ")}</span></p>
          <div className="codeblock"><div className="cb-bar"><span>response</span><Copy text={res.body} /></div><pre tabIndex={0} className="scroll"><code dangerouslySetInnerHTML={{ __html: highlight(res.body, "json") }} /></pre></div></>}
      </div>
    </div>
  );
}
const tagOf = (e: PgEndpoint) => e.tag.toLowerCase();
