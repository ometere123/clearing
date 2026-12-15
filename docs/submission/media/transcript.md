# Clearing demo — narration transcript (full cut, 2:28)

Voice: Kokoro `af_heart` (offline neural TTS, Apache-2.0 model), via Unveo 0.1.1's voice engine.

**s1** Three businesses owe each other money in a ring. A owes B one hundred. B owes C eighty. C owes A sixty. Every one of them is both a debtor and a creditor, and cash is tied up in all three directions.

**s2** Clearing is a multilateral obligation clearing protocol on Stellar Testnet. Participants register obligations, set their own limits, and approve a settlement together.

**s3** This is the real production app. Each business is its own organization, controlled by its own wallet.

**s4** Constraint-aware discharge is not just circular debt cancellation. Here, A caps its outgoing cash at twenty, and B and C must each receive at least ten.

**s5** The optimizer is an exact minimum cost circulation, written in Rust and compiled to WebAssembly. The result: two hundred forty in obligations, two hundred ten discharged, twenty in cash transferred, thirty remaining.

**s6** The thirty that remains is intentional. Discharging it would break a participant's limit, so the engine leaves it open rather than violate a constraint.

**s7** Before anyone signs, each participant independently verifies the certificate in their own browser. Then all three approve with their own wallet. These are real Varial approvals, not a test signer.

**s8** Settlement executes atomically in one Soroban transaction on Testnet, using Circle test USDC. The proof page shows the transaction, the ledger, and the certificate hash.

**s9** Proof has two parts. The certificate proves the plan is mathematically optimal. The chain checks prove the settlement actually executed. The published command line tool verifies both, and reports execution verified.

**s10** For developers there are docs, an API, an SDK, a command line tool, the Rust optimizer, and seven npm packages with provenance, all with reproducible builds and public source.

**s11** The discharge to cash ratio here is a property of this example, not a promised saving. Clearing runs on Testnet only and has not been independently audited. Try it at clearing-web.vercel.app.

