# Voice-over script

Timed to the edit of `clearing-demo.mp4` (1920×1080, 2:40) and `clearing-demo-vertical.mp4` (1080×1920, 1:00). The same lines are burned in as captions and exported as `.srt`, so the video also works muted. Generated from `scripts/video/src/lib/timeline.ts` by `scripts/video/vo-script.py`.

Stellar Testnet only · not audited · no real funds.

Every number spoken here traces to a file or a Testnet transaction: see the comments in `scripts/video/src/lib/data.ts`.

## Main cut (2:40)

### 0:00.0–0:12.0 · Fig. 1. Companies owe each other in circles.

| In | Out | Line |
|---|---|---|
| 0:00.6 | 0:05.6 | Three companies owe each other in a circle: A owes B 100, B owes C 80, C owes A 60. |
| 0:06.0 | 0:11.5 | Each one is waiting for the others to pay first. |

### 0:12.0–0:35.0 · Fig. 2. Each party's limits decide what can clear.

| In | Out | Line |
|---|---|---|
| 0:12.5 | 0:17.8 | Each company also has limits. A can pay out at most 20. |
| 0:18.2 | 0:23.5 | B and C take part only if each receives at least 10. |
| 0:24.0 | 0:29.5 | Set-off cancels what offsets: 210 of the 240 owed is discharged, and only 20 moves as cash. |
| 0:30.0 | 0:34.6 | 30 stays open, because clearing it would break a limit. Plain netting would need A to pay 40. |

### 0:35.0–0:55.0 · Fig. 3. The plan carries a checkable certificate.

| In | Out | Line |
|---|---|---|
| 0:35.5 | 0:41.5 | The plan carries a certificate: the solver's flows and the potentials that show no better plan exists. |
| 0:42.0 | 0:48.5 | An independently written checker rebuilds the network from the snapshot and checks every arc. |
| 0:49.0 | 0:54.5 | If any condition fails, the certificate is rejected. |

### 0:55.0–1:30.0 · Fig. 4. The live application.

| In | Out | Line |
|---|---|---|
| 0:55.5 | 1:02.0 | This is the live app. Lower A's cap to 10 and no plan can meet every limit; the app says so, with a verified witness. |
| 1:02.5 | 1:14.6 | Raise it to 40 and everything clears with 40 in cash. Back at 20: 210 discharged, 20 moved. |
| 1:15.3 | 1:20.5 | In the lab, load a certificate and verify it: verified. |
| 1:20.8 | 1:25.0 | Then add one unit to the result and verify again. |
| 1:25.3 | 1:29.6 | The checker rejects it. This is the failure that should happen. |

### 1:30.0–1:55.0 · Fig. 6. One atomic Soroban transaction.

| In | Out | Line |
|---|---|---|
| 1:30.5 | 1:37.0 | The flagship settled on Stellar Testnet in one Soroban transaction, read back from the chain. |
| 1:37.5 | 1:46.0 | On the explorer: one call to the Clearing contract, and inside it the two 10 USDC transfers. |
| 1:46.5 | 1:54.5 | Every affected party signed the same plan. Nothing moves unless all of them do. |

### 1:55.0–2:15.0 · Fig. 7. Refusal and recovery.

| In | Out | Line |
|---|---|---|
| 1:55.5 | 2:02.0 | Approvals expire. When this plan's window had passed, the API refused it: PLAN_EXPIRED. |
| 2:02.5 | 2:14.5 | A replacement plan was built, signed by all three parties, and settled. |

### 2:15.0–2:30.0 · Fig. 8. Measured result, synthetic benchmark.

| In | Out | Line |
|---|---|---|
| 2:15.5 | 2:22.0 | On 718 synthetic networks with these limits, plain multilateral netting reached a lower weighted discharge in 307. |
| 2:22.5 | 2:29.5 | It tied in 411 and was never ahead. Where the outcome is equal, so is the cash. |

### 2:30.0–2:40.0 · Clearing

| In | Out | Line |
|---|---|---|
| 2:30.5 | 2:39.0 | Clearing. Stellar Testnet only, not audited. Try the judge path at clearing-web.vercel.app. |

## Vertical cut (1:00)

### 0:00.0–0:08.0 · Fig. 1. Companies owe each other in circles.

| In | Out | Line |
|---|---|---|
| 0:00.5 | 0:07.5 | Three companies owe each other in a circle: 240 in total. |

### 0:08.0–0:23.0 · Fig. 2. Limits decide what can clear.

| In | Out | Line |
|---|---|---|
| 0:08.0 | 0:14.5 | A can pay out at most 20. B and C each need to receive at least 10. |
| 0:15.0 | 0:22.5 | 210 is discharged and only 20 moves as cash. 30 stays open; clearing it would break a limit. |

### 0:23.0–0:38.0 · Fig. 4. The live application.

| In | Out | Line |
|---|---|---|
| 0:23.0 | 0:37.5 | Live app: change A's cap and the certified plan recomputes. |

### 0:38.0–0:48.0 · Fig. 6. One atomic Soroban transaction.

| In | Out | Line |
|---|---|---|
| 0:38.0 | 0:47.5 | One atomic Soroban transaction on Testnet: two 10 USDC transfers, every party signed. |

### 0:48.0–0:54.0 · Fig. 8. Synthetic benchmark.

| In | Out | Line |
|---|---|---|
| 0:48.0 | 0:53.5 | Plain netting reached a lower weighted discharge in 307 of 718 synthetic networks, and was never ahead. |

### 0:54.0–1:00.0 · Clearing

| In | Out | Line |
|---|---|---|
| 0:54.0 | 0:59.5 | Clearing · Stellar Testnet only · not audited · clearing-web.vercel.app |
