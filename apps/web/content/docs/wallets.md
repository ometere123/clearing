---
title: Wallet support
group: Platform
order: 52
summary: Which wallets Clearing supports, and exactly what was verified.
---
Clearing needs a wallet to perform **three** distinct signing operations. A wallet that only connects and signs ordinary transactions is **not** sufficient.

| Operation | Used for |
|---|---|
| Sign a message (SEP-53) | Signing in; proves control of the address and authorises nothing |
| Sign a transaction | Registering, accepting, disputing, policies, funding, trustlines |
| Sign a Soroban authorization entry | Approving a settlement or a mutual cancel/resolve for **your own** address, so each party authorises independently |

## Compatibility matrix

| Wallet | Message | Transaction | Auth entry | Status |
|---|---|---|---|---|
| Freighter | `signMessage` | `signTransaction` | `signAuthEntry` | **Supported (API surface).** The full hosted journey ran against the Freighter message protocol using a disposable-key test signer. See *What was verified* below |
| Albedo | Not evaluated against Clearing | Not evaluated | Not evaluated | **Not supported** |
| xBull | Not evaluated against Clearing | Not evaluated | Not evaluated | **Not supported** |
| LOBSTR | Not evaluated against Clearing | Not evaluated | Not evaluated | **Not supported** |

A wallet moves to *Supported* only after it has signed Clearing's real transactions **and** authorization entries on Testnet and the contract accepted them. Connection alone is never treated as compatibility.

## What was verified

- The hosted application was driven end to end by three independently held disposable Testnet keys through the `@stellar/freighter-api` postMessage protocol (connection, public key, network details, `signMessage`, `signTransaction` and `signAuthEntry`). Private keys stayed in the test process and never entered the page. The settlement was accepted by the Soroban contract and confirmed on Testnet.
- This is a **protocol-level test signer, not the Freighter browser extension**. The real extension has not been exercised in this environment (extensions cannot be installed in the automated browser used here). Treat Freighter as supported by its documented API until a manual extension run is recorded in the evidence folder.

## Network safety

Clearing is Testnet only. It refuses to proceed if the wallet reports another network, and it verifies the contract, token and network passphrase in your browser before showing any signing request.
