/** AI Bounce pilot – "AI Won't Replace You" (music-driven, no voice). 1080×1920, 60 fps, ≈22.8 s.
 * A white stickman ("YOU") climbs an endless neon staircase in a dark void; glowing purple fears block the way;
 * Bouncy drops in on the beat and becomes the "AI" tool that smashes them. Every hit is locked to the beat (86 BPM). */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { CamRig, Cam, INK, shake } from "../pagesand/car3d/kit3d";
import { Stick, Pose } from "../pagesand/car3d/stick";
import { Bouncy3D } from "../stickclub/cast3d";
import { Wordmark } from "../brand/Brand";

const FPS = 60, BEAT = 60 / 86;
const bf = (n: number) => Math.round(n * BEAT * FPS);
export const STAIRS_DURATION = bf(32) + 40;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type V3 = [number, number, number];
const SX = 0.45, SY = 0.28;                                  // step run / rise
const stepPos = (s: number, z = 0): V3 => [s * SX, s * SY + SY, z];
const keys = (f: number, k: [number, number][], e = Easing.inOut(Easing.quad)) => interpolate(f, k.map((x) => bf(x[0])), k.map((x) => x[1]), { ...clamp, easing: e });

// ---------------------------------------------------------------- choreography (beats)
const YOU_S: [number, number][] = [[0, 0], [4, 6], [5.5, 7.5], [6, 7.5], [6.6, 6.6], [8, 7.2], [12, 8.2], [13, 8.4], [14, 9.4], [16, 11.4], [18, 13.4], [20, 16.0], [22, 17.0], [24, 31.0], [32, 31.6]];
const HITS = { fail: 6, fear: 14, late: 16, phone: 18, imp: 20 };
const youS = (f: number) => keys(f, YOU_S, Easing.linear);
const fearS = (f: number) => keys(f, [[4, 11], [5.5, 8.6], [8, 8.6], [13, 10.4]]);
type Foe = { id: string; label: string; s: (f: number) => number; z: number; from: number; hit: number; tall?: number };
const FOES: Foe[] = [
  { id: "fear", label: "FEAR OF AI", s: fearS, z: 0.35, from: 4, hit: HITS.fear, tall: 2.05 },
  { id: "late", label: "\"TOO LATE TO LEARN\"", s: () => 12.6, z: -0.7, from: 4.5, hit: HITS.late, tall: 1.9 },
  { id: "imp", label: "IMPOSTER SYNDROME", s: () => 17.2, z: 0.2, from: 19, hit: HITS.imp, tall: 2.1 },
];
const PHONE_Z = 0.85;
/** phone floats right in front of YOU while tempting, then retreats up the stairs (hit at step ~14.6) */
const phonePos = (f: number): V3 => { const s = keys(f, [[8, 9.6], [9, 9.4], [12.6, 9.6], [13.4, 14.6]]); const p = stepPos(s, PHONE_Z); return [p[0], p[1] + 1.25 + keys(f, [[8, 1.6], [9, 0], [12.6, 0], [13.4, 0.3]]), p[2]]; };

// ---------------------------------------------------------------- helpers
const useLiveTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const { cv, tex } = useMemo(() => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return { cv, tex }; }, []);
  useLayoutEffect(() => { draw(cv.getContext("2d")!); tex.needsUpdate = true; });
  return tex;
};
const glowTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t = new THREE.CanvasTexture(c); return t; }; })();
const Glow: React.FC<{ pos: V3; size: number; color: string; o?: number }> = ({ pos, size, color, o = 1 }) =>
  <sprite position={pos} scale={[size, size, 1]}><spriteMaterial map={glowTex()} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>;

