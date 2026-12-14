# Demo storyboard and narration (90–150 s)

Real footage only, recorded from the final production app after its acceptance run. Do not use mocked screens, test-signer footage presented as the wallet, or numbers that were not observed. Thumbnail: `docs/media/thumbnail.png` is from an earlier build; regenerate from the final deployment (`scripts/media.cjs`).

| # | Time | On screen | Narration |
|---|---|---|---|
| 1 | 0–12 s | Three businesses in a circle: Alder → Birch 100, Birch → Cypress 80, Cypress → Alder 60 | "Three businesses owe each other 240 in a circle, but each can only spend so much cash." |
| 2 | 12–30 s | No-wallet demo: set Alder's cap 20, receipt floors 10; plan and "independently verified" chip appear | "Clearing finds the best plan inside everyone's own limits: 210 discharged, 20 cash moved, 30 left open. A second, separately written verifier checks the certificate." |
| 3 | 30–45 s | Judge Lab: baselines under identical constraints; tamper with a certificate field, rejected | "Under the same limits, simpler methods discharge less. Change one number in the certificate and the checker rejects it." |
| 4 | 45–85 s | Hosted app with Varial: each party approves their own authorization; execute | "Each affected party signs the exact plan with their own wallet. Nobody signs for anyone else." |
| 5 | 85–110 s | Proof page: Stellar Expert transaction, "Re-check on public Testnet RPC", EXECUTION_VERIFIED | "One atomic Soroban transaction settles it. The proof bundle re-checks against Testnet, offline or online." |
| 6 | 110–135 s | Limits slide: Testnet only, not audited, Varial only, bounded optimality | "This is Testnet software, not audited. Next: a pilot with a real network." |

Narration word count is about 150 words (~60 s read) plus screen time; trim step 3 first if over length.
