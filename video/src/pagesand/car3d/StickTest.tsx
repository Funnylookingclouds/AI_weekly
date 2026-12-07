/** Pagesand stickman test: Bertha & sons sneak the Motorwagen out at dawn (A5-style stickmen in a 3D diorama). */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT, Grain, Vignette } from "../car/core";
import { Sandy } from "../car/sandy";
import { Ink, Wheel, useCanvasTex, CamRig, Cam, lerp, clamp, rnd, twos, FPS, INK } from "./kit3d";
import { Stick, Pose } from "./stick";
import words from "../data/pagesand-car-stick-test.words.json";
import meta from "../data/pagesand-car-stick-test.json";

type W = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
const WORDS = words as W[];
const META = meta as unknown as { segments: { id: string; start: number; end: number }[]; total: number };
const wf = (prefix: string, nth = 0) => Math.round(WORDS.filter((w) => w.word.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(prefix))[nth].start * FPS);
const sf = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.start * FPS);
const se = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.end * FPS);

const T = () => ({
  dawn: wf("dawn"), bertha: wf("bertha"), sons: wf("sons"), plan: sf("sneak_02"), take: wf("take"), without: wf("without"),
  story: sf("sneak_03"), wake: wf("wake"), sandy: sf("sneak_sandy"), sandyEnd: se("sneak_sandy"),
  start: se("sneak_sandy") + 8, putt: se("sneak_sandy") + 22, go: se("sneak_sandy") + 40,
});
export const STICK_DURATION = Math.round(META.total * FPS) + 150;
const pop = (f: number, a: number, d = 11, s = 170) => (f < a ? 0 : spring({ frame: f - a, fps: FPS, config: { damping: d, stiffness: s } }));
const talkAt = (f: number, seg: string) => { const t = f / FPS; const w = WORDS.find((x) => x.segment === seg && t >= x.start && t <= x.end); return w ? 0.35 + 0.5 * Math.abs(Math.sin(t * 22)) : 0; };

// ---------------------------------------------------------------- positions
const DOOR_B = [0.6, -1.7] as const;        // Benz house door
const SHOP = [5.9, 0.35] as const;          // workshop door
const carX = (f: number) => {
  const t = T();
  if (f < t.story + 6) return 6.9;
  if (f < t.start) return lerp(f, t.story + 6, t.start, 6.9, -8.5, (k) => k);
  if (f < t.go) return -8.5;
  return -8.5 - Math.pow(Math.max(0, f - t.go) / FPS, 1.6) * 3.2;
};
export const carZ = (f: number) => lerp(f, T().story + 2, T().story + 40, -2.6, 0);
const walkX = (f: number, delay: number) => lerp(f, T().bertha - 10 + delay, T().plan - 14 + delay, DOOR_B[0], SHOP[0] - delay * 0.03, (k) => k);

// ---------------------------------------------------------------- set
const facade = (c: CanvasRenderingContext2D, w: number, h: number, seed: number) => {
  c.fillStyle = ["#efe2c4", "#e9d6b0", "#f2e6cf"][seed % 3]; c.fillRect(0, 0, w, h);
  c.strokeStyle = "#4a3426"; c.lineWidth = 14;                                // timber frame
  c.strokeRect(7, 7, w - 14, h - 14); c.beginPath(); c.moveTo(0, h * 0.5); c.lineTo(w, h * 0.5); c.stroke();
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo((w / 4) * i, 0); c.lineTo((w / 4) * i, h); c.stroke(); }
  c.lineWidth = 9; c.beginPath(); c.moveTo(0, h * 0.5); c.lineTo(w / 4, 0); c.moveTo(w, h * 0.5); c.lineTo((w * 3) / 4, 0); c.stroke();
  for (const [x, y] of [[0.375, 0.25], [0.625, 0.25], [0.125, 0.72], [0.875, 0.72]]) {
    c.fillStyle = rnd(seed * 7 + x * 10 + y) > 0.6 ? "#f2b632" : "#3b4a5e"; c.fillRect(w * x - 28, h * y - 36, 56, 72);
    c.strokeStyle = "#2a1f18"; c.lineWidth = 6; c.strokeRect(w * x - 28, h * y - 36, 56, 72); c.beginPath(); c.moveTo(w * x, h * y - 36); c.lineTo(w * x, h * y + 36); c.stroke();
  }
};
const House: React.FC<{ x: number; w: number; h: number; seed: number }> = ({ x, w, h, seed }) => {
  const tex = useCanvasTex(512, 512, (c, cw, ch) => facade(c, cw, ch, seed), [seed]);
  return <group position={[x, 0, -4]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, 4]} /><meshToonMaterial map={tex} /></mesh>
    <mesh position={[0, h / 2, 0]} scale={1.015}><boxGeometry args={[w, h, 4]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <Ink geo={<cylinderGeometry args={[2.4, 2.4, w + 0.3, 3]} />} color={["#a8442c", "#8c3a2a", "#6e3a2e"][seed % 3]} pos={[0, h + 0.9, 0]} rot={[0, 0, Math.PI / 2]} scale={[1, 1, 0.9]} />
  </group>;
};

