# Clearing demonstration video — media package

Stellar Testnet only. Not independently audited. No real funds.

| File | What it is |
|---|---|
| `clearing-demo-full.mp4` | Main video, 1920×1080, H.264/AAC, burned-in captions, 2:32 |
| `clearing-demo-cut.mp4` | Short cut, 1:31 |
| `*.srt`, `*.vtt` | Synchronized captions for each cut |
| `transcript.md` | Narration text |
| `thumbnail.png` | Thumbnail |
| `footage/production-run/` | Original genuine recordings: the production app session of organisation A (obligations, networks, limits, Engine, plan, verification, approval, confirmation), the three real Varial authorization popups (A, B, C), in-app proof verification, and Stellar Expert showing the settlement |
| `footage/s01..s04.mp4` | 2560×1440 recordings of the public production pages made with Unveo's capture tool |
| `evidence/` | The real `verify-bundle --online` output and the recorded run's proof bundle |
| `source/` | Reproducible build: `narr2.json` (script and caption text), `gen2.py` (voice), `cards2.cjs` (cards and animations), `build2.py` (FFmpeg assembly, captions), Unveo `brief.json` and `steps.json` |

## What the video shows

- **Moving production footage** of the real app operated by three disposable Testnet wallets through the Varial extension, recorded with Playwright/Chromium: dashboard, network, obligation registration, liquidity policy, Engine, plan, independent verification, approvals, confirmed settlement, proof verification. Funding and trustline setup happened before recording.
- **Wallet authorization**: the actual Varial popups (“Confirm Authorizations”: settle, transfer, transfer), one per participant, each from its own browser profile. They last under two seconds each, because that is how long the automated approval takes; the clips are held on their last frame for legibility, not slowed or re-created.
- **Stellar evidence**: the confirmed transaction `d534b2c65098eded07a93912d437e4b4720777d405c4f263c5526b0a00bd8309` (ledger 6263851) on Stellar Expert, invoking `settle` on the Clearing contract, and the published `@clearing-stellar/cli@0.1.0-testnet.1` returning `EXECUTION_VERIFIED` (math 14/14, execution 24/24) on that run's bundle. The terminal scene is a rendered replay of that real result (command, check counts, status and hash are taken from the real JSON output in `evidence/`).
- **Designed scenes** (dark blue background, no app chrome): the opening counters, the ring of debt, and the constrained-versus-unconstrained comparison. They explain the example; they are not recordings and do not claim an on-chain event. All figures in them are the real flagship numbers.
- The recorded run is a second execution of the flagship; the authoritative flagship record in the release documents is `4c6113a7…719abb`. Both have the same outcome (240 / 210 / 20 / 30).

## Tooling

Unveo 0.1.1 (MIT; npm `unveo`, shasum `73fdbbe931726f28ebc503edebea749946baa450`), reviewed and pinned: installer and skill, repo analysis, brief, browser capture of the public pages, and the offline Kokoro voice engine (`af_heart`, −10% pace). Unveo's interactive review page needs a human browser and login and was not usable in this cloud container, and it cannot drive a wallet extension; the wallet footage comes from the project's own Playwright harness. Cards, assembly and captions use Playwright, Chromium and FFmpeg. No secrets were given to any tool. No copyrighted music.

## Rebuild

`python3 source/gen2.py` (Unveo's Python venv) → `node source/cards2.cjs` → `python3 source/build2.py`. Paths in the scripts point at the original scratch directory; adjust them.