const Stairs: React.FC<{ f: number; you: number }> = ({ f, you }) => {
  const drop = f >= bf(13) && f < bf(24); const ph = ((f / FPS) / BEAT) % 1; const pulse = drop ? Math.pow(1 - ph, 3) : 0;
  return <group>
    {[...Array(46)].map((_, k) => { const i = k - 8; const lit = you > i - 0.5; const top = i >= 31;
      return <group key={i} position={[i * SX + SX / 2, (i + 1) * SY - 0.25, 0]}>
        <mesh receiveShadow><boxGeometry args={[top ? SX * 1.02 : SX * 1.02, 0.5, 3.2]} /><meshToonMaterial color={top ? "#4a4578" : "#3b3766"} /></mesh>
        <mesh position={[-SX / 2 + 0.02, 0.24, 0]}><boxGeometry args={[0.05, 0.035, 3.2]} /><meshBasicMaterial color={lit ? (i % 2 ? "#28d7f0" : "#ff4fb3") : "#5a4a9a"} transparent opacity={lit ? 0.75 + 0.25 * pulse : 0.35} /></mesh>
      </group>; })}
    {/* summit platform */}
    <mesh position={[31 * SX + 3, 32 * SY - 0.25, 0]} receiveShadow><boxGeometry args={[6, 0.5, 3.2]} /><meshToonMaterial color="#2c2a44" /></mesh>
  </group>;
};

const Puff: React.FC<{ at: number; f: number; pos: V3; color: string; n?: number }> = ({ at, f, pos, color, n = 26 }) => {
  const k = (f - at) / FPS; if (k < 0 || k > 1.3) return null;
  return <group position={pos}>{[...Array(n)].map((_, i) => { const a = i * 2.39, e = Math.sin(i * 1.7) * 0.8; const r = 0.15 + k * (0.9 + (i % 5) * 0.18);
    return <mesh key={i} position={[Math.cos(a) * r, Math.sin(e) * r * 0.8 + k * 0.4, Math.sin(a) * r * 0.6]}><sphereGeometry args={[0.035 + (i % 3) * 0.022, 8, 6]} /><meshBasicMaterial color={color} transparent opacity={0.7 * Math.max(0, 1 - k / 1.1)} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>; })}</group>;
};

const Phone: React.FC<{ f: number; pos: V3; broken: number }> = ({ f, pos, broken }) => {
  const scr = useLiveTex(256, 460, (c) => {
    c.fillStyle = "#120a1e"; c.fillRect(0, 0, 256, 460); const off = (f * 4) % 120;
    for (let i = -1; i < 6; i++) { const y = i * 120 - off + 20; c.fillStyle = ["#ff4fb3", "#28d7f0", "#f2b632", "#7a5cff"][(i + 40 + Math.floor(f / 30)) % 4]; c.fillRect(18, y, 220, 84); c.fillStyle = "rgba(255,255,255,0.8)"; c.fillRect(30, y + 60, 120, 10); c.beginPath(); c.arc(206, y + 66, 9, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#ff3b5c"; c.beginPath(); c.arc(220, 30, 22, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fff"; c.font = "bold 26px sans-serif"; c.textAlign = "center"; c.fillText("99+", 220, 39);
  });
  if (broken > 1.2) return null;
  const bob = Math.sin(f / 18) * 0.06;
  if (broken > 0) return <group position={pos}>{[...Array(10)].map((_, i) => <mesh key={i} position={[Math.cos(i * 2.1) * broken * 1.6, Math.sin(i * 1.3) * broken * 1.2 - broken * broken, Math.sin(i * 2.7) * broken]} rotation={[i, i * 2, broken * 6]}><boxGeometry args={[0.16, 0.22, 0.03]} /><meshBasicMaterial map={scr} transparent opacity={1 - broken / 1.2} /></mesh>)}</group>;
  return <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, -0.35, Math.sin(f / 25) * 0.08]} scale={0.72}>
    <mesh><boxGeometry args={[0.6, 1.08, 0.07]} /><meshToonMaterial color="#111018" /></mesh>
    <mesh position={[0, 0, 0.037]}><planeGeometry args={[0.52, 0.96]} /><meshBasicMaterial map={scr} /></mesh>
    <Glow pos={[0, 0, -0.1]} size={2.6} color="#ff4fb3" o={0.55} />
  </group>;
};