/** Karl's bedroom window (upstairs at x=0): live canvas with Karl asleep + snoring Zzz */
const KarlWindow: React.FC<{ f: number }> = ({ f }) => {
  const { cv, tex } = useMemo(() => { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 512; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return { cv, tex }; }, []);
  useLayoutEffect(() => {
    const c = cv.getContext("2d")!; const t = T(); const roll = f > t.wake && f < t.wake + 30 ? Math.sin((f - t.wake) / 30 * Math.PI) : 0;
    c.fillStyle = "#3b4a5e"; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#e9dcc0"; c.fillRect(40, 300, 432, 170); c.strokeStyle = INK; c.lineWidth = 10; c.strokeRect(40, 300, 432, 170);   // blanket
    c.fillStyle = "#fbfaf5"; c.beginPath(); c.arc(150 + roll * 30, 270, 70, 0, 7); c.fill(); c.stroke();                                  // head
    c.fillStyle = "#6b4a2b"; c.beginPath(); c.moveTo(95 + roll * 30, 290); c.quadraticCurveTo(150 + roll * 30, 390, 210 + roll * 30, 290); c.fill(); c.stroke(); // beard
    c.fillStyle = "#c44"; c.beginPath(); c.moveTo(90 + roll * 30, 225); c.lineTo(205 + roll * 30, 210); c.lineTo(250 + roll * 30, 150); c.closePath(); c.fill(); c.stroke(); // nightcap
    c.lineWidth = 7; [125, 175].forEach((x) => { c.beginPath(); c.arc(x + roll * 30, 262, 12, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); });
    c.fillStyle = "#fbfaf5"; c.font = "bold 70px serif";
    const ff = twos(f); for (let i = 0; i < 3; i++) { const a = ((ff + i * 20) % 60) / 60; c.globalAlpha = 1 - a; c.fillText("Z", 260 + a * 140 + i * 10, 220 - a * 160); } c.globalAlpha = 1;
    c.strokeStyle = "#2a1f18"; c.lineWidth = 26; c.strokeRect(0, 0, 512, 512); c.beginPath(); c.moveTo(256, 0); c.lineTo(256, 512); c.stroke();
    tex.needsUpdate = true;
  });
  return <mesh position={[0, 3.9, -1.97]}><planeGeometry args={[1.5, 1.5]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>;
};

const Workshop: React.FC = () => (
  <group position={[6.8, 0, -3.2]}>
    <Ink geo={<boxGeometry args={[4.6, 3.2, 5.2]} />} color="#7a5a3a" pos={[0, 1.6, 0]} />
    <mesh position={[-0.2, 1.25, 2.62]}><planeGeometry args={[2.6, 2.4]} /><meshBasicMaterial color="#1a120c" /></mesh>
    {/* open doors */}
    <Ink geo={<boxGeometry args={[1.3, 2.4, 0.08]} />} color="#5a3d26" pos={[-2.15, 1.25, 2.66]} />
    <Ink geo={<boxGeometry args={[1.3, 2.4, 0.08]} />} color="#5a3d26" pos={[1.75, 1.25, 2.66]} />
    <Ink geo={<cylinderGeometry args={[2.0, 2.0, 4.9, 3]} />} color="#4a3426" pos={[0, 3.9, 0]} rot={[Math.PI / 2, 0, Math.PI / 2]} scale={[0.75, 1, 1]} />
  </group>
);

/** Benz Patent-Motorwagen, facing -x, origin under the rear axle area */
const MotorWagen: React.FC<{ x: number; running: boolean; f: number }> = ({ x, running, f }) => {
  const spin = -x / 0.7;
  return <group position={[x, 0, 0]}>
    <Wheel r={0.7} pos={[0.5, 0.7, 0.75]} spin={spin} color="#2c2824" />
    <Wheel r={0.7} pos={[0.5, 0.7, -0.75]} spin={spin} color="#2c2824" />
    <Wheel r={0.42} pos={[-1.5, 0.42, 0]} spin={-x / 0.42} color="#2c2824" />
    <Ink geo={<boxGeometry args={[2.3, 0.1, 0.1]} />} color="#2c2824" pos={[-0.5, 0.75, 0.4]} />
    <Ink geo={<boxGeometry args={[2.3, 0.1, 0.1]} />} color="#2c2824" pos={[-0.5, 0.75, -0.4]} />
    <Ink geo={<boxGeometry args={[0.9, 0.35, 1.0]} />} color="#8a1f1a" pos={[0.1, 1.15, 0]} />
    <Ink geo={<boxGeometry args={[0.12, 0.55, 1.0]} />} color="#8a1f1a" pos={[0.55, 1.45, 0]} />
    <Ink geo={<cylinderGeometry args={[0.03, 0.03, 0.9, 6]} />} color="#2c2824" pos={[-0.55, 1.35, 0]} rot={[0, 0, 0.35]} />
    <group position={[0.85, 0.85, 0]} rotation={[0, running ? f * 0.9 : 0, 0]}>
      <Ink geo={<torusGeometry args={[0.38, 0.05, 6, 24]} />} color="#6d6862" rot={[Math.PI / 2, 0, 0]} />
      {[0, 1, 2].map((i) => <Ink key={i} geo={<boxGeometry args={[0.76, 0.03, 0.04]} />} color="#5a5550" rot={[0, (i * Math.PI) / 3, 0]} line={1.15} />)}
    </group>
    <Ink geo={<cylinderGeometry args={[0.2, 0.2, 0.55, 14]} />} color="#8a8580" pos={[0.75, 0.75, -0.35]} rot={[0, 0, Math.PI / 2]} />
  </group>;
};

const Sky: React.FC<{ f: number }> = ({ f }) => {
  const tex = useCanvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3d3a63"); g.addColorStop(0.45, "#a8608a"); g.addColorStop(0.72, "#f29b5a"); g.addColorStop(1, "#ffd99a"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const sunY = lerp(f, 0, T().plan, -1, 6);
  return <>
    <mesh position={[-10, 14, -60]}><planeGeometry args={[220, 50]} /><meshBasicMaterial map={tex} fog={false} depthWrite={false} /></mesh>
    <mesh position={[-24, sunY, -58]}><circleGeometry args={[4.2, 48]} /><meshBasicMaterial color="#ffe7a8" fog={false} /></mesh>
  </>;
};

const Street: React.FC = () => {
  const t = useCanvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = "#9c8c76"; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const ox = (y % 2) * 32; c.fillStyle = `hsl(32,${12 + rnd(x * 31 + y) * 10}%,${46 + rnd(x + y * 17) * 14}%)`; c.beginPath(); c.ellipse(x * 64 + ox + 32, y * 64 + 32, 28, 26, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(31,27,22,0.55)"; c.lineWidth = 4; c.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 8);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[-10, 0, 2]}><planeGeometry args={[120, 40]} /><meshToonMaterial map={t} /></mesh>;
};

// ---------------------------------------------------------------- characters per frame
type Cast = { b: { pos: [number, number, number]; pose: Pose }; e: { pos: [number, number, number]; pose: Pose }; r: { pos: [number, number, number]; pose: Pose } };
const castAt = (f: number): Cast => {
  const t = T(); const ph = twos(f) / 3.2;
  if (f < t.plan) {          // sneak from the house to the workshop
    const walking = f > t.bertha - 10 && f < t.plan - 14;
    const P = (d: number): Pose => ({ walk: walking ? ph + d : undefined, tip: walking, face: 1, mood: "sneaky", look: -0.4 });
    const wz = (d: number, z0: number) => lerp(f, t.bertha + 40 + d, t.plan - 14 + d, z0, z0 + 1.6);
    return { b: { pos: [walkX(f, 0), 0, wz(0, -1.3)], pose: P(0) }, e: { pos: [walkX(f, 18) - 0.9, 0, wz(18, -1.0)], pose: P(1.5) }, r: { pos: [walkX(f, 30) - 1.7, 0, wz(30, -0.7)], pose: P(3) } };
  }
  if (f < t.story) {         // plan + shush (close-ups at the workshop door)
    const sh = f > t.without - 6 ? Math.min(1, (f - t.without + 6) / 8) : 0;
    return {
      b: { pos: [SHOP[0], 0, SHOP[1] + 0.15], pose: { front: true, mood: sh > 0.5 ? "sneaky" : "happy", talk: 0, shush: sh, blink: (f % 80) < 3 } },
      e: { pos: [SHOP[0] - 0.85, 0, SHOP[1] - 0.35], pose: { front: true, mood: sh > 0.5 ? "sneaky" : "neutral", look: 0.6 } },
      r: { pos: [SHOP[0] + 0.85, 0, SHOP[1] - 0.35], pose: { front: true, mood: sh > 0.5 ? "happy" : "neutral", look: -0.6, face: -1 } },
    };
  }
  const cx = carX(f);
  if (f < t.start) {         // pushing the car down the street (facing -x)
    const P = (d: number): Pose => ({ walk: ph * 0.8 + d, push: true, face: -1, mood: "strain" });
    return { b: { pos: [cx + 1.75, 0, 0.05], pose: P(0) }, e: { pos: [cx + 1.6, 0, -0.6], pose: P(1.7) }, r: { pos: [cx + 1.65, 0, 0.62], pose: P(3.1) } };
  }
  if (f < t.go) {            // Bertha cranks the flywheel, boys hop on
    return {
      b: { pos: [cx + 1.5, 0, 0.75], pose: { crank: f / 2.2, face: -1, mood: f > t.putt ? "happy" : "strain" } },
      e: { pos: [cx + 0.1, 0.95, -0.25], pose: { sit: true, face: -1, mood: f > t.putt ? "shock" : "neutral" } },
      r: { pos: [cx + 0.1, 0.95, 0.25], pose: { sit: true, face: -1, mood: f > t.putt ? "happy" : "neutral" } },
    };
  }
  return {                   // driving away, all aboard
    b: { pos: [cx + 0.1, 0.95, 0], pose: { sit: true, face: -1, mood: "happy" } },
    e: { pos: [cx + 0.15, 0.95, -0.42], pose: { sit: true, face: -1, mood: "happy", wave: f / 3 } },
    r: { pos: [cx + 0.15, 0.95, 0.42], pose: { sit: true, face: -1, mood: "happy", wave: f / 3 + 1 } },
  };
};

// ---------------------------------------------------------------- shots (hard cuts)
const shotAt = (f: number): { cam: Cam; id: string } => {
  const t = T();
  if (f < t.plan) {
    const bx = walkX(f, 10);
    const est = { pos: [-9, 6.5, 15] as [number, number, number], look: [2, 1.8, -2] as [number, number, number], fov: 40 };
    const trk = { pos: [bx - 1.6, 1.7, 5.2] as [number, number, number], look: [bx + 0.6, 1.2, -1.3] as [number, number, number], fov: 38 };
    const k = lerp(f, t.dawn - 10, t.bertha + 10, 0, 1);
    const v = (a: number[], b: number[]) => a.map((x, i) => x + (b[i] - x) * k) as [number, number, number];
    return { id: "walk", cam: { pos: v(est.pos, trk.pos), look: v(est.look, trk.look), fov: est.fov + (trk.fov - est.fov) * k } };
  }
  if (f < t.take) return { id: "cu1", cam: { pos: [SHOP[0], 1.45, SHOP[1] + lerp(f, t.plan, t.take, 2.6, 2.1)], look: [SHOP[0], 1.35, SHOP[1]], fov: 30 } };
  if (f < t.without - 8) return { id: "karl", cam: { pos: [0.4, 3.9, lerp(f, t.take, t.without, 2.6, 2.2)], look: [0, 3.9, -2], fov: 32 } };
  if (f < t.story) return { id: "cu2", cam: { pos: [SHOP[0], 1.5, SHOP[1] + lerp(f, t.without - 8, t.story, 3.8, 3.3)], look: [SHOP[0], 1.15, SHOP[1]], fov: 34 } };
  if (f < t.wake - 4) { const cx = carX(f); return { id: "push", cam: { pos: [cx + 4.4, 3.3, 3.6], look: [cx + 0.7, 0.9, carZ(f)], fov: 40 } }; }
  if (f < t.wake + 32) return { id: "karl2", cam: { pos: [0.3, 3.9, 2.3], look: [0, 3.9, -2], fov: 32 } };
  if (f < t.start) { const cx = carX(f); return { id: "wide", cam: { pos: [cx - 1.5, 2.6, 7.0], look: [cx + 0.6, 1.0, 0], fov: 38 } }; }
  return { id: "end", cam: { pos: [-5.5, 1.9, 6.0], look: [-10, 1.1, -0.3], fov: 40 } };
};

// ---------------------------------------------------------------- captions + overlays
const GROUPS = (() => {
  const out: { s: number; e: number; words: W[] }[] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length >= 3 || /[.,!?;:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push({ s: cur[0].start, e: cur[cur.length - 1].end, words: cur }); cur = []; } });
  return out.filter((g) => !g.words[0].segment.includes("sandy"));
})();
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS; const g = GROUPS.find((x) => t >= x.s - 0.05 && t <= x.e + 0.2); if (!g) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", gap: 20 }}>
    {g.words.map((w, i) => { const act = t >= w.start && t <= w.end + 0.08; return <span key={i} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 66, color: w.keyword ? "#f2b632" : "#fff", WebkitTextStroke: "10px #1f1b16", paintOrder: "stroke", opacity: t >= w.start - 0.03 ? 1 : 0.45, borderBottom: act ? "7px solid #f2b632" : "7px solid transparent" }}>{w.display}</span>; })}
  </div>;
};
const Tag: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; rot?: number; bg?: string; color?: string; size?: number }> = ({ x, y, s, children, rot = -3, bg = "#fbf4e2", color = INK, size = 44 }) =>
  s <= 0.01 ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color, fontFamily: FONT.slab, fontSize: size, padding: "6px 22px", border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</div>;

