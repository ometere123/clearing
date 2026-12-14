---
title: Quickstart
group: Introduction
order: 2
summary: Solve, verify and explore the frontier in five minutes.
---
## Public calls (no auth)

```bash
curl -s https://clearing-web.vercel.app/v1/health
curl -s https://clearing-web.vercel.app/v1/config
curl -s -X POST https://clearing-web.vercel.app/v1/solve \
  -H 'content-type: application/json' --data @flagship-snapshot.json
```

Pipe the result into `POST /v1/verify` with body `{ "snapshot": ..., "result": ... }`; see [`/v1/verify`](/developers/api/mathematics). Runnable scripts live in [Downloads](/developers/downloads):

```bash
node solve-and-verify.mjs   # solve + remote verify + local verify
node frontier.mjs           # cash/discharge frontier
python3 verify_certificate.py flagship-result.json
node wallet-login.mjs       # needs @stellar/stellar-sdk and a Testnet secret key
```

> **Security:** `wallet-login.mjs` reads a secret key you supply locally and signs only the login challenge. Use a throwaway Testnet key; never a real wallet.

## Authenticated calls

See [Authentication](/developers/authentication). After login you hold a cookie jar and a CSRF token; every mutation also needs an `Idempotency-Key`.
