import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, S } from "../lib/theme";
import { BENCH } from "../lib/data";
import { Figure, ramp } from "../lib/ui";

// Fig. 8: benchmarks/RESULTS.md, row multilateral_net. Synthetic, seeded networks.
export const ResultScene: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const f = useCurrentFrame(); const { fps, width } = useVideoConfig(); const t = f / fps;
  const x0 = vertical ? 64 : 140; const w = vertical ? width - 128 : 1640; const y = vertical ? 620 : 420; const h = vertical ? 150 : 130;
  const g = ramp(t, 0.6, 2.6); const n = (v: number) => Math.round(v * g);
  const w1 = (BENCH.clearingBetter / BENCH.instances) * w; const w2 = (BENCH.tie / BENCH.instances) * w;
  const ticks = [0, 100, 200, 300, 400, 500, 600, 700, 718];
  return (
    <Figure fig="Fig. 8" title={vertical ? "Measured result." : "Measured result: per-party limits change the outcome."} local={f} vertical={vertical}>
      <div style={{ position: "absolute", left: x0, top: y - 100, width: vertical ? w : 1260, fontFamily: F.sans, fontSize: S.label, color: C.inkSoft }}>{BENCH.instances} synthetic networks with spend caps, reserves and receipt floors; plain multilateral netting held to the same limits</div>
      <div style={{ position: "absolute", left: x0, top: y, width: w1 * g, height: h, background: C.ink }} />
      <div style={{ position: "absolute", left: x0 + w1, top: y, width: w2 * ramp(t, 1.6, 3.4), height: h, background: C.cancelled }} />
      {ticks.map((v) => <div key={v} style={{ position: "absolute", left: x0 + (v / BENCH.instances) * w, top: y + h + 6, width: 2, height: 14, background: C.rule }} />)}
      {ticks.filter((v) => v !== 700).map((v) => <div key={`l${v}`} style={{ position: "absolute", left: x0 + (v / BENCH.instances) * w - 40, top: y + h + 24, width: 80, textAlign: "center", fontFamily: F.mono, fontSize: S.small, color: C.inkSoft, opacity: g }}>{v}</div>)}
      <div style={{ position: "absolute", left: x0, top: y + h + 90, display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 30 : 90 }}>
        <div><div style={{ fontFamily: F.mono, fontSize: 96, color: C.ink, fontWeight: 600 }}>{n(BENCH.clearingBetter)}</div><div style={{ fontFamily: F.sans, fontSize: S.label, color: C.inkSoft }}>plain netting reached a lower<br />priority-weighted discharge</div></div>
        <div style={{ opacity: ramp(t, 1.6, 2.4) }}><div style={{ fontFamily: F.mono, fontSize: 96, color: C.cancelled, fontWeight: 600 }}>{n(BENCH.tie)}</div><div style={{ fontFamily: F.sans, fontSize: S.label, color: C.inkSoft }}>tie: same outcome,<br />same cash</div></div>
        <div style={{ opacity: ramp(t, 3.2, 4.0) }}><div style={{ fontFamily: F.mono, fontSize: 96, color: C.ink, fontWeight: 600 }}>{BENCH.baselineBetter}</div><div style={{ fontFamily: F.sans, fontSize: S.label, color: C.inkSoft }}>plain netting ahead<br />(Clearing maximizes this objective)</div></div>
      </div>
      <div style={{ position: "absolute", right: vertical ? 64 : 96, top: vertical ? 380 : 230, border: `3px solid ${C.ink}`, padding: "6px 16px", fontFamily: F.sans, fontWeight: 700, fontSize: S.small, letterSpacing: "0.12em", color: C.ink, transform: "rotate(-3deg)", opacity: ramp(t, 0.2, 0.8) }}>SYNTHETIC BENCHMARK</div>
      <div style={{ position: "absolute", left: x0, top: vertical ? 1520 - 40 : 860, fontFamily: F.mono, fontSize: S.small, color: C.inkSoft, opacity: ramp(t, 4, 5) }}>source: benchmarks/RESULTS.md · seeded, reproducible · not customer data</div>
    </Figure>
  );
};
