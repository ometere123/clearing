# Benchmark results (generated — do not edit)

Commit `c57e2f9476435979efd846f7ce3eb390b4e413f8` · 2026-12-14T07:28:39.511Z · node v22.23.5

**Scope.** SYNTHETIC seeded networks; solver runs natively (same Rust crate as the WASM build); times are single-machine wall clock including process spawn and JSON I/O. 800 instances = 5 sizes × 4 profiles × 40 seeds. These are synthetic networks, not real invoices, and prove nothing about market demand.

**Fairness.** Every baseline is checked by the independent feasibility checker against the *same* spend caps, reserves, receipt floors and indivisibility rules as Clearing; a baseline plan that breaks a constraint is repaired (lowest-priority discharges dropped) or reported as having no executable plan. Metric is priority-weighted discharge (W), the objective Clearing maximises, so Clearing cannot lose by construction; the question is *by how much*, and how often it is only a tie.

## Status distribution

| Status | Instances |
|---|---|
| OPTIMAL | 718 |
| INFEASIBLE | 82 |

## Clearing vs each baseline (instances with an optimal plan)

| Baseline | Instances | Clearing strictly better | Tie (no benefit) | Baseline better | Baseline had no executable plan | Pooled baseline W / Clearing W | Pooled cash transferred (baseline vs Clearing) | Pooled min. initial funding (baseline; Clearing = its cash) | Raw violations before trimming |
|---|---|---|---|---|---|---|---|---|---|
| gross_prefund | 718 | 517 | 201 | 0 | 77 | 0.5632 | 7169000 vs 4846585 | 7169000 | 201 |
| sequential_reuse | 718 | 272 | 446 | 0 | 58 | 0.8775 | 12166256 vs 4846585 | 5868561 | 205 |
| bilateral_netting | 718 | 307 | 411 | 0 | 76 | 0.7121 | 8433891 vs 4846585 | 8433891 | 4464 |
| multilateral_net | 718 | 307 | 411 | 0 | 76 | 0.7121 | 3936428 vs 4846585 | 3936428 | 4464 |
| zero_cash_cycles | 718 | 717 | 1 | 0 | 86 | 0.2403 | 3343 vs 4846585 | 3343 | 388 |

## Cash at equal outcome (the only fair cash comparison)

Pooled cash above mixes instances where strategies discharge different amounts: a strategy that discharges less naturally moves less cash. Restricting to instances where the baseline reaches exactly Clearing's W and D:

| Baseline | Equal-outcome instances | Clearing moves less cash | Equal cash | Clearing moves more cash |
|---|---|---|---|---|
| gross_prefund | 200 | 200 | 0 | 0 |
| sequential_reuse | 440 | 440 | 0 | 0 |
| bilateral_netting | 400 | 393 | 7 | 0 |
| multilateral_net | 400 | 0 | 400 | 0 |
| zero_cash_cycles | 0 | 0 | 0 | 0 |

## Solver and verifier time by size

| Parties | Instances | Optimal | Infeasible | Other | Solve median ms | Solve p95 ms | Verify median ms | All certificates verified |
|---|---|---|---|---|---|---|---|---|
| 3 | 160 | 147 | 13 | 0 | 3.38 | 5.15 | 0.41 | true |
| 5 | 160 | 148 | 12 | 0 | 3.68 | 6.43 | 0.57 | true |
| 10 | 160 | 149 | 11 | 0 | 4.2 | 8.44 | 1.27 | true |
| 20 | 160 | 144 | 16 | 0 | 10.29 | 36.36 | 7.4 | true |
| 50 | 160 | 130 | 30 | 0 | 113.71 | 184.87 | 158.82 | true |

Raw rows: `results.json`, `results.csv`. Reproduce: `cargo build --release -p clearing-optimizer && pnpm exec tsx scripts/benchmark.ts`.

## Not measured
Fees, CPU instructions and latency of on-chain settlement are not benchmarked here (one Testnet run is recorded in `evidence/testnet`). Cash transferred is the sum of each strategy's actual payments; minimum initial funding is the peak cumulative net outflow per party along the executed sequence (prefunded: all outgoing payments). Lower gross volume is not claimed to mean lower working capital. Not yet implemented: cash-cap-only partial clearing as a separate baseline, priority-weighted metric beyond W, competitor software (none executed).
