# CLEARING — Stellar Full Orbit master handoff
Version 1.0 | Planning baseline: 13 December 2026 | Target: Stellar Testnet only

**Settle more. Keep your business running.**

This is a new Stellar-native specification, not a port of the Cardano implementation. It supersedes all earlier Aiken/eUTxO requirements. The documents are planning artifacts, not implemented code, proof of eligibility, or evidence of a deployed protocol. Preserve provenance and disclose prior planning; check the official rules before starting scored implementation. Public event listings place the scored submission window at 14 Dec 16:00 UTC (17:00 WAT) to 29 Dec 20:00 UTC (21:00 WAT). Do not start scored implementation early or backdate anything. If the organizers clarify otherwise, follow their written guidance.

## Read order
- 01_PRODUCT_AND_COMPETITORS.md — commercial wedge and six head-to-head comparisons.
- 02_OPTIMIZER_AND_CERTIFICATES.md — precise mathematical mechanism and examples.
- 03_SOROBAN_PROTOCOL.md — authoritative state transitions, authorization and invariants.
- 04_ARCHITECTURE_API_SDK.md — web-first system and interfaces.
- 05_UI_DESIGN.md — Tally reference, design system and full routes.
- 06_SECURITY_TEST_MATRIX.md — testable attack cases and acceptance gates.
- 07_DEPLOYMENT_AND_ENV.md — tooling, wallets, infrastructure and secret handling.
- 08_BENCHMARKS_AND_EVIDENCE.md — baselines, datasets, proof receipts and demo.
- 09_MARKET_AND_SUBMISSION.md — customer evidence, pitch and rules.
- 10_EXECUTION_PLAN.md — dependency ordered implementation and completion gates.
- 11_CLAUDE_CODE_PROMPT.md — paste into Claude Code.
- 12_SOURCES_AND_ADRS.md — public sources, tradeoffs and unresolved issues.
- 13_CLOUDFLARE_D1_AMENDMENT.md — AUTHORITATIVE backend/database amendment (Cloudflare Workers + Hono + D1 replaces Supabase/PostgreSQL). Wins over any conflicting statement elsewhere.
- fixtures/reference_cases.json — exact arithmetic reference vectors, not live results.
- env.example — proposed configuration contract, no secrets.

## Non-negotiable definition of done
A fresh original public repository; one integrated web-first product; actual Soroban Rust WASM deployed to Testnet; a real multi-party approval and settlement flow using a verified test asset; a deterministic exact constrained optimizer with a separately implemented certificate checker; negative and differential tests; network measurements; independently checkable receipts; accessible judge lab; working SDK/API/CLI on Cloudflare Workers + D1 (Soroban remains the sole financial authority); clean CI; original UI implementation inspired by Tally; documented trust boundaries and legal limits. No fabricated transaction, metric, user, audit, award, implementation, or submission.

The six competitor comparison targets are LEASH, OrbitProp, OrbitGuard V3, Starflow, Soroban Auth Sentinel and Orbit Invoice. Also establish a meaningful difference from Nodus, SetOff, Tobin, Benzo and Cycles. We aim for first place and at least top ten, never claim that any rank is guaranteed. A polished narrow feature with verifiable evidence is worth more than disconnected breadth; implement the specified full scope coherently and make every optional claim conditional on actual evidence. Do not use time as a rationale for dropping acceptance gates. Work quickly, parallelize independent work safely, and continue to the next feasible gate when blocked by an external dependency. Respect the actual competition rules and deadline.

The user wants everything on main, author PAPITO where the existing authenticated Git identity allows it, no invented co-authors, no force pushes, no history rewriting. Never overwrite unrelated changes. Obtain explicit authorization for publishing/submitting or any real-cost operation not already authorized. Testnet only; never request a personal or mainnet key. All file names here are documentation, not instructions to copy any competitor implementation. Use original code and attribution.
