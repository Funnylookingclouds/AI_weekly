/** Sticky & Pucky part 2 sets: Dutch winter painting, Montreal indoor rink 1875, rubber workshop, 1949 rink + resurfacing machine. */
import React from "react";
import * as THREE from "three";
import { Ink, useCanvasTex, rnd, INK, Wheel } from "../car3d/kit3d";

type V3 = [number, number, number];

// ---------------------------------------------------------------- painting (Dutch winter canal, own design)
export const GableHouse: React.FC<{ pos: V3; w?: number; h?: number; col: string; seed: number; rotY?: number }> = ({ pos, w = 2.2, h = 3.2, col, seed, rotY = 0 }) => {
  const tex = useCanvasTex(256, 512, (c, W, H) => {
    c.fillStyle = col; c.fillRect(0, 0, W, H);
    c.strokeStyle = "rgba(40,20,10,0.25)"; c.lineWidth = 2; for (let y = 0; y < H; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    const rows = 3, cols = 2;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const x = 40 + k * 110, y = 150 + r * 110; c.fillStyle = "#f4efe4"; c.fillRect(x - 6, y - 6, 72, 82); c.fillStyle = rnd(seed + r * 3 + k) > 0.6 ? "#f2c86a" : "#2a3440"; c.fillRect(x, y, 60, 70); c.strokeStyle = "#f4efe4"; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 30, y); c.lineTo(x + 30, y + 70); c.moveTo(x, y + 35); c.lineTo(x + 60, y + 35); c.stroke(); }
    c.fillStyle = "#3b2a1c"; c.fillRect(W / 2 - 30, H - 100, 60, 100);
    c.strokeStyle = INK; c.lineWidth = 8; c.strokeRect(0, 0, W, H);
  }, [col, seed]);
  const step = w / 6;
  return <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, 1.6]} /><meshToonMaterial attach="material-0" color={col} /><meshToonMaterial attach="material-1" color={col} /><meshToonMaterial attach="material-2" color={col} /><meshToonMaterial attach="material-3" color={col} /><meshToonMaterial attach="material-4" map={tex} /><meshToonMaterial attach="material-5" color={col} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, h + step * 0.5 + i * step, 0]} castShadow><boxGeometry args={[w - i * 2 * step, step, 1.6]} /><meshToonMaterial color={col} /></mesh>)}
    {[0, 1, 2].map((i) => <mesh key={`s${i}`} position={[0, h + step + i * step + 0.02, 0]}><boxGeometry args={[w - i * 2 * step + 0.06, 0.08, 1.66]} /><meshToonMaterial color="#f4f6f8" /></mesh>)}
    <mesh position={[0, h / 2, 0]} scale={1.015}><boxGeometry args={[w, h, 1.6]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
  </group>;
};

export const Windmill: React.FC<{ pos: V3; f: number; s?: number }> = ({ pos, f, s = 1 }) => (
  <group position={pos} scale={s}>
    <Ink geo={<cylinderGeometry args={[0.8, 1.3, 4.2, 8]} />} color="#6a5a4a" pos={[0, 2.1, 0]} />
    <Ink geo={<coneGeometry args={[1.0, 1.2, 8]} />} color="#3b2f28" pos={[0, 4.8, 0]} />
    <group position={[0, 4.3, 1.05]} rotation={[0, 0, f * 0.02]}>
      {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
        <Ink geo={<boxGeometry args={[0.12, 3.2, 0.06]} />} color="#3b2a1c" pos={[0, 1.6, 0]} line={1.1} />
        <Ink geo={<boxGeometry args={[0.6, 2.4, 0.03]} />} color="#e9dfc8" pos={[0.36, 1.9, 0]} line={1.05} />
      </group>)}
    </group>
  </group>
);

export const BareTree: React.FC<{ pos: V3; s?: number; seed: number }> = ({ pos, s = 1, seed }) => (
  <group position={pos} scale={s}>
    <Ink geo={<cylinderGeometry args={[0.08, 0.16, 2.6, 6]} />} color="#3b2f28" pos={[0, 1.3, 0]} />
    {[...Array(6)].map((_, i) => <mesh key={i} position={[0, 1.8 + i * 0.22, 0]} rotation={[rnd(seed + i) * 0.8 - 0.4, rnd(seed * 3 + i) * 6, (i % 2 ? 1 : -1) * (0.6 + rnd(i + seed) * 0.4)]}><cylinderGeometry args={[0.015, 0.04, 1.4, 4]} /><meshBasicMaterial color="#3b2f28" /></mesh>)}
  </group>
);

