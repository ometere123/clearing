import React from "react";
import { Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../lib/theme";
import { Figure, Footage, Note, ramp, Key } from "../lib/ui";

// Fig. 4 and Fig. 5: real footage of the live site. A node of the figure match-cuts into A's row of the limits table.
// Recorded at CSS zoom 2.0 (the page reflows to the frame) and shown full-frame, so no line is cut by the crop.
const DEMO_KEYS: Key[] = [[0, 960, 540, 1.0], [600, 960, 540, 1.0]]; // source time = 6.0 s + frame/30
// Lab footage is recorded at CSS zoom 2.0 so the page reflows to the frame; it is shown full-frame so no line is cut.
const LAB_KEYS: Key[] = [[0, 960, 540, 1.0], [450, 960, 540, 1.0]]; // source time = 4.0 s + frame/30
export const ProductScene: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const f = useCurrentFrame(); const { fps, width, height } = useVideoConfig();
  const lab = !vertical && f >= 600;
  const box = vertical ? { x: 48, y: 300, w: width - 96, h: Math.round((width - 96) * 1080 / 1920) } : { x: 96, y: 150, w: 1387, h: 780 };
  const zl = (k: Key[], m: number): Key[] => k.map(([a, x, y, z]) => [a, x, y, z * m]);
  // match cut: an ink disc (node A) opens into the footage, centred on A's spend-cap input
  const open = ramp(f, 0, 30); const r = open * Math.hypot(width, height);
  const vKeys: Key[] = DEMO_KEYS;
  return (
    <Figure fig={lab ? "Fig. 5" : "Fig. 4"} title={lab ? "A tampered certificate is rejected." : "Changing a limit recomputes the certified plan."} local={lab ? f - 600 : f} vertical={vertical}>
      <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r}px at ${vertical ? width / 2 : 790}px ${vertical ? 576 : 540}px)` }}>
        <Sequence durationInFrames={600}>
          <Footage src="demo" startFrom={6.0} keys={vertical ? vKeys : DEMO_KEYS} local={f} box={box} label="LIVE · clearing-web.vercel.app/demo" vertical={vertical} />
        </Sequence>
        {!vertical && <Sequence from={600}><Footage src="lab" startFrom={4.0} keys={LAB_KEYS} local={f - 600} box={{ x: 96, y: 150, w: 1387, h: 780 }} label="LIVE · clearing-web.vercel.app/lab" /></Sequence>}
      </div>
      {f < 30 && <div style={{ position: "absolute", left: (vertical ? width / 2 : 790) - 60, top: (vertical ? 576 : 540) - 60, width: 120, height: 120, borderRadius: 60, background: C.ink, opacity: 1 - open, color: C.paper, fontFamily: F.serif, fontStyle: "italic", fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>A</div>}
      {!vertical && f < 600 && (<>
        <Note x={1840} y={170} local={f} at={135} w={330} align="right" color={C.bad}>cap 10: no plan meets every limit; the infeasibility witness is verified</Note>
        <Note x={1840} y={420} local={f} at={330} w={330} align="right">cap 40: all 240 clears, with 40 in cash</Note>
        <Note x={1840} y={600} local={f} at={520} w={330} align="right">cap 20: 210 discharged, 20 cash, 30 open</Note>
      </>)}
      {lab && <Note x={1840} y={500} local={f - 600} at={330} w={330} align="right" color={C.bad}>+1 discharged → the "totals" check fails: the failure that should happen</Note>}
    </Figure>
  );
};
