import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { C, F, S } from "./theme";
import type { Cue } from "./timeline";

export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

// Warm paper with a fine procedural grain (no stock gradient or texture file).
export const Paper: React.FC<{ children?: React.ReactNode; dark?: boolean }> = ({ children }) => (
  <AbsoluteFill style={{ background: C.paper }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.18, mixBlendMode: "multiply" }}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
    {children}
  </AbsoluteFill>
);

// A numbered figure: thin ink rules, a serif caption head, axis ticks along the bottom rule.
export const Figure: React.FC<{ fig?: string; title: string; local: number; children?: React.ReactNode; vertical?: boolean }> = ({ fig, title, local, children, vertical }) => {
  const { width, height } = useVideoConfig();
  const pad = vertical ? 64 : 96; const top = vertical ? 150 : 118; const bottom = vertical ? height - 330 : height - 150;
  const draw = ramp(local, 0, 24); const text = ramp(local, 6, 30);
  const ticks = Array.from({ length: vertical ? 9 : 17 }, (_, i) => i);
  return (
    <AbsoluteFill>
      {children}
      <div style={{ position: "absolute", left: pad, top: top - 74, opacity: text, transform: `translateY(${(1 - text) * 12}px)`, display: "flex", gap: 20, alignItems: "baseline", maxWidth: width - 2 * pad }}>
        {fig && <span style={{ whiteSpace: "nowrap", fontFamily: F.sans, fontWeight: 600, fontSize: S.fig, letterSpacing: "0.08em", textTransform: "uppercase", color: C.inkSoft }}>{fig}</span>}
        <span style={{ fontFamily: F.serif, fontSize: vertical ? 46 : 50, color: C.ink, lineHeight: 1.1 }}>{title}</span>
      </div>
      <div style={{ position: "absolute", left: pad, top, height: 2, width: (width - 2 * pad) * draw, background: C.rule }} />
      <div style={{ position: "absolute", left: pad, top: bottom, height: 2, width: (width - 2 * pad) * draw, background: C.rule }} />
      {ticks.map((i) => (<div key={i} style={{ position: "absolute", left: pad + (i * (width - 2 * pad)) / (ticks.length - 1), top: bottom, width: 2, height: i % 4 === 0 ? 16 : 9, background: C.rule, opacity: ramp(local, 10 + i, 18 + i) }} />))}
    </AbsoluteFill>
  );
};

// A margin annotation whose leader line draws on, then the note fades in.
export const Note: React.FC<{ x: number; y: number; local: number; at: number; children: React.ReactNode; w?: number; align?: "left" | "right"; color?: string; lineTo?: [number, number] }> = ({ x, y, local, at, children, w = 520, align = "left", color = C.ink, lineTo }) => {
  const p = ramp(local, at, at + 18); const t = ramp(local, at + 8, at + 26);
  return (
    <>
      {lineTo && (<svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%"><line x1={x} y1={y + 18} x2={x + (lineTo[0] - x) * p} y2={y + 18 + (lineTo[1] - y - 18) * p} stroke={color} strokeWidth={2} strokeDasharray="6 6" /><circle cx={lineTo[0]} cy={lineTo[1]} r={6 * p} fill={color} /></svg>)}
      <div style={{ position: "absolute", left: align === "left" ? x : x - w, top: y, width: w, textAlign: align, opacity: t, fontFamily: F.sans, fontSize: S.note, lineHeight: 1.3, color, borderLeft: align === "left" ? `3px solid ${color}` : undefined, borderRight: align === "right" ? `3px solid ${color}` : undefined, padding: "0 16px" }}>{children}</div>
    </>
  );
};

// Burned-in captions: always on, so the video works muted.
export const Captions: React.FC<{ cues: Cue[]; vertical?: boolean }> = ({ cues, vertical }) => {
  const frame = useCurrentFrame(); const { fps, width, height } = useVideoConfig(); const t = frame / fps;
  const cue = cues.find((c) => t >= c.start && t < c.end); if (!cue) return null;
  const o = Math.min(1, (t - cue.start) * 5, (cue.end - t) * 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? height - 300 : height - 128, display: "flex", justifyContent: "center", opacity: o, zIndex: 50 }}>
      <div style={{ maxWidth: width - (vertical ? 96 : 360), background: "rgba(22,19,15,0.88)", color: C.paper, fontFamily: F.sans, fontSize: vertical ? 40 : S.caption, lineHeight: 1.3, padding: vertical ? "16px 26px" : "12px 26px", textAlign: "center", borderRadius: 4 }}>{cue.text}</div>
    </div>
  );
};

// Real footage with a keyframed crop/zoom. Keyframes: [frame, cx, cy, zoom] in source pixels (1920×1080 source).
export type Key = [number, number, number, number];
export const Footage: React.FC<{ src: string; startFrom: number; keys: Key[]; local: number; playbackRate?: number; box?: { x: number; y: number; w: number; h: number }; label?: string; vertical?: boolean }> = ({ src, startFrom, keys, local, playbackRate = 1, box, label, vertical }) => {
  const { width, height } = useVideoConfig();
  const b = box ?? { x: 96, y: 150, w: width - 192, h: height - 330 };
  const kf = keys.map((k) => k[0]); const pick = (i: number) => interpolate(local, kf, keys.map((k) => k[i]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const cx = pick(1), cy = pick(2), z = pick(3);
  const scale = (b.w / 1920) * z; // source px → screen px
  const left = b.w / 2 - cx * scale, top = b.h / 2 - cy * scale;
  return (
    <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, overflow: "hidden", boxShadow: "0 18px 50px rgba(22,19,15,0.22)", outline: `2px solid ${C.ink}`, background: "#fff" }}>
      <div style={{ position: "absolute", left, top, width: 1920 * scale, height: 1080 * scale }}>
        <OffthreadVideo src={staticFile(`footage/${src}.mp4`)} startFrom={Math.round(startFrom * 30)} playbackRate={playbackRate} style={{ width: "100%", height: "100%" }} muted />
      </div>
      {label && <div style={{ position: "absolute", left: 0, top: 0, background: C.ink, color: C.paper, fontFamily: F.mono, fontSize: vertical ? 30 : 28, padding: "8px 16px" }}>{label}</div>}
    </div>
  );
};

export const Mono: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = S.label, color = C.ink }) => <span style={{ fontFamily: F.mono, fontSize: size, color }}>{children}</span>;

// Time warp: a scene is choreographed for `design` seconds and plays in `dur` seconds, so picture changes land on the narration.
const TimeK = createContext(1);
export const Warp: React.FC<{ design: number; dur: number; children: React.ReactNode }> = ({ design, dur, children }) => <TimeK.Provider value={design / dur}>{children}</TimeK.Provider>;
export const useK = () => useContext(TimeK);
export const useF = () => useCurrentFrame() * useContext(TimeK); // frame in design time