export const Ball: React.FC<{ pos: V3; r?: number; color?: string }> = ({ pos, r = 0.07, color = "#c9a06a" }) => <Ink geo={<sphereGeometry args={[r, 12, 10]} />} color={color} pos={pos} line={1.12} />;

/** soft painted sky for the painting (warm grey winter haze) */
export const PaintSky: React.FC = () => {
  const tex = useCanvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#b9c2c4"); g.addColorStop(0.7, "#e8dcc0"); g.addColorStop(1, "#f0d9b0"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,248,230,${0.08 + rnd(i) * 0.12})`; c.beginPath(); c.ellipse(rnd(i * 3) * w, rnd(i * 5) * h * 0.6, 60 + rnd(i * 7) * 120, 14 + rnd(i * 9) * 20, 0, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i < 9; i++) { const x = 200 + rnd(i * 11) * 600, y = 80 + rnd(i * 13) * 120; c.strokeStyle = "rgba(40,30,25,0.7)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 8, y); c.quadraticCurveTo(x - 4, y - 5, x, y); c.quadraticCurveTo(x + 4, y - 5, x + 8, y); c.stroke(); }
  });
  return <mesh position={[0, 14, -55]}><planeGeometry args={[170, 60]} /><meshBasicMaterial map={tex} fog={false} /></mesh>;
};

// ---------------------------------------------------------------- Montreal indoor rink, 1875 (own design)
export const Crowd: React.FC<{ pos: V3; w: number; h: number; f: number; seed: number; cheer?: number; dark?: boolean }> = ({ pos, w, h, f, seed, cheer = 0, dark }) => {
  const tex = useCanvasTex(1536, 384, (c, W, H) => {
    c.clearRect(0, 0, W, H);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 26; i++) {
      const x = 30 + i * 58 + (row % 2) * 29 + rnd(seed + i * 7 + row) * 10, y = 120 + row * 95;
      const coat = ["#3a3530", "#4a3a5a", "#5a3a28", "#2e3f63", "#6a2a22", "#3e5a4a"][Math.floor(rnd(seed + i * 3 + row * 11) * 6)];
      c.fillStyle = coat; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 24, y + 110); c.lineTo(x - 18, y + 28); c.lineTo(x + 18, y + 28); c.lineTo(x + 24, y + 110); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#fbfaf5"; c.beginPath(); c.arc(x, y + 6, 20, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(x - 6, y + 3, 3, 0, Math.PI * 2); c.arc(x + 7, y + 3, 3, 0, Math.PI * 2); c.fill();
      const ht = rnd(seed + i * 5 + row * 17);
      if (ht < 0.35) { c.fillStyle = "#1f1b16"; c.fillRect(x - 16, y - 34, 32, 26); c.fillRect(x - 26, y - 12, 52, 6); }
      else if (ht < 0.6) { c.fillStyle = "#3b2a1c"; c.beginPath(); c.ellipse(x, y - 10, 28, 7, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(x, y - 12, 16, Math.PI, 0); c.fill(); }
      else if (ht < 0.8) { c.fillStyle = ["#c43a2e", "#2f5d9a", "#f2b632"][i % 3]; c.beginPath(); c.arc(x, y - 6, 20, Math.PI, 0); c.fill(); c.stroke(); }
    }
  }, [seed]);
  const bob = Math.abs(Math.sin(f * 0.35)) * 0.06 * cheer;
  return <mesh position={[pos[0], pos[1] + bob, pos[2]]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} transparent alphaTest={0.05} color={dark ? "#b8a890" : "#ffffff"} /></mesh>;
};

export const GasLamp: React.FC<{ pos: V3; f: number; light?: boolean }> = ({ pos, f, light = true }) => (
  <group position={pos}>
    <Ink geo={<cylinderGeometry args={[0.02, 0.02, 1.2, 5]} />} color="#2c2824" pos={[0, 0.6, 0]} line={1.2} />
    <Ink geo={<sphereGeometry args={[0.2, 10, 8]} />} color="#ffe2a0" pos={[0, 0, 0]} emissive="#c88a2a" line={1.08} shadow={false} />
    {light && <pointLight position={[0, -0.2, 0]} intensity={6 + Math.sin(f * 0.9) * 0.4} distance={10} color="#ffc27a" />}
  </group>
);

