# Clearing demonstration video — media package

Testnet-only demonstration. Not independently audited. No real funds.

| File | What it is |
|---|---|
| `clearing-demo-full-2m28.mp4` | Main video, 1920×1080, H.264/AAC, burned-in captions, 2:28 |
| `clearing-demo-cut-1m20.mp4` | 1:20 cut (problem, result, approvals, verification, close) |
| `*.srt`, `*.vtt` | Synchronized captions for each cut (sentence level, from the TTS engine's word timings) |
| `transcript.md` | Narration text |
| `thumbnail-result.png`, `thumbnail-title.png` | Thumbnails |
| `footage/s01..s04.mp4` | Original 2560×1440 browser recordings of the real production app (Home, Demo, Lab, Developers), recorded with Unveo's capture tool |
| `evidence/` | The real `verify-bundle --online` output (published CLI 0.1.0-testnet.1) and the production flagship proof bundle |
| `source/` | Reproducible build: `narr.json` (script), `gen.py` (voice), `cards.cjs` (cards/animation), `build.py` (ffmpeg assembly, captions), Unveo `brief.json` and `steps.json` |

## What is real and what is illustrated (labelled on screen)

- **Real footage**: the Home, Lab and Developers segments are live recordings of https://clearing-web.vercel.app.
- **Real production screenshots**: the app screens for obligations, limits, Engine, plan, review, approvals, settlement and the proof page are screenshots from the production acceptance run (genuine Varial extension approvals, three disposable wallets, settlement tx `4c6113a7c337370a59e0c4fd586cafdaaf9eaca05a857110b16909a49b719abb`, ledger 6261378). They are labelled "Production app screenshot". The wallet-popup interactions were not screen-recorded as video: two attempts to re-record the extension run under video capture failed on the wallet's trustline popup, so we used the screenshots captured during the genuine run instead of staging anything.
- **Illustrations** (ring of debt, constraints, "why 30 stays open") carry an "Illustration" tag and are not on-chain events.
- **Real CLI output**: the terminal card shows the real command and the real result (`EXECUTION_VERIFIED`, math 14/14, execution 24/24 checks). The two summary lines are computed from the actual JSON; full output is in `evidence/`.

## Tooling

Unveo 0.1.1 (MIT; npm `unveo`, shasum `73fdbbe931726f28ebc503edebea749946baa450`) was reviewed before use and pinned. Used natively: installer/skill, repo analysis, brief, browser capture of the public pages, and the offline Kokoro voice engine (`af_heart`, −10% pace). Not usable in this cloud container: Unveo's interactive review page (needs a human browser and an unveo.dev login) and wallet-extension capture (Unveo drives no extensions). Cards, animation, assembly and captions use Playwright/Chromium and FFmpeg. No tokens or secrets were given to the tool. Narration voice: Kokoro (Apache-2.0), no copyrighted music.

## Rebuild

`python3 source/gen.py` (needs Unveo's venv) → `node source/cards.cjs` → `python3 source/build.py` (paths in the scripts point to the original scratch directory; adjust).
