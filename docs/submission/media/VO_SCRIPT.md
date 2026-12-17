# Voice-over script

Timed to the edit of `clearing-demo.mp4` (1920×1080, 2:40) and `clearing-demo-vertical.mp4` (1080×1920, 1:00). The same lines are burned in as captions and exported as `.srt`, so the video also works muted. Generated from `scripts/video/src/lib/timeline.ts` by `scripts/video/vo-script.py`.

Stellar Testnet only · not audited · no real funds.

Every number spoken here traces to a file or a Testnet transaction: see the comments in `scripts/video/src/lib/data.ts`.

## Main cut (2:40)

### 0:40.0–0:59.0 · Fig. 3. The plan carries a checkable certificate.

| In | Out | Line |
|---|---|---|
| 0:40.5 | 0:48.0 | The plan carries a certificate: the solver's flows and the potentials that show no better plan exists. |
| 0:48.1 | 0:54.6 | An independently written checker rebuilds the network from the snapshot and checks every arc. |
| 0:54.8 | 0:58.8 | If any condition fails, the certificate is rejected. |

### 0:59.0–1:34.0 · Fig. 4. The live application.

| In | Out | Line |
|---|---|---|
| 0:59.5 | 1:09.0 | This is the live app. Lower A's cap to 10 and no plan can meet every limit; the app says so, with a verified witness. |
| 1:09.2 | 1:17.9 | Raise it to 40 and everything clears with 40 in cash. Back at 20: 210 discharged, 20 moved. |
| 1:19.3 | 1:24.1 | In the lab, load a certificate and verify it: verified. |
| 1:24.8 | 1:28.4 | Then add one unit to the result and verify again. |
| 1:29.3 | 1:33.7 | The checker rejects it. This is the failure that should happen. |

### 1:34.0–1:57.0 · Fig. 6. One atomic Soroban transaction.

| In | Out | Line |
|---|---|---|
| 1:34.5 | 1:41.6 | The flagship settled on Stellar Testnet in one Soroban transaction, read back from the chain. |
| 1:41.7 | 1:49.6 | On the explorer: one call to the Clearing contract, and inside it the two 10 USDC transfers. |
| 1:50.5 | 1:56.6 | Every affected party signed the same plan. Nothing moves unless all of them do. |

### 1:57.0–2:13.0 · Fig. 7. Refusal and recovery.

| In | Out | Line |
|---|---|---|
| 1:57.5 | 2:05.4 | Approvals expire. When this plan's window had passed, the API refused it: PLAN_EXPIRED. |
| 2:05.5 | 2:10.9 | A replacement plan was built, signed by all three parties, and settled. |

### 2:13.0–2:30.0 · Fig. 8. Measured result, synthetic benchmark.

| In | Out | Line |
|---|---|---|
| 2:13.3 | 2:22.7 | On 718 synthetic networks with these limits, plain multilateral netting reached a lower weighted discharge in 307. |
| 2:22.9 | 2:29.9 | It tied in 411 and was never ahead. Where the outcome is equal, so is the cash. |

### 2:30.0–2:40.0 · Clearing

| In | Out | Line |
|---|---|---|
| 2:30.5 | 2:38.4 | Clearing, live on Stellar Testnet. Try the judge path at clearing-web.vercel.app. |

## Vertical cut (1:00)

### 0:00.0–0:08.0 · Fig. 1. Companies owe each other in circles.

| In | Out | Line |
|---|---|---|
| 0:00.5 | 0:06.0 | Three companies owe each other in a circle: 240 in total. |

### 0:08.0–0:23.0 · Fig. 2. Limits decide what can clear.

| In | Out | Line |
|---|---|---|
| 0:08.3 | 0:14.7 | A can pay out at most 20. B and C each need to receive at least 10. |
| 0:14.8 | 0:22.9 | 210 is discharged and only 20 moves as cash. 30 stays open; clearing it would break a limit. |

### 0:23.0–0:34.0 · Fig. 4. The live application.

| In | Out | Line |
|---|---|---|
| 0:23.3 | 0:28.1 | Live app: change A's cap and the certified plan recomputes. |

### 0:34.0–0:44.0 · Fig. 6. One atomic Soroban transaction.

| In | Out | Line |
|---|---|---|
| 0:34.3 | 0:42.3 | One atomic Soroban transaction on Testnet: two 10 USDC transfers, every party signed. |

### 0:44.0–0:53.0 · Fig. 8. Synthetic benchmark.

| In | Out | Line |
|---|---|---|
| 0:44.3 | 0:52.9 | Plain netting reached a lower weighted discharge in 307 of 718 synthetic networks, and was never ahead. |

### 0:53.0–1:00.0 · Clearing

| In | Out | Line |
|---|---|---|
| 0:53.3 | 0:59.7 | Clearing, live on Stellar Testnet: clearing-web.vercel.app. |
