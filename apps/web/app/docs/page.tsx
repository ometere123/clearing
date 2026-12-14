import type { Metadata } from "next";
export const metadata: Metadata = { title: "Docs" };

export default function Docs() {
  return (
    <div className="wrap" style={{ paddingTop: 24, paddingBottom: 48, maxWidth: 920 }}>
      <span className="eyebrow">Architecture and honest limits</span>
      <h1 className="h2" style={{ margin: "12px 0 16px" }}>How Clearing works, and what it does not do</h1>
      <div className="stack" style={{ ["--gap" as any]: "20px" }}>
        <div className="card"><h2 className="h3">Pipeline</h2><ol style={{ lineHeight: 1.8 }}><li><b>Snapshot</b> from live contract state: obligations, per-party policies, token balances. Hashed canonically.</li><li><b>Solve</b>: exact integer min-cost circulation maximises weighted discharge, then total discharge, then minimises cash moved. Indivisible invoices are enumerated exactly up to 8, otherwise the result is labelled feasible-only.</li><li><b>Verify</b>: a separate TypeScript implementation rebuilds the constraint network from the snapshot and checks the certificate (flows, potentials, reduced costs, infeasibility witnesses).</li><li><b>Approve</b>: every participant signs one auth entry for exactly this plan, including their own token transfers. The server checks each entry against the plan before storing it, encrypted.</li><li><b>Settle</b>: one atomic Soroban call. The contract rechecks live versions, balances, caps, reserves and receipt floors, applies discharge and transfers, and verifies conservation.</li><li><b>Confirm</b>: a settlement is shown as confirmed only after the receipt is read back from the chain and matches the plan.</li></ol></div>
        <div className="card"><h2 className="h3">Authority</h2><p>Soroban holds all financial truth. Our Cloudflare D1 database stores coordination data (organisations, snapshots, proposals, encrypted approvals) and a cache of chain state. Database constraints make a <code>CONFIRMED</code> proposal impossible without a matching on-chain receipt, but the real guarantee is that only the reconciler, reading Soroban, can write that state.</p></div>
        <div className="card warn"><h2 className="h3">Honest limits</h2><ul style={{ lineHeight: 1.8 }}>
          <li>The contract enforces <b>feasibility</b>, not optimality. Optimality is proven off-chain by the certificate and re-checkable by anyone.</li>
          <li>Testnet only. The settlement asset in demos is a disposable test asset. Nothing here has monetary value or has been audited.</li>
          <li>The Testnet relayer that pays fees holds no obligations and no user funds, but it is a hot key on the server; do not reuse the pattern for real value without a custody review.</li>
          <li>Delegation is scoped to register, accept and dispute only; settlement, direct payment, policy changes and cancellation always need the owner. The contract-account demo enforces a per-transfer limit only (not an aggregate budget) and is not a production financial firewall.</li>
          <li>Archival and restoration of expired Soroban state is not handled by an automated flow yet.</li>
          <li>Server-side wallet transaction preparation is not implemented; obligations are registered with the SDK or CLI.</li>
          <li>Public in-browser Testnet execution is not enabled; a real confirmed settlement and a reproducible local run are provided instead.</li>
          <li>No external users or market validation are claimed. Competitor comparisons are limited to what is reproducible in this repository.</li>
        </ul></div>
        <div className="card"><h2 className="h3">Reproducibility</h2><pre tabIndex={0} className="code">{`cargo test --workspace --profile ci         # optimizer, brute-force oracle, contract
pnpm -r test                              # verifier, baselines, SDK, CLI, API on D1
stellar contract build                    # WASM, hash recorded in evidence
NETWORK=localnet … scripts/integration.ts  # real multi-signer settle on Quickstart`}</pre></div>
      </div>
    </div>
  );
}
