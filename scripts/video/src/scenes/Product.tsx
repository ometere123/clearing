import React from "react";
import { Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../lib/theme";
import { Figure, Footage, Note, ramp, Key } from "../lib/ui";

// Fig. 4 and Fig. 5: real footage of the live site. A node of the figure match-cuts into A's row of the limits table.
const DEMO_KEYS: Key[] = [ // [frame, cx, cy, zoom] in source pixels; source time = 5.6 s + frame/30
  [0, 1280, 560, 1.25], [40, 1280, 560, 1.25], [62, 760, 560, 1.5], [140, 760, 560, 1.5], [165, 1400, 600, 1.35], [230, 1400, 600, 1.35],
  [255, 760, 560, 1.5], [300, 760, 560, 1.5], [325, 1280, 580, 1.3], [400, 1280, 580, 1.3], [420, 760, 560, 1.5], [470, 760, 560, 1.5], [495, 1280, 580, 1.3], [600, 1280, 580, 1.3],
];
const LAB_KEYS: Key[] = [ // source time = 3.6 s + frame/30
  [0, 960, 540, 1.0], [120, 960, 560, 1.05], [165, 900, 600, 1.4], [195, 900, 600, 1.4], [215, 960, 540, 1.05], [300, 900, 600, 1.4], [350, 760, 545, 1.55], [450, 760, 545, 1.55],
];
export const ProductScene: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const f = useCurrentFrame(); const { fps, width, height } = useVideoConfig();
  const lab = !vertical && f >= 600;
  const box = vertical ? { x: 48, y: 230, w: width - 96, h: 1100 } : { x: 96, y: 150, w: 1340, h: 754 };
  const zl = (k: Key[], m: number): Key[] => k.map(([a, x, y, z]) => [a, x, y, z * m]);
  // match cut: an ink disc (node A) opens into the footage, centred on A's spend-cap input
  const open = ramp(f, 0, 30); const r = open * Math.hypot(width, height);
  const vKeys: Key[] = DEMO_KEYS.map(([a, x, y, z]) => [a, x, y, z * 1.7]);
  return (
    <Figure fig={lab ? "Fig. 5" : "Fig. 4"} title={lab ? "A tampered certificate is rejected." : "Changing a limit recomputes the certified plan."} local={lab ? f - 600 : f} vertical={vertical}>
      <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r}px at ${vertical ? width / 2 : 760}px ${vertical ? 880 : 560}px)` }}>
        <Sequence durationInFrames={600}>
          <Footage src="demo" startFrom={5.6} keys={vertical ? vKeys : zl(DEMO_KEYS, 1.45)} local={f} box={box} label="LIVE · clearing-web.vercel.app/demo" vertical={vertical} />
        </Sequence>
        {!vertical && <Sequence from={600}><Footage src="lab" startFrom={3.6} keys={zl(LAB_KEYS, 1.4)} local={f - 600} box={box} label="LIVE · clearing-web.vercel.app/lab" /></Sequence>}
      </div>
      {f < 30 && <div style={{ position: "absolute", left: (vertical ? width / 2 : 760) - 60, top: (vertical ? 880 : 560) - 60, width: 120, height: 120, borderRadius: 60, background: C.ink, opacity: 1 - open, color: C.paper, fontFamily: F.serif, fontStyle: "italic", fontSize: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>A</div>}
      {!vertical && f < 600 && (<>
        <Note x={1840} y={170} local={f} at={95} w={330} align="right" color={C.bad}>cap 10: no plan meets every limit; the infeasibility witness is verified</Note>
        <Note x={1840} y={420} local={f} at={290} w={330} align="right">cap 40: all 240 clears, with 40 in cash</Note>
        <Note x={1840} y={600} local={f} at={480} w={330} align="right">cap 20: 210 discharged, 20 cash, 30 open</Note>
      </>)}
      {lab && <Note x={1840} y={500} local={f - 600} at={330} w={330} align="right" color={C.bad}>+1 discharged → the "totals" check fails: the failure that should happen</Note>}
    </Figure>
  );
};