// ---------------------------------------------------------------- camera
const youPos = (f: number): V3 => stepPos(youS(f));
const camAt = (f: number): Cam => {
  const p = youPos(f);
  const base: Cam = { pos: [p[0] - 1.1, p[1] + 1.7, 4.9], look: [p[0] + 0.75, p[1] + 1.05, 0], fov: 50 };
  const tempt = interpolate(f, [bf(8), bf(11), bf(12.8), bf(13)], [0, 1, 1, 0], clamp);
  const end = interpolate(f, [bf(24), bf(26)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const top = stepPos(31.3);
  const tc: Cam = { pos: [top[0] - 3.2, top[1] + 0.6, 7.6], look: [top[0] + 0.6, top[1] + 1.6, 0], fov: 50 };
  const mix = (a: number[], b: number[], k: number) => a.map((x, i) => x + (b[i] - x) * k) as V3;
  let c: Cam = { pos: mix(base.pos, [p[0] - 0.4, p[1] + 1.3, 3.9], tempt), look: mix(base.look, [p[0] + 0.9, p[1] + 1.25, 0.4], tempt), fov: base.fov - tempt * 4 };
  c = { pos: mix(c.pos, tc.pos, end), look: mix(c.look, tc.look, end), fov: c.fov + (tc.fov - c.fov) * end };
  const punch = Object.values(HITS).reduce((a, h) => a + (f >= bf(h) ? Math.exp(-(f - bf(h)) / 7) : 0), 0) + (f >= bf(13) ? Math.exp(-(f - bf(13)) / 8) : 0);
  return { ...c, fov: c.fov * (1 - 0.1 * Math.min(1, punch)) };
};
const projectTo = (c: Cam, p: V3) => { const pc = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.1, 400); pc.position.set(...c.pos); pc.lookAt(...c.look); pc.updateMatrixWorld(); const q = new THREE.Vector3(...p).project(pc); return { x: (q.x + 1) / 2 * 1080, y: (1 - q.y) / 2 * 1920, vis: q.z < 1 }; };

// Bouncy: drops in on b13, jumps to YOU's hand, thrown at each foe (lands exactly on the beat), comes back
const handPos = (f: number): V3 => { const p = youPos(f); return [p[0] + 0.38, p[1] + 1.25, p[2] + 0.25]; };
const foeHead = (foe: Foe, f: number): V3 => { const p = stepPos(foe.s(f), foe.z); return [p[0], p[1] + (foe.tall ?? 2) * 0.82, p[2]]; };
const bouncyState = (f: number): { pos: V3; scale: number; legs: boolean; spin: number } => {
  if (f < bf(13) - 24) return { pos: [0, 99, 0], scale: 1, legs: true, spin: 0 };
  if (f < bf(13) + 14) { const p = stepPos(youS(f) + 1.4, 0.4); const k = interpolate(f, [bf(13) - 24, bf(13)], [0, 1], clamp); const bounce = f < bf(13) ? (1 - k * k) * 6 : Math.abs(Math.sin((f - bf(13)) / 14 * Math.PI)) * 0.5; return { pos: [p[0], p[1] + bounce, p[2]], scale: 0.85, legs: true, spin: 0 }; }
  if (f < bf(13.5) + 14) { const a = stepPos(youS(f) + 1.4, 0.4), b = handPos(f); const k = interpolate(f, [bf(13) + 14, bf(13.5) + 14], [0, 1], clamp); return { pos: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * 0.8, a[2] + (b[2] - a[2]) * k], scale: 0.85 - 0.45 * k, legs: k < 0.5, spin: 0 }; }
  const targets: [number, () => V3][] = [[HITS.fear, () => foeHead(FOES[0], f)], [HITS.late, () => foeHead(FOES[1], f)], [HITS.phone, () => phonePos(f)], [HITS.imp, () => foeHead(FOES[2], f)]];
  for (const [h, tgt] of targets) {
    const a = bf(h) - 14, b = bf(h) + 22;
    if (f >= a && f < b) { const hp = handPos(f), tp = tgt(); const k = f < bf(h) ? (f - a) / 14 : 1 - (f - bf(h)) / 22; return { pos: [hp[0] + (tp[0] - hp[0]) * k, hp[1] + (tp[1] - hp[1]) * k + Math.sin(k * Math.PI) * 0.35, hp[2] + (tp[2] - hp[2]) * k], scale: 0.4, legs: false, spin: f * 0.5 }; }
  }
  return { pos: handPos(f), scale: 0.4, legs: false, spin: 0 };
};

