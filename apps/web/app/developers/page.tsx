import type { Metadata } from "next";
export const metadata: Metadata = { title: "Developers" };

const ERRORS: [string, string][] = [["STALE_VERSION", "An obligation or policy changed since the snapshot; rebuild the snapshot."], ["INFEASIBLE", "No plan satisfies every limit, or the contract simulation rejected the plan."], ["CERT_INVALID", "The independent verifier or the auth-entry check rejected the input."], ["APPROVAL_MISSING", "A participant has not approved yet."], ["PLAN_EXPIRED", "The plan's expiry ledger passed; create a new proposal."], ["RPC_UNAVAILABLE", "Stellar RPC could not be reached."], ["SUBMISSION_UNKNOWN", "The network did not answer; the tx hash was recorded first and is resolved by hash, never resent blindly."], ["IDEMPOTENCY_MISMATCH", "The Idempotency-Key was reused with a different request."], ["NOT_IMPLEMENTED", "Reported honestly instead of faking success (e.g. server-side wallet transaction preparation)."]];

export default function Developers() {
  return (
    <div className="wrap" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <span className="eyebrow">Developers</span>
      <h1 className="h2" style={{ margin: "12px 0 8px" }}>API, SDK and CLI</h1>
      <p className="lede">One engine everywhere: the Rust optimizer (as WASM in the Worker, browser and CLI) and an independent TypeScript verifier.</p>
      <div className="grid g2" style={{ marginTop: 32 }}>
        <div className="card"><h2 className="h3">CLI</h2><pre tabIndex={0} className="code" style={{ marginTop: 12 }}>{`clearing demo
clearing solve snapshot.json
clearing verify-certificate snapshot.json result.json
clearing verify-receipt <batch_id> --api https://…
clearing inspect-xdr <base64> --type SorobanAuthorizationEntry
clearing import-csv obligations.csv`}</pre><p className="label" style={{ marginTop: 8 }}>Exit code 1 when a certificate fails verification.</p></div>
        <div className="card"><h2 className="h3">SDK</h2><pre tabIndex={0} className="code" style={{ marginTop: 12 }}>{`import { loadSolver, verifyResult } from "@clearing/sdk";

const solve = loadSolver("clearing_optimizer.wasm");
const result = solve(snapshot);
const verdict = verifyResult(snapshot, result);
if (!verdict.verified) throw new Error("do not execute");`}</pre></div>
      </div>
      <h2 className="h3" style={{ margin: "40px 0 12px" }}>HTTP API (<code>/v1</code>)</h2>
      <div tabIndex={0} className="table-wrap"><table><thead><tr><th>Route</th><th>Auth</th><th>Purpose</th></tr></thead><tbody>
        {[["GET /health, /config", "none", "Network, RPC and indexer status, deployment manifest, capability flags"], ["POST /solve", "none, rate-limited", "Solve a snapshot; returns result and independent verdict"], ["POST /verify", "none", "Verify a certificate, or read a receipt from Soroban"], ["POST /frontier", "none", "Discrete spend-cap sweep"], ["GET /receipts/:batch, /transactions/:hash, /events, /policies/:address, /obligations?party=", "none", "Chain-sourced reads"], ["POST /session/challenge, /session/verify", "wallet signature", "SEP-53 sign-in; HttpOnly cookie + CSRF token"], ["POST /orgs/:org/snapshots", "accountant", "Snapshot built from on-chain state"], ["POST /orgs/:org/proposals", "accountant", "Solve + verify + canonical plan"], ["POST …/proposals/:id/prepare-auth, /approvals", "accountant / signer", "Per-party auth entries; each approval is verified against the exact plan"], ["POST …/proposals/:id/execute", "accountant", "Single-flight submit; confirmed only after chain evidence"]].map(([a, b, c]) => <tr key={a}><td><code>{a}</code></td><td>{b}</td><td>{c}</td></tr>)}
      </tbody></table></div>
      <p className="label" style={{ marginTop: 10 }}>Every mutation requires an <code>Idempotency-Key</code> header and, with a cookie session, an <code>x-csrf-token</code>. Money is a canonical decimal string in base units; never a JSON number.</p>
      <h2 className="h3" style={{ margin: "40px 0 12px" }}>Typed errors</h2>
      <div tabIndex={0} className="table-wrap"><table><thead><tr><th>Code</th><th>Meaning</th></tr></thead><tbody>{ERRORS.map(([c, m]) => <tr key={c}><td><code>{c}</code></td><td>{m}</td></tr>)}</tbody></table></div>
      <div className="banner" style={{ marginTop: 32 }}><b>Not implemented, said plainly:</b> server-side preparation of wallet transactions (<code>/v1/obligations/prepare</code>, <code>/v1/policies/prepare</code>) returns <code>501 NOT_IMPLEMENTED</code>. Register obligations and set policies with the SDK or CLI against the contract directly.</div>
    </div>
  );
}