export const RinkHall: React.FC<{ f: number; cheer?: number }> = ({ f, cheer = 0 }) => {
  const ice = useCanvasTex(1024, 512, (c, w, h) => { c.fillStyle = "#cfdde3"; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(255,255,255,${0.2 + rnd(i) * 0.4})`; c.lineWidth = 1 + rnd(i * 3) * 2; c.beginPath(); const x = rnd(i * 5) * w, y = rnd(i * 7) * h; c.moveTo(x, y); c.quadraticCurveTo(x + 60, y + (rnd(i * 9) - 0.5) * 40, x + 140, y + (rnd(i * 11) - 0.5) * 30); c.stroke(); } });
  const wall = useCanvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = "#b98a5a"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(60,35,20,0.35)"; c.lineWidth = 3; for (let x = 0; x < w; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let i = 0; i < 7; i++) { const x = 70 + i * 140; c.fillStyle = "#2a2f45"; c.beginPath(); c.moveTo(x, 200); c.lineTo(x, 110); c.arc(x + 40, 110, 40, Math.PI, 0); c.lineTo(x + 80, 200); c.closePath(); c.fill(); c.strokeStyle = "#f4efe4"; c.lineWidth = 6; c.stroke(); c.beginPath(); c.moveTo(x + 40, 70); c.lineTo(x + 40, 200); c.stroke(); }
    const cols = ["#c43a2e", "#f4efe4", "#2f5d9a", "#f2b632"]; for (let i = 0; i < 40; i++) { c.fillStyle = cols[i % 4]; c.beginPath(); c.moveTo(i * 26, 30); c.lineTo(i * 26 + 26, 30); c.lineTo(i * 26 + 13, 62); c.closePath(); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 30); for (let i = 0; i <= 40; i++) c.lineTo(i * 26, 30 + (i % 2) * 3); c.stroke();
  });
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 13]} /><meshToonMaterial map={ice} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[60, 40]} /><meshToonMaterial color="#6e4a2e" /></mesh>
    {/* boards */}
    {[[0, -6.5, 30, 0], [0, 6.5, 30, 0], [-15, 0, 13, Math.PI / 2], [15, 0, 13, Math.PI / 2]].map(([x, z, l, r], i) => <Ink key={i} geo={<boxGeometry args={[l as number, 0.5, 0.12]} />} color="#efe3c8" pos={[x as number, 0.25, z as number]} rot={[0, r as number, 0]} line={1.02} />)}
    {/* back wall + gallery */}
    <mesh position={[0, 4, -9.5]}><planeGeometry args={[40, 9]} /><meshToonMaterial map={wall} /></mesh>
    <Ink geo={<boxGeometry args={[34, 0.25, 1.6]} />} color="#7a5230" pos={[0, 2.4, -8.4]} line={1.02} />
    <Ink geo={<boxGeometry args={[34, 0.6, 0.08]} />} color="#9a6b3e" pos={[0, 2.85, -7.6]} line={1.02} />
    <Crowd pos={[-5, 3.5, -8.6]} w={14} h={3.5} f={f} seed={1} cheer={cheer} />
    <Crowd pos={[6, 3.5, -8.6]} w={14} h={3.5} f={f + 7} seed={9} cheer={cheer} />
    <Crowd pos={[-3, 1.1, -7.2]} w={12} h={3} f={f + 3} seed={4} cheer={cheer} />
    <Crowd pos={[8, 1.1, -7.2]} w={12} h={3} f={f + 11} seed={13} cheer={cheer} />
    {/* roof trusses */}
    {[-12, -6, 0, 6, 12].map((x, i) => <group key={i} position={[x, 0, -1]}>
      <mesh position={[0, 7.5, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[8.8, 0.12, 6, 24, Math.PI]} /><meshToonMaterial color="#5a3a22" /></mesh>
    </group>)}
    {[-9, -3, 3, 9].map((x, i) => <GasLamp key={i} pos={[x, 5.2, -3 + (i % 2) * 2]} f={f + i * 5} light={i % 2 === 0} />)}
  </group>;
};

export const WoodPuck: React.FC<{ pos: V3; rot?: V3; s?: number; face?: number }> = ({ pos, rot = [0, 0, 0], s = 1 }) => {
  const top = useCanvasTex(256, 256, (c, w, h) => { c.fillStyle = "#c08a50"; c.fillRect(0, 0, w, h); for (let r = 10; r < 130; r += 9 + (r % 7)) { c.strokeStyle = `rgba(90,50,20,${0.35 + (r % 3) * 0.1})`; c.lineWidth = 3; c.beginPath(); c.ellipse(w / 2 + 6, h / 2, r, r * 0.92, 0.2, 0, Math.PI * 2); c.stroke(); } });
  return <group position={pos} rotation={rot} scale={s}>
    <mesh castShadow><cylinderGeometry args={[0.22, 0.22, 0.12, 24]} /><meshToonMaterial attach="material-0" color="#a8743f" /><meshToonMaterial attach="material-1" map={top} /><meshToonMaterial attach="material-2" map={top} /></mesh>
    <mesh scale={1.07}><cylinderGeometry args={[0.22, 0.22, 0.12, 24]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
  </group>;
};

// ---------------------------------------------------------------- rubber workshop (own design)
export const Workshop: React.FC<{ f: number }> = ({ f }) => {
  const floor = useCanvasTex(512, 512, (c, w, h) => { c.fillStyle = "#8a6440"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 42) { c.fillStyle = `rgba(60,35,18,${0.15 + rnd(y) * 0.2})`; c.fillRect(0, y, w, 40); c.fillStyle = INK; c.fillRect(0, y + 40, w, 3); } });
  const wall = useCanvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = "#c9b48e"; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? 0 : 40; x < w; x += 80) { c.strokeStyle = "rgba(90,60,30,0.3)"; c.lineWidth = 2; c.strokeRect(x, y, 80, 32); }
    // shelves with rubber balls and tools
    [140, 270].forEach((y, k) => { c.fillStyle = "#6e4826"; c.fillRect(80, y, 520, 16); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(80, y, 520, 16); for (let i = 0; i < 8; i++) { c.fillStyle = k ? "#2a2522" : "#3a2f2a"; c.beginPath(); c.arc(120 + i * 62, y - 26, 26, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,0.25)"; c.beginPath(); c.arc(112 + i * 62, y - 34, 7, 0, Math.PI * 2); c.fill(); } });
    c.fillStyle = "#2a3150"; c.fillRect(700, 90, 220, 200); c.strokeStyle = "#e8d8b8"; c.lineWidth = 10; c.strokeRect(700, 90, 220, 200); c.beginPath(); c.moveTo(810, 90); c.lineTo(810, 290); c.moveTo(700, 190); c.lineTo(920, 190); c.stroke();
    c.fillStyle = "#f6efd8"; c.beginPath(); c.arc(760, 140, 18, 0, Math.PI * 2); c.fill();
    c.strokeStyle = INK; c.lineWidth = 6; [[120, 360], [200, 380], [280, 350]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 90); c.stroke(); c.strokeRect(x - 16, y + 90, 32, 18); });
  });
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 20]} /><meshToonMaterial map={floor} /></mesh>
    <mesh position={[0, 4, -4]}><planeGeometry args={[18, 9]} /><meshToonMaterial map={wall} /></mesh>
    <mesh position={[-7, 4, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[12, 9]} /><meshToonMaterial color="#b9a27c" /></mesh>
    {/* workbench */}
    <Ink geo={<boxGeometry args={[3.2, 0.14, 1.2]} />} color="#9a6b3e" pos={[0.6, 1.0, -1.2]} line={1.03} />
    {[[-0.85, -1.65], [2.05, -1.65], [-0.85, -0.75], [2.05, -0.75]].map(([x, z], i) => <Ink key={i} geo={<boxGeometry args={[0.12, 1.0, 0.12]} />} color="#6e4826" pos={[x, 0.5, z]} />)}
    {/* hanging lamp */}
    <Ink geo={<cylinderGeometry args={[0.01, 0.01, 2, 4]} />} color={INK} pos={[0.6, 4.6, -1.2]} />
    <Ink geo={<coneGeometry args={[0.35, 0.3, 12, 1, true]} />} color="#3e5a4a" pos={[0.6, 3.5, -1.2]} />
    <pointLight position={[0.6, 3.2, -1.0]} intensity={14 + Math.sin(f * 0.5) * 0.5} distance={9} color="#ffd59a" />
  </group>;
};

/** rubber ball that can be sliced: cut 0 = ball, 1 = disc with two caps flown off */
export const RubberBall: React.FC<{ pos: V3; cut: number; s?: number }> = ({ pos, cut, s = 1 }) => {
  if (cut <= 0) return <group position={pos} scale={s}><Ink geo={<sphereGeometry args={[0.2, 20, 16]} />} color="#2e2926" line={1.06} /></group>;
  const k = Math.min(1, cut);
  return <group position={pos} scale={s}>
    <Ink geo={<cylinderGeometry args={[0.2, 0.2, 0.12, 24]} />} color="#2e2926" line={1.06} />
    <group position={[0.15 + k * 0.9, 0.1 + Math.sin(k * Math.PI) * 0.6, 0.2 * k]} rotation={[0, 0, -k * 4]}><Ink geo={<sphereGeometry args={[0.2, 20, 8, 0, Math.PI * 2, 0, 0.9]} />} color="#2e2926" line={1.06} /></group>
    <group position={[-0.15 - k * 0.9, -0.05 + Math.sin(k * Math.PI) * 0.4, 0.1 * k]} rotation={[Math.PI, 0, k * 3]}><Ink geo={<sphereGeometry args={[0.2, 20, 8, 0, Math.PI * 2, 0, 0.9]} />} color="#2e2926" line={1.06} /></group>
  </group>;
};

export const Freezer: React.FC<{ pos: V3; open: number; f: number }> = ({ pos, open, f }) => {
  const frost = useCanvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, "rgba(230,245,255,0.8)"); g.addColorStop(1, "rgba(230,245,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  return <group position={pos}>
    <Ink geo={<boxGeometry args={[1.8, 1.0, 1.0]} />} color="#eef2f4" pos={[0, 0.5, 0]} line={1.03} />
    <Ink geo={<boxGeometry args={[1.6, 0.06, 0.8]} />} color="#9fc3dc" pos={[0, 0.98, 0]} line={1} shadow={false} />
    {[...Array(9)].map((_, i) => <group key={i} position={[-0.6 + (i % 3) * 0.6, 1.0 + Math.floor(i / 3) * 0.02, -0.2 + Math.floor(i / 3) * 0.2]}><Ink geo={<cylinderGeometry args={[0.15, 0.15, 0.08, 18]} />} color="#26221f" line={1.06} /></group>)}
    <group position={[0, 1.0, -0.5]} rotation={[-open * 1.9, 0, 0]}><Ink geo={<boxGeometry args={[1.84, 0.1, 1.04]} />} color="#f6f8f9" pos={[0, 0, 0.52]} line={1.03} /></group>
    {open > 0.2 && [...Array(6)].map((_, i) => { const a = ((f + i * 11) % 66) / 66; return <sprite key={i} position={[(i - 2.5) * 0.25, 1.1 + a * 1.2, 0.1]} scale={[0.6 + a, 0.6 + a, 1]}><spriteMaterial map={frost} transparent opacity={(1 - a) * 0.7 * open} depthWrite={false} /></sprite>; })}
  </group>;
};

// ---------------------------------------------------------------- California rink, 1949 (own design)
export const Rink49: React.FC<{ f: number }> = ({ f }) => {
  const ice = useCanvasTex(1024, 512, (c, w, h) => { c.fillStyle = "#d7e6ec"; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(150,170,180,${0.15 + rnd(i) * 0.3})`; c.lineWidth = 1 + rnd(i * 3) * 2; c.beginPath(); const x = rnd(i * 5) * w, y = rnd(i * 7) * h; c.moveTo(x, y); c.quadraticCurveTo(x + 50, y + (rnd(i * 9) - 0.5) * 50, x + 110, y + (rnd(i * 11) - 0.5) * 40); c.stroke(); } c.fillStyle = "#c43a2e"; c.fillRect(w / 2 - 5, 0, 10, h); });
  const wall = useCanvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = "#f1e6cf"; c.fillRect(0, 0, w, h); c.fillStyle = "#3f9a8c"; c.fillRect(0, h - 120, w, 120);
    for (let i = 0; i < 4; i++) { const x = 60 + i * 245, y = 70; c.fillStyle = "#8fd0e6"; c.fillRect(x, y, 200, 230); const g = c.createLinearGradient(0, y, 0, y + 230); g.addColorStop(0, "#7cc4e4"); g.addColorStop(1, "#f6deaa"); c.fillStyle = g; c.fillRect(x, y, 200, 230);
      c.fillStyle = "#fff2b0"; c.beginPath(); c.arc(x + 150, y + 60, 24, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#6b4a2b"; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 70, y + 230); c.quadraticCurveTo(x + 80, y + 150, x + 66, y + 90); c.stroke();
      c.fillStyle = "#3d7a4a"; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; c.beginPath(); c.ellipse(x + 66 + Math.cos(a) * 30, y + 90 + Math.sin(a) * 10, 34, 9, a, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = "#fbfaf5"; c.lineWidth = 12; c.strokeRect(x, y, 200, 230); c.beginPath(); c.moveTo(x + 100, y); c.lineTo(x + 100, y + 230); c.stroke(); }
    c.fillStyle = "#c43a2e"; c.font = "bold 46px sans-serif"; c.textAlign = "center"; c.fillText("★ SKATE ★ SKATE ★ SKATE ★", w / 2, 50);
  });
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 14]} /><meshToonMaterial map={ice} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}><planeGeometry args={[60, 40]} /><meshToonMaterial color="#b9a88a" /></mesh>
    {[[0, -7, 30, 0], [-15, 0, 14, Math.PI / 2], [15, 0, 14, Math.PI / 2]].map(([x, z, l, r], i) => <group key={i}>
      <Ink geo={<boxGeometry args={[l as number, 0.6, 0.14]} />} color="#fbfaf5" pos={[x as number, 0.3, z as number]} rot={[0, r as number, 0]} line={1.02} />
      <Ink geo={<boxGeometry args={[l as number, 0.1, 0.16]} />} color="#c43a2e" pos={[x as number, 0.55, z as number]} rot={[0, r as number, 0]} line={1} shadow={false} /></group>)}
    <mesh position={[0, 4.5, -10]}><planeGeometry args={[40, 10]} /><meshToonMaterial map={wall} /></mesh>
    {[-8, 0, 8].map((x, i) => <group key={i}><Ink geo={<cylinderGeometry args={[0.5, 0.7, 0.3, 14, 1, true]} />} color="#f2b632" pos={[x, 7.2, -3]} /><pointLight position={[x, 6.8, -3]} intensity={8} distance={14} color="#fff4dc" /></group>)}
    <Glint f={f} />
  </group>;
};
const Glint: React.FC<{ f: number }> = () => null;