const World: React.FC<{ f: number }> = ({ f }) => {
  const cam = camAt(f); const s = youS(f); const p = youPos(f);
  const moving = Math.abs(youS(f + 1) - s) > 0.004;
  const holding = f >= bf(13.5) + 14;
  const throwing = Object.values(HITS).some((h) => h !== HITS.fail && f >= bf(h) - 14 && f < bf(h) + 6);
  const fail = f >= bf(5.6) && f < bf(6.6);
  const tempted = f >= bf(8.6) && f < bf(12.6);
  const yp: Pose = {
    face: 1, look: tempted ? 0.9 : 0.6, front: f >= bf(24.5),
    walk: moving && !throwing ? s * Math.PI : undefined,
    push: (fail && f < bf(6.1)) || throwing ? true : undefined,
    mood: fail && f >= bf(6) ? "shock" : tempted ? "flat" : f >= bf(13) ? "happy" : "neutral",
    carry: holding && !throwing && f < bf(24) ? 1 : undefined, arms: f >= bf(24) ? 1 : undefined,
  };
  const bs = bouncyState(f);
  const sh = Object.values(HITS).reduce((a, h) => { const q = shake(f, bf(h), 0.06, 14); return { x: a.x + q.x, y: a.y + q.y }; }, { x: 0, y: 0 });
  return <ThreeCanvas width={1080} height={1920} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={sh} />
    <color attach="background" args={["#07060f"]} />
    <fog attach="fog" args={["#07060f", 8, 26]} />
    <ambientLight intensity={1.25} color="#b8a8ff" /><hemisphereLight args={["#8fdfff", "#2a1640", 0.8]} />
    <spotLight position={[p[0] - 1, p[1] + 7, 3]} target-position={[p[0] + 1, p[1], 0]} angle={0.6} penumbra={0.8} intensity={30} distance={20} color="#fff4e8" castShadow />
    <pointLight position={[p[0] + 3, p[1] + 3, 2]} intensity={6} distance={10} color="#7a5cff" />
    <Stairs f={f} you={s} />
    {/* YOU */}
    <Stick costume="plain" pose={yp} pos={p} h={1.75} f={f} />
    <Glow pos={[p[0], p[1] + 1.0, -0.2]} size={2.4} color="#ffffff" o={0.12} />
    {/* fears */}
    {FOES.map((foe) => { if (f < bf(foe.from)) return null; const fp = stepPos(foe.s(f), foe.z); const hit = bf(foe.hit); const app = interpolate(f, [bf(foe.from), bf(foe.from) + 20], [0, 1], clamp);
      return <group key={foe.id}>
        {f < hit && <group position={[0, (1 - app) * -1.5, 0]}>
          <Stick costume="shadow" pose={{ face: -1, look: 0.6, mood: "sneaky", push: foe.id === "fear" && f >= bf(5.7) && f < bf(6.5) ? true : undefined, walk: foe.id === "fear" && f > bf(4) && f < bf(5.5) ? f * 0.12 : undefined }} pos={fp} h={foe.tall ?? 2} f={f} />
          <Glow pos={[fp[0], fp[1] + 1.1, fp[2] - 0.2]} size={3.4} color="#8a5cff" o={0.45 + Math.sin(f / 9) * 0.1} />
        </group>}
        <Puff at={hit} f={f} pos={[fp[0], fp[1] + 1.2, fp[2]]} color="#a07bff" />
      </group>; })}
    {/* doomscroll phone */}
    {f >= bf(8) && <Phone f={f} pos={phonePos(Math.min(f, bf(HITS.phone)))} broken={f >= bf(HITS.phone) ? (f - bf(HITS.phone)) / FPS : 0} />}
    <Puff at={bf(HITS.phone)} f={f} pos={phonePos(bf(HITS.phone))} color="#ff4fb3" n={20} />
    {/* Bouncy = AI */}
    {bs.pos[1] < 90 && <><group position={bs.pos} rotation={[0, 0, bs.spin]}><Bouncy3D pose={{ mood: f >= bf(24) ? "laugh" : "happy", armL: 1.6, armR: 1.6, legs: bs.legs }} pos={[0, bs.legs ? 0 : -0.88 * bs.scale, 0]} f={f} scale={bs.scale} /></group>
      <Glow pos={[bs.pos[0], bs.pos[1] + (bs.legs ? 0.8 : 0), bs.pos[2]]} size={1.8 + (f >= bf(24) ? Math.sin(f / 6) * 0.3 + 1.2 : 0)} color="#28d7f0" o={0.6} /></>}
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- 2D overlays
const Label: React.FC<{ x: number; y: number; text: string; color?: string; o: number; size?: number }> = ({ x, y, text, color = "#f2f0ff", o, size = 34 }) =>
  o <= 0.01 ? null : <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-100%)", fontFamily: FONT.grot, fontWeight: 700, fontSize: size, letterSpacing: 4, color, opacity: o, whiteSpace: "nowrap", background: "rgba(8,5,18,0.6)", padding: "2px 10px 0", borderRadius: 8, textShadow: `0 0 18px ${color}88, 0 3px 0 #000` }}>{text}</div>;
