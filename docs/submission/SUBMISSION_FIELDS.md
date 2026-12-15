# Submission fields (ready to paste) — Stellar Hacks: Full Orbit

**Not submitted.** I could not find the official "Full Orbit" field list or media limits through public search, so the field names below are the usual DoraHacks ones and must be checked against the live form by the owner. A similarly named Stellar Hacks event asked for a 2–3 minute demo video; the main video here is 2:32 and a 1:31 cut is provided.

| Field | Content |
|---|---|
| Project name | Clearing |
| Tagline (≤200 chars) | Constraint-aware multilateral clearing on Stellar: an exact optimizer, an independent verifier and one atomic Soroban settlement that every affected party signs. |
| Short description | Three businesses owe each other 240 USDC and each has its own liquidity limits. Clearing discharges 210 of it by moving 20 USDC, keeps every limit, leaves 30 open on purpose, and proves both the optimality and the on-chain execution. Testnet only. |
| Full description | `docs/submission/SUBMISSION_PACKAGE.md` (problem, users, advantage, math, architecture, evidence, limits) |
| Demo video | `docs/submission/media/clearing-demo-full.mp4` (2:32); short cut `clearing-demo-cut.mp4` (1:31) |
| Thumbnail / cover | `docs/submission/media/thumbnail.png` |
| Repository | https://github.com/ometere123/clearing (public, MIT) |
| Live app | https://clearing-web.vercel.app |
| Developer portal | https://clearing-web.vercel.app/developers |
| Packages | `@clearing-stellar/{schema,verifier,optimizer,soroban,sdk,cli,baselines}@0.1.0-testnet.1` (npm, provenance) |
| Contract | Clearing `CBYTDWS4P7RJR73UTXCF23FZ5HESZIQ7HG655Z3RWJZ2ODQABTQGBTSW`; Circle Testnet USDC SAC `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA` |
| Transactions | flagship `4c6113a7c337370a59e0c4fd586cafdaaf9eaca05a857110b16909a49b719abb`; recorded rerun `d534b2c65098eded07a93912d437e4b4720777d405c4f263c5526b0a00bd8309`; replacement `392654b7b71c83db383811e76f8eddd62747fb73782f87fc1751a959972433ff` |
| Verify | `npx @clearing-stellar/cli@0.1.0-testnet.1 verify-bundle evidence/testnet/prod-final-flagship-bundle.json --online` |
| Honest limits | Testnet only; not independently audited; one wallet (Varial); no external beta results yet; the 10.5× discharge-to-cash ratio is a property of the example, not a promised saving |
