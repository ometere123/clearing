# Clearing roadmap: Full Orbit first

Last reviewed: 2026-12-19. Immediate target: Stellar Hacks: Full Orbit; no SCF application is being prepared for submission now. The official event page says submissions close December 29, 2026; the rules say the event page countdown is the authoritative clock. Recheck it before any submission.

## P0 — submission integrity and judge readiness

- [x] Public open-source repository, readable README, one-command demo instructions, and Testnet contract/transaction references.
- [x] Hosted demo, reproducible local demo, independent certificate verifier, public Testnet settlement evidence, concise demo video.
- [x] Check current official event requirements and rubric; links and verified requirements are recorded in `FUNDING_READINESS.md` (Full Orbit section).
- [ ] Verify the live event countdown and all submission fields on the day of submission.
- [ ] Owner completes eligibility and team/payee checks, confirms final copy, and submits on DoraHacks. No submission has been made here.
- [x] Investigate the single retained reconciliation record reported by health. It is historical `OBLIGATION_DIVERGED`; D1 projection version and remaining amount match the later indexed discharge event. This does not erase the audit record and was not a fresh contract-state read.
- [ ] Capture a fresh judge-path recording if existing live routes or evidence have changed; recordings already in the repository must not be described as newly recorded.
- [ ] Preserve an immutable final commit/tag and a final evidence manifest immediately before submission.

## P1 — measurable improvements if they fit before the deadline

1. Explain the exact operational fit in one end-to-end invoice-to-settlement example; avoid unsupported savings or adoption claims.
2. Add reproducible experiment notes that clearly separate synthetic benchmark outcomes from any future real-world dataset work.
3. Improve judge recovery instructions for RPC retention, wallet prerequisites, and where to verify each settlement independently.
4. Re-run local verification and live read-only checks after any code change. Make no deployment unless required to fix a verified defect; no Mainnet use.

## P2 — after Full Orbit

- Obtain consent-based interviews and a small opt-in pilot network; validate recurring obligation density and workflow fit before expanding features.
- Pursue invoice import/reconciliation adapters, private-by-default off-chain business data, and a documented legal/accounting review with qualified advisers.
- Test archival/restoration, Worker resource budgets, broader wallet support, browser recovery, and longer-run fuzzing.
- Reproduce comparisons on a legally reusable public trade-credit dataset if one with suitable obligation-level detail is identified. Report negative and neutral results too.
- Build an SCF application only when requested and authorized; first recheck the then-current program rules.

## Decision rule

Do not add a feature just to increase code volume. Prioritize visible, independently verifiable working behavior, honest boundaries, reliable testnet flows, and clear instructions. If a change risks the stable demo, defer it.
