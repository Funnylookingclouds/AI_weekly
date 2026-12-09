/** Pucky – the cocky hockey puck (channel's own mascot design): 3D toon puck + live canvas face, headband, noodle limbs. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Ink, INK } from "../car3d/kit3d";

export type PMood = "cocky" | "happy" | "shock" | "scared" | "dizzy" | "love";
export type PuckyPose = { talk?: number; mood?: PMood; look?: number; blink?: boolean; armL?: number; armR?: number; legs?: boolean; walk?: number };

const S = 512;
const drawFace = (c: CanvasRenderingContext2D, p: PuckyPose, f: number) => {
  c.clearRect(0, 0, S, S);
  c.save(); c.beginPath(); c.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2); c.clip();
  // subtle rubber texture
  c.fillStyle = "#1c1c1f"; c.fillRect(0, 0, S, S);
  c.strokeStyle = "rgba(255,255,255,0.06)"; c.lineWidth = 3; for (let r = 60; r < 256; r += 26) { c.beginPath(); c.arc(S / 2, S / 2, r, 0, Math.PI * 2); c.stroke(); }
  // headband
  c.fillStyle = "#d9483b"; c.fillRect(0, 70, S, 70); c.fillStyle = "#fbf4e2"; c.fillRect(0, 98, S, 14);
  c.restore();
  const m = p.mood ?? "cocky"; const lk = (p.look ?? 0) * 14; const ey = 220;
  // eyes
  [[-78, 1], [78, -1]].forEach(([dx, side]) => {
    const x = S / 2 + dx;
    if (m === "dizzy") { c.strokeStyle = "#fbf4e2"; c.lineWidth = 9; c.beginPath(); for (let a = 0; a < 14; a += 0.3) { const r = a * 3.2; const px = x + Math.cos(a + f * 0.5 * side) * r, py = ey + Math.sin(a + f * 0.5 * side) * r; a === 0 ? c.moveTo(px, py) : c.lineTo(px, py); } c.stroke(); return; }
    if (p.blink || m === "happy") { c.strokeStyle = "#fbf4e2"; c.lineWidth = 12; c.beginPath(); c.arc(x, ey + 14, 30, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; }
    if (m === "love") { c.fillStyle = "#e0485a"; c.beginPath(); c.moveTo(x, ey + 34); c.bezierCurveTo(x - 60, ey - 6, x - 30, ey - 50, x, ey - 18); c.bezierCurveTo(x + 30, ey - 50, x + 60, ey - 6, x, ey + 34); c.fill(); return; }
    const rx = m === "shock" || m === "scared" ? 44 : 38, ry = m === "shock" || m === "scared" ? 52 : 44;
    c.fillStyle = "#fbf4e2"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(x, ey, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(x + lk, ey + 6, m === "scared" ? 12 : 19, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x + lk - 6, ey - 2, 6, 0, Math.PI * 2); c.fill();
    // brows
    c.strokeStyle = "#fbf4e2"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath();
    if (m === "cocky") { c.moveTo(x - 40 * side, ey - 66 + (side > 0 ? 0 : -14)); c.lineTo(x + 34 * side, ey - 56 + (side > 0 ? 8 : -18)); }
    else if (m === "scared") { c.moveTo(x - 36, ey - 62 - 10 * side); c.lineTo(x + 36, ey - 62 + 10 * side); }
    else { c.moveTo(x - 36, ey - 72); c.quadraticCurveTo(x, ey - 86, x + 36, ey - 72); }
    c.stroke();
  });
  // mouth
  const mx = S / 2, my = 340, t = p.talk ?? 0;
  c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = "round";
  if (t > 0.08 || m === "shock" || m === "scared") {
    const o = m === "shock" || m === "scared" ? Math.max(0.7, t) : t;
    c.fillStyle = "#7f1d1d"; c.beginPath(); c.ellipse(mx, my, 62 + o * 12, 12 + o * 46, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#f05a6a"; c.beginPath(); c.ellipse(mx, my + 8 + o * 26, 30, 10 + o * 8, 0, 0, Math.PI); c.fill();
    c.fillStyle = "#fbf4e2"; c.fillRect(mx - 28, my - 12 - o * 46, 22, 22); c.fillRect(mx + 6, my - 12 - o * 46, 22, 22); // gap tooth
  } else {
    c.fillStyle = "#7f1d1d"; c.beginPath(); c.moveTo(mx - 86, my - 16); c.quadraticCurveTo(mx, my + (m === "happy" || m === "love" ? 76 : 56), mx + 86, my - 26); c.quadraticCurveTo(mx, my + 6, mx - 86, my - 16); c.fill(); c.stroke();
    c.fillStyle = "#fbf4e2"; c.fillRect(mx - 30, my - 12, 22, 24); c.fillRect(mx + 6, my - 14, 22, 24); c.strokeRect(mx - 30, my - 12, 22, 24); c.strokeRect(mx + 6, my - 14, 22, 24);
  }
};

export const Seg: React.FC<{ a: [number, number]; b: [number, number]; z?: number; w?: number }> = ({ a, b, z = 0, w = 0.022 }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}><cylinderGeometry args={[w, w, L, 6]} /><meshBasicMaterial color={INK} /></mesh>;
};
export const Ball: React.FC<{ p: [number, number]; z?: number; r?: number; color?: string }> = ({ p, z = 0, r = 0.05, color = "#fbf4e2" }) => <Ink geo={<sphereGeometry args={[r, 12, 10]} />} color={color} pos={[p[0], p[1], z]} line={1.25} shadow={false} />;

/** origin = bottom of feet (legs on) or puck centre (legs off). rot = spin around z / tilt. */
export const Pucky: React.FC<{ pose: PuckyPose; pos: [number, number, number]; f: number; scale?: number; rot?: [number, number, number]; yaw?: number }> = ({ pose, pos, f, scale = 1, rot = [0, 0, 0], yaw = 0 }) => {
  const { cv, tex } = useMemo(() => { const cv = document.createElement("canvas"); cv.width = cv.height = S; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return { cv, tex }; }, []);
  useLayoutEffect(() => { drawFace(cv.getContext("2d")!, pose, f); tex.needsUpdate = true; });
  const R = 0.34, D = 0.2, legs = pose.legs ?? true, lift = legs ? 0.5 : 0;
  const wk = pose.walk, st = wk !== undefined ? Math.sin(wk) * 0.09 : 0;
  const aL = pose.armL ?? 0.5, aR = pose.armR ?? 0.5;   // 0 = down, 1 = out, 2 = up
  const arm = (side: number, a: number): [[number, number], [number, number], [number, number]] => {
    const s0: [number, number] = [side * (R - 0.02), 0]; const ang = -Math.PI / 2 + a * (Math.PI / 2);
    const e: [number, number] = [s0[0] + side * Math.cos(ang) * 0.17, s0[1] + Math.sin(ang) * 0.17 + 0.03];
    const h: [number, number] = [e[0] + side * Math.cos(ang + 0.5) * 0.15, e[1] + Math.sin(ang + 0.5) * 0.15];
    return [s0, e, h];
  };
  const [l0, l1, l2] = arm(-1, aL), [r0, r1, r2] = arm(1, aR);
  return (
    <group position={pos} scale={scale} rotation={[0, yaw, 0]}>
      <group position={[0, lift, 0]} rotation={rot}>
        <Ink geo={<cylinderGeometry args={[R, R, D, 40]} />} color="#202024" rot={[Math.PI / 2, 0, 0]} line={1.05} lineColor="#000" />
        <Ink geo={<torusGeometry args={[R, 0.012, 6, 48]} />} color="#5a5a62" pos={[0, 0, D / 2]} line={1} shadow={false} />
        <mesh position={[0, 0, D / 2 + 0.004]}><circleGeometry args={[R - 0.005, 48]} /><meshBasicMaterial map={tex} transparent /></mesh>
        {/* headband rim + knot tails */}
        <Ink geo={<boxGeometry args={[0.05, 0.11, D + 0.03]} />} color="#d9483b" pos={[R - 0.01, 0.17, 0]} rot={[0, 0, -0.5]} line={1.08} shadow={false} />
        <Ink geo={<boxGeometry args={[0.05, 0.11, D + 0.03]} />} color="#d9483b" pos={[-R + 0.01, 0.17, 0]} rot={[0, 0, 0.5]} line={1.08} shadow={false} />
        {[0, 1].map((i) => <Ink key={i} geo={<boxGeometry args={[0.2, 0.05, 0.02]} />} color="#d9483b" pos={[R + 0.1, 0.22 - i * 0.07 + Math.sin(f * 0.4 + i) * 0.02, -0.04]} rot={[0, 0, -0.3 - i * 0.4 + Math.sin(f * 0.35 + i) * 0.15]} line={1.12} shadow={false} />)}
        <Seg a={l0} b={l1} z={0.02} /><Seg a={l1} b={l2} z={0.02} /><Ball p={l2} z={0.02} />
        <Seg a={r0} b={r1} z={0.02} /><Seg a={r1} b={r2} z={0.02} /><Ball p={r2} z={0.02} />
      </group>
      {legs && <>
        <Seg a={[-0.1, lift - R + 0.02]} b={[-0.12 + st, 0.04]} /><Seg a={[0.1, lift - R + 0.02]} b={[0.12 - st, 0.04]} />
        <Ink geo={<boxGeometry args={[0.13, 0.05, 0.08]} />} color="#1f1b16" pos={[-0.15 + st, 0.03, 0.02]} line={1.1} />
        <Ink geo={<boxGeometry args={[0.13, 0.05, 0.08]} />} color="#1f1b16" pos={[0.15 - st, 0.03, 0.02]} line={1.1} />
      </>}
    </group>
  );
};
