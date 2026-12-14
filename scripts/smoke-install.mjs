// Installs the packed archives into an empty project (npm overrides map each @clearing-stellar/* dependency to its archive) and runs the acceptance script.
import { readdirSync, mkdtempSync, writeFileSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os"; import { join, resolve } from "node:path";
const [dir, version] = [resolve(process.argv[2]), process.argv[3]];
const names = ["schema", "verifier", "optimizer", "soroban", "sdk", "cli", "baselines"];
const tgz = Object.fromEntries(names.map((n) => { const f = readdirSync(dir).find((x) => x === `clearing-stellar-${n}-${version}.tgz`); if (!f) throw new Error(`missing archive for ${n} ${version}`); return [n, `file:${join(dir, f)}`]; }));
const p = mkdtempSync(join(tmpdir(), "smoke-"));
writeFileSync(join(p, "package.json"), JSON.stringify({ name: "smoke", private: true, type: "module", dependencies: { "@clearing-stellar/sdk": tgz.sdk, "@clearing-stellar/cli": tgz.cli, "@clearing-stellar/baselines": tgz.baselines }, overrides: Object.fromEntries(names.map((n) => [`@clearing-stellar/${n}`, tgz[n]])) }, null, 2));
const run = (c, a) => execFileSync(c, a, { cwd: p, stdio: "inherit", shell: process.platform === "win32" });
run("npm", ["install", "--no-audit", "--no-fund"]);
for (const f of ["acceptance.mjs", "flagship-snapshot.json", "bundle-flagship-clrusd.json"]) copyFileSync(join(resolve(import.meta.dirname, "../external-acceptance"), f), join(p, f));
run("node", ["acceptance.mjs"]);
run("node", ["-e", 'const s=require("@clearing-stellar/sdk");const b=require("@clearing-stellar/baselines");if(typeof s.loadBundledSolver!=="function"||!Object.keys(b).length)process.exit(1)']);
run("npx", ["clearing", "demo"]);
