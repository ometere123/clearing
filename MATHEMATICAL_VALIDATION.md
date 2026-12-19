# Mathematical validation

## Implemented and reproducible

- Rust optimizer uses integer min-cost circulation and emits result/certificate data; a separately implemented TypeScript verifier checks the certificate.
- Feasibility includes the snapshot's participant policies; contract enforcement independently rechecks limits before atomic settlement.
- The deterministic seeded benchmark in `benchmarks/` covers 800 synthetic instances (718 optimal and 82 infeasible), with five network sizes up to 50 parties. All baseline outcomes are checked against the same real constraints; source script and raw CSV/JSON are committed.
- For the objective Clearing maximizes, it cannot be strictly beaten by a valid plan from the same exact feasible set. Therefore the benchmark's “strictly better” count is informative about differences from chosen heuristic/relaxed baselines, not independent evidence that Clearing beats an equally capable exact optimizer.
- The cash comparison is only meaningful at equal discharge outcome; the report explicitly provides this subset. Pooled transfer totals mix outcomes and must not be described as equivalent capital savings.
- A 3,000-seed differential run against a brute-force oracle and randomized feasibility checks are documented in repository tests/records. Re-run before final claims.

## Limits and next experiment

No public real transaction dataset with validated invoice-level obligation edges, maturity, reversals, disputes and policy constraints has been established in this repository. Academic payment/credit networks may omit the legal/operational information needed to reconstruct invoices. No empirical real-world liquidity-saving claim is supported.

Before using any external dataset: confirm license/terms, provenance, privacy, sampling and units; publish a frozen dataset reference/hash or transformation code; define baseline methods and equivalent outcomes; model maturities and shocks; include failed/no-solution cases; publish runtime, resource and transfer-cost results; and report where baselines outperform. Do not claim a measured reduction in required capital from gross transfer differences alone.

## Current hard boundary

The solver's exact optimality claim is bounded for indivisible obligations (up to 8 per snapshot); outside the guaranteed range, status is non-optimal/unknown and those results are not executable. Soroban atomic batch sizes are empirical, not unbounded. See `docs/EVIDENCE.md` and `docs/ACCEPTANCE_MATRIX.md`.
