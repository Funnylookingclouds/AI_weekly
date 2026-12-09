/** AI Bounce in the stickman world: Bouncy (the logo ball) and Wattson (grumpy battery) as 3D toon characters
 * with live canvas faces + noodle limbs – same construction as Pucky from the Pagesand stickman specials. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Ink, INK, useCanvasTex } from "../pagesand/car3d/kit3d";
import { Seg, Ball } from "../pagesand/sticky/Pucky";

export type FaceMood = "talk" | "happy" | "laugh" | "wow" | "wink" | "grumpy" | "smug" | "angry";
export type CharPose = { talk?: number; mood?: FaceMood; look?: number; blink?: boolean; armL?: number; armR?: number; mic?: boolean; legs?: boolean; walk?: number; charge?: number };
const S = 512;

const useFace = (draw: (c: CanvasRenderingContext2D) => void) => {
  const { cv, tex } = useMemo(() => { const cv = document.createElement("canvas"); cv.width = cv.height = S; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return { cv, tex }; }, []);
  useLayoutEffect(() => { const c = cv.getContext("2d")!; c.clearRect(0, 0, S, S); draw(c); tex.needsUpdate = true; });
  return tex;
};

const eyes = (c: CanvasRenderingContext2D, p: CharPose, cx: number, ey: number, gap: number, white = "#ffffff") => {
  const m = p.mood ?? "talk"; const lk = (p.look ?? 0) * 12;
  [[-gap, 1], [gap, -1]].forEach(([dx, side]) => {
    const x = cx + dx;
    if (p.blink || m === "happy" || m === "laugh" || (m === "wink" && side < 0)) { c.strokeStyle = INK; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.arc(x, ey + 12, 28, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
    const big = m === "wow" ? 1.2 : 1;
    c.fillStyle = white; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(x, ey, 36 * big, 42 * big, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(x + lk, ey + 6, 17, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x + lk - 6, ey - 1, 5, 0, Math.PI * 2); c.fill();
    if (m === "grumpy" || m === "angry" || m === "smug") { c.fillStyle = p.mood === "smug" ? "rgba(0,0,0,0)" : "rgba(0,0,0,0)"; c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.moveTo(x - 42 * side, ey - (m === "angry" ? 70 : 52)); c.lineTo(x + 34 * side, ey - (m === "angry" ? 44 : 50)); c.stroke();
      if (m !== "angry") { c.fillStyle = "#5c8f3a"; c.beginPath(); c.rect(x - 40, ey - 46, 80, 30); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 38, ey - 16); c.lineTo(x + 38, ey - 16); c.stroke(); } }
  });
};
const mouth = (c: CanvasRenderingContext2D, p: CharPose, mx: number, my: number, w = 70) => {
  const m = p.mood ?? "talk", t = p.talk ?? 0;
  c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = "round";
  if (t > 0.08 || m === "wow" || m === "laugh") {
    const o = m === "wow" ? Math.max(0.8, t) : m === "laugh" ? Math.max(0.9, t) : t;
    c.fillStyle = "#6e1620"; c.beginPath();
    if (m === "laugh") { c.moveTo(mx - w, my - 10); c.quadraticCurveTo(mx, my + 110 * o, mx + w, my - 10); c.closePath(); } else c.ellipse(mx, my, w * 0.7 + o * 10, 10 + o * 42, 0, 0, Math.PI * 2);
    c.fill(); c.stroke(); c.fillStyle = "#ef6f7c"; c.beginPath(); c.ellipse(mx, my + (m === "laugh" ? 50 : 8 + o * 24), 26, 8 + o * 8, 0, 0, Math.PI); c.fill();
  } else if (m === "grumpy" || m === "angry") { c.beginPath(); c.moveTo(mx - w * 0.6, my + 14); c.quadraticCurveTo(mx, my - 18, mx + w * 0.6, my + 14); c.stroke(); }
  else if (m === "smug") { c.beginPath(); c.moveTo(mx - w * 0.6, my + 4); c.quadraticCurveTo(mx + 10, my + 22, mx + w * 0.7, my - 18); c.stroke(); }
  else { c.fillStyle = "#6e1620"; c.beginPath(); c.moveTo(mx - w, my - 14); c.quadraticCurveTo(mx, my + 64, mx + w, my - 14); c.quadraticCurveTo(mx, my + 8, mx - w, my - 14); c.fill(); c.stroke(); }
};
type V3 = [number, number, number];
const arm = (side: number, a: number, R: number, y0 = 0): [[number, number], [number, number], [number, number]] => {
  const s0: [number, number] = [side * (R - 0.02), y0]; const ang = -Math.PI / 2 + a * (Math.PI / 2);
  const e: [number, number] = [s0[0] + side * Math.cos(ang) * 0.2, s0[1] + Math.sin(ang) * 0.2 + 0.03];
  const h: [number, number] = [e[0] + side * Math.cos(ang + 0.5) * 0.17, e[1] + Math.sin(ang + 0.5) * 0.17];
  return [s0, e, h];
};
const Mic: React.FC<{ p: [number, number]; z: number }> = ({ p, z }) => <group position={[p[0], p[1] + 0.04, z + 0.04]} rotation={[0, 0, 0.5]}>
  <Ink geo={<cylinderGeometry args={[0.02, 0.014, 0.18, 8]} />} color="#2a2a30" pos={[0, -0.06, 0]} line={1.15} />
  <Ink geo={<sphereGeometry args={[0.045, 12, 10]} />} color="#b9bec6" pos={[0, 0.05, 0]} line={1.15} /></group>;

/** Bouncy – the AI Bounce ball: gradient sphere (cyan→purple→pink), glowing, face plane, noodle limbs. origin = feet. */
export const Bouncy3D: React.FC<{ pose: CharPose; pos: V3; f: number; scale?: number; squash?: number; yaw?: number }> = ({ pose, pos, f, scale = 1, squash = 0, yaw = 0 }) => {
  const skin = useCanvasTex(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#28d7f0"); g.addColorStop(0.35, "#7a5cff"); g.addColorStop(0.65, "#ff4fb3"); g.addColorStop(1, "#28d7f0"); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = c.createLinearGradient(0, 0, 0, h); r.addColorStop(0, "rgba(255,255,255,0.35)"); r.addColorStop(0.5, "rgba(255,255,255,0)"); r.addColorStop(1, "rgba(0,0,40,0.25)"); c.fillStyle = r; c.fillRect(0, 0, w, h); });
  useMemo(() => { skin.wrapS = THREE.RepeatWrapping; skin.offset.x = 0.62; }, [skin]);
  const face = useFace((c) => { c.save(); c.translate(S / 2, S / 2); c.scale(1.35, 1.35); c.translate(-S / 2, -S / 2); eyes(c, pose, S / 2, 205, 78); mouth(c, pose, S / 2, 325, 70); c.restore(); if (pose.mood === "laugh") { c.fillStyle = "#7fd8ff"; [[S / 2 - 120, 250], [S / 2 + 120, 250]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + 30, x, y + 40); c.quadraticCurveTo(x - 14, y + 30, x, y); c.fill(); }); } });
  const R = 0.42, legs = pose.legs ?? true, lift = legs ? 0.46 + R : R;
  const wk = pose.walk, st = wk !== undefined ? Math.sin(wk) * 0.09 : 0;
  const [l0, l1, l2] = arm(-1, pose.armL ?? 0.5, R), [r0, r1, r2] = arm(1, pose.armR ?? 0.5, R);
  return <group position={pos} scale={scale} rotation={[0, yaw, 0]}>
    <group position={[0, lift, 0]} scale={[1 + squash * 0.15, 1 - squash * 0.15, 1 + squash * 0.15]}>
      <mesh castShadow><sphereGeometry args={[R, 40, 28]} /><meshToonMaterial map={skin} /></mesh>
      <mesh scale={1.045}><sphereGeometry args={[R, 32, 20]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      <mesh position={[0, -0.02, R + 0.005]}><circleGeometry args={[R * 0.9, 40]} /><meshBasicMaterial map={face} transparent depthWrite={false} /></mesh>
      <mesh position={[-0.16, 0.2, R * 0.86]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.7} /></mesh>
      <pointLight position={[0, 0, 0.8]} intensity={2.5} distance={3} color="#b98aff" />
      <Seg a={l0} b={l1} z={0.05} /><Seg a={l1} b={l2} z={0.05} /><Ball p={l2} z={0.05} />
      <Seg a={r0} b={r1} z={0.05} /><Seg a={r1} b={r2} z={0.05} /><Ball p={r2} z={0.05} />
      {pose.mic && <Mic p={r2} z={0.05} />}
    </group>
    {legs && <>
      <Seg a={[-0.12, lift - R + 0.03]} b={[-0.14 + st, 0.04]} /><Seg a={[0.12, lift - R + 0.03]} b={[0.14 - st, 0.04]} />
      <Ink geo={<boxGeometry args={[0.16, 0.06, 0.1]} />} color="#ff4fb3" pos={[-0.17 + st, 0.03, 0.02]} line={1.1} />
      <Ink geo={<boxGeometry args={[0.16, 0.06, 0.1]} />} color="#28d7f0" pos={[0.17 - st, 0.03, 0.02]} line={1.1} />
    </>}
  </group>;
};

