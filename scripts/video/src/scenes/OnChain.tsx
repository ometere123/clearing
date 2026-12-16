import React from "react";
import { Freeze, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, S } from "../lib/theme";
import { FLAGSHIP, short } from "../lib/data";
import { Figure, Footage, Note, ramp, Key } from "../lib/ui";

// Fig. 6: the receipt read back from Soroban, then the transaction on stellar.expert with its two 10 USDC transfers.
const PROOF_KEYS: Key[] = [[0, 960, 540, 1.0], [40, 620, 470, 1.9], [150, 620, 470, 1.9]]; // source 3.0 s + f/30
const EXPERT_KEYS: Key[] = [ // source 3.0 s + f*0.75/30 (played at 0.75×)
  [0, 960, 400, 1.2], [60, 700, 330, 1.9], [150, 700, 330, 1.9], [200, 700, 760, 1.6], [300, 820, 690, 2.0], [372, 820, 690, 2.0],
];
export const OnChainScene: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const f = useCurrentFrame(); const { width } = useVideoConfig();
  const box = vertical ? { x: 48, y: 230, w: width - 96, h: 1000 } : { x: 96, y: 150, w: 1340, h: 754 };
  const zm = (k: Key[], m: number): Key[] => k.map(([a, x, y, z]) => [a, x, y, z * m]);
  const pStart = vertical ? -10000 : 0; const eStart = vertical ? 0 : 150; const eLen = vertical ? 190 : 372;
  const V_KEYS: Key[] = [[0, 700, 400, 1.9], [40, 700, 330, 1.9], [90, 700, 330, 1.9], [150, 820, 690, 1.95], [300, 820, 690, 1.95]];
  return (
    <Figure fig="Fig. 6" title="One atomic Soroban transaction." local={f} vertical={vertical}>
      {!vertical && <Sequence from={pStart} durationInFrames={150}><Footage src="proof" startFrom={3.0} keys={PROOF_KEYS} local={f - pStart} box={box} label="LIVE · clearing-web.vercel.app/proof/aeccd6d9…d033" /></Sequence>}
      <Sequence from={eStart} durationInFrames={eLen}><Footage src="expert-flagship" startFrom={vertical ? 5.6 : 3.0} playbackRate={vertical ? 1 : 0.75} keys={vertical ? V_KEYS : EXPERT_KEYS} local={f - eStart} box={box} label={vertical ? "stellar.expert" : `stellar.expert · tx ${short(FLAGSHIP.tx)}`} vertical={vertical} /></Sequence>
      <Sequence from={eStart + eLen}><Freeze frame={eLen - 1}><Footage src="expert-flagship" startFrom={vertical ? 5.6 : 3.0} playbackRate={vertical ? 1 : 0.75} keys={vertical ? V_KEYS : EXPERT_KEYS} local={f - eStart} box={box} label={vertical ? "stellar.expert" : `stellar.expert · tx ${short(FLAGSHIP.tx)}`} vertical={vertical} /></Freeze></Sequence>
      {!vertical ? (<>
        <Note x={1840} y={360} local={f} at={50} w={330} align="right">receipt read back from Soroban: gross discharge <b style={{ fontFamily: F.mono }}>210</b>, cash <b style={{ fontFamily: F.mono }}>20</b>, ledger <span style={{ fontFamily: F.mono }}>{FLAGSHIP.ledger}</span></Note>
        <Note x={1840} y={560} local={f} at={eStart + 90} w={330} align="right">one <span style={{ fontFamily: F.mono }}>settle</span> call on contract <span style={{ fontFamily: F.mono }}>CBYTDWS4…BTSW</span></Note>
        <Note x={1840} y={720} local={f} at={eStart + 300} w={330} align="right" color={C.cash}>two transfers of 100000000 = <b>10 USDC</b> each (7 decimals), A to B and A to C</Note>
      </>) : (
        <Note x={64} y={1260} local={f} at={150} w={952} color={C.cash}>two transfers of 10 USDC (100000000 at 7 decimals), A to B and A to C</Note>
      )}
      <div style={{ position: "absolute", left: vertical ? 64 : 1480, right: vertical ? 64 : 80, top: vertical ? 1400 : 150, opacity: ramp(f, vertical ? 200 : 560, vertical ? 230 : 600), fontFamily: F.serif, fontStyle: "italic", fontSize: vertical ? 40 : 40, lineHeight: 1.2, color: C.ink, background: C.paper, padding: "4px 0", textAlign: vertical ? "left" : "right" }}>
        one atomic Soroban transaction, every affected party signs
      </div>
    </Figure>
  );
};
