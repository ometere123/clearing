# @clearing-stellar/optimizer

Exact integer min-cost-circulation optimizer for multilateral obligation clearing, compiled from Rust to WebAssembly.

> **Experimental, Stellar Testnet only.** Not audited. Published under the `testnet` dist-tag.

```ts
import { bundledSolver } from "@clearing-stellar/optimizer/node";
const solve = bundledSolver();
const result = solve(snapshot);           // exact result + optimality certificate
```

Browser: fetch the binary (`@clearing-stellar/optimizer/wasm`) and call `loadSolver(bytes)` from the main entry. Always check the result with `@clearing-stellar/verifier` — the solver's own output is never trusted.