const Flash: React.FC<{ x: number; y: number; age: number; color?: string; size?: number }> = ({ x, y, age, color = "#ffffff", size = 1 }) => {
  if (age < 0 || age > 18) return null; const k = age / 18;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}><g transform={`translate(${x} ${y}) scale(${size * (0.6 + k * 0.9)})`} opacity={1 - k}>
    {[...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2 + i; const L = i % 2 ? 260 : 150; return <path key={i} d={`M${Math.cos(a - 0.05) * 30} ${Math.sin(a - 0.05) * 30} L${Math.cos(a) * L} ${Math.sin(a) * L} L${Math.cos(a + 0.05) * 30} ${Math.sin(a + 0.05) * 30} Z`} fill={color} />; })}
    <circle r={60} fill={color} /></g></svg>;
};
const SpeedLines: React.FC<{ k: number; f: number }> = ({ k, f }) => k <= 0.02 ? null : <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k }}>
  {[...Array(26)].map((_, i) => { const y = ((i * 173 + f * 40) % 2100) - 100; const x = (i * 397) % 1080; return <line key={i} x1={x} y1={y} x2={x - 260} y2={y + 150} stroke={i % 2 ? "#28d7f0" : "#ff4fb3"} strokeWidth={4} strokeLinecap="round" opacity={0.6} />; })}</svg>;

