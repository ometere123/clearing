# Demo video source

Reproducible source of `docs/submission/media/clearing-demo.mp4` and the vertical cut. Remotion (React) with `@remotion/three` (Three.js) for the motion design, Playwright for real footage of the live site and stellar.expert, ffmpeg for the final mux.

```bash
cd scripts/video
pnpm install --ignore-workspace     # own lockfile, not part of the app workspace
pnpm exec playwright install ffmpeg # one-time Playwright video capture dependency
pnpm record                         # optional: re-record the live footage into public/footage/ (needs network)
python3 audio/build-cuts.py          # optional: rebuild cuts, captions and audio from the committed narration take
pnpm render                         # sound + main cut + vertical cut + thumbnail + .srt → docs/submission/media/
```

`pnpm render` needs ffmpeg on the PATH and a Chromium headless shell; it uses `REMOTION_BROWSER` if set (default: the Playwright headless shell under `/opt/pw-browsers`). Rendering uses software WebGL (`gl: swangle`), so no GPU is needed. `node render.mjs stills` with `FRAMES=…` and `COMP=Main|Vertical` renders QA stills into `out/`.

For `pnpm record`, use the Playwright-managed Chromium browser or set `CHROMIUM_EXECUTABLE_PATH` to an installed Chromium-compatible browser. Set `OUT_DIR` to save a separate evidence capture without replacing the edited footage used by the promotional render.

To record an already-confirmed Testnet transaction for engineering evidence, run node scripts/video/record/testnet-settlement.mjs <tx_hash>. The recorder checks the transaction through Horizon before opening StellarExpert, writes an unedited 1920×1080 MP4 and a JSON sidecar, and never submits a transaction.

| Path | Contents |
|---|---|
| `src/lib/vo-timing.json`, `src/lib/cuts.json` | Sentence timings of the single narration take, and the scene timing and captions derived from them (`audio/build-cuts.py`) |
| `audio/voice-take.mjs` | The one ElevenLabs request (refuses to run if `vo-take.mp3` exists; needs `ELEVENLABS_API_KEY`) |
| `src/lib/data.ts` | Every number shown, with its source file or transaction |
| `src/lib/Graph3D.tsx` | The 3D figure: companies on an orbiting plane, particle flow proportional to the amount |
| `src/scenes/` | Fig. 1–8 and the end card |
| `record/record.mjs` | Playwright recorder for the live footage (1920×1080) |
| `audio/make-sound.mjs` | Original sound design, synthesized from scratch |

Licences: fonts are Source Serif 4, Inter and JetBrains Mono from `@fontsource` (SIL Open Font License 1.1). Remotion is used under its free licence for individuals and small teams (see remotion.dev/license); Three.js and React Three Fiber are MIT. No music or third-party audio is used.
