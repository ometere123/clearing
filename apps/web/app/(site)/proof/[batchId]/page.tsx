"use client";
import { use, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { EXPLORER, fmtAmount, shortHash } from "@/lib/format";

interface Ev { network: string; captured_at: string; contract_id: string; settlement_token_contract: string; settlement_asset_note: string; wasm_sha256: string; batch_id: string; settle_tx: string; settle_ledger: number; gross_discharge_base_units: string; cash_moved_base_units: string; decimals: number; snapshot_hash: string; certificate_hash: string; parties: string[]; source_file: string; deploy_tx: string; asset_label?: string }

export default function Proof({ params }: { params: Promise<{ batchId: string }> }) {
  const { batchId } = use(params);
  const [ev, setEv] = useState<Ev | null>(null);
  const [live, setLive] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);
  const [chk, setChk] = useState<{ state: "idle" | "busy" | "done" | "fail"; text?: string }>({ state: "idle" });

  useEffect(() => {
    (async () => {
      try {
        if (batchId === "latest") { const r = await fetch("/evidence/testnet-latest.json"); if (!r.ok) throw new Error("No evidence file is published with this build."); setEv(await r.json()); }
        else { const r = await api("GET", `/v1/receipts/${batchId}`); setLive(r); }
      } catch (e: any) { setErr(e.message ?? "Could not load this proof."); }
    })();
  }, [batchId]);

  async function recheck(hash: string) {
    setChk({ state: "busy" });
    try {
      const r = await fetch("https://soroban-testnet.stellar.org", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getTransaction", params: { hash } }) });
      const j = await r.json();
      if (j.result?.status && j.result.status !== "NOT_FOUND") { setChk({ state: "done", text: `Public Testnet RPC says: ${j.result.status} at ledger ${j.result.ledger}` }); return; }
      // Soroban RPC keeps only about a week of transactions; Horizon keeps the full history.
      const h = await fetch(`https://horizon-testnet.stellar.org/transactions/${hash}`);
      const hj = h.ok ? await h.json() : null;
      setChk(hj ? { state: "done", text: `Public Testnet RPC no longer holds this transaction (it keeps about a week). Horizon (full history) says: ${hj.successful ? "SUCCESS" : "FAILED"} at ledger ${hj.ledger}` } : { state: "fail", text: "Neither the public Testnet RPC nor Horizon returned this transaction." });
    } catch { setChk({ state: "fail", text: "Could not reach the public Testnet RPC from your browser. Use the curl command below instead." }); }
  }

  const tx = ev?.settle_tx ?? live?.tx_hash ?? null;
  const rc = live?.receipt;
  const dec = ev?.decimals ?? 7;
  return (
    <div className="wrap" style={{ paddingTop: 24 }}>
      <span className="eyebrow">Settlement proof</span>
      <h1 className="h2" style={{ margin: "12px 0 16px" }}>{batchId === "latest" ? "A real settlement on Stellar Testnet" : `Batch ${shortHash(batchId)}`}</h1>
      {err && <div className="banner err" role="alert">{err}</div>}
      {ev && (
        <div className="stack" style={{ ["--gap" as any]: "16px" }}>
          <div className="banner warn"><b>Test network, test asset.</b> {ev.settlement_asset_note} This page renders a captured evidence file ({ev.source_file}, captured {new Date(ev.captured_at).toUTCString()}); use the checks below to confirm it against the public network yourself.</div>
          <div className="grid g3">
            <div className="card ok"><div className="label">Status read from the chain</div><div className="big-num" style={{ fontSize: 30 }}>SUCCESS</div><p className="label" style={{ marginTop: 8 }}>ledger {ev.settle_ledger}</p></div>
            <div className="card"><div className="label">Debt discharged</div><div className="big-num" style={{ fontSize: 30 }}>{fmtAmount(ev.gross_discharge_base_units, dec)}</div><p className="label" style={{ marginTop: 8 }}>{ev.asset_label ?? "CLRUSD (test)"}</p></div>
            <div className="card dark"><div className="label" style={{ color: "#c7d0e8" }}>Cash moved</div><div className="big-num" style={{ fontSize: 30 }}>{fmtAmount(ev.cash_moved_base_units, dec)}</div><p className="label" style={{ marginTop: 8, color: "#c7d0e8" }}>from {fmtAmount(ev.gross_discharge_base_units, dec)} discharged</p></div>
          </div>
          <div className="card"><h2 className="h3">Identifiers</h2><dl className="kv" style={{ marginTop: 12 }}>
            <dt>Settlement transaction</dt><dd><a href={`${EXPLORER}/tx/${ev.settle_tx}`}>{ev.settle_tx}</a></dd>
            <dt>Batch id</dt><dd className="mono">{ev.batch_id}</dd>
            <dt>Clearing contract</dt><dd><a href={`${EXPLORER}/contract/${ev.contract_id}`}>{ev.contract_id}</a></dd>
            <dt>Settlement token (SAC)</dt><dd className="mono">{ev.settlement_token_contract}</dd>
            <dt>Contract WASM SHA-256</dt><dd className="mono">{ev.wasm_sha256}</dd>
            <dt>Snapshot hash</dt><dd className="mono">{ev.snapshot_hash}</dd>
            <dt>Certificate hash</dt><dd className="mono">{ev.certificate_hash}</dd>
            <dt>Signers</dt><dd className="mono">{ev.parties.join(", ")}</dd></dl></div>
          <div className="card"><h2 className="h3">Check it yourself</h2>
            <div className="row" style={{ margin: "12px 0" }}><button className="btn btn-primary" disabled={chk.state === "busy"} onClick={() => void recheck(ev.settle_tx)}>{chk.state === "busy" ? "Asking the network…" : "Re-check on the public Testnet RPC"}</button>{chk.text && <span className={`chip ${chk.state === "done" ? "ok" : "err"}`}>{chk.text}</span>}</div>
            <p className="label">Or from a terminal, with no trust in this website. Horizon keeps the full history:</p>
            <pre tabIndex={0} className="code">{`curl -s https://horizon-testnet.stellar.org/transactions/${ev.settle_tx} | jq '{successful, ledger}'`}</pre>
            <p className="label" style={{ margin: "10px 0 6px" }}>Or open it on <a href={`${EXPLORER}/tx/${ev.settle_tx}`}>Stellar Expert</a>.</p>
            <p className="label" style={{ margin: "10px 0 6px" }}>Soroban RPC keeps about a week of transaction history; use Horizon or Stellar Expert for older transactions. While it still holds the transaction:</p>
            <pre tabIndex={0} className="code">{`curl -s https://soroban-testnet.stellar.org -H 'content-type: application/json' \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"getTransaction","params":{"hash":"${ev.settle_tx}"}}'`}</pre>
            <div className="banner warn" role="note" style={{ margin: "14px 0 8px" }}><b>The certificate example below is a different settled batch.</b> This page shows batch {shortHash(ev.batch_id)} (tx {shortHash(ev.settle_tx)}). No proof bundle file was saved for it, so the example uses the same flagship scenario (240 owed, 210 discharged, 20 cash, 30 open) from another settlement on the same contract: tx 4c6113a7…719abb, ledger 6261378. Checking that certificate does not verify this batch; the transaction checks above do.</div>
            <p className="label" style={{ margin: "10px 0 6px" }}>Re-verify the optimality certificate offline with the snapshot and result from <a href="https://github.com/ometere123/clearing/blob/main/evidence/testnet/prod-final-flagship-bundle.json">the proof bundle of that settlement (4c6113a7…719abb)</a>:</p>
            <pre tabIndex={0} className="code">{`jq .snapshot prod-final-flagship-bundle.json > snapshot.json\njq .result prod-final-flagship-bundle.json > result.json\nnpx @clearing-stellar/cli@0.1.0-testnet.1 verify-certificate snapshot.json result.json`}</pre>
          </div>
        </div>
      )}
      {rc && (
        <div className="stack" style={{ ["--gap" as any]: "16px" }}>
          <div className="banner ok">Receipt read from Soroban by the Clearing API ({live.source}).</div>
          <div className="card"><dl className="kv"><dt>Batch</dt><dd className="mono">{rc.batch_id}</dd><dt>Gross discharge</dt><dd>{fmtAmount(rc.gross_discharge, 7)}</dd><dt>Cash moved</dt><dd>{fmtAmount(rc.cash_moved, 7)}</dd><dt>Ledger</dt><dd>{rc.ledger}</dd><dt>Snapshot hash</dt><dd className="mono">{rc.snapshot_hash}</dd><dt>Certificate hash</dt><dd className="mono">{rc.cert_hash}</dd><dt>Transactions</dt><dd>{tx ? <a href={`${EXPLORER}/tx/${tx}`}>{tx}</a> : "not yet indexed"}</dd></dl></div>
        </div>
      )}
      {!ev && !rc && !err && <div className="card" aria-busy="true">Loading proof…</div>}
    </div>
  );
}
const Code = ({ children }: { children: React.ReactNode }) => <code>{children}</code>;
