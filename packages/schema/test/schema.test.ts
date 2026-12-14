import { describe, it, expect } from "vitest";
import { parseAmount, SchemaError, transferPlan, transfersHash, snapshotHash, type Snapshot } from "../src/index";
import { randomSnapshot, Rng } from "@clearing/fixtures";

describe("amount parsing is canonical decimal only", () => {
  it("accepts canonical values", () => { expect(parseAmount("x", "0")).toBe(0n); expect(parseAmount("x", "123")).toBe(123n); });
  it.each(["", "01", "-1", "+1", "1.0", "1e3", " 1", "0x10", "٣"])("rejects %j", (s) => expect(() => parseAmount("x", s)).toThrow(SchemaError));
  it("rejects values at and above 2^120", () => {
    expect(() => parseAmount("x", (1n << 120n).toString())).toThrow(SchemaError);
    expect(parseAmount("x", ((1n << 120n) - 1n).toString())).toBe((1n << 120n) - 1n);
  });
  it("rejects non-strings", () => { for (const v of [1, null, undefined, 1n, {}]) expect(() => parseAmount("x", v as never)).toThrow(SchemaError); });
});

describe("transfer plan", () => {
  it("is deterministic, conserves value and pairs only payers with receivers (500 seeded nets)", () => {
    const r = new Rng(7);
    for (let k = 0; k < 500; k++) {
      const n = r.range(2, 8);
      const net = Array.from({ length: n }, () => BigInt(r.range(0, 40) - 20));
      const drift = net.reduce((a, b) => a + b, 0n); net[0]! -= drift; // force zero-sum
      const addrs = net.map((_, i) => `P${i}`);
      const t = transferPlan(addrs, net), t2 = transferPlan(addrs, net);
      expect(t).toEqual(t2);
      const got = new Map<string, bigint>();
      for (const x of t) { expect(BigInt(x.amount) > 0n).toBe(true); got.set(x.from, (got.get(x.from) ?? 0n) + BigInt(x.amount)); got.set(x.to, (got.get(x.to) ?? 0n) - BigInt(x.amount)); }
      net.forEach((v, i) => expect(got.get(addrs[i]!) ?? 0n).toBe(v));
    }
  });
  it("hash binds order and amounts", () => {
    const a = [{ from: "A", to: "B", amount: "1" }, { from: "A", to: "C", amount: "2" }];
    expect(transfersHash(a)).not.toBe(transfersHash([...a].reverse()));
    expect(transfersHash(a)).not.toBe(transfersHash([{ ...a[0]!, amount: "2" }, a[1]!]));
  });
});

describe("snapshot hash", () => {
  it("changes when any field changes and is stable for identical input", () => {
    const s = randomSnapshot(3, 5, 6, 9);
    expect(snapshotHash(s)).toBe(snapshotHash(JSON.parse(JSON.stringify(s))));
    const t: Snapshot = JSON.parse(JSON.stringify(s)); t.ledger = Number(t.ledger) + 1;
    expect(snapshotHash(t)).not.toBe(snapshotHash(s));
    const u: Snapshot = JSON.parse(JSON.stringify(s)); u.edges[0]!.amount = (BigInt(u.edges[0]!.amount) + 1n).toString();
    expect(snapshotHash(u)).not.toBe(snapshotHash(s));
  });
});

import { deadlineWeight, urgencyMultiplier, referenceDay, MAX_WEIGHT } from "../src/index";
describe("deadline-v1 weights", () => {
  const now = 1_800_000_000;
  it("tiers by distance to the due date; no due date means no change", () => {
    expect(urgencyMultiplier(0, now)).toBe(1);
    expect(urgencyMultiplier(now - 1, now)).toBe(4);
    expect(urgencyMultiplier(now, now)).toBe(4);
    expect(urgencyMultiplier(now + 86400 * 7, now)).toBe(3);
    expect(urgencyMultiplier(now + 86400 * 7 + 1, now)).toBe(2);
    expect(urgencyMultiplier(now + 86400 * 30, now)).toBe(2);
    expect(urgencyMultiplier(now + 86400 * 30 + 1, now)).toBe(1);
  });
  it("is capped at the schema maximum and never changes a zero priority", () => {
    expect(deadlineWeight(MAX_WEIGHT, now - 5, now)).toBe(MAX_WEIGHT);
    expect(deadlineWeight(0, now - 5, now)).toBe(0);
    expect(deadlineWeight(5, now - 5, now)).toBe(20);
  });
  it("reference day is the UTC day start, so same-day computations agree", () => {
    expect(referenceDay(1_800_000_123)).toBe(referenceDay(1_800_000_000 + 86_399 - (1_800_000_000 % 86400)));
    expect(referenceDay(1_800_000_000) % 86400).toBe(0);
  });
});