const Overlay: React.FC<{ f: number; shot: string }> = ({ f, shot }) => {
  const t = T();
  return <>
    {shot === "walk" && <Tag x={420} y={140} s={pop(f, 6)} rot={-3} size={46}>MANNHEIM · AUGUST 1888</Tag>}
    {shot === "walk" && f > t.dawn && <Tag x={1560} y={150} s={pop(f, t.dawn)} rot={4} size={38} bg="#f2b632">DAWN ☀</Tag>}
    {shot === "cu1" && <Tag x={1450} y={220} s={pop(f, t.plan + 6)} rot={4} size={50} bg="#f2b632">THE PLAN</Tag>}
    {shot === "karl" && <Tag x={1420} y={200} s={pop(f, t.take + 4)} rot={-3} size={40}>KARL · ASLEEP</Tag>}
    {shot === "cu2" && f > t.without && <Tag x={1450} y={200} s={pop(f, t.without + 4)} rot={-5} size={58} bg="#d9483b" color="#fbf4e2">SHHH!</Tag>}
    {shot === "push" && <Tag x={400} y={140} s={pop(f, t.story + 8)} rot={-4} size={36} bg="#d9483b" color="#fbf4e2">THE STORY GOES…</Tag>}
    {shot === "push" && <Tag x={1500} y={150} s={pop(f, t.story + 40)} rot={3} size={34}>ENGINE OFF · PUSH POWER</Tag>}
    {shot === "end" && f > t.putt && f < t.putt + 80 && <svg width={1920} height={1080} style={{ position: "absolute" }}><g transform={`translate(1560 190) scale(${pop(f, t.putt, 8, 240) * 0.7}) rotate(-6)`}>
      {[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 110} ${Math.sin(a) * 70} L${Math.cos(a + 0.17) * 250} ${Math.sin(a + 0.17) * 170} L${Math.cos(a + 0.34) * 110} ${Math.sin(a + 0.34) * 70}`} fill="#f2b632" stroke={INK} strokeWidth={6} />; })}
      <ellipse rx={210} ry={120} fill="#f2b632" stroke={INK} strokeWidth={8} /><text textAnchor="middle" y={26} fontFamily={FONT.slab} fontSize={84} fill="#d9483b" stroke={INK} strokeWidth={3}>PUTT-PUTT!</text></g></svg>}
    {shot === "end" && f > t.go + 40 && <div style={{ position: "absolute", left: 960, top: 300, transform: `translate(-50%,-50%) scale(${pop(f, t.go + 40)})`, textAlign: "center" }}>
      <div style={{ fontFamily: FONT.slab, fontSize: 96, color: "#fbf4e2", textShadow: `6px 6px 0 ${INK}` }}>THE GREAT ESCAPE</div>
      <div style={{ fontFamily: FONT.slab, fontSize: 36, color: "#f2b632", textShadow: `3px 3px 0 ${INK}`, letterSpacing: 4 }}>PAGESAND · STICKMAN TEST</div></div>}
  </>;
};

const Smoke: React.FC<{ f: number; x: number }> = ({ f, x }) => {
  const puff = useCanvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 60); g.addColorStop(0, "rgba(120,110,100,0.9)"); g.addColorStop(1, "rgba(120,110,100,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const t = T(); if (f < t.putt) return null;
  return <>{[...Array(8)].map((_, i) => { const age = ((twos(f) + i * 6) % 48) / 48; return <sprite key={i} position={[x + 1.2 + age * 2.2, 0.8 + age * 1.2, 0.4]} scale={[0.4 + age * 1.4, 0.4 + age * 1.4, 1]}><spriteMaterial map={puff} transparent opacity={(1 - age) * 0.7} depthWrite={false} /></sprite>; })}</>;
};

/** the stickman world at test-local frame f (no captions/audio) – for embedding in an episode */
export const StickWorld: React.FC<{ f: number }> = ({ f }) => {
  const { cam, id } = shotAt(f); const cast = castAt(f); const cx = carX(f); const t = T();
  return <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
      <CamRig c={cam} />
      <StickSet f={f} cx={cx} cast={cast} t={t} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(90,40,90,0.10), rgba(255,170,90,0.10))", mixBlendMode: "multiply" }} />
    <Overlay f={f} shot={id} />
    <Grain id="gsw" o={0.25} />
    <Vignette a={0.4} />
  </AbsoluteFill>;
};

const StickSet: React.FC<{ f: number; cx: number; cast: Cast; t: ReturnType<typeof T> }> = ({ f, cx, cast, t }) => <>
        <color attach="background" args={["#f2b48a"]} />
        <fog attach="fog" args={["#e9a982", 18, 70]} />
        <ambientLight intensity={1.0} color="#d4c4ee" />
        <directionalLight position={[-20, 7, 10]} intensity={2.2} color="#ffc98a" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={12} shadow-camera-bottom={-8} />
        <Sky f={f} />
        <Street />
        {[[-17.3, 4.4, 5, 1], [-12.8, 4.4, 6, 2], [-8.2, 4.6, 4.6, 0], [-3.6, 4.4, 5.6, 1], [0, 2.6, 5.4, 3], [2.95, 3.0, 5.0, 2]].map(([x, w, h, s], i) => <House key={i} x={x} w={w} h={h} seed={s} />)}
        <KarlWindow f={f} />
        <mesh position={[DOOR_B[0], 1.05, -1.98]}><planeGeometry args={[0.9, 2.1]} /><meshBasicMaterial color="#3a2618" /></mesh>
        <Workshop />
        {[...Array(10)].map((_, i) => <mesh key={i} position={[-40 + i * 9, 4 + rnd(i) * 3, -22]}><boxGeometry args={[7, 8 + rnd(i * 3) * 6, 1]} /><meshBasicMaterial color="#8a5a6a" /></mesh>)}
        <group position={[0, 0, carZ(f)]}><MotorWagen x={cx} running={f > t.putt} f={f} /><Smoke f={f} x={cx} /></group>
        <Stick costume="bertha" pose={cast.b.pose} pos={cast.b.pos} h={1.75} f={f} />
        <Stick costume="boy1" pose={cast.e.pose} pos={cast.e.pos} h={1.55} f={f} />
        <Stick costume="boy2" pose={cast.r.pose} pos={cast.r.pos} h={1.42} f={f} />
</>;

export const StickTest: React.FC = () => {
  const f = useCurrentFrame(); const t = T();
  const { cam, id } = shotAt(f); const cast = castAt(f); const cx = carX(f);
  const sandyS = f > t.sandy - 6 && f < t.sandyEnd + 14 ? pop(f, t.sandy - 6) : 0;
  const fade = interpolate(f, [STICK_DURATION - 18, STICK_DURATION - 2], [0, 1], clamp);
  const cutFlash = [t.plan, t.take, t.without - 8, t.story, t.wake - 4, t.wake + 32, t.start].some((c) => f >= c && f < c + 3) ? 0.5 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
        <CamRig c={cam} />
        <color attach="background" args={["#f2b48a"]} />
        <fog attach="fog" args={["#e9a982", 18, 70]} />
        <ambientLight intensity={1.0} color="#d4c4ee" />
        <directionalLight position={[-20, 7, 10]} intensity={2.2} color="#ffc98a" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={12} shadow-camera-bottom={-8} />
        <Sky f={f} />
        <Street />
        {[[-17.3, 4.4, 5, 1], [-12.8, 4.4, 6, 2], [-8.2, 4.6, 4.6, 0], [-3.6, 4.4, 5.6, 1], [0, 2.6, 5.4, 3], [2.95, 3.0, 5.0, 2]].map(([x, w, h, s], i) => <House key={i} x={x} w={w} h={h} seed={s} />)}
        <KarlWindow f={f} />
        {/* door of the Benz house */}
        <mesh position={[DOOR_B[0], 1.05, -1.98]}><planeGeometry args={[0.9, 2.1]} /><meshBasicMaterial color="#3a2618" /></mesh>
        <Workshop />
        {/* far rooftops silhouette */}
        {[...Array(10)].map((_, i) => <mesh key={i} position={[-40 + i * 9, 4 + rnd(i) * 3, -22]}><boxGeometry args={[7, 8 + rnd(i * 3) * 6, 1]} /><meshBasicMaterial color="#8a5a6a" /></mesh>)}
        <group position={[0, 0, carZ(f)]}><MotorWagen x={cx} running={f > t.putt} f={f} /><Smoke f={f} x={cx} /></group>
        <Stick costume="bertha" pose={cast.b.pose} pos={cast.b.pos} h={1.75} f={f} />
        <Stick costume="boy1" pose={cast.e.pose} pos={cast.e.pos} h={1.55} f={f} />
        <Stick costume="boy2" pose={cast.r.pose} pos={cast.r.pos} h={1.42} f={f} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(90,40,90,0.10), rgba(255,170,90,0.10))", mixBlendMode: "multiply" }} />
      <Overlay f={f} shot={id} />
      {sandyS > 0.01 && <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={`translate(1680 ${1060 + (1 - sandyS) * 320})`}><Sandy era="brand" f={f} s={0.75} open={talkAt(f, "sneak_sandy")} mood="smug" /></g>
        <g transform={`translate(1060 600) scale(${sandyS})`}><rect x={0} y={0} width={500} height={130} rx={24} fill="#fbf4e2" stroke={INK} strokeWidth={6} /><path d="M440 128 L500 190 L470 128 Z" fill="#fbf4e2" stroke={INK} strokeWidth={6} />
          <text x={250} y={58} textAnchor="middle" fontFamily={FONT.fred} fontWeight={700} fontSize={36} fill={INK}>History&apos;s first getaway car.</text>
          <text x={250} y={104} textAnchor="middle" fontFamily={FONT.fred} fontWeight={700} fontSize={36} fill="#d9483b">Pushed by hand.</text></g></svg>}
      <Grain id="gst" o={0.25} />
      <Vignette a={0.4} />
      <Captions f={f} />
      <div style={{ position: "absolute", right: 36, top: 26, fontFamily: FONT.slab, fontSize: 26, color: "#fbf4e2", opacity: 0.75, textShadow: `2px 2px 0 ${INK}` }}>PAGESAND · STICKMAN TEST</div>
      <AbsoluteFill style={{ background: "#fbf4e2", opacity: cutFlash * 0.4 }} />
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("pagesand/carstick/vo.mp3")} />
      <Audio src={staticFile("pagesand/car/music.mp3")} startFrom={121 * FPS} volume={(fr) => 0.8 * interpolate(fr, [STICK_DURATION - 30, STICK_DURATION], [1, 0], clamp)} />
      {[[t.take, "whoosh", 0.6], [t.take + 4, "snore", 0.7], [t.without - 8, "whoosh", 0.6], [t.without + 4, "stamp", 0.6], [t.story, "whoosh", 0.6], [t.wake - 4, "whoosh", 0.5], [t.wake, "snore", 0.7],
        [t.sandy - 6, "bloop", 0.6], [t.start, "whoosh", 0.5], [t.putt - 6, "putt", 1.0], [t.go + 40, "ding", 0.6], [t.dawn, "sparkle", 0.4]]
        .map(([at, n, v], i) => <Sequence key={i} from={at as number} durationInFrames={120}><Audio src={staticFile(`pagesand/${n === "putt" || n === "snore" ? "carstick" : "car"}/${n}.mp3`)} volume={v as number} /></Sequence>)}
    </AbsoluteFill>
  );
};