/** Wattson – grumpy battery: green cylinder + terminal cap, face plane, charge meter (0..1). origin = feet. */
export const Wattson3D: React.FC<{ pose: CharPose; pos: V3; f: number; scale?: number; yaw?: number }> = ({ pose, pos, f, scale = 1, yaw = 0 }) => {
  const face = useFace((c) => {
    eyes(c, pose, S / 2, 170, 70); mouth(c, pose, S / 2, 270, 62);
    const ch = pose.charge ?? 0.7, n = 5; const col = ch > 0.5 ? "#7be05a" : ch > 0.25 ? "#f2b632" : "#e2483b";
    c.fillStyle = "#1f1b16"; c.fillRect(S / 2 - 120, 350, 240, 70);
    for (let i = 0; i < n; i++) { c.fillStyle = i < Math.round(ch * n) ? col : "#3a3a3a"; c.fillRect(S / 2 - 110 + i * 46, 360, 38, 50); }
    c.fillStyle = "#fbf4e2"; c.font = "bold 40px sans-serif"; c.textAlign = "center"; c.fillText("⚡", S / 2, 470);
  });
  const R = 0.26, H = 0.82, legs = pose.legs ?? true, lift = legs ? 0.42 : 0;
  const [l0, l1, l2] = arm(-1, pose.armL ?? 0.3, R, 0.0), [r0, r1, r2] = arm(1, pose.armR ?? 0.3, R, 0.0);
  const wk = pose.walk, st = wk !== undefined ? Math.sin(wk) * 0.08 : 0;
  void f;
  return <group position={pos} scale={scale} rotation={[0, yaw, 0]}>
    <group position={[0, lift + H / 2, 0]}>
      <Ink geo={<cylinderGeometry args={[R, R, H, 32]} />} color="#3f9a5a" line={1.05} />
      <Ink geo={<cylinderGeometry args={[R + 0.005, R + 0.005, 0.12, 32]} />} color="#1f1b16" pos={[0, H / 2 - 0.06, 0]} line={1} shadow={false} />
      <Ink geo={<cylinderGeometry args={[0.09, 0.09, 0.08, 16]} />} color="#c9ced6" pos={[0, H / 2 + 0.04, 0]} line={1.1} />
      <mesh position={[0, -0.02, R + 0.004]}><planeGeometry args={[0.44, 0.44]} /><meshBasicMaterial map={face} transparent depthWrite={false} /></mesh>
      <Seg a={l0} b={l1} z={0.04} /><Seg a={l1} b={l2} z={0.04} /><Ball p={l2} z={0.04} />
      <Seg a={r0} b={r1} z={0.04} /><Seg a={r1} b={r2} z={0.04} /><Ball p={r2} z={0.04} />
    </group>
    {legs && <>
      <Seg a={[-0.1, lift + 0.02]} b={[-0.12 + st, 0.04]} /><Seg a={[0.1, lift + 0.02]} b={[0.12 - st, 0.04]} />
      <Ink geo={<boxGeometry args={[0.14, 0.05, 0.09]} />} color="#1f1b16" pos={[-0.15 + st, 0.03, 0.02]} line={1.1} />
      <Ink geo={<boxGeometry args={[0.14, 0.05, 0.09]} />} color="#1f1b16" pos={[0.15 - st, 0.03, 0.02]} line={1.1} />
    </>}
  </group>;
};