const Finale: React.FC<{ f: number }> = ({ f }) => {
  const a = spring({ frame: f - bf(24), fps: FPS, config: { damping: 12, stiffness: 160 } }), b = spring({ frame: f - bf(26), fps: FPS, config: { damping: 10, stiffness: 180 } }), c = spring({ frame: f - bf(28), fps: FPS, config: { damping: 12 } });
  return <>
    {f >= bf(24) && <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", transform: `scale(${0.7 + 0.3 * a})`, opacity: a, fontFamily: FONT.fred, fontWeight: 700, fontSize: 104, lineHeight: 1.0, color: "#ffffff", textShadow: "0 0 30px #ffffff66, 0 6px 0 #000" }}>AI WON'T<br />REPLACE YOU.</div>}
    {f >= bf(26) && <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", transform: `scale(${0.6 + 0.4 * b}) rotate(${(1 - b) * -6}deg)`, opacity: Math.min(1, b), fontFamily: FONT.fred, fontWeight: 700, fontSize: 92, lineHeight: 1.0, background: "linear-gradient(90deg,#28d7f0,#7a5cff,#ff4fb3)", WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 0 #000)" }}>SOMEONE USING<br />AI WILL.</div>}
    {f >= bf(28) && <div style={{ position: "absolute", left: 0, right: 0, top: 1360, display: "flex", flexDirection: "column", alignItems: "center", opacity: c, transform: `translateY(${(1 - c) * 120}px)` }}>
      <div style={{ transform: "scale(0.55)", transformOrigin: "50% 0" }}><Wordmark bounceIn /></div>
      <div style={{ marginTop: -40, fontFamily: FONT.grot, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: "#fff" }}>FOLLOW FOR MORE</div>
    </div>}
  </>;
};

export const StairsPilot: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const P = (p: V3) => projectTo(cam, p);
  const you = youPos(f); const yh = P([you[0], you[1] + 2.05, you[2]]);
  const drop = f >= bf(13) && f < bf(24);
  const whip = f >= bf(13) && f < bf(13) + 12 ? Math.pow(1 - (f - bf(13)) / 12, 2) : 0;
  const sprint = interpolate(f, [bf(22), bf(22.5), bf(23.6), bf(24)], [0, 1, 1, 0], clamp);
  const bs = bouncyState(f); const bp = P([bs.pos[0], bs.pos[1] + (bs.legs ? 1.5 : 0.4), bs.pos[2]]);
  const beatPh = ((f / FPS) / BEAT) % 1;
  const tint = f >= bf(8) && f < bf(13) ? interpolate(f, [bf(8), bf(9), bf(12), bf(13)], [0, 1, 1, 0], clamp) : 0;
  return <AbsoluteFill style={{ background: "#07060f", overflow: "hidden" }}>
    <svg width={0} height={0} style={{ position: "absolute" }}><defs><filter id="stw" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${(whip * 36).toFixed(1)} 0`} /></filter></defs></svg>
    <AbsoluteFill style={{ filter: whip > 0.02 ? "url(#stw)" : undefined }}><World f={f} /></AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 45%, rgba(255,79,179,0.0) 30%, rgba(255,79,179,0.28))", opacity: tint }} />
    <SpeedLines k={sprint} f={f} />
    {/* labels follow the characters */}
    {(() => {
      // collect labels (priority order), then push overlapping ones apart so they never collide
      const L: { k: string; x: number; y: number; text: string; color?: string; o: number; size?: number }[] = [];
      if (f < bf(24)) L.push({ k: "you", x: yh.x, y: yh.y, text: "YOU", o: interpolate(f, [4, 16], [0, 1], clamp) });
      if (bs.pos[1] < 90 && f >= bf(13) && f < bf(24)) L.push({ k: "ai", x: bp.x, y: bp.y - 10, text: "AI", color: "#7ff0ff", size: 44, o: interpolate(f, [bf(13), bf(13) + 10], [0, 1], clamp) });
      FOES.forEach((foe) => { if (f < bf(foe.from) || f >= bf(foe.hit)) return; const hp = P(foeHead(foe, f)); L.push({ k: foe.id, x: hp.x, y: hp.y - 70, text: foe.label, color: "#c9b2ff", o: interpolate(f, [bf(foe.from) + 6, bf(foe.from) + 18], [0, 1], clamp) }); });
      if (f >= bf(8) && f < bf(HITS.phone)) { const q = phonePos(f); const pp = P([q[0], q[1] + 0.7, q[2]]); L.push({ k: "phone", x: pp.x, y: pp.y, text: "DOOMSCROLL", color: "#ff9ad5", o: interpolate(f, [bf(8) + 8, bf(8) + 20], [0, 1], clamp) }); }
      const box = L.map((l) => { const sz = l.size ?? 34, w = l.text.length * sz * 0.72 + 24, h = sz * 1.25; const x = Math.min(1040 - w / 2, Math.max(40 + w / 2, l.x)); return { ...l, x, y: Math.max(150 + h, l.y), w, h }; });
      // greedy: place in priority order; each label takes the free slot closest to where it wants to be
      const placed: typeof box = [];
      const hits = (l: (typeof box)[0], y: number) => placed.some((q) => (l.w + q.w) / 2 - Math.abs(l.x - q.x) > 0 && Math.min(y, q.y) - Math.max(y - l.h, q.y - q.h) > -8);
      for (const l of box) {
        if (l.o < 0.05) continue;
        const cands = [l.y, ...placed.flatMap((q) => [q.y - q.h - 10, q.y + l.h + 10])].filter((y) => y >= 150 + l.h && y <= 1450).sort((u, v) => Math.abs(u - l.y) - Math.abs(v - l.y));
        l.y = cands.find((y) => !hits(l, y)) ?? l.y; placed.push(l);
      }
      return box.map((l) => <Label key={l.k} x={l.x} y={l.y} text={l.text} color={l.color} o={l.o} size={l.size} />);
    })()}
    {/* impact flashes exactly on the beat */}
    {Object.entries(HITS).map(([k, h]) => { const tp = k === "fail" ? P([you[0] + 0.5, you[1] + 1.5, 0.2]) : k === "phone" ? P(phonePos(bf(HITS.phone))) : P(foeHead(FOES.find((x) => x.id === k)!, f)); return <Flash key={k} x={tp.x} y={tp.y} age={f - bf(h)} color={k === "phone" ? "#ffd0ee" : k === "fail" ? "#c9b2ff" : "#ffffff"} size={k === "fail" ? 0.6 : 1} />; })}
    <Flash x={bp.x} y={bp.y + 60} age={f - bf(13)} color="#bff6ff" size={1.3} />
    <Finale f={f} />
    <Vignette a={0.6 + (drop ? Math.pow(1 - beatPh, 4) * 0.12 : 0)} />
    {f < bf(28) && <div style={{ position: "absolute", right: 44, top: 70, fontFamily: FONT.slab, fontSize: 30, color: "#fbf4e2", opacity: 0.7, letterSpacing: 2 }}>AI BOUNCE</div>}
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 10, STAIRS_DURATION - 14, STAIRS_DURATION - 1], [1, 0, 0, 1], clamp) }} />
    {/* audio: beat carries everything; SFX sit on the same beats */}
    <Audio src={staticFile("stairs/beat.mp3")} />
    {[[HITS.fail, "puff", 0.6], [HITS.fear, "smash", 0.9], [HITS.fear, "puff", 0.5], [HITS.late, "smash", 0.9], [HITS.late, "puff", 0.5], [HITS.phone, "glitch", 0.7], [HITS.phone, "smash", 0.8], [HITS.imp, "smash", 0.9], [HITS.imp, "puff", 0.5], [13, "shine", 0.6], [24, "shine", 0.6]].map(([b, n, v], i) =>
      <Sequence key={i} from={bf(b as number)} durationInFrames={90}><Audio src={staticFile(`stairs/${n}.mp3`)} volume={v as number} /></Sequence>)}
    <Sequence from={bf(13) - 6} durationInFrames={60}><Audio src={staticFile("brand/boing.wav")} volume={0.45} /></Sequence>
  </AbsoluteFill>;
};
