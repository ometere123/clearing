// Offline package acceptance for packed archives. The separate acceptance.mjs
// exercises live APIs and Testnet RPC and must be run with external connectivity.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { loadBundledSolver, verifyResult } from "@clearing-stellar/sdk";

const snapshot = JSON.parse(readFileSync("flagship-snapshot.json", "utf8"));
const result = loadBundledSolver()(snapshot);
assert.equal(result.status, "OPTIMAL");
assert.equal(result.D, "2100000000");
assert.equal(result.cash_moved, "200000000");
assert.equal(verifyResult(snapshot, result).verified, true);

const tampered = structuredClone(result);
tampered.D = "2200000000";
assert.equal(verifyResult(snapshot, tampered).verified, false);

const cli = (args) => spawnSync("npx", ["--no-install", "clearing", ...args], {
  encoding: "utf8",
  shell: process.platform === "win32",
});
const demo = cli(["demo"]);
assert.equal(demo.status, 0, demo.stderr || demo.stdout);
assert.match(demo.stdout, /verified/i);

const bundle = cli(["verify-bundle", "bundle-flagship-clrusd.json"]);
assert.equal(bundle.status, 3, bundle.stderr || bundle.stdout);
assert.match(bundle.stdout, /MATHEMATICALLY_VERIFIED/);
assert.doesNotMatch(bundle.stdout, /EXECUTION_VERIFIED/);

console.log("PACKAGE SMOKE PASSED: bundled solver, independent verifier, tamper rejection, CLI demo and offline bundle verification");
