# Benchmark results (generated — do not edit)

Commit `1113b605a858aafd90996aad7e9fa0e8bbb77ee6` · 2026-12-13T23:59:38.968Z · node v22.23.5

**Scope.** SYNTHETIC seeded networks; solver runs natively (same Rust crate as the WASM build); times are single-machine wall clock including process spawn and JSON I/O. 800 instances = 5 sizes × 4 profiles × 40 seeds. These are synthetic networks, not real invoices, and prove nothing about market demand.

**Fairness.** Every baseline is checked by the independent feasibility checker against the *same* spend caps, reserves, receipt floors and indivisibility rules as Clearing; a baseline plan that breaks a constraint is repaired (lowest-priority discharges dropped) or reported as having no executable plan. Metric is priority-weighted discharge (W), the objective Clearing maximises, so Clearing cannot lose by construction; the question is *by how much*, and how often it is only a tie.

## Status distribution

| Status | Instances |
|---|---|
| OPTIMAL | 718 |
| INFEASIBLE | 82 |

## Clearing vs each baseline (instances with an optimal plan)

| Baseline | Instances | Clearing strictly better | Tie (no benefit) | Baseline better | Baseline had no executable plan | Pooled baseline W / Clearing W |
|---|---|---|---|---|---|---|
| gross_prefund | 718 | 517 | 201 | 0 | 77 | 0.5632 |
| sequential_reuse | 718 | 311 | 407 | 0 | 68 | 0.8645 |
| bilateral_netting | 718 | 718 | 0 | 0 | 94 | 0.1017 |
| zero_cash_cycles | 718 | 717 | 1 | 0 | 86 | 0.2403 |

## Solver and verifier time by size

| Parties | Instances | Optimal | Infeasible | Other | Solve median ms | Solve p95 ms | Verify median ms | All certificates verified |
|---|---|---|---|---|---|---|---|---|
| 3 | 160 | 147 | 13 | 0 | 3.58 | 5.34 | 0.39 | true |
| 5 | 160 | 148 | 12 | 0 | 4.3 | 6.85 | 0.63 | true |
| 10 | 160 | 149 | 11 | 0 | 4.64 | 8.88 | 1.18 | true |
| 20 | 160 | 144 | 16 | 0 | 12.05 | 41.13 | 9.11 | true |
| 50 | 160 | 130 | 30 | 0 | 120.95 | 200.33 | 178.28 | true |

Raw rows: `results.json`, `results.csv`. Reproduce: `cargo build --release -p clearing-optimizer && pnpm exec tsx scripts/benchmark.ts`.

## Not measured
Fees and latency of on-chain settlement are not benchmarked here (single Testnet run recorded in `evidence/testnet`). Capital saved is not claimed: discharge volume is not liquidity saved. No competitor software was executed.
