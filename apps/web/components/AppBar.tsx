"use client";
import Link from "next/link";
import { Wordmark } from "./Wordmark";
import { WalletButton } from "./WalletButton";

/** Application environment: a slim workspace header. Section navigation lives in AppGate (organisation context + app sections). */
export function AppBar() {
  return (
    <header className="app-bar">
      <div className="wrap bar">
        <Link href="/app" className="brand" aria-label="Clearing app home"><Wordmark /></Link>
        <span className="app-bar-label">Business app</span>
        <span className="spacer" />
        <span className="net-chip"><i /> Stellar Testnet only</span>
        <Link className="app-bar-link" href="/docs">Docs</Link>
        <Link className="app-bar-link" href="/">Website</Link>
        <span className="wallet-slot"><WalletButton /></span>
      </div>
    </header>
  );
}
