// Record an independently confirmed Stellar Testnet settlement in StellarExpert.
// This is engineering evidence, not a simulated screen or a marketing reenactment.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { launchBrowser } = require("../../../apps/web/qa/browser.cjs");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const txHash = process.argv[2] ?? "";
if (!/^[0-9a-f]{64}$/i.test(txHash)) throw new Error("usage: node testnet-settlement.mjs <64-character Testnet transaction hash>");

const horizon = await fetch("https://horizon-testnet.stellar.org/transactions/" + txHash);
if (!horizon.ok) throw new Error("Horizon returned HTTP " + horizon.status);
const record = await horizon.json();
if (record.hash !== txHash || record.successful !== true) throw new Error("Horizon did not confirm this successful transaction");
const outDir = resolve(process.env.OUT_DIR ?? join(ROOT, "evidence/video/2026-12-19"));
mkdirSync(outDir, { recursive: true });
const name = process.env.VIDEO_NAME ?? "testnet-integration-settlement";
const tmpDir = join(outDir, "." + name);
rmSync(tmpDir, { recursive: true, force: true });

const browser = await launchBrowser(chromium);
const ctx = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  recordVideo: { dir: tmpDir, size: { width: 1920, height: 1080 } },
});
const page = await ctx.newPage();
const source = "https://stellar.expert/explorer/testnet/tx/" + txHash;
const marks = [];
const mark = (label) => marks.push({ label, recorded_at: new Date().toISOString() });
try {
  const response = await page.goto(source, { waitUntil: "networkidle", timeout: 60000 });
  if (!response?.ok()) throw new Error("StellarExpert returned HTTP " + (response?.status() ?? "no response"));
  await page.getByText(/Status:\s*Successful/i).waitFor({ timeout: 30000 });
  const summary = await page.locator("body").innerText();
  if (!summary.includes(txHash) || !summary.includes(String(record.ledger))) throw new Error("Explorer page does not match the Horizon transaction record");
  mark("Horizon-confirmed transaction and ledger displayed in StellarExpert");
  await page.waitForTimeout(3500);
  await page.mouse.wheel(0, 540);
  await page.waitForTimeout(3000);
  mark("settlement invocation and effects displayed");
} finally {
  await ctx.close();
  await browser.close();
}

const webm = readdirSync(tmpDir).find((file) => file.endsWith(".webm"));
if (!webm) throw new Error("Playwright did not produce a video file");
const webmPath = join(tmpDir, webm);
const videoPath = join(outDir, name + ".mp4");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", webmPath, "-r", "30", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-an", videoPath]);
rmSync(tmpDir, { recursive: true, force: true });
writeFileSync(join(outDir, name + ".json"), JSON.stringify({
  source, network: "stellar-testnet", tx_hash: txHash, successful: record.successful,
  ledger: record.ledger, fee_charged: record.fee_charged,
  recorded_at: new Date().toISOString(), resolution: "1920x1080",
  horizon: "https://horizon-testnet.stellar.org",
  marks,
}, null, 2) + "\n");
console.log("recorded", videoPath, "confirmed", txHash, "ledger", record.ledger);
