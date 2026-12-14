---
title: Node.js integration guide
group: Guides
order: 21
summary: Install the SDK, solve and verify locally, call the API, and run the CLI. Node 20, 22 and 24 are the targeted runtimes.
---
## Install

```bash
npm install @clearing-stellar/sdk
```

The seven published packages are `schema`, `verifier`, `optimizer`, `soroban`, `sdk`, `cli` and `baselines`, all under `@clearing-stellar`, version `0.1.0-testnet.0`. Testnet only; not audited.

## Solve and verify without an account

```js
import { readFileSync } from "node:fs";
import { ClearingClient, parseSnapshot, verifyResult } from "@clearing-stellar/sdk";

const client = new ClearingClient({ baseUrl: "https://clearing-api.delealufejoel.workers.dev" });
const snapshot = parseSnapshot(JSON.parse(readFileSync("flagship-snapshot.json", "utf8")));
const { result, verdict } = await client.solve(snapshot);
console.log(verdict.verified, result.D, result.W);
```

`verifyResult` is the independent TypeScript verifier and can re-check the result locally; it shares no code with the Rust solver.

## Verify a proof bundle

```bash
npx @clearing-stellar/cli verify-bundle bundle.json
```

Exit code 0 is `EXECUTION_VERIFIED`, 3 is `MATHEMATICALLY_VERIFIED` only, anything else is a failure.

## Authenticated calls from a server

Sign the SEP-53 challenge with a throwaway Testnet key (see [wallet-login.mjs](https://github.com/ometere123/clearing/blob/8c2a17827a650aaa351636e4d7b0ffcf5ecfd1d5/examples/wallet-login.mjs)), keep the `set-cookie` value, and construct the client with the cookie and CSRF token:

```js
const authed = new ClearingClient({ baseUrl, cookie, csrfToken });
```

Mutating SDK methods take an idempotency key. Create a new one per logical operation and reuse it only when retrying. Server-side calls must send the cookie; the Origin check applies to browsers, not to your server.

## Runtime support

Developed and tested locally on Node 22. Node 20, Node 24 and Windows are not yet recorded as tested; a manual `runtimes` workflow (registry install on Node 20/22/24, Linux and Windows) is configured and its results will be recorded once hosted runners are available. Treat other runtimes as untested. The packages are ESM and the optimizer ships its WASM.
