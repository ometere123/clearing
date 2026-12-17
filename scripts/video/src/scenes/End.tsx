import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, S } from "../lib/theme";
import { FLAGSHIP, LINKS } from "../lib/data";
import { ramp } from "../lib/ui";

export const EndScene: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const pad = vertical ? 64 : 140; const o = (a: number) => ({ opacity: ramp(f, a, a + 20), transform: `translateY(${(1 - ramp(f, a, a + 20)) * 10}px)` });
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: pad, top: vertical ? 360 : 190, right: pad }}>
        <div style={{ ...o(0), fontFamily: F.serif, fontSize: vertical ? 130 : 150, color: C.ink, lineHeight: 1 }}>Clearing</div>
        <div style={{ ...o(10), height: 2, background: C.rule, margin: "34px 0" }} />
        <div style={{ ...o(18), fontFamily: F.serif, fontStyle: "italic", fontSize: vertical ? 44 : 48, color: C.ink }}>Discharge what each party's limits allow. Settle the rest atomically.</div>
        <div style={{ ...o(30), marginTop: 48, fontFamily: F.mono, fontSize: vertical ? 36 : 40, color: C.ink, lineHeight: 1.7 }}>
          {LINKS.site}<br />{LINKS.repo}
        </div>
        <div style={{ ...o(42), marginTop: 28, fontFamily: F.mono, fontSize: vertical ? 28 : 30, color: C.inkSoft, wordBreak: "break-all" }}>contract {FLAGSHIP.contract}</div>
      </div>
      <div style={{ ...o(54), position: "absolute", left: pad, bottom: vertical ? 340 : 190, fontFamily: F.sans, fontWeight: 600, fontSize: S.label, letterSpacing: "0.1em", textTransform: "uppercase", color: C.ink, border: `2px solid ${C.ink}`, padding: "10px 20px" }}>Live on Stellar Testnet</div>
      <div style={{ ...o(60), position: "absolute", left: pad, bottom: vertical ? 420 : 120, fontFamily: F.sans, fontSize: 28, color: C.inkSoft }}>Voice: ElevenLabs</div>
    </div>
  );
};
