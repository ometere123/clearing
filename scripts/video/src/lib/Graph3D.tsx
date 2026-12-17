import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useVideoConfig } from "remotion";
import { C } from "./theme";
import { FLAGSHIP } from "./data";

export type NodeId = "A" | "B" | "C";
export const POS: Record<NodeId, THREE.Vector3> = { A: new THREE.Vector3(0, 0.35, -1.55), B: new THREE.Vector3(1.85, 0.35, 1.05), C: new THREE.Vector3(-1.85, 0.35, 1.05) };
const curve = (a: NodeId, b: NodeId, lift: number, side = 0) => {
  const p0 = POS[a], p2 = POS[b]; const mid = p0.clone().add(p2).multiplyScalar(0.5);
  const out = mid.clone().setY(0).normalize().multiplyScalar(side); // push the arc outward/inward
  return new THREE.QuadraticBezierCurve3(p0, mid.clone().add(out).setY(0.35 + lift), p2);
};

// The same curves the canvas draws, so HTML labels can sit exactly on an arc.
export const obligationCurve = (a: NodeId, b: NodeId) => curve(a, b, 0.9, 0.35);
export type Cam = { radius: number; height: number; angle: number; target: [number, number, number]; fov: number };
export const camPosition = (c: Cam) => new THREE.Vector3(Math.sin(c.angle) * c.radius, c.height, Math.cos(c.angle) * c.radius);
// Project a world point to screen pixels with the same camera the canvas uses (for HTML labels).
export const project = (p: THREE.Vector3, c: Cam, w: number, h: number, ox = 0, oy = 0) => {
  const cam = new THREE.PerspectiveCamera(c.fov, w / h, 0.1, 100); cam.position.copy(camPosition(c)); cam.lookAt(...c.target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = p.clone().project(cam); return { x: ox + (v.x + 1) / 2 * w, y: oy + (1 - v.y) / 2 * h };
};

const Rig: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera } = useThree();
  const p = camPosition(cam); camera.position.copy(p); (camera as THREE.PerspectiveCamera).fov = cam.fov; camera.lookAt(...cam.target); (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

const Particle: React.FC<{ pos: THREE.Vector3; color: string; size: number; opacity: number; emissive?: number }> = ({ pos, color, size, opacity, emissive = 0 }) => (
  <mesh position={pos} castShadow><sphereGeometry args={[size, 14, 14]} /><meshStandardMaterial color={color} transparent opacity={opacity} emissive={color} emissiveIntensity={emissive} roughness={0.55} /></mesh>
);

export type GraphState = {
  t: number; // seconds, drives particle motion
  discharge: number; // 0..1 progress of set-off
  cash: number; // 0..1 appearance of cash arcs
  limits: number; // 0..1 appearance of the valve and threshold rings
  openGlow: number; // 0..1 glow of the obligations that stay open
  arcs: number; // 0..1 arcs drawing on
};

export type Box = { x: number; y: number; w: number; h: number };
// The 3D figure renders inside a fixed box so it can never sit on or under the text columns around it.
export const Graph3D: React.FC<{ cam: Cam; s: GraphState; fog?: [number, number]; box?: Box }> = ({ cam, s, fog = [6, 15], box }) => {
  const cfg = useVideoConfig(); const b = box ?? { x: 0, y: 0, w: cfg.width, h: cfg.height }; const width = b.w, height = b.h;
  const obl = useMemo(() => FLAGSHIP.obligations.map((o) => ({ ...o, curve: curve(o.from as NodeId, o.to as NodeId, 0.9, 0.35) })), []);
  const cashArcs = useMemo(() => FLAGSHIP.cashArcs.map((o) => ({ ...o, curve: curve(o.from as NodeId, o.to as NodeId, 0.35, o.to === "B" ? -0.25 : -0.25) })), []);
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{ fov: cam.fov, near: 0.1, far: 100 }} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h }}>
      <Rig cam={cam} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 7, 4]} intensity={1.3} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-radius={8} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
      <fog attach="fog" args={[C.paper, fog[0], fog[1]]} />
      {/* the plane the companies sit on: soft shadow catcher plus thin ink graticule */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 20]} /><shadowMaterial opacity={0.16} /></mesh>
      <gridHelper args={[8, 16, "#b9b0a0", "#d8d0c1"]} position={[0, 0.002, 0]} />
      {(["A", "B", "C"] as NodeId[]).map((n) => (
        <group key={n} position={POS[n]}>
          <mesh castShadow><sphereGeometry args={[0.26, 40, 40]} /><meshStandardMaterial color={C.ink} roughness={0.4} /></mesh>
          {/* receipt floor: a threshold ring on the plane under B and C */}
          {n !== "A" && s.limits > 0 && (<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.33, 0]}><ringGeometry args={[0.52, 0.56 + 0.0 * s.limits, 64, 1, 0, Math.PI * 2 * s.limits]} /><meshBasicMaterial color={C.ink} transparent opacity={0.85} side={THREE.DoubleSide} /></mesh>)}
          {/* spend cap: a valve ring around A's outflow */}
          {n === "A" && s.limits > 0 && (<mesh rotation={[0, Math.PI / 2, 0]} scale={s.limits}><torusGeometry args={[0.42, 0.035, 16, 64]} /><meshStandardMaterial color={C.ink} roughness={0.3} /></mesh>)}
        </group>
      ))}
      {obl.map((o, k) => {
        const pts = o.curve.getPoints(64);
        const geo = new THREE.TubeGeometry(o.curve, 64, 0.012, 8, false);
        const n = Math.round(o.amount / 5); const nDis = Math.round((o.discharged / o.amount) * n);
        return (
          <group key={k}>
            <mesh geometry={geo}><meshBasicMaterial color={C.ink} transparent opacity={0.35 * s.arcs} /></mesh>
            {Array.from({ length: n }, (_, i) => {
              const u = ((i / n) + s.t * 0.08) % 1; if (u > s.arcs) return null;
              const isDis = i < nDis; const fade = isDis ? s.discharge : 0;
              const color = isDis && s.discharge > 0.05 ? C.cancelled : C.open;
              const opacity = (1 - 0.85 * fade) * s.arcs; const size = 0.045 * (1 - 0.5 * fade) * (isDis ? 1 : 1 + 0.25 * s.openGlow);
              return <Particle key={i} pos={o.curve.getPoint(u)} color={color} size={size} opacity={opacity} emissive={isDis ? 0 : 0.9 * s.openGlow} />;
            })}
            {pts.length > 0 && null}
          </group>
        );
      })}
      {cashArcs.map((o, k) => {
        if (s.cash <= 0) return null;
        const geo = new THREE.TubeGeometry(o.curve, 64, 0.016, 8, false);
        const n = Math.round(o.amount / 2.5);
        return (
          <group key={`c${k}`}>
            <mesh geometry={geo}><meshBasicMaterial color={C.cash} transparent opacity={0.65 * s.cash} /></mesh>
            {Array.from({ length: n }, (_, i) => { const u = ((i / n) + s.t * 0.22) % 1; if (u > s.cash) return null; return <Particle key={i} pos={o.curve.getPoint(u)} color={C.cash} size={0.055} opacity={1} emissive={0.4} />; })}
          </group>
        );
      })}
    </ThreeCanvas>
  );
};
