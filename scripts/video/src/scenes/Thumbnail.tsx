import React from "react";
import { C, F } from "../lib/theme";
import { FLAGSHIP } from "../lib/data";
import { Paper } from "../lib/ui";
import { Graph3D, Cam } from "../lib/Graph3D";

export const Thumbnail: React.FC = () => {
  const cam: Cam = { radius: 7.6, height: 4.2, angle: 0.2, target: [-1.7, 0.1, 0.4], fov: 36 };
  return (
    <Paper>
      <Graph3D cam={cam} s={{ t: 3.1, arcs: 1, limits: 1, discharge: 1, cash: 1, openGlow: 1 }} />
      <div style={{ position: "absolute", left: 110, top: 110, width: 900 }}>
        <div style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 32, letterSpacing: "0.1em", color: C.inkSoft, textTransform: "uppercase" }}>Fig. 2</div>
        <div style={{ fontFamily: F.serif, fontSize: 130, color: C.ink, lineHeight: 1, marginTop: 12 }}>Clearing</div>
        <div style={{ fontFamily: F.serif, fontStyle: "italic", fontSize: 50, color: C.ink, marginTop: 24, lineHeight: 1.2 }}>240 owed. 210 discharged.<br /><span style={{ color: C.cash }}>20 in cash.</span> 30 open.</div>
        <div style={{ marginTop: 40, fontFamily: F.mono, fontSize: 34, color: C.ink }}>one atomic Soroban transaction</div>
      </div>
      <div style={{ position: "absolute", left: 110, bottom: 90, fontFamily: F.sans, fontWeight: 600, fontSize: 30, letterSpacing: "0.1em", textTransform: "uppercase", border: `2px solid ${C.ink}`, padding: "10px 20px", color: C.ink }}>Stellar Testnet · not audited</div>
    </Paper>
  );
};
