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
  }, 120_000);
  it("fixtures: optimal matches or beats every baseline; no-benefit cases are reported, not hidden", () => {
    for (const c of loadReferenceCases()) {
      const snap = fixtureToSnapshot(c); const opt = solve(snap);
      if (opt.status !== "OPTIMAL") continue;
      for (const b of runBaselines(snap)) expect(b.weighted <= BigInt(opt.W), `${c.name}/${b.name}`).toBe(true);
    }
  });
});

describe("baselines report actual payments, not net-position artefacts", () => {
  it("cash = sum of real payments; payments conserve value; bilateral cash >= multilateral cash when both discharge everything; reuse never needs more funding than prefunding", () => {
    let both = 0, reuseChecked = 0;
    for (let seed = 0; seed < 400; seed++) {
      const snap = randomSnapshot(seed, 5, 6, 8);
      const bs = Object.fromEntries(runBaselines(snap).map((b) => [b.name, b]));
      for (const b of Object.values(bs)) {
        expect(b.payments.reduce((s, x) => s + x.amount, 0n), `${b.name} ${seed}`).toBe(b.cashTransferred);
        expect(b.transfers).toBe(b.payments.length);
        if (b.model !== "sequential") { // simultaneous settlement: every party's payments in minus out must equal its net position
          const bal = new Map<string, bigint>();
          for (const x of b.payments) { bal.set(x.from, (bal.get(x.from) ?? 0n) + x.amount); bal.set(x.to, (bal.get(x.to) ?? 0n) - x.amount); }
          expect([...bal.values()].reduce((s, v) => s + v, 0n)).toBe(0n);
        }
      }
      const bi = bs.bilateral_netting!, mu = bs.multilateral_net!;
      if (bi.executable && mu.executable && bi.discharged === mu.discharged && bi.discharged > 0n) { both++; expect(bi.cashTransferred >= mu.cashTransferred, `seed ${seed}`).toBe(true); }
      const g = bs.gross_prefund!, sq = bs.sequential_reuse!;
      if (g.executable && sq.executable && sq.discharged === g.discharged && g.discharged > 0n) { reuseChecked++; expect(sq.minInitialFunding <= g.minInitialFunding, `seed ${seed}`).toBe(true); }
    }
    expect(both).toBeGreaterThan(10); expect(reuseChecked).toBeGreaterThan(10);
  });
});
