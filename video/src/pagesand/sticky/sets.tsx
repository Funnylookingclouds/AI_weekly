/** Sticky & Pucky sets: night pond, stone-age lake, warp tunnel, portal, snow. Toon + ink, paper textures. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { Ink, useCanvasTex, rnd, INK } from "../car3d/kit3d";

export const Pine: React.FC<{ pos: [number, number, number]; s?: number; snow?: boolean }> = ({ pos, s = 1, snow = true }) => (
  <group position={pos} scale={s}>
    <Ink geo={<cylinderGeometry args={[0.12, 0.16, 0.8, 8]} />} color="#4a3322" pos={[0, 0.4, 0]} />
    {[0, 1, 2].map((i) => <group key={i}>
      <Ink geo={<coneGeometry args={[1.1 - i * 0.28, 1.3, 9]} />} color={["#2c4a3e", "#335446", "#3a5d4d"][i]} pos={[0, 1.2 + i * 0.75, 0]} line={1.04} />
      {snow && <Ink geo={<coneGeometry args={[(1.1 - i * 0.28) * 0.55, 0.55, 9]} />} color="#eef3f7" pos={[0, 1.6 + i * 0.75, 0]} line={1.0} shadow={false} />}
    </group>)}
  </group>
);

export const Birch: React.FC<{ pos: [number, number, number]; s?: number; seed: number }> = ({ pos, s = 1, seed }) => {
  const bark = useCanvasTex(64, 256, (c, w, h) => { c.fillStyle = "#f1ece0"; c.fillRect(0, 0, w, h); c.fillStyle = "#2a2622"; for (let i = 0; i < 22; i++) { const y = rnd(seed * 31 + i) * h; c.fillRect(rnd(i * 7 + seed) * w * 0.6, y, 10 + rnd(i * 3) * 24, 3 + rnd(i * 5) * 4); } });
  return <group position={pos} scale={s}>
    <mesh position={[0, 1.8, 0]} castShadow><cylinderGeometry args={[0.07, 0.11, 3.6, 8]} /><meshToonMaterial map={bark} /></mesh>
    {[...Array(5)].map((_, i) => <mesh key={i} position={[(rnd(seed + i) - 0.5) * 0.3, 2.3 + i * 0.3, 0]} rotation={[0, rnd(i * 9 + seed) * 6, (rnd(i + seed * 3) > 0.5 ? 1 : -1) * (0.7 + rnd(i) * 0.4)]}><cylinderGeometry args={[0.012, 0.025, 0.9, 4]} /><meshBasicMaterial color="#3a332c" /></mesh>)}
  </group>;
};

export const Mountains: React.FC<{ z?: number; color?: string; cap?: string }> = ({ z = -38, color = "#8d9bb3", cap = "#eef2f6" }) => (
  <group>{[...Array(9)].map((_, i) => { const h = 7 + rnd(i * 13) * 7; const x = -48 + i * 12 + rnd(i) * 4; return <group key={i} position={[x, 0, z - rnd(i * 5) * 6]}>
    <mesh position={[0, h / 2, 0]}><coneGeometry args={[7 + rnd(i * 2) * 3, h, 5]} /><meshToonMaterial color={color} /></mesh>
    <mesh position={[0, h * 0.82, 0]}><coneGeometry args={[(7 + rnd(i * 2) * 3) * 0.34, h * 0.36, 5]} /><meshToonMaterial color={cap} /></mesh></group>; })}</group>
);

/** big sky backdrop plane with stars, moon and aurora (night) or soft gradient + low sun (day) */
export const SkyPlane: React.FC<{ night: boolean; f: number }> = ({ night, f }) => {
  const tex = useCanvasTex(2048, 768, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    if (night) { g.addColorStop(0, "#0d1330"); g.addColorStop(0.65, "#26305e"); g.addColorStop(1, "#4b4f80"); }
    else { g.addColorStop(0, "#9fc3dc"); g.addColorStop(0.6, "#e7dcc8"); g.addColorStop(1, "#f3c99a"); }
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (night) {
      for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(255,250,235,${0.4 + rnd(i) * 0.6})`; const r = rnd(i * 3) > 0.96 ? 2.6 : 1.2; c.beginPath(); c.arc(rnd(i * 7) * w, rnd(i * 11) * h * 0.75, r, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "#f6efd8"; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(w * 0.78, h * 0.2, 62, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = "rgba(180,170,140,0.5)"; [[-18, -10, 12], [20, 14, 9], [6, -26, 7]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(w * 0.78 + dx, h * 0.2 + dy, r, 0, Math.PI * 2); c.fill(); });
    } else {
      c.fillStyle = "rgba(255,236,190,0.9)"; c.beginPath(); c.arc(w * 0.72, h * 0.62, 70, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(255,255,255,0.75)"; for (let i = 0; i < 7; i++) { const x = rnd(i * 5) * w, y = 60 + rnd(i * 9) * h * 0.35; [0, 50, 100, 40].forEach((dx, k) => { c.beginPath(); c.ellipse(x + dx, y + (k === 3 ? -24 : 0), 70, 28, 0, 0, Math.PI * 2); c.fill(); }); }
    }
  }, [night]);
  const aur = useCanvasTex(1024, 256, (c, w, h) => {
    for (let b = 0; b < 3; b++) for (let x = 0; x < w; x += 3) {
      const y = h * 0.5 + Math.sin(x / 90 + b * 2) * 40 + Math.sin(x / 33 + b) * 12; const g = c.createLinearGradient(0, y - 70, 0, y + 20);
      g.addColorStop(0, "rgba(80,255,190,0)"); g.addColorStop(0.7, b === 1 ? "rgba(160,120,255,0.35)" : "rgba(90,255,190,0.4)"); g.addColorStop(1, "rgba(80,255,190,0)"); c.fillStyle = g; c.fillRect(x, y - 70, 3, 90);
    }
  });
  return <group>
    <mesh position={[0, 14, -60]}><planeGeometry args={[190, 70]} /><meshBasicMaterial map={tex} fog={false} /></mesh>
    {night && <mesh position={[Math.sin(f / 90) * 3 - 10, 22, -58]}><planeGeometry args={[120, 30]} /><meshBasicMaterial map={aur} transparent opacity={0.55 + 0.2 * Math.sin(f / 23)} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} /></mesh>}
  </group>;
};

export const IceDisc: React.FC<{ r: number; color: string; seed?: number }> = ({ r, color, seed = 1 }) => {
  const tex = useCanvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(255,255,255,${0.15 + rnd(i * seed) * 0.35})`; c.lineWidth = 1 + rnd(i * 3) * 2.5; c.beginPath(); const x = rnd(i * 5 + seed) * w, y = rnd(i * 7 + seed) * h, a = rnd(i * 11) * 6; c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 80, y + Math.sin(a) * 30, x + Math.cos(a) * 160, y + Math.sin(a) * 70); c.stroke(); }
    for (let i = 0; i < 14; i++) { c.strokeStyle = "rgba(40,70,100,0.25)"; c.lineWidth = 2; c.beginPath(); let x = rnd(i * 13) * w, y = rnd(i * 17) * h; c.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd(i * 19 + k) - 0.5) * 120; y += (rnd(i * 23 + k) - 0.5) * 120; c.lineTo(x, y); } c.stroke(); }
  }, [color]);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><circleGeometry args={[r, 64]} /><meshToonMaterial map={tex} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}><ringGeometry args={[r, r + 0.12, 64]} /><meshBasicMaterial color={INK} /></mesh>
  </group>;
};

