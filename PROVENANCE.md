# Provenance and originality disclosure

**Project:** Clearing — Stellar Hacks: Full Orbit. **Network:** Stellar Testnet only.

## Prior planning (disclosed)
Before any code existed, a planning package ("CLEARING Stellar Full Orbit Master Handoff") was produced from a prior competitive review. It contains specifications, a fixtures file of *mathematical examples*, and a proposed env template. It contains **no implementation, no deployment, and no transaction evidence**. It supersedes an earlier, unrelated Cardano/Aiken plan whose code is **not** used here. The planning documents are preserved under `docs/spec/` unmodified except for Amendment A1 (Cloudflare Workers + D1 replaces Supabase/PostgreSQL), which is recorded in `docs/spec/13_CLOUDFLARE_D1_AMENDMENT.md`.

## Implementation start
- Repository initialised empty; first code written in this session.
- **Actual implementation start (container clock, UTC): 2026-12-13T22:55:54Z.**
- Publicly listed scored-submission window: opens 2026-12-14T16:00Z, closes 2026-12-29T20:00Z (secondary listing; the official DoraHacks rules page could not be retrieved by automated fetch). Registration was completed by the team on 2026-12-13 (~23:54 local screenshot).
- **Open eligibility question:** work in this repository began *before* the listed submission-open time. Whether pre-window commits are permitted must be confirmed with the organizers; if they are not, only work after the window opens should be considered scored. Git timestamps are never altered and history is never rewritten, so reviewers can see exactly what was written when.

## AI assistance disclosure
Code in this repository was written with Claude (Anthropic) acting as an engineering assistant under the team's direction. Commit trailers record this. Confirm the organizers' AI-assistance policy before submission.

## Third-party references
- Tally (https://github.com/bibidee/tally) is a UI *reference only*; no Tally source or assets are copied (no reuse license was found).
- Competitors named in the planning documents are comparison targets, evaluated from their public documentation only. No competitor code is used.
- Dependencies are listed in lockfiles and acknowledged in `docs/ACKNOWLEDGEMENTS.md`.
