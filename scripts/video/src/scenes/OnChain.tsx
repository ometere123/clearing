import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../lib/theme";
import { FLAGSHIP, short } from "../lib/data";
import { Figure, Footage, Note, ramp, Key } from "../lib/ui";

// Fig. 6: stellar.expert, the flagship transaction (source seconds 3.7 to 12.3, played slowed to the scene length).
const FULL: Key[] = [[0, 960, 540, 1.0], [9000, 960, 540, 1.0]];
export const OnChainScene: React.FC<{ dur: number; vertical?: boolean }> = ({ dur, vertical }) => {
  const f = useCurrentFrame(); const { fps, width } = useVideoConfig();
  const box = vertical ? { x: 48, y: 300, w: width - 96, h: Math.round((width - 96) * 1080 / 1920) } : { x: 96, y: 150, w: 1387, h: 780 };
  const rate = Math.min(1, 8.6 / dur);
  const label = vertical ? "stellar.expert" : `stellar.expert · tx ${short(FLAGSHIP.tx)}`;
  return (
    <Figure fig="Fig. 6" title="One atomic Soroban transaction." local={f} vertical={vertical}>
      <Footage src="expert-flagship" startFrom={3.7} playbackRate={rate} keys={FULL} local={f} box={box} label={label} vertical={vertical} />
      {!vertical ? (<>
        <Note x={1840} y={300} local={f} at={Math.round(dur * 0.12 * fps)} w={330} align="right">one <span style={{ fontFamily: F.mono }}>settle</span> call on contract <span style={{ fontFamily: F.mono }}>CBYTDWS4…BTSW</span>: ledger <span style={{ fontFamily: F.mono }}>{FLAGSHIP.ledger}</span></Note>
        <Note x={1840} y={620} local={f} at={Math.round(dur * 0.5 * fps)} w={330} align="right" color={C.cash}>two transfers of 100000000 = <b>10 USDC</b> each (7 decimals), A to B and A to C</Note>
      </>) : (
        <Note x={64} y={900} local={f} at={Math.round(dur * 0.45 * fps)} w={952} color={C.cash}>two transfers of 10 USDC (100000000 at 7 decimals), A to B and A to C</Note>
      )}
      <div style={{ position: "absolute", left: vertical ? 64 : 1480, right: vertical ? 64 : 80, top: vertical ? 1060 : 150, opacity: ramp(f, Math.round(dur * 0.55 * fps), Math.round(dur * 0.55 * fps) + 25), fontFamily: F.serif, fontStyle: "italic", fontSize: 40, lineHeight: 1.2, color: C.ink, background: C.paper, padding: "4px 0", textAlign: vertical ? "left" : "right" }}>
        one atomic Soroban transaction, every affected party signs
      </div>
    </Figure>
  );
};
