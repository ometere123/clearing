# Fresh video evidence — 2026-12-19

These clips were recorded from the public Clearing site and Stellar Testnet explorer using `scripts/video/record/record.mjs`. They are unedited browser captures with marked interaction times in the adjacent JSON files. Files are 1920×1080, 30 fps. They contain no narration; the existing narrated launch video is separately indexed in `docs/submission/media/`.

| Clip | Live source and visible action | Evidence boundary |
|---|---|---|
| `demo.mp4` | [`/demo`](https://clearing-web.vercel.app/demo); adjust A's max debit to 10, 40, then 20; the plan and certificate recompute. | Simulated plan; explicitly not executed on chain. |
| `lab.mp4` | [`/lab`](https://clearing-web.vercel.app/lab); load and verify the sample certificate, tamper with it, then verify the modified certificate is rejected. | Browser-side verifier demonstration; the final failing check is the intentional tamper. |
| `proof.mp4` | [Flagship batch receipt](https://clearing-web.vercel.app/proof/aeccd6d99410f1dc9a11168dac45fcf8ad92187b3d8f6cba842e1450e8add033). | Public Testnet receipt page. |
| `expert-flagship.mp4` | [Flagship Testnet transaction](https://stellar.expert/explorer/testnet/tx/bab30992ae4af68edec3a3af05cd08f0f5c1b7b843911e365dbd5576259a7ce5); expand the transfer operations. | Horizon reports success at ledger 6249781, created 2026-12-14. Historical Testnet transaction; no transaction was sent during this recording. |
| `expert-replacement.mp4` | [Replacement after expired-plan refusal](https://stellar.expert/explorer/testnet/tx/392654b7b71c83db383811e76f8eddd62747fb73782f87fc1751a959972433ff). | Horizon reports success at ledger 6263734, created 2026-12-15. Historical Testnet transaction; the earlier `PLAN_EXPIRED` API response is preserved in `evidence/testnet/prod-final-edge-cases.json`. |

Each JSON file records the page URL, UTC capture time and marked actions. `SHA256SUMS` covers the MP4 and JSON files. Public explorer footage shows public chain data; it is not a fresh signing or settlement event.

To reproduce, install the video package dependencies and Playwright ffmpeg as described in [`scripts/video/README.md`](../../../scripts/video/README.md). Point `CHROMIUM_EXECUTABLE_PATH` at an installed Chromium binary and set `OUT_DIR` to a new directory. The existing demo script records the same routes and public transaction IDs.
