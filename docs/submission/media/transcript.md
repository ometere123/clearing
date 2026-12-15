# Clearing demo — narration transcript (main video, 2:32)

Voice: Kokoro `af_heart` (offline neural TTS) through Unveo 0.1.1's voice engine. Words are respelled for the voice only (for example “Sorobahn”, “U S D C”); captions use the correct spelling.

Three businesses owe each other 240 USDC, and each has its own liquidity limits. Clearing discharges 210 of it by moving just 20 USDC in actual cash, with every limit intact.

Alder owes Birch 100. Birch owes Cedar 80. Cedar owes Alder 60. Ordinary netting would cancel the whole ring, but only if Alder pays 40 USDC in cash.

Alder can spend at most 20. Birch and Cedar must each receive at least 10. Unconstrained netting breaks Alder's limit. Clearing solves for the best outcome that respects every one. The optimizer is exact, and a separately written verifier checks its certificate.

This is the live production app. Each business is its own organization with its own wallet. They join a clearing network, register obligations that the other side accepts, and set their liquidity policies.

The engine builds a plan. 240 outstanding, 210 discharged, 20 in cash. 30 stays open on purpose, because clearing it would break a limit.

Each participant verifies the certificate independently in their own browser. Then each approves with their own Varial wallet. Nothing moves until all three have signed.

One atomic Soroban transaction settles it on Stellar Testnet, in Circle test USDC. Here it is on Stellar Expert: successful, in ledger 6263851, invoking the Clearing contract.

Anyone can verify it independently. The certificate proves the plan is mathematically optimal. The chain checks prove it really executed. The published command line tool reports EXECUTION_VERIFIED.

For developers there are docs, an API, an SDK, a command line tool, the Rust optimizer compiled to WebAssembly, and seven npm packages with provenance. Builds are reproducible and the source is public.

The ratio of discharge to cash is a property of this example, not a promised saving. This is Stellar Testnet only, and not independently audited. Try it, and check the proof yourself.

