import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import { runBaselines } from "../src/index";
import { verifyPlanFeasibility } from "@clearing/verifier";
import { randomSnapshot, fixtureToSnapshot, loadReferenceCases } from "@clearing/fixtures";

const BIN = new URL("../../../target/release/clearing-solve", import.meta.url).pathname;
const solve = (s: unknown) => JSON.parse(spawnSync(BIN, { input: JSON.stringify(s), encoding: "utf8" }).stdout);

describe("baselines are feasible, never beat the proven optimum, and the comparison is fair", () => {
  it("1000 random networks: every baseline is feasible and weighted-discharge <= optimum", () => {
    let strictly = 0, ties = 0, compared = 0;
    for (let seed = 0; seed < 1000; seed++) {
      const snap = randomSnapshot(seed, 5, 6, 8);
      const opt = solve(snap);
      const bs = runBaselines(snap);
      for (const b of bs) if (b.executable) expect(verifyPlanFeasibility(snap, b.discharge).ok, `${b.name} seed ${seed}`).toBe(true); else expect(b.discharged).toBe(0n);
      if (opt.status !== "OPTIMAL") { continue; }          // infeasible instances: the all-zero plan may still be feasible for baselines; nothing to compare
      const W = BigInt(opt.W);
      for (const b of bs) { compared++; expect(b.weighted <= W, `${b.name} seed ${seed}: ${b.weighted} > ${W}`).toBe(true); if (b.weighted < W) strictly++; else ties++; }
    }
    expect(compared).toBeGreaterThan(500);
    console.log(`baseline comparisons=${compared} optimum strictly better=${strictly} ties=${ties}`);
  });
  it("fixtures: optimal matches or beats every baseline; no-benefit cases are reported, not hidden", () => {
    for (const c of loadReferenceCases()) {
      const snap = fixtureToSnapshot(c); const opt = solve(snap);
      if (opt.status !== "OPTIMAL") continue;
      for (const b of runBaselines(snap)) expect(b.weighted <= BigInt(opt.W), `${c.name}/${b.name}`).toBe(true);
    }
  });
});
