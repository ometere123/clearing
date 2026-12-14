# External acceptance project

A standalone project outside the monorepo's workspace. It installs `@clearing-stellar/sdk` and `@clearing-stellar/cli` **from the npm registry** (dist-tag `testnet`) and checks the public workflow end to end: solve, verify, tamper-reject, explore constraints, read a Testnet receipt and transaction, and verify a proof bundle with the CLI.

```bash
npm install && npm test
```

**This cannot pass until the packages are published.** No registry result has been recorded. See `docs/EXTERNAL_ACCEPTANCE.md` for the tarball rehearsal that was run before publication and what it does not prove.
