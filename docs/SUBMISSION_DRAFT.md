# DoraHacks submission draft — Stellar Hacks: Full Orbit

**Status: draft for the team to review. Nothing has been submitted.** Check the official rules page for exact fields, deadline, eligibility, AI-assistance policy and whether a public repository is required (the team has chosen to keep the repository private for now; if the rules require public source, that must be resolved before submitting).

## Name
Clearing

## One-liner
Multilateral obligation clearing on Stellar: find the payments that cancel out, discharge as much as every party's own limits allow, and settle the remaining cash in one atomic Soroban transaction that every affected party signs.

## Problem
Businesses owe each other in circles but each can only spend so much cash today. Paying invoices one by one ties up liquidity that circular debts would cancel. Existing netting either requires every participant to accept full netting or handles only simple cycles, and it does not enforce each party's own spend cap, protected reserve and minimum-receipt floor.

## What it does
1. Parties register and accept obligations on a Soroban contract (one fixed Stellar asset).
2. Each party sets a policy: spend cap, protected reserve, minimum receipt.
3. An exact optimizer (integer min-cost circulation, lexicographic: priority-weighted discharge → total amount discharged → least cash moved) finds the best plan and emits a certificate.
4. A separately written TypeScript verifier re-checks the certificate in the browser; infeasible requests get a checkable witness instead of a fake answer.
5. Every party with a non-zero position signs its own auth entry for the exact plan; the contract re-checks every limit and settles atomically.

Worked example (reproducible in the no-wallet demo): 240 owed, 210 discharged, 20 cash moved, 30 stays open because A will spend at most 20 net and B and C each insist on receiving at least 10.

## Evidence (all checkable)
- Real Stellar Testnet settlements with distinct participant signatures; 19 scripted Testnet scenarios (replay, tampered plan, missing signature, stale version after a direct payment, disputed obligation, revoked policy, expired plan, cumulative budget, delegated accountant, smart-account participant, **Circle-issued Testnet USDC**, and 3/6/12-party resource rings) with every transaction hash in [`docs/EVIDENCE.md`](EVIDENCE.md). Latest contract: `CAVLOS45PYAXMLD4ACFPEQEF47QL5XL3E5BO2JVZZGLUXSMH4SKMGMMA`, tx `485ab5575c95386a73f8db7f841bbe9a73699b643cc0d6f9b7066f4f24eaee34`.
- A 12-party atomic settlement costs 32.1 M Soroban instructions and fits one transaction (measured; larger sizes are not claimed).
- Judge Lab live Testnet run executed from the browser (`evidence/testnet/judge-lab-browser-run-1.json`).
- Event cursor, pagination and retention verified against real Testnet events (`evidence/testnet/event-cursor-check.json`).
- Downloadable settlement proof bundle, verifiable offline with `clearing verify-bundle`.
- Independent browser-side authorization verification before any wallet signature; malicious-backend regression tests.
- Contract build reproduces the deployed WASM hash in CI (rustc pinned to 1.97.0).
- 3000-seed differential test of the optimizer against a brute-force oracle; 1000 networks verified by the independent verifier; mutation tests on every certificate field; extreme-value suite.
- 800 synthetic benchmark instances against five constraint-fair baselines including a cash-cap-only, priority-blind one (`benchmarks/RESULTS.md`). At equal outcome, complete multilateral net settlement moves the **same** cash as Clearing; Clearing's advantage is superior feasible discharge under constraints, independently verifiable optimality and atomic settlement — not lower cash at equal outcome.
- Accessibility: axe-core WCAG A/AA audit on every public page, zero violations (automated checks only).
- CI: see GitHub Actions for the submitted commit.

## Stack
Rust optimizer (native + WASM), Soroban contract (soroban-sdk 30), Cloudflare Workers + Hono + D1 + Durable Object + Cron, Next.js on Vercel, Stellar SDK, Varial wallet (formerly Freighter).

## Honest limits (include these)
- Testnet only, not audited. Archival/restoration (I27) is not demonstrated; see `docs/SECURITY_MATRIX_STATUS.md` and `docs/ACCEPTANCE_MATRIX.md` for every limitation.
- Optimality guaranteed only up to 8 indivisible obligations per snapshot; otherwise labelled FEASIBLE_ONLY / UNKNOWN.
- Benchmarks use synthetic data. No competitor software was run (`docs/COMPETITIVE_MATRIX.md`). No capital-saved claim is made.
- **Market validation: no customer interviews have been conducted.** Do not state otherwise. Instrument and scenarios: `docs/market/`; commercial analysis: `docs/COMMERCIAL.md`.
- Hosted site status: see "Links" below — the Worker/API may not be deployed; the demo, Judge Lab and proof page work without it.
- Work began before the listed scored window opened (disclosed in `PROVENANCE.md`); AI assistance is disclosed there too.

## Links (fill in only what exists)
- Repository: https://github.com/ometere123/clearing (currently private; making it public is an owner action after the final secret scan)
- Live frontend: https://clearing-web.vercel.app (public; Vercel authentication disabled for this project)
- API: https://clearing-api.delealufejoel.workers.dev (Cloudflare Worker + D1, Testnet)
- Proof page: `/proof/latest` on the frontend
- Demo video: `docs/media/walkthrough.webm` (recorded from the deployed app by script `scripts/media.cjs`; refresh before submitting)
- Screenshots / thumbnail: `docs/media/`

## Demo video outline (90–180 s; to be recorded from the real app)
1. Problem in one sentence over the 3-party cycle.
2. No-wallet demo: change A's spend cap and B's receipt floor; plan and certificate recompute; "independently verified" chip.
3. Judge Lab: baselines under identical constraints; tamper with the certificate and watch the checker reject it.
4. Proof page: real Testnet transaction; press "Re-check on public Testnet RPC".
5. Limits and next step (pilot with a real network, legal review).

## Checklist before submitting
- [ ] Re-read official rules (window, eligibility, AI policy, repo visibility, video length)
- [ ] Owner: make repository public (after final secret scan), set default branch to main, delete the Claude branch
- [ ] Owner: organizer clarification on pre-window work (PROVENANCE.md)
- [x] Worker deployed and `CLEARING_API_ORIGIN` points at it
- [ ] Refresh media from the final deployment
- [ ] Final CI run on the submitted commit
