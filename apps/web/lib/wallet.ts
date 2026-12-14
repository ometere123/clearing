"use client";
// Wallet = signature only. Nothing here moves funds: sign-in signs a plain-text challenge; settlement approvals sign one exact auth entry.
import { isConnected, requestAccess, signMessage, signAuthEntry, getNetworkDetails } from "@stellar/varial-sdk";

export class WalletError extends Error { constructor(readonly code: "NO_WALLET" | "REFUSED" | "WRONG_NETWORK" | "FAILED", message: string) { super(message); } }
const b64 = (v: unknown): string => (typeof v === "string" ? v : btoa(String.fromCharCode(...new Uint8Array(v as ArrayBuffer))));

export async function connectWallet(expectedPassphrase: string): Promise<string> {
  const c = await isConnected();
  if (!c.isConnected) throw new WalletError("NO_WALLET", "No Stellar wallet found. Install Varial (formerly Freighter) to sign in, or use the no-wallet demo.");
  const a = await requestAccess();
  if (a.error || !a.address) throw new WalletError("REFUSED", "Access to your wallet was declined.");
  const n = await getNetworkDetails();
  if (!n.error && n.networkPassphrase !== expectedPassphrase) throw new WalletError("WRONG_NETWORK", `Your wallet is on “${n.network}”. Switch Varial to Stellar Testnet.`);
  return a.address;
}
export async function signChallenge(message: string, address: string): Promise<string> {
  const r = await signMessage(message, { address });
  if (r.error || !r.signedMessage) throw new WalletError("REFUSED", "The signature request was declined.");
  return b64(r.signedMessage);
}
/** `preimageXdr` is the exact HashIdPreimage the contract will check; the wallet signs its SHA-256. */
export async function signAuth(preimageXdr: string, address: string, passphrase: string): Promise<string> {
  const r = await signAuthEntry(preimageXdr, { address, networkPassphrase: passphrase });
  if (r.error || !r.signedAuthEntry) throw new WalletError("REFUSED", "The approval was declined in your wallet.");
  return b64(r.signedAuthEntry);
}

/** The network the wallet is actually on, or null when it cannot be determined (callers must then fail closed). */
export async function walletPassphrase(): Promise<string | null> {
  try { const n = await getNetworkDetails(); return n.error ? null : n.networkPassphrase ?? null; } catch { return null; }
}
