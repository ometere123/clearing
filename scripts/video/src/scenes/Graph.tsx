import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, S } from "../lib/theme";
import { FLAGSHIP } from "../lib/data";
import { Cam, Graph3D, POS, project, NodeId, obligationCurve } from "../lib/Graph3D";
import { Figure, Note, ramp } from "../lib/ui";
import * as THREE from "three";

// Fig. 1 (cold open) and Fig. 2 (the constraint problem) share one continuous 3D figure.
export const GraphScene: React.FC<{ mode: "cold" | "constraints"; vertical?: boolean; offset: number }> = ({ mode, vertical, offset }) => {
  const local = useCurrentFrame(); const { fps, width, height } = useVideoConfig();
  const T = (offset + local) / fps; // continuous time across both figures
  const L = local / fps;
  const cold = mode === "cold";
  const dur = cold ? (vertical ? 8 : 12) : (vertical ? 15 : 23);
  const k = vertical ? dur / 23 : 1; // compress the constraint choreography in the vertical cut
  const s = {
    t: T,
    arcs: cold ? ramp(local, 6, 75) : 1,
    limits: cold ? 0 : ramp(local, 10, 60),
    discharge: cold ? 0 : ramp(L, 11.6 * k, 16.5 * k),
    cash: cold ? 0 : ramp(L, 16.2 * k, 18.2 * k),
    openGlow: cold ? 0 : ramp(L, 18 * k, 20 * k),
  };
  // Motivated camera: a slow orbit; in Fig. 2 the camera dollies in as the limits appear.
  const cam: Cam = {
    radius: (vertical ? 10.8 : 7.8) - (cold ? 0 : ramp(L, 0, 4) * (vertical ? 1.2 : 1.0)),
    height: vertical ? 7.2 : 3.7,
    angle: -0.18 + T * 0.018,
    target: [0, vertical ? -0.6 : 0.2, vertical ? 0.1 : -0.05],
    fov: vertical ? 46 : 36,
  };
  const P = (n: NodeId) => project(POS[n], cam, width, height);
  const centre = project(new THREE.Vector3(0, 0.6, 0), cam, width, height);
  const mid = (a: NodeId, b: NodeId) => { const p = project(obligationCurve(a, b).getPoint(0.5).add(new THREE.Vector3(0, 0.22, 0)), cam, width, height); const dx = p.x - centre.x, dy = p.y - centre.y, d = Math.hypot(dx, dy) || 1; return { x: p.x + (dx / d) * 70, y: p.y + (dy / d) * 50 }; };
  const labelOp = cold ? ramp(local, 40, 70) : 1;
  const nodeLabel = (n: NodeId) => { const p = P(n); return <div key={n} style={{ position: "absolute", left: p.x - 22, top: p.y - 140, width: 44, textAlign: "center", fontFamily: F.serif, fontStyle: "italic", fontSize: 50, color: C.ink, opacity: labelOp }}>{n}</div>; };
  const amt = (a: NodeId, b: NodeId, v: number, disc: number) => {
    const p = mid(a, b); const d = s.discharge;
    return (
      <div key={a + b} style={{ position: "absolute", left: p.x - 120, top: p.y - 30, width: 240, textAlign: "center", opacity: labelOp }}>
        <span style={{ fontFamily: F.mono, fontSize: 34, color: C.ink, background: "rgba(243,238,227,0.85)", padding: "2px 10px" }}>
          {d < 0.5 ? `${a}→${b} ${v}` : <>{`${a}→${b} `}<span style={{ color: C.cancelled }}>{disc}</span>{v - disc > 0 ? <span style={{ color: C.open }}>{` +${v - disc} open`}</span> : null}</>}
        </span>
      </div>
    );
  };
  const counter = (
    <div style={{ position: "absolute", right: vertical ? 64 : 100, top: vertical ? 1180 : 250, width: vertical ? 952 : 420, display: "grid", gridTemplateColumns: vertical ? "1fr 1fr" : "1fr", gap: vertical ? "10px 24px" : 14, opacity: cold ? 0 : ramp(L, 11.4 * k, 12.2 * k) }}>
      {[
        ["owed", FLAGSHIP.owed, C.ink, 11.4],
        ["discharged by set-off", FLAGSHIP.discharged, C.cancelled, 14.0],
        ["cash that moves", FLAGSHIP.cash, C.cash, 16.6],
        ["stays open", FLAGSHIP.open, C.open, 18.6],
      ].map(([label, v, col, at]) => (
        <div key={label as string} style={{ opacity: ramp(L, (at as number) * k, ((at as number) + 0.8) * k), borderTop: `2px solid ${C.rule}`, paddingTop: 6, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: F.sans, fontSize: S.label, color: C.inkSoft }}>{label as string}</span>
          <span style={{ fontFamily: F.mono, fontSize: 64, color: col as string, fontWeight: 600 }}>{Math.round((v as number) * ramp(L, (at as number) * k, ((at as number) + 1.2) * k))}</span>
        </div>
      ))}
      <div style={{ gridColumn: vertical ? "1 / span 2" : undefined, fontFamily: F.mono, fontSize: 32, color: C.ink, opacity: ramp(L, 19.5 * k, 20.5 * k) }}>240 = 210 + 30</div>
    </div>
  );
  const a = P("A"), b = P("B"), c = P("C");
  return (
    <Figure fig={cold ? "Fig. 1" : "Fig. 2"} title={cold ? "Companies owe each other in circles." : "Each party's limits decide what can clear."} local={local} vertical={vertical}>
      <Graph3D cam={cam} s={s} fog={vertical ? [10, 28] : [6, 15]} />
      {(["A", "B", "C"] as NodeId[]).map(nodeLabel)}
      {FLAGSHIP.obligations.map((o) => amt(o.from as NodeId, o.to as NodeId, o.amount, o.discharged))}
      {cold && <Note x={vertical ? 64 : 110} y={vertical ? 1260 : 300} local={local} at={150} w={vertical ? 900 : 470}>Σ owed = <b style={{ fontFamily: F.mono }}>240</b>. Every company is both debtor and creditor, and each waits for the others to pay first.</Note>}
      {!cold && (<>
        <Note x={vertical ? 64 : 110} y={vertical ? 230 : 250} local={local} at={30} w={vertical ? 470 : 400} lineTo={[a.x - 30, a.y]}>spend cap: A pays out at most <b style={{ fontFamily: F.mono }}>20</b></Note>
        <Note x={vertical ? 64 : 110} y={vertical ? 1020 : 620} local={local} at={60} w={vertical ? 470 : 380} lineTo={[c.x - 30, c.y + 30]}>receipt floor: C takes part only if it receives at least <b style={{ fontFamily: F.mono }}>10</b></Note>
        {!vertical && <Note x={width - 100} y={790} local={local} at={70} w={420} align="right" lineTo={[b.x + 40, b.y + 30]}>receipt floor for B: at least <b style={{ fontFamily: F.mono }}>10</b></Note>}
        <Note x={vertical ? 64 : 110} y={vertical ? 1460 : 760} local={local} at={Math.round(18.3 * k * fps)} w={vertical ? 952 : 640} color={C.ink}>Plain netting cannot respect these limits: clearing all 240 would need A to pay <b style={{ fontFamily: F.mono }}>40</b>. Clearing finds the most that can be discharged.</Note>
      </>)}
      {counter}
      {!cold && <div style={{ position: "absolute", left: vertical ? 64 : undefined, right: vertical ? undefined : 100, top: vertical ? 1120 : 140, fontFamily: F.sans, fontSize: S.small, color: C.inkSoft, opacity: ramp(L, 16 * k, 17 * k), display: "flex", gap: 28 }}>
        <span><span style={{ color: C.cash }}>●</span> cash that moves</span><span><span style={{ color: C.cancelled }}>●</span> discharged by set-off</span><span><span style={{ color: C.open }}>●</span> stays open</span>
      </div>}
    </Figure>
  );
};
