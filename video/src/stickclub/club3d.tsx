/** Stickman-world comedy club (3D paper/toon set) for AI Bounce joke shorts: brick wall, curtains, neon sign,
 * wooden stage, mic stand, spotlight cone, stool, stickman audience silhouettes in the foreground. */
import React from "react";
import * as THREE from "three";
import { Ink, INK, useCanvasTex, rnd } from "../pagesand/car3d/kit3d";

export const Club3D: React.FC<{ f: number; tint?: string; neon?: number }> = ({ f, tint = "#ffd59a", neon = 1 }) => {
  const brick = useCanvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = "#5a2a24"; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 44) for (let x = (y / 44) % 2 ? -50 : 0; x < w; x += 100) { c.fillStyle = `hsl(${8 + rnd(x * 7 + y) * 10},${38 + rnd(x + y * 3) * 15}%,${26 + rnd(x * 3 + y) * 10}%)`; c.fillRect(x + 3, y + 3, 94, 38); }
    const g = c.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h * 0.42, w * 0.7); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(10,5,15,0.65)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const curtain = useCanvasTex(256, 1024, (c, w, h) => { for (let x = 0; x < w; x++) { const s = 0.55 + 0.45 * Math.sin(x / w * Math.PI * 6); c.fillStyle = `rgb(${Math.round(120 + 70 * s)},${Math.round(18 + 14 * s)},${Math.round(30 + 14 * s)})`; c.fillRect(x, 0, 1, h); } c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, h - 80, w, 80); });
  const sign = useCanvasTex(1024, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.lineJoin = "round";
    const glow = (txt: string, y: number, size: number, col: string) => { c.font = `900 ${size}px sans-serif`; c.textAlign = "center"; c.shadowColor = col; c.shadowBlur = 40; c.fillStyle = col; c.fillText(txt, w / 2, y); c.shadowBlur = 12; c.fillStyle = "#ffffff"; c.globalAlpha = 0.55; c.fillText(txt, w / 2, y); c.globalAlpha = 1; };
    c.strokeStyle = "#ff4fb3"; c.shadowColor = "#ff4fb3"; c.shadowBlur = 30; c.lineWidth = 10; c.beginPath(); c.roundRect(40, 40, w - 80, h - 80, 40); c.stroke(); c.shadowBlur = 0;
    glow("AI BOUNCE", 210, 150, "#28d7f0"); glow("COMEDY CLUB", 370, 110, "#ff4fb3");
  });
  const wood = useCanvasTex(512, 256, (c, w, h) => { c.fillStyle = "#8a5a34"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { c.fillStyle = `rgba(50,25,10,${0.15 + rnd(x) * 0.2})`; c.fillRect(x, 0, 62, h); c.fillStyle = INK; c.fillRect(x + 62, 0, 2, h); } });
  const cone = useCanvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(255,240,210,0.0)"); g.addColorStop(0.15, "rgba(255,240,210,0.5)"); g.addColorStop(1, "rgba(255,240,210,0.05)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const flick = neon * (0.85 + 0.15 * Math.sin(f * 0.9) * Math.sin(f * 0.23));
  return <group>
    <mesh position={[0, 3.5, -2.5]}><planeGeometry args={[12, 9]} /><meshToonMaterial map={brick} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 2.55, 2.6, -1.8]}><planeGeometry args={[1.6, 5.4]} /><meshToonMaterial map={curtain} side={THREE.DoubleSide} /></mesh>)}
    <mesh position={[0, 5.0, -1.75]}><planeGeometry args={[6.8, 0.9]} /><meshToonMaterial map={curtain} /></mesh>
    <mesh position={[0, 3.55, -2.45]}><planeGeometry args={[3.0, 1.5]} /><meshBasicMaterial map={sign} transparent opacity={flick} toneMapped={false} /></mesh>
    <pointLight position={[0, 3.5, -1.6]} intensity={6 * flick} distance={5} color="#c86bff" />
    {/* stage */}
    <mesh position={[0, 0.25, -0.6]} receiveShadow castShadow><boxGeometry args={[6, 0.5, 3.4]} /><meshToonMaterial attach="material-0" color="#5a3a22" /><meshToonMaterial attach="material-1" color="#5a3a22" /><meshToonMaterial attach="material-2" map={wood} /><meshToonMaterial attach="material-3" color="#3a2416" /><meshToonMaterial attach="material-4" color="#4a2e1a" /><meshToonMaterial attach="material-5" color="#4a2e1a" /></mesh>
    <mesh position={[0, 0.25, -0.6]} scale={[1.006, 1.03, 1.006]}><boxGeometry args={[6, 0.5, 3.4]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}><planeGeometry args={[20, 10]} /><meshToonMaterial color="#1e1418" /></mesh>
    {/* mic stand */}
    <group position={[0.75, 0.5, 0.2]}>
      <Ink geo={<cylinderGeometry args={[0.16, 0.18, 0.04, 16]} />} color="#2a2a30" pos={[0, 0.02, 0]} />
      <Ink geo={<cylinderGeometry args={[0.015, 0.015, 1.3, 8]} />} color="#2a2a30" pos={[0, 0.65, 0]} line={1.3} />
    </group>
    {/* stool */}
    <group position={[-1.3, 0.5, -0.4]}>
      <Ink geo={<cylinderGeometry args={[0.22, 0.22, 0.06, 18]} />} color="#c43a2e" pos={[0, 0.72, 0]} />
      {[0, 1, 2].map((i) => <Ink key={i} geo={<cylinderGeometry args={[0.02, 0.025, 0.72, 6]} />} color="#2a2a30" pos={[Math.cos(i * 2.1) * 0.13, 0.36, Math.sin(i * 2.1) * 0.13]} line={1.2} />)}
    </group>
    {/* spotlight */}
    <mesh position={[0, 2.95, 0.1]}><coneGeometry args={[1.1, 4.8, 32, 1, true]} /><meshBasicMaterial map={cone} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} color={tint} /></mesh>
    <spotLight position={[0, 5.4, 1.6]} target-position={[0, 0.5, 0]} angle={0.42} penumbra={0.6} intensity={22} distance={12} color={tint} castShadow shadow-mapSize={[1024, 1024]} />
  </group>;
};

