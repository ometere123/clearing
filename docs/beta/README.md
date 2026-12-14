# External beta test plan (3–10 participants) — DRAFT, NOT YET OPEN

**Do not invite participants yet.** The readiness gates in section 1 are not all met. This plan records what must be true first and what the exercise will collect. No participant, result, quote or transaction below exists yet.

## 1. Technical readiness gates (all must be YES before inviting anyone)

| Gate | Status 2026-12-14 |
|---|---|
| Hosted app signs and settles the flagship scenario with three independent Testnet wallets, recorded once by the team | NO — not yet performed end to end in the browser |
| Real wallet-extension test (Varial, formerly Freighter) of sign-in, auth-entry signing and rejection paths | NO — wallet code exists; no extension-driven E2E has been run |
| Hosted deployment uses the asset participants will actually hold (Circle Testnet USDC) | NO — the hosted Worker and contract still use the CLRUSD sandbox asset (`deployments/`); migrating requires a new contract deployment and data separation |
| Bilateral dispute resolution and mutual cancellation available in the browser | NO |
| Participant-specific approval access and financial-entity vs workspace-membership separation | NO |
| Recovery paths (expired plan, rejected signature, stale snapshot, interrupted CSV) documented and tested | PARTIAL — errors exist; recovery scenarios not yet scripted |
| Bug-report intake, results template, consent text | DRAFTED below |

## 2. Supported wallet

Only **Varial (formerly Freighter)** is implemented; its injected provider id is still `freighter`, which is the same wallet, not a second one. No other wallet provider is supported or should be advertised. Participants control their own keys; the team never requests secret keys, seed phrases or screenshots of them.

## 3. Funding (Testnet only, no real money)

1. Install the Varial extension from the Chrome Web Store (or Firefox add-ons) via the official links at docs.varialwallet.com, create a **new** Testnet account (not a personal or mainnet account), switch the wallet to Testnet.
2. Fund XLM with Stellar Friendbot (`https://friendbot.stellar.org/?addr=<your G…>`).
3. Add a trustline to the asset the hosted deployment uses. For Circle Testnet USDC the issuer is `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5` (code `USDC`).
4. Obtain test USDC from Circle's official faucet (`https://faucet.circle.com`, Stellar Testnet). If the faucet is rate limited, do not bypass it; ask the organizer, who may offer the documented DEX path-payment route (U01/U02 in `docs/EVIDENCE.md`: XLM → USDC through the Testnet DEX, with a maximum-input limit and simulation first).
5. Record in the results sheet: public key, funding transaction hashes, issuer, starting balance. Never record secrets.

## 4. Scenarios

| ID | Participants | Description | Pass criteria |
|---|---|---|---|
| A | 3 | Flagship: A→B 100, B→C 80, C→A 60; A cap 20; B and C minimum receipt 10 | 210 discharged, 20 cash, 30 outstanding; proof bundle `EXECUTION_VERIFIED` |
| B | 5–6 | Supplier network with two cycles and a chain; mixed caps | Plan certified; every participant approves their own authorization; settlement atomic |
| C | 10 | Coordinated settlement at the capacity limit (see `docs/PERFORMANCE.md`; 12-party ring executed) | Settles within Soroban limits or fails with a documented error |
| D | any | Adversarial: a participant refuses to sign; signs for the wrong plan; a plan expires; a stale snapshot; replayed approval | Every case rejected with a clear message; no funds move |
| E | any | Interruption: browser closed after signing; wallet locked; RPC unreachable; duplicate click | State recoverable from the app; no duplicate settlement |

## 5. Participant roles

Fictional businesses only (no real invoices or company data). Classify each participant as **general usability tester** or **prospective commercial customer**; report them separately.

## 6. Questionnaire (after each scenario)

1. Could you complete the scenario without help? (yes / with hints / no) Where did you get stuck?
2. How clear was it what you were authorizing before you signed? (1–5)
3. Did the amounts, caps and outstanding balances match your expectation? What surprised you?
4. Would your business use multilateral clearing? What would block adoption? (free text)
5. Anything that felt unsafe or confusing about the wallet prompts?
6. Which document or screen was missing?

## 7. Bug reporting

GitHub issue template: environment (browser, wallet version), scenario ID, steps, expected/actual, Testnet transaction hash if any, screenshot with keys redacted.

## 8. Results report (anonymized)

Participant counts by type, completion rate per scenario, time-to-complete, failure causes, quotes only with consent, Testnet transaction identifiers, negative feedback unedited. Template: `docs/beta/RESULTS_TEMPLATE.md`. **No results exist yet.**

## 9. Consent text

"This is an experimental Stellar Testnet research project. You will use a new Testnet wallet with no real value. Your feedback may be summarized anonymously. You may stop at any time. We will never ask for your secret key."
