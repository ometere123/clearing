// Installs the packed archives into an empty project (npm overrides map each @clearing-stellar/* dependency to its archive) and runs the acceptance script.
import { readdirSync, mkdtempSync, writeFileSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os"; import { join, resolve } from "node:path";
const dir = resolve(process.argv[2]);
const names = ["schema", "verifier", "optimizer", "soroban", "sdk", "cli", "baselines"];
const files = readdirSync(dir).filter((x) => x.endsWith(".tgz"));
const packageByName = new Map();
for (const file of files) {
  const raw = execFileSync("tar", ["-xzOf", join(dir, file), "package/package.json"], { encoding: "utf8" });
  const pkg = JSON.parse(raw);
  if (!pkg.name?.startsWith("@clearing-stellar/")) throw new Error(`unexpected package name in ${file}: ${pkg.name}`);
  const short = pkg.name.slice("@clearing-stellar/".length);
  if (!names.includes(short)) throw new Error(`unexpected package ${pkg.name}`);
  if (packageByName.has(short)) throw new Error(`duplicate archive for ${pkg.name}`);
  packageByName.set(short, { file, version: pkg.version });
}
const missing = names.filter((n) => !packageByName.has(n));
if (missing.length) throw new Error(`missing archives: ${missing.join(", ")}`);
const tgz = Object.fromEntries(names.map((n) => [n, `file:${join(dir, packageByName.get(n).file)}`]));
const p = mkdtempSync(join(tmpdir(), "smoke-"));
writeFileSync(join(p, "package.json"), JSON.stringify({ name: "smoke", private: true, type: "module", dependencies: { "@clearing-stellar/sdk": tgz.sdk, "@clearing-stellar/cli": tgz.cli, "@clearing-stellar/baselines": tgz.baselines }, overrides: Object.fromEntries(names.map((n) => [`@clearing-stellar/${n}`, tgz[n]])) }, null, 2));
const run = (c, a) => execFileSync(c, a, { cwd: p, stdio: "inherit", shell: process.platform === "win32" });
run("npm", ["install", "--no-audit", "--no-fund"]);
for (const f of ["package-smoke.mjs", "flagship-snapshot.json", "bundle-flagship-clrusd.json"]) copyFileSync(join(resolve(import.meta.dirname, "../external-acceptance"), f), join(p, f));
run("node", ["package-smoke.mjs"]);
run("node", ["-e", 'const s=require("@clearing-stellar/sdk");const b=require("@clearing-stellar/baselines");if(typeof s.loadBundledSolver!=="function"||!Object.keys(b).length)process.exit(1)']);
console.log("installed package versions:", Object.fromEntries([...packageByName].map(([n, x]) => [n, x.version])));
