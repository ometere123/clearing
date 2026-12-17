import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../lib/theme";
import { Figure, Footage, Note, ramp, Key } from "../lib/ui";

const FULL: Key[] = [[0, 960, 540, 1.0], [9000, 960, 540, 1.0]]; // footage is recorded at CSS zoom 2.0 and shown full-frame, so no line is cut
// Fig. 4: live /demo. Source seconds 7.0 to 20.0 of the recording (cap 20, then cap 10, then cap 40) play in the scene's own duration.
export const DemoScene: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const { fps, width, height } = useVideoConfig(); const t = f / fps;
  const box = { x: 96, y: 150, w: 1387, h: 780 }; const rate = 13.0 / dur;
  const open = ramp(f, 0, 24); const r = open * Math.hypot(width, height);
  return (
    <Figure fig="Fig. 4" title="Changing a limit recomputes the certified plan." local={f}>
      <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r}px at 790px 540px)` }}>
        <Footage src="demo" startFrom={7.0} playbackRate={rate} keys={FULL} local={f} box={box} label="LIVE · clearing-web.vercel.app/demo" />
      </div>
      {f < 24 && <div style={{ position: "absolute", left: 730, top: 480, width: 120, height: 120, borderRadius: 60, background: C.ink, opacity: 1 - open, color: C.paper, fontFamily: F.serif, fontStyle: "italic", fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>A</div>}
      <Note x={1840} y={170} local={f} at={Math.round(dur * 0.3 * fps)} w={330} align="right" color={C.bad}>cap 10: no plan meets every limit; the infeasibility witness is verified</Note>
      <Note x={1840} y={470} local={f} at={Math.round(dur * 0.78 * fps)} w={330} align="right">cap 40: all 240 clears, with 40 in cash</Note>
    </Figure>
  );
};
// Fig. 5: live /lab. Source seconds 10.0 to 10.0 + dur (tamper, verify, rejected), played at normal speed.
export const LabScene: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const box = { x: 96, y: 150, w: 1387, h: 780 };
  return (
    <Figure fig="Fig. 5" title="A tampered certificate is rejected." local={f}>
      <Footage src="lab" startFrom={10.0} playbackRate={1} keys={FULL} local={f} box={box} label="LIVE · clearing-web.vercel.app/lab" />
      <Note x={1840} y={500} local={f} at={Math.round(4.0 * fps)} w={330} align="right" color={C.bad}>+1 discharged → the "totals" check fails: the failure you want</Note>
    </Figure>
  );
};
