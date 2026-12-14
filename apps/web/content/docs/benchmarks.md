---
title: Benchmarks
group: Evidence
order: 60
summary: Methodology and honest results.
---
Benchmarks use **synthetic** instance families with fixed seeds (`scripts/benchmark.ts`, results in `benchmarks/RESULTS.md`, `results.json`, `results.csv`). Comparators: greedy, sequential strategies, cap-only, and exact full/cap-only/unweighted multilateral solvers.

Key finding, preserved deliberately: when the outcome is equal, the exact comparators tie with Clearing's cash. Clearing is strictly better than `exact_unweighted` on about 291 of 718 instances (priority-aware), and it is the only strategy that also enforces min-receipt policies and produces a verifiable certificate.

> **Limitation:** Results are synthetic. They are not customer data and do not predict real-world savings.