/** foreground audience: rows of stickman heads seen from behind, laughing = bob + "HA!" handled in HTML */
/** front-row café table for a heckler */
export const Table3D: React.FC<{ pos: [number, number, number] }> = ({ pos }) => <group position={pos}>
  <Ink geo={<cylinderGeometry args={[0.45, 0.45, 0.05, 24]} />} color="#2e2a36" pos={[0, 0.75, 0]} line={1.04} />
  <Ink geo={<cylinderGeometry args={[0.04, 0.05, 0.75, 8]} />} color="#2a2a30" pos={[0, 0.37, 0]} />
  <Ink geo={<cylinderGeometry args={[0.04, 0.03, 0.14, 10]} />} color="#f2b632" pos={[0.28, 0.85, 0.1]} line={1.15} />
  <pointLight position={[0.28, 0.95, 0.1]} intensity={1.2} distance={1.5} color="#ffb34a" />
</group>;

export const Audience3D: React.FC<{ f: number; laugh: number }> = ({ f, laugh }) => {
  const tex = useCanvasTex(1536, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
      const x = 90 + i * 170 + (row % 2) * 85 + rnd(i * 5 + row) * 20, y = 160 + row * 170;
      c.fillStyle = "#14101a"; c.strokeStyle = "#3a2a4a"; c.lineWidth = 6;
      c.beginPath(); c.moveTo(x - 70, h); c.quadraticCurveTo(x - 70, y + 70, x, y + 70); c.quadraticCurveTo(x + 70, y + 70, x + 70, h); c.fill(); c.stroke();
      c.beginPath(); c.arc(x, y, 62, 0, Math.PI * 2); c.fill(); c.stroke();
      if (rnd(i * 9 + row) > 0.6) { c.fillStyle = "#14101a"; c.beginPath(); c.ellipse(x, y - 52, 70, 14, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.arc(x, y - 56, 44, Math.PI, 0); c.fill(); }
    }
  });
  return <group>
    {[0, 1].map((k) => <mesh key={k} position={[k ? 0.35 : -0.2, 0.2 + Math.abs(Math.sin(f * 0.45 + k * 1.3)) * 0.06 * laugh, 3.4 + k * 0.5]}><planeGeometry args={[5.6, 1.85]} /><meshBasicMaterial map={tex} transparent alphaTest={0.05} /></mesh>)}
  </group>;
};