export const SnowGround: React.FC<{ color: string }> = ({ color }) => {
  const tex = useCanvasTex(512, 512, (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "255,255,255" : "120,130,150"},${0.1 + rnd(i * 3) * 0.15})`; c.fillRect(rnd(i * 7) * w, rnd(i * 11) * h, 3, 3); } }, [color]);
  useMemo(() => { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(10, 10); }, [tex]);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[220, 220]} /><meshToonMaterial map={tex} /></mesh>;
};

export const Goal: React.FC<{ pos: [number, number, number]; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[[-0.9, 0.6, 0], [0.9, 0.6, 0]].map((p, i) => <Ink key={i} geo={<cylinderGeometry args={[0.05, 0.05, 1.2, 8]} />} color="#d9483b" pos={p as [number, number, number]} />)}
    <Ink geo={<cylinderGeometry args={[0.05, 0.05, 1.8, 8]} />} color="#d9483b" pos={[0, 1.2, 0]} rot={[0, 0, Math.PI / 2]} />
    <mesh position={[0, 0.6, -0.45]}><boxGeometry args={[1.8, 1.2, 0.9, 10, 7, 5]} /><meshBasicMaterial color="#f4f1ea" wireframe transparent opacity={0.6} /></mesh>
  </group>
);

export const Lantern: React.FC<{ pos: [number, number, number]; f: number }> = ({ pos, f }) => (
  <group position={pos}>
    <Ink geo={<cylinderGeometry args={[0.05, 0.06, 2.4, 6]} />} color="#2c2824" pos={[0, 1.2, 0]} />
    <Ink geo={<boxGeometry args={[0.32, 0.4, 0.32]} />} color="#ffd98a" pos={[0, 2.5, 0]} emissive="#d79a2a" line={1.12} />
    <pointLight position={[0, 2.5, 0.3]} intensity={9 + Math.sin(f * 0.7) * 0.6} distance={9} color="#ffbe6a" />
  </group>
);

export const Hut: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const hide = useCanvasTex(512, 256, (c, w, h) => { c.fillStyle = "#a07850"; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { c.strokeStyle = "#5a3e26"; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(i * w / 12, 0); c.lineTo(i * w / 12 + 20, h); c.stroke(); } c.setLineDash([]); for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(70,45,25,0.25)"; c.beginPath(); c.ellipse(rnd(i) * w, rnd(i * 3) * h, 16, 8, 0, 0, Math.PI * 2); c.fill(); } });
  return <group position={pos}>
    <mesh position={[0, 1.3, 0]} castShadow><coneGeometry args={[1.6, 2.6, 10, 1, true]} /><meshToonMaterial map={hide} side={THREE.DoubleSide} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * 1.6) * 0.18, 2.75, Math.sin(i * 1.6) * 0.18]} rotation={[Math.sin(i * 1.6) * 0.25, 0, -Math.cos(i * 1.6) * 0.25]}><cylinderGeometry args={[0.03, 0.03, 0.9, 5]} /><meshBasicMaterial color="#3b2a1c" /></mesh>)}
    <mesh position={[0, 0.55, 1.42]} rotation={[-0.5, 0, 0]}><planeGeometry args={[0.7, 1.1]} /><meshBasicMaterial color="#2b1d12" /></mesh>
  </group>;
};

export const Fire: React.FC<{ pos: [number, number, number]; f: number }> = ({ pos, f }) => {
  const puff = useCanvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 60); g.addColorStop(0, "rgba(150,140,130,0.85)"); g.addColorStop(1, "rgba(150,140,130,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const fl = Math.floor(f / 2);
  return <group position={pos}>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.3) * 0.3, 0.08, Math.sin(i * 1.3) * 0.3]}><sphereGeometry args={[0.12, 6, 5]} /><meshToonMaterial color="#7a7068" /></mesh>)}
    <Ink geo={<coneGeometry args={[0.22, 0.6 + Math.sin(fl * 1.7) * 0.08, 7]} />} color="#f08a2a" pos={[0, 0.35, 0]} emissive="#a53a00" line={1.06} shadow={false} />
    <Ink geo={<coneGeometry args={[0.12, 0.4, 7]} />} color="#ffd65a" pos={[0.03, 0.3, 0.05]} emissive="#a06000" line={1} shadow={false} />
    <pointLight position={[0, 0.6, 0]} intensity={4 + Math.sin(fl * 2.3)} distance={6} color="#ff9a4a" />
    {[...Array(7)].map((_, i) => { const age = ((f + i * 9) % 63) / 63; return <sprite key={i} position={[age * 0.6, 0.7 + age * 3, 0]} scale={[0.4 + age * 1.6, 0.4 + age * 1.6, 1]}><spriteMaterial map={puff} transparent opacity={(1 - age) * 0.5} depthWrite={false} /></sprite>; })}
  </group>;
};

/** falling snow (deterministic per frame) */
export const Snow: React.FC<{ f: number; n?: number; area?: number; color?: string }> = ({ f, n = 700, area = 26, color = "#ffffff" }) => {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; }, [n]);
  useLayoutEffect(() => {
    const a = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < n; i++) { const sp = 0.012 + rnd(i * 3) * 0.02; const y = ((rnd(i * 5) * 12 - f * sp) % 12 + 12) % 12; a[i * 3] = (rnd(i) - 0.5) * area + Math.sin(f / 40 + i) * 0.3; a[i * 3 + 1] = y; a[i * 3 + 2] = (rnd(i * 7) - 0.5) * area; }
    geo.attributes.position.needsUpdate = true;
  });
  return <points geometry={geo}><pointsMaterial color={color} size={0.05} transparent opacity={0.85} depthWrite={false} /></points>;
};

/** glowing jagged time-rip portal (billboard), open 0..1 */
export const Portal: React.FC<{ pos: [number, number, number]; open: number; f: number; size?: number }> = ({ pos, open, f, size = 3 }) => {
  const tex = useCanvasTex(512, 512, (c, w, h) => {
    const cx = w / 2, cy = h / 2;
    for (let ring = 0; ring < 9; ring++) { const r = 240 - ring * 26; c.fillStyle = ["#2b1a5c", "#4a2ea0", "#7a4bd8", "#3fd0e0", "#9af0ff", "#5b3bc0", "#2a7fd0", "#c8a0ff", "#ffffff"][ring]; c.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2 + ring * 0.4; const rr = r * (i % 2 ? 0.86 : 1.0); c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2; const rr = 240 * (i % 2 ? 0.86 : 1.0); c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.closePath(); c.stroke();
  });
  if (open <= 0.01) return null;
  return <group position={pos}>
    <sprite scale={[size * open, size * open * (0.4 + 0.6 * open), 1]}><spriteMaterial map={tex} transparent rotation={f * 0.08} depthWrite={false} fog={false} /></sprite>
    <pointLight intensity={30 * open} distance={14} color="#9a7aff" />
  </group>;
};

/** warp tunnel: paper rings rushing past + streaks */
export const Tunnel: React.FC<{ f: number }> = ({ f }) => {
  const cols = ["#d9483b", "#f2b632", "#3f9a8c", "#7a4bd8", "#3fd0e0", "#fbf4e2"];
  return <group>
    {[...Array(22)].map((_, i) => { const z = ((i * 3 + f * 0.9) % 66) - 60; const r = 3.2 + Math.sin(i * 1.7) * 0.5; return <group key={i} position={[Math.sin(i * 0.8 + f * 0.03) * 0.4, Math.cos(i * 0.6 + f * 0.03) * 0.3, z]} rotation={[0, 0, i * 0.5 + f * 0.02]}>
      <Ink geo={<torusGeometry args={[r, 0.18, 6, 7]} />} color={cols[i % cols.length]} line={1.06} shadow={false} /></group>; })}
    {[...Array(60)].map((_, i) => { const a = rnd(i) * Math.PI * 2, r = 1.2 + rnd(i * 3) * 2; const z = ((rnd(i * 5) * 60 + f * 2.2) % 60) - 55; return <mesh key={`s${i}`} position={[Math.cos(a) * r, Math.sin(a) * r, z]}><boxGeometry args={[0.03, 0.03, 2.2]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.7} /></mesh>; })}
  </group>;
};
