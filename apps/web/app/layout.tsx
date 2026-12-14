import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { SiteNav } from "@/components/SiteNav";
import { SessionProvider } from "@/components/Session";

export const metadata: Metadata = {
  title: { default: "Clearing — Settle more. Keep your business running.", template: "%s · Clearing" },
  description: "Multilateral obligation clearing on Stellar Soroban: discharge more invoices with less cash, under limits you set, with a certificate anyone can check. Testnet only.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SessionProvider>
          <SiteNav />
          <main id="main">{children}</main>
        </SessionProvider>
        <footer className="footer">
          <div className="wrap grid g3">
            <div><strong style={{ color: "#fff" }}>Clearing</strong><p style={{ marginTop: 8 }}>Settle more. Keep your business running.</p><p style={{ marginTop: 8 }}>Stellar Testnet only. Test assets have no monetary value. Nothing here is financial, legal or tax advice.</p></div>
            <div className="stack" style={{ ["--gap" as any]: "8px" }}><Link href="/demo">No-wallet demo</Link><br /><Link href="/lab">Lab: baselines, frontier, checker</Link><br /><Link href="/proof/latest">Latest Testnet proof</Link></div>
            <div className="stack" style={{ ["--gap" as any]: "8px" }}><Link href="/developers">Developers: API, SDK, CLI</Link><br /><Link href="/docs">Product docs and known limitations</Link><br /><a href="https://github.com/ometere123/clearing">Source</a><br /><a href="/release">Release id</a></div>
          </div>
        </footer>
      </body>
    </html>
  );
}