/** ice-resurfacing machine (own generic design, no brand): boxy body, tank, driver seat, conditioner, shiny trail */
export const Resurfacer: React.FC<{ pos: V3; yaw: number; spin: number; f: number; trail: number }> = ({ pos, yaw, spin, trail }) => (
  <group>
    {trail > 0.05 && <mesh rotation={[-Math.PI / 2, 0, -yaw + Math.PI / 2]} position={[pos[0] - Math.cos(yaw) * trail / 2, 0.015, pos[2] + Math.sin(yaw) * trail / 2]}>
      <planeGeometry args={[trail, 1.7]} /><meshBasicMaterial color="#f4fbff" transparent opacity={0.85} /></mesh>}
    <group position={pos} rotation={[0, yaw, 0]}>
      <Ink geo={<boxGeometry args={[2.6, 0.9, 1.5]} />} color="#3f9a8c" pos={[0, 0.75, 0]} />
      <Ink geo={<boxGeometry args={[1.3, 0.9, 1.45]} />} color="#e9e0c8" pos={[-0.55, 1.6, 0]} />
      <Ink geo={<boxGeometry args={[0.7, 0.5, 1.3]} />} color="#f2b632" pos={[1.0, 1.4, 0]} />
      <Ink geo={<boxGeometry args={[0.3, 0.5, 1.6]} />} color="#c43a2e" pos={[-1.45, 0.45, 0]} />
      <Ink geo={<cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />} color={INK} pos={[0.85, 1.85, 0]} />
      <Ink geo={<torusGeometry args={[0.18, 0.03, 6, 14]} />} color={INK} pos={[0.85, 2.1, 0]} rot={[Math.PI / 2, 0, 0]} />
      {[[0.9, 0.78], [-0.9, 0.78], [0.9, -0.78], [-0.9, -0.78]].map(([x, z], i) => <Wheel key={i} r={0.32} pos={[x, 0.32, z]} spin={spin} color="#2a2522" width={0.2} />)}
      <Ink geo={<sphereGeometry args={[0.1, 10, 8]} />} color="#fff4b0" pos={[1.32, 0.9, 0.5]} emissive="#a08020" />
      <Ink geo={<sphereGeometry args={[0.1, 10, 8]} />} color="#fff4b0" pos={[1.32, 0.9, -0.5]} emissive="#a08020" />
    </group>
  </group>
);
