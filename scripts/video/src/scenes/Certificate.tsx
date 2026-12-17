import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { C, F, S } from "../lib/theme";
import { FLAGSHIP } from "../lib/data";
import { Figure, Note, ramp } from "../lib/ui";

// Fig. 3. The plan collapses into a certificate (docs/spec/CERTIFICATE_FORMAT.md §4 and §6), then the stamp.
export const CertificateScene: React.FC = () => {
  const f = useCurrentFrame(); const { width, fps } = useVideoConfig(); const t = f / fps;
  const collapse = ramp(f, 0, 50); const doc = ramp(f, 30, 70);
  const line = (at: number) => ({ opacity: ramp(t, at, at + 0.6), transform: `translateY(${(1 - ramp(t, at, at + 0.6)) * 10}px)` });
  const stamp = ramp(t, 8.6, 9.2); const stampScale = interpolate(stamp, [0, 1], [1.6, 1]);
  const pts = [[0.5, 0.2], [0.85, 0.8], [0.15, 0.8]];
  return (
    <Figure fig="Fig. 3" title="The plan carries a checkable certificate." local={f}>
      {/* the graph of the plan shrinks into the document */}
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={width} height={1080}>
        <g transform={`translate(${interpolate(collapse, [0, 1], [960, 560])} ${interpolate(collapse, [0, 1], [560, 330])}) scale(${interpolate(collapse, [0, 1], [1, 0.12])})`} opacity={1 - doc}>
          {pts.map((p, i) => { const q = pts[(i + 1) % 3]; return <line key={i} x1={(p[0] - 0.5) * 900} y1={(p[1] - 0.5) * 700} x2={(q[0] - 0.5) * 900} y2={(q[1] - 0.5) * 700} stroke={C.open} strokeWidth={8} />; })}
          {pts.map((p, i) => <circle key={i} cx={(p[0] - 0.5) * 900} cy={(p[1] - 0.5) * 700} r={40} fill={C.ink} />)}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 330, top: 175, width: 1180, height: 740, background: "#FBF8F1", boxShadow: "0 24px 60px rgba(22,19,15,0.18)", outline: `2px solid ${C.ink}`, opacity: doc, transform: `scale(${0.96 + 0.04 * doc})`, padding: "34px 52px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: `2px solid ${C.rule}`, paddingBottom: 12 }}>
          <span style={{ fontFamily: F.serif, fontSize: 44, color: C.ink }}>Optimality certificate</span>
          <span style={{ fontFamily: F.mono, fontSize: 28, color: C.inkSoft }}>CIRCULATION_OPTIMAL · v1</span>
        </div>
        <div style={{ ...line(1.2), marginTop: 20, fontFamily: F.mono, fontSize: 28, color: C.inkSoft, lineHeight: 1.6 }}>
          snapshot  {FLAGSHIP.snapshotHash.slice(0, 32)}…<br />certificate  {FLAGSHIP.certHash.slice(0, 32)}…
        </div>
        <div style={{ ...line(2.6), marginTop: 22, fontFamily: F.sans, fontSize: 30, color: C.ink }}>Objective, in lexicographic order:</div>
        <div style={{ ...line(3.0), marginTop: 6, fontFamily: F.serif, fontStyle: "italic", fontSize: 35, color: C.ink }}>
          max W = Σ<sub>e</sub> w<sub>e</sub>x<sub>e</sub>, then max D = Σ<sub>e</sub> x<sub>e</sub>, then min t = Σ<sub>i</sub> max(p<sub>i</sub>, 0)
        </div>
        <div style={{ ...line(4.6), marginTop: 22, fontFamily: F.sans, fontSize: 30, color: C.ink }}>Each arc u→v with cost c, flow f, bounds [l, h] and potentials π must satisfy:</div>
        <div style={{ ...line(5.0), marginTop: 6, fontFamily: F.serif, fontStyle: "italic", fontSize: 36, color: C.ink, lineHeight: 1.45 }}>
          f &lt; h ⇒ c + π(u) − π(v) ≥ 0 &nbsp;&nbsp;&nbsp; f &gt; l ⇒ −c + π(v) − π(u) ≥ 0
        </div>
        <div style={{ ...line(6.6), marginTop: 22, fontFamily: F.mono, fontSize: 32, color: C.ink }}>
          D = <span style={{ color: C.cancelled }}>{FLAGSHIP.discharged}</span> &nbsp;·&nbsp; t = <span style={{ color: C.cash }}>{FLAGSHIP.cash}</span> &nbsp;·&nbsp; flows, potentials, branch ✓
        </div>
      </div>
      <div style={{ position: "absolute", left: 1530, top: 560, width: 300, textAlign: "center", lineHeight: 1.15, transform: `rotate(-4deg) scale(${stampScale})`, opacity: stamp, border: `5px solid ${C.ok}`, color: C.ok, fontFamily: F.sans, fontWeight: 700, fontSize: 28, letterSpacing: "0.06em", padding: "12px 26px", textTransform: "uppercase", background: "rgba(251,248,241,0.9)" }}>Independently verified</div>
      <Note x={1555} y={230} local={f} at={Math.round(7 * fps)} w={270}>checker written separately, in TypeScript; it shares no code with the Rust solver</Note>
      <Note x={60} y={760} local={f} at={Math.round(14 * fps)} w={250} color={C.bad}>any failed condition → rejected (Fig. 5)</Note>
    </Figure>
  );
};
