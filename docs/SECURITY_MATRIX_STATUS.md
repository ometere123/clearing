# Security matrix status (against docs/spec/06 and 13)

Honest status per invariant. **Covered** = an automated test in this repository asserts the expected result and passes. **Partial** = the property is enforced and some of it is tested; the gap is stated. **Not implemented** = no test, no claim. Test names point at the code, so a reader can check.

Contract tests = `contracts/clearing/src/test/*.rs` (30 tests, run with the Soroban test environment and a real Stellar Asset Contract; auth in logic tests is explicit per-address, not blanket mock-all except where a test says so). API tests = `apps/api/test/api.test.ts`, D1 tests = `apps/api/test/db.test.ts`, verifier tests = `packages/verifier/test`.

| ID | Status | Evidence |
|---|---|---|
| I01 | Covered | `i01_register_requires_creditor_auth` |
| I02 | Covered | `i02_duplicate_reference_rejected_and_state_unchanged` |
| I03 | Covered | `i03_invalid_amounts_and_self_obligation` |
| I04 | Covered | `i04_only_the_debtor_accepts_or_rejects` |
| I05 | Covered | `i05_cancellation_consent_and_dispute_flow` |
| I06 | Covered | `i06_settle_rejects_non_accepted_states` |
| I07 | Covered | `i07_i40_stale_obligation_or_policy_version` |
| I08 | Covered | `i08_duplicate_or_shuffled_entries_rejected` |
| I09 | Covered | `i09_amount_bounds_and_indivisible` |
| I10 | Covered | `i10_wrong_token_and_wrong_contract_context` |
| I11 | Covered | `i11_incorrect_net_and_fake_transfer_route` |
| I12 | Covered | `i12_i13_i28_missing_or_wrong_authorization_fails` |
| I13 | Covered (contract + client) | same contract test; client-side refusal of tampered call trees is `Chain.assertEntryMatchesPlan` (used by API approval verification; "rejects forged approvals" API test). Wallet-UI refusal is not independently tested. |
| I14–I16 | Covered | `i14_i15_i16_policy_limits_enforced_live` |
| I17 | Covered | `i17_revoked_expired_policy_and_plan` |
| I18 | Covered | `i18_duplicate_batch_and_replay`; localnet integration also confirms a replayed plan is rejected |
| I19 | Covered | `i19_insufficient_funds_atomic_failure` (insufficient funds). Trustline/issuer-restriction failure on a real asset with auth-required flags is **not** separately tested. |
| I20 | Covered | `i20_mid_batch_token_failure_rolls_everything_back` |
| I21 | Covered | `partial_settlement_then_second_batch_conserves_residuals` |
| I22 | Covered | `zero_cash_cycle_needs_all_signatures_and_moves_nothing` |
| I23 | Covered | `non_circular_path_exact_net_payment` |
| I24 | Covered | `reserve_restoration_allows_below_reserve_receiver` |
| I25 | Partial | contract rejects shuffled/duplicate entries (I08); Rust/TS canonical-encoding parity on 12 fixtures (`parity.rs`, `contract_matches_typescript_encodings`); solver shuffle invariance (`shuffle_invariance`). Malformed-length fuzzing of the API is limited to the oversize/malformed solve test. |
| I26 | Covered (bounds + measured) | `i26_oversized_batches_rejected_cleanly`; Testnet resource measurements for 3/6/12-party rings and the budget scenario in `docs/EVIDENCE.md` (R12: 32.1 M instructions, 37 RO / 28 RW footprint entries, 58.9 kB envelope, one transaction). Limits are stated only for measured sizes; larger batches are not claimed. |
| I27 | **Not implemented** | No archival/restore test. `keep_alive_is_permissionless_bounded_and_value_preserving` covers TTL extension only. Never claim permanent retention. |
| I28 | Covered | same test as I12 (admin/relayer cannot move user funds: there is no admin; relayer only pays fees) |
| I29 | Covered | contract v2 scoped delegation (`grant_delegate`/`revoke_delegate`, scopes register/accept/dispute; settle/pay_direct/policy/cancel stay owner-only) with `delegation_scope_expiry_revocation_and_spending_separation` and `delegation_real_auth_only_the_delegate_signs`; smart-account participant (`contracts/smart-account`, Testnet S16) and delegated accountant (Testnet S14). No web UI for delegation yet.; the contract-account demo limits each `transfer` call, not an aggregate, and is not a production firewall |
| I30 | Covered | token conservation asserted in `golden_cycle_with_receipt_floors_settles_exactly` and the I26/I30 block of `adversarial.rs`; per-party net worth in localnet integration post-state check |
| I31 | Covered | `i31_concurrent_proposals_one_wins` |
| I32 | Covered (API) | "execute is idempotent and single-flight", "unreachable network after write-ahead leaves SUBMISSION_UNKNOWN, resolved by hash" |
| I33 | Partial | indexer idempotency and gap flagging (`reconcile.ts`, "indexes events idempotently…" test, D1 "event ingestion is idempotent and obligation upsert never regresses"). Reordered-event delivery is handled by version monotonicity but has no dedicated test. |
| I34 | Partial | forged on-chain evidence → proposal `UNKNOWN` (API test); `clearing verify-receipt` re-reads the chain. Field-by-field corruption of a stored receipt is not mutation-tested. |
| I35 | Covered | `packages/verifier` mutation tests on flows, potentials, claimed totals, objective constants, snapshot hash, branch structure |
| I36 | Covered | verifier infeasibility-witness tests; solver returns `INFEASIBLE` with witness, `FEASIBLE_ONLY`/`UNKNOWN` instead of a fake optimum; no auto-relaxation |
| I37 | Covered | SEP-53 login/replay, CSRF/origin, cross-org 404 tests |
| I38 | Partial | idempotency is tested at the API; a D1-backed rate limiter exists (e.g. 30/min on sign-in challenges) but has **no dedicated test**; hosted demo has no sponsor key by default (`DEMO_LIVE_ENABLED=false`); no faucet endpoint exists. Secret-leakage scanning is a CI grep, not a proof. |
| I39 | Covered | `i39_direct_payment_updates_residual_and_invalidates_batch` |
| I40 | Covered | `i07_i40_stale_obligation_or_policy_version` |
| I41 | Covered | D1 "org B can never read or mutate org A's rows"; API tenant-isolation test |
| I42 | Partial | every org-scoped primary key leads with `org_id` (tested); composite `(org_id, id)` foreign keys exist on proposals → snapshots and on approvals / execution attempts → proposals, so a cross-org reference insert is impossible there. Other cross-table references are validated in application code and not FK-enforced. |
| I43 | Covered | "round-trips i128 max through D1 TEXT exactly", "rejects non-canonical and out-of-range money" |
| I44 | Covered | `scripts/check-no-legacy-db.sh` (also run in CI) fails if SQL `SUM/AVG/CAST` is used on money in `packages/db` or `apps/api` |
| I45 | Covered | "one of two concurrent transitions wins… rolls back", "rolls back follow-up writes when the guarded write touched zero rows" |
| I46 | Covered | D1 and API idempotency-protocol tests |
| I47 | Covered | "raw SQL cannot set CONFIRMED without evidence", "confirmProposal refuses without a matching chain receipt", forged-evidence API test |
| I48 | Covered | duplicates, gap flag, RPC-down health in API tests; cursor paging, checkpoint resume and retention-window refusal verified against **real Testnet events** (`evidence/testnet/event-cursor-check.json`, `scripts/verify-event-cursor.ts`) |
| I49 | Partial | lease acquisition tested once ("holds a lease"); overlapping invocations racing is not stress-tested |
| I50 | Partial | 20 parallel executes → one submission is tested at smaller concurrency with a fake chain; Durable Object eviction mid-flight is not simulated (the write-ahead record and hash reconciliation are what make it safe) |
| I51 | Covered | `apps/api/test/api.test.ts` wipes every chain projection table and cursor and rebuilds obligations, policies and receipts from the event log plus chain reads (fake chain); the real-chain indexer was exercised by the Testnet API E2E |
| I52 | **Not implemented** | No bulk-import chunking beyond CSV parsing in the SDK/CLI. |

## Aggregate counts (from the latest local run; see CI for the authoritative run on the final commit)
Run `pnpm -r test` and `cargo test --workspace --profile ci`. Current numbers are recorded in `STATUS.json`.

**Trusted contract identity (added after audit 4):** `confirmExecutionOnline` takes trust anchors (default `KNOWN_DEPLOYMENTS`); an unknown (contract, token) pair, a missing or different declared code hash, or a deployed code hash different from the anchor's cannot reach `EXECUTION_VERIFIED`. Tested in `packages/stellar/test/bundle.test.ts` (unit, local and CI).
