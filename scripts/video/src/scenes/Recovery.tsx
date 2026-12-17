import React from "react";
import { Freeze, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, S } from "../lib/theme";
import { RECOVERY, short } from "../lib/data";
import { Figure, Footage, ramp, Key } from "../lib/ui";

// Fig. 7: a timeline figure of the refusal and the recovery (evidence/testnet/prod-final-edge-cases.json).
export const RecoveryScene: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const x0 = 140, x1 = 1780, y = 470;
  const ev = [
    { at: 0.8, x: 0.06, top: "plan built", bottom: "approvals collected while its window is open", col: C.ink },
    { at: 2.6, x: 0.30, top: `ledger ${RECOVERY.observedExpiredLedger}`, bottom: "plan shown EXPIRED", col: C.ink },
    { at: 4.2, x: 0.52, top: `prepare-auth → ${RECOVERY.prepareAuth}`, bottom: `HTTP ${RECOVERY.prepareAuthHttp}; execute → ${RECOVERY.execute} (${RECOVERY.executeHttp})`, col: C.bad },
    { at: 6.4, x: 0.74, top: "replacement plan", bottom: "verified and approved by all three", col: C.ink },
    { at: 8.4, x: 0.95, top: `ledger ${RECOVERY.replacementLedger}`, bottom: `settled · tx ${short(RECOVERY.replacementTx)}`, col: C.cash },
  ];
  const line = ramp(t, 0.2, 9.0);
  // full width (zoom 1) and a vertical slice of the Summary block, so no line is cut
  const keys: Key[] = [[0, 960, 550, 1.0], [270, 960, 550, 1.0]];
  return (
    <Figure fig="Fig. 7" title="Refusal and recovery." local={f}>
      <svg style={{ position: "absolute", inset: 0 }} width={1920} height={1080}>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * line} y2={y} stroke={C.ink} strokeWidth={3} />
        {Array.from({ length: 33 }, (_, i) => <line key={i} x1={x0 + (i * (x1 - x0)) / 32} y1={y} x2={x0 + (i * (x1 - x0)) / 32} y2={y + (i % 4 ? 10 : 18)} stroke={C.rule} strokeWidth={2} opacity={line > i / 32 ? 1 : 0} />)}
        <text x={x1} y={y + 52} textAnchor="end" style={{ fontFamily: F.sans, fontSize: S.small, fill: C.inkSoft }} opacity={line}>ledger time →</text>
        {ev.map((e, i) => { const o = ramp(t, e.at, e.at + 0.5); const cx = x0 + (x1 - x0) * e.x; return <circle key={i} cx={cx} cy={y} r={14 * o} fill={e.col} />; })}
      </svg>
      {ev.map((e, i) => {
        const o = ramp(t, e.at, e.at + 0.6); const cx = x0 + (x1 - x0) * e.x; const up = i % 2 === 0;
        return (
          <div key={i} style={{ position: "absolute", left: Math.min(Math.max(cx - 170, 96), 1824 - 340), top: up ? y - 170 : y + 40, width: 340, opacity: o, textAlign: "center" }}>
            <div style={{ fontFamily: F.mono, fontSize: 30, color: e.col, fontWeight: 600 }}>{e.top}</div>
            <div style={{ fontFamily: F.sans, fontSize: S.small, color: C.inkSoft, marginTop: 6 }}>{e.bottom}</div>
          </div>
        );
      })}
      <Sequence from={330} durationInFrames={70}><Footage src="expert-replacement" startFrom={4.0} playbackRate={0.7} keys={keys} local={f - 330} box={{ x: 410, y: 640, w: 1100, h: 286 }} label={`stellar.expert · ${short(RECOVERY.replacementTx)}`} /></Sequence>
      <Sequence from={400}><Freeze frame={69}><Footage src="expert-replacement" startFrom={4.0} playbackRate={0.7} keys={keys} local={69 + Math.max(0, f - 400)} box={{ x: 410, y: 640, w: 1100, h: 286 }} label={`stellar.expert · ${short(RECOVERY.replacementTx)}`} /></Freeze></Sequence>
    </Figure>
  );
};
