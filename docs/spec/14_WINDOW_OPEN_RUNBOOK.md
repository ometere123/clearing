# Window-open runbook (starts 14 Dec 2026 16:00 UTC; verify against official rules first)

## Before the window (done in planning, 13 Dec)
- Specs amended for Cloudflare Workers + Hono + D1 (13_CLOUDFLARE_D1_AMENDMENT.md and patched 00/04/06/07/10/11/12/env.example).
- Cloudflare platform limits verified from docs (D1 100 params/query, batch = 1 query, single-threaded DB, SQLite-backed DOs, cron local testing).
- Reference fixtures re-checked by an independent brute-force script (planning check, not repo code).
- No repository code, commits, Cloudflare resources, Vercel projects or Testnet transactions exist yet.

## Needs the user (blocking only the gate named)
1. **Official rules** (DoraHacks detail/rules pages returned HTTP 405 to automated fetch): confirm window, eligibility, AI-assistance policy, team size, video length. Gate G0.
2. **Branch policy conflict**: the handoff says "main only, PAPITO identity, no coauthors"; this session is restricted to branch `claude/elegant-feynman-tlxw6q` with a required Claude co-author trailer. Tell me whether to keep working on that branch (you merge to main) or explicitly authorize otherwise. Gate G0/G11.
3. **Cloudflare**: authenticated Wrangler or a least-privilege API token (Workers Scripts, D1, R2 edit on one account) and the plan tier (Workers Paid recommended). Gates G5/G9. Creating Workers/D1/R2 resources and deploying is an external, account-affecting action; I will ask before each first creation.
4. **Vercel**: authenticated project/team for the Next.js frontend. Gate G9.
5. **Testnet funding**: Friendbot for XLM is automatic; Circle USDC faucet needs CAPTCHA, so you may need to fund a PUBLIC address I give you. Otherwise a clearly-named fixture asset is used and disclosed. Gate G7.
6. **Authorization to publish/submit** (repo public, DoraHacks form). Gate G11.

## Order of work after opening (dependency order; independent tracks parallel)
1. G0: record actual start time (UTC), install and pin toolchain (Rust wasm32v1-none, Stellar CLI, wrangler, Hono, vitest-pool-workers), verify stellar-sdk on Workers, STRICT tables and Worker WASM limits on real D1, write ADRs. First commit contains a PROVENANCE.md disclosing prior planning (the handoff docs) and the amendment; no code from earlier work.
2. G1/G2 in parallel with G3: schema + canonical encoding + fixtures; Rust optimizer + TS independent verifier + brute-force oracle; Soroban contract.
3. G4 localnet (Stellar Quickstart in Docker), G5 Worker/D1/SDK/CLI, G6 UI (Tally inspection first, widths 390/768/1024/1440).
4. G7 Testnet deploy and live flows; G8 security matrix I01–I52; G9 hosting; G10 benchmarks and genuine interview evidence or disclosed absence; G11 release.
