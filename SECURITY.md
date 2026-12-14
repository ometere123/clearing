# Security

**Status: hackathon prototype on Stellar Testnet. Not audited. Mainnet is not supported and the code refuses to treat any other network as valid.** Do not use real funds.

## Reporting
Open a private security advisory on the GitHub repository (Security → Report a vulnerability). Please do not file public issues for undisclosed vulnerabilities. There is no bug bounty.

## What the system defends against, and how
| Threat | Mitigation | Where it is tested |
|---|---|---|
| Untrusted/buggy solver | Contract enforces feasibility itself; a separately written TypeScript verifier re-checks optimality certificates (flows, node potentials, Hoffman-cut infeasibility witnesses). Plans are only built from verified results. | `packages/verifier` (mutation tests on every certificate field, 1000 seeded networks), `packages/stellar` |
| Malicious participant / relayer / compromised UI | Every party with a non-zero position signs its own Soroban auth entry for the exact plan; the client and API verify the entry's call tree equals the plan (only that party's own token `transfer`s). The relayer is only a fee payer and cannot move funds. | `contracts/clearing` I12/I13/I28, `apps/api` forged-approval tests |
| Replay / duplicate batches / stale state | Batch ids, obligation and policy versions, ledger-expiring plans; contract rejects reused batches. | contract I07/I17/I18/I31/I39/I40 |
| Database or indexer claiming settlement | D1 never marks anything settled by itself. `CONFIRMED` requires a chain-receipt row written only by the reconciler after reading Soroban state and the transaction; DB triggers make `CONFIRMED` terminal and plans immutable. | `packages/db`, `apps/api` (forged evidence → `UNKNOWN`) |
| Double submission / lost response | Write-ahead `execution_attempts` (tx hash stored before send), Durable Object single-flight lock, idempotency keys; unknown outcomes are resolved by hash. | `apps/api` tests |
| Session theft / CSRF / cross-tenant access | SEP-53 wallet sign-in, single-use nonce, HttpOnly cookie, CSRF header, Origin check, rate limits, every query scoped by `org_id` (primary keys lead with it); other orgs get 404, not 403. | `apps/api`, `packages/db` |
| Secrets at rest | Stored auth entries are AES-256-GCM encrypted with AAD `org|proposal|address`. The app never holds user keys. | `apps/api` |

## Known limits and residual risk (read these)
- **Not audited.** Test counts are in `docs/SECURITY_MATRIX_STATUS.md`; passing tests are not a proof of absence of bugs.
- **Fixed-token trust:** the settlement token's issuer can freeze or claw back; Clearing cannot protect against that. A token trustline/issuer restriction causes an atomic failure, not partial settlement.
- **Wallet trust:** signing safety depends on the wallet showing what is being signed. Clearing shows a plain-language plan and verifies the call tree, but cannot control wallet UI.
- **Unmet matrix items:** I27 (archival/restore of expired ledger entries) is not demonstrated on a TTL-expiring network, and I29 is only partly covered (scoped delegation exists; the smart-account demo enforces a per-transfer limit only); see the status file.
- **Optimality limits:** exact optimization is guaranteed only for ≤ 8 indivisible obligations per snapshot; beyond that the result is labelled `FEASIBLE_ONLY` (feasible, no optimality claim) or `UNKNOWN`.
- **Atomicity scope:** a batch is atomic; separate batches are not. Large networks must be split and are never described as one atomic settlement.
- **Hosted demo keys:** only throwaway Testnet keys are used; no sponsor key is deployed by default (`DEMO_LIVE_ENABLED=false`).
