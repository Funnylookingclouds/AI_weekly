/** Pagesand special pilot: "Sticky & Pucky – The Puck That Broke Time" (cold open + chapter 1). Stickman world in 3D. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT, Grain, Vignette } from "../car/core";
import { CamRig, Cam, lerp, clamp, FPS, INK, project, shake } from "../car3d/kit3d";
import { Stick, Pose } from "../car3d/stick";
import { Pucky, PuckyPose } from "./Pucky";
import { Pine, Birch, Mountains, SkyPlane, IceDisc, SnowGround, Goal, Lantern, Hut, Fire, Snow, Portal, Tunnel } from "./sets";
import words from "../data/pagesand-sticky-pilot.words.json";
import meta from "../data/pagesand-sticky-pilot.json";

type W = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
const WORDS = words as W[];
const META = meta as unknown as { segments: { id: string; start: number; end: number; voice: string }[]; total: number };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const wf = (seg: string, prefix: string) => { const w = WORDS.find((x) => x.segment === seg && norm(x.word).startsWith(prefix)); if (!w) throw new Error(`no word ${seg}/${prefix}`); return Math.round(w.start * FPS); };
const sf = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.start * FPS);
const se = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.end * FPS);
const VOICE: Record<string, string> = Object.fromEntries(META.segments.map((s) => [s.id, s.voice]));
const talk = (f: number, voice: string) => { const t = f / FPS; const w = WORDS.find((x) => VOICE[x.segment] === voice && t >= x.start && t <= x.end); return w ? 0.3 + 0.6 * Math.abs(Math.sin(t * 21)) : 0; };
const pop = (f: number, a: number, d = 11, s = 170) => (f < a ? 0 : spring({ frame: f - a, fps: FPS, config: { damping: d, stiffness: s } }));

export const T = () => ({
  c2: sf("cold_02"), c3: sf("cold_03"), c4: sf("cold_04"), c5: sf("cold_05"), winds: wf("cold_05", "winds"), c5e: se("cold_05"),
  hit: se("cold_05") + 4, warp: se("cold_05") + 34, wait: wf("warp_01", "why") - 2, old: wf("warp_01", "old"),
  b1: sf("bone_01"), b2: sf("bone_02"), b3: sf("bone_03"), bonesQ: wf("bone_03", "bones"), b4: sf("bone_04"), under: wf("bone_04", "under"), oldest: wf("bone_04", "oldest"),
  b5: sf("bone_05"), walk: wf("bone_05", "walk"), slide: wf("bone_05", "slide"), b6: sf("bone_06"), b7: sf("bone_07"), finland: wf("bone_07", "finland"), ten: wf("bone_07", "ten"),
  b8: sf("bone_08"), love: wf("bone_08", "love"), sn: sf("snack_01"), snackW: wf("snack_01", "snack"), hitme: wf("snack_01", "hit"), snE: se("snack_01"),
});
const t0 = T();
export const STICKY_PILOT_DURATION = Math.round(META.total * FPS) + 170;
const CRACK2 = t0.snE + 22, ENDCARD = CRACK2 + 10;
export const PILOT_CUT = CRACK2 + 3;

// ---------------------------------------------------------------- night pond
const SK: [number, number, number] = [-1.0, 0, 0.6];
const PK: [number, number, number] = [0.3, 0, 0.75];
const RIP: [number, number, number] = [7, 7.5, -14];

const puckFly = (f: number): [number, number, number] => { const k = interpolate(f, [t0.hit, t0.hit + 34], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) }); return [PK[0] + (RIP[0] - PK[0]) * k, 0.25 + (RIP[1] - 0.25) * k + Math.sin(k * Math.PI) * 1.5, PK[2] + (RIP[2] - PK[2]) * k]; };
const stickyHockey = (f: number, winds: number, hit: number) => f < winds ? 0.6 : f < hit - 6 ? lerp(f, winds, winds + 14, 0.6, -2.3) : f < hit ? lerp(f, hit - 6, hit, -2.3, 0.9, (x) => x * x) : lerp(f, hit, hit + 10, 0.9, 2.0);

const pondCam = (f: number): { cam: Cam; id: string } => {
  const t = t0;
  if (f < t.c2) return { id: "est", cam: { pos: [lerp(f, 0, t.c2, 1.5, 0.2), lerp(f, 0, t.c2, 3.6, 2.0), lerp(f, 0, t.c2, 12, 6.2)], look: [-0.4, 0.9, 0], fov: 38 } };
  if (f < t.c3) return { id: "pucky", cam: { pos: [PK[0] + 0.5, 0.75, PK[2] + lerp(f, t.c2, t.c3, 2.6, 2.3)], look: [PK[0], 0.55, PK[2]], fov: 30 } };
  if (f < t.c4) return { id: "sticky", cam: { pos: [SK[0] - 0.9, 1.55, SK[2] + lerp(f, t.c3, t.c4, 3.6, 3.2)], look: [SK[0] + 0.1, 1.15, SK[2]], fov: 32 } };
  if (f < t.c5) return { id: "pucky2", cam: { pos: [PK[0] - 0.6, 0.6, PK[2] + 2.0], look: [PK[0] - 0.1, 0.6, PK[2]], fov: 30 } };
  if (f < t.hit + 4) return { id: "wind", cam: { pos: [-0.4, lerp(f, t.c5, t.hit, 1.2, 1.0), lerp(f, t.c5, t.hit, 5.4, 4.4)], look: [-0.5, 0.9, 0.6], fov: 36 } };
  const k = lerp(f, t.hit + 4, t.hit + 40, 0, 1);
  const p = puckFly(f);
  return { id: "fly", cam: { pos: [-0.4 + k * 1.5, 1.0 + k * 1.2, 4.4], look: [p[0] * 0.8, p[1] * 0.9, p[2] * 0.8], fov: 40 } };
};

const PondWorld: React.FC<{ f: number }> = ({ f }) => {
  const t = t0; const { cam, id } = pondCam(f);
  const shk = shake(f, t.hit, 0.12, 14);
  const pk = talk(f, "am_puck"), st = talk(f, "am_liam");
  const flying = f >= t.hit;
  const pp: PuckyPose = { talk: pk, mood: f >= t.hit ? "dizzy" : f >= t.c5 ? "happy" : "cocky", armL: f >= t.c4 && f < t.c5 ? 1.6 : 0.4, armR: f >= t.c2 && f < t.c3 ? 1.2 + Math.sin(f * 0.3) * 0.2 : f >= t.c4 && f < t.c5 ? 1.6 : 0.4, legs: !flying, look: id === "pucky" ? -0.4 : -0.7, blink: f % 97 < 4 };
  const sp: Pose = { face: 1, mood: f >= t.c5 ? "strain" : "neutral", talk: st, hockey: stickyHockey(f, t.winds, t.hit), look: 0.6, blink: f % 113 < 4 };
  const rip = f < t.hit ? 0 : interpolate(f, [t.hit + 4, t.hit + 18], [0, 1], clamp);
  return <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={shk} />
    <color attach="background" args={["#1a2244"]} />
    <fog attach="fog" args={["#2a3260", 16, 60]} />
    <ambientLight intensity={1.15} color="#9fb2e6" />
    <directionalLight position={[-8, 12, 6]} intensity={1.6} color="#cfdcff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <SkyPlane night f={f} />
    <Mountains z={-42} color="#4a5584" cap="#c9d4ea" />
    <SnowGround color="#d9e2ef" />
    <IceDisc r={6.5} color="#a9c6de" />
    <Goal pos={[3.4, 0, -1.4]} rotY={-0.6} />
    <Lantern pos={[-3.2, 0, -1.2]} f={f} />
    {[[-6, -4, 1.3], [-8, -1, 1.0], [-4.5, -7, 1.5], [6.5, -5, 1.4], [8.5, -2, 1.1], [2, -9, 1.6], [-2, -10, 1.2], [9, 2.5, 1.0], [-8.5, 3, 1.2], [5, -8, 1.0]].map(([x, z, s], i) => <Pine key={i} pos={[x, 0, z]} s={s} />)}
    <Snow f={f} />
    <Stick costume="sticky" pose={sp} pos={SK} h={1.7} f={f} />
    {!flying ? <Pucky pose={pp} pos={PK} f={f} scale={0.95} /> : <Pucky pose={pp} pos={puckFly(f)} f={f} scale={0.95 * (1 - lerp(f, t.hit + 20, t.hit + 36, 0, 0.8))} rot={[0.3, 0, -f * 0.5]} />}
    <Portal pos={RIP} open={rip} f={f} size={5} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- warp
const WarpWorld: React.FC<{ f: number }> = ({ f }) => {
  const t = t0; const pk = talk(f, "am_puck");
  return <ThreeCanvas width={1920} height={1080} linear={false} gl={{ antialias: true }}>
    <CamRig c={{ pos: [Math.sin(f / 20) * 0.3, Math.cos(f / 25) * 0.2, 3], look: [0, 0, -10], fov: 60 }} />
    <color attach="background" args={["#160b33"]} />
    <ambientLight intensity={1.6} />
    <pointLight position={[0, 0, 2]} intensity={20} color="#c8a0ff" />
    <Tunnel f={f} />
    <Pucky pose={{ talk: pk, mood: f < t.wait - 10 ? "happy" : "dizzy", armL: 2, armR: 2, legs: false }} pos={[Math.sin(f / 14) * 0.4, Math.cos(f / 17) * 0.25, -0.6]} f={f} scale={1.1} rot={[0.2, Math.sin(f / 10) * 0.4, -f * 0.35]} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- stone-age lake
const P2: [number, number, number] = [0.6, 0, 1.3];
const S2: [number, number, number] = [-2.0, 0, 1.9];
const CM_STOP: [number, number, number] = [1.75, 0, 0.9];
const cavePos = (f: number): { p: [number, number, number]; face: 1 | -1; ph?: number } => {
  const t = t0;
  if (f >= t.b5 - 18) { const k = lerp(f, t.b5 - 18, t.b5 + 6, 0, 1); const a = 1.3; const from: [number, number, number] = [4.6 * Math.cos(a), 0, -1.2 + 2.6 * Math.sin(a)]; return { p: [from[0] + (CM_STOP[0] - from[0]) * k, 0, from[2] + (CM_STOP[2] - from[2]) * k], face: -1, ph: k < 1 ? f * 0.12 : undefined }; }
  const a = (f - t.b3) * 0.012 + 3.6; const x = 4.6 * Math.cos(a), z = -1.2 + 2.6 * Math.sin(a);
  return { p: [x, 0, z], face: -Math.sin(a) < 0 ? -1 : 1, ph: f * 0.12 };
};
const stoneCam = (f: number): { cam: Cam; id: string } => {
  const t = t0; const cm = cavePos(f).p;
  if (f < t.b1) return { id: "land", cam: { pos: [P2[0] + 0.4, 0.85, P2[2] + 2.3], look: [P2[0], 0.5, P2[2]], fov: 32 } };
  if (f < t.b2) { const k = lerp(f, t.b1, t.b1 + 70, 0, 1); return { id: "reveal", cam: { pos: [P2[0] + 0.4 + k * 3, 0.85 + k * 3.6, P2[2] + 2.3 + k * 7.5], look: [P2[0] - k * 1.5, 0.5 + k * 0.6, P2[2] - k * 3], fov: 32 + k * 8 } }; }
  if (f < t.b3) return { id: "stickyland", cam: { pos: [S2[0] + 0.5, 1.6, S2[2] + 3.8], look: [S2[0], lerp(f, t.b2 - 10, t.b2 + 8, 2.6, 1.15), S2[2]], fov: 34 } };
  if (f < t.b4) return { id: "pucky3", cam: { pos: [P2[0] - 0.8, 0.9, P2[2] + 2.5], look: [P2[0] + 0.7, 0.75, P2[2] - 1.2], fov: 34 } };
  if (f < t.under) return { id: "track", cam: { pos: [cm[0] * 0.6, 1.7, cm[2] + 5.5], look: [cm[0], 1.0, cm[2]], fov: 36 } };
  if (f < t.oldest) return { id: "feet", cam: { pos: [cm[0] + 0.2, 0.32, cm[2] + 2.2], look: [cm[0], 0.3, cm[2]], fov: 28 } };
  if (f < t.b5 - 18) return { id: "card", cam: { pos: [cm[0] * 0.5 - 1.5, 1.4, cm[2] + 4.6], look: [cm[0] - 0.8, 1.0, cm[2]], fov: 36 } };
  if (f < t.b6) return { id: "two", cam: { pos: [1.15, 1.25, lerp(f, t.b5 - 18, t.b6, 4.8, 4.3)], look: [1.2, 0.95, 0.9], fov: 36 } };
  if (f < t.b7) return { id: "stickyflat", cam: { pos: [S2[0] - 0.2, 1.5, S2[2] + 2.6], look: [S2[0] + 0.05, 1.3, S2[2]], fov: 32 } };
  if (f < t.b8) { const k = lerp(f, t.b7, t.b8, 0, 1); return { id: "overhead", cam: { pos: [-3 + k * 2, 5 + k * 4, 9 - k * 2], look: [0.5, 0, -0.5], fov: 44 } }; }
  if (f < t.sn - 4) return { id: "pucky4", cam: { pos: [P2[0] + 0.3, 0.85, P2[2] + 2.2], look: [P2[0] + 0.3, 0.7, P2[2]], fov: 32 } };
  if (f < t.snE + 6) return { id: "snack", cam: { pos: [1.15, 1.45, lerp(f, t.sn - 4, t.snE, 3.6, 3.1)], look: [1.3, 1.35, 0.9], fov: 36 } };
  return { id: "windup", cam: { pos: [S2[0] + 0.3, 1.3, S2[2] + 4.2], look: [S2[0] + 0.6, 1.0, S2[2]], fov: 36 } };
};

const StoneWorld: React.FC<{ f: number }> = ({ f }) => {
  const t = t0; const { cam, id } = stoneCam(f);
  const pk = talk(f, "am_puck"), st = talk(f, "am_liam"), cv = talk(f, "bm_daniel");
  const cm = cavePos(f);
  const carry = lerp(f, t.sn - 10, t.sn + 4, 0, 1);
  const chomp = f >= t.snackW - 4 && f < t.snE ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.25)) : 0;
  const portal = f < t.b2 - 20 ? 0 : f < t.b2 + 14 ? interpolate(f, [t.b2 - 20, t.b2 - 8], [0, 1], clamp) : interpolate(f, [t.b2 + 14, t.b2 + 26], [1, 0], clamp);
  const sy = f < t.b2 - 8 ? 99 : Math.max(0, 5.5 - Math.pow((f - (t.b2 - 8)) / 14, 2) * 5.5);
  const landBounce = f >= t.b2 + 6 && f < t.b2 + 16 ? Math.sin(((f - t.b2 - 6) / 10) * Math.PI) * 0.12 : 0;
  const pMood: PuckyPose["mood"] = f < t.old ? "dizzy" : f < t.b1 + 30 ? "shock" : f >= t.bonesQ && f < t.b4 ? "shock" : f >= t.love - 4 && f < t.sn - 6 ? "love" : f >= t.sn - 6 ? "scared" : "cocky";
  const held = carry > 0.01;
  const pPos: [number, number, number] = held ? [cm.p[0] - 0.85 + (chomp > 0 ? 0.1 : 0), 0.85 + carry * 0.5, cm.p[2] + 0.06] : P2;
  const pp: PuckyPose = { talk: pk, mood: pMood, legs: !held, armL: held ? 2 : f >= t.b3 && f < t.b4 ? 1.4 : 0.4, armR: held ? 2 : f >= t.b8 && f < t.sn ? 1.2 : 0.4, look: f >= t.b3 && f < t.b4 ? 0.8 : f >= t.b5 && f < t.b6 ? 0.9 : -0.2, blink: f % 101 < 4 };
  const sPose: Pose = f >= t.snE + 6 ? { face: 1, mood: "strain", hockey: stickyHockey(f, t.snE + 8, CRACK2) } :
    f < t.b3 ? { face: 1, mood: "shock", cup: f > t.b2 + 8 ? 1 : 0, talk: st, look: 0.6, arms: f < t.b2 + 6 ? 1 : 0 } :
    { face: 1, mood: f >= t.b6 && f < t.b7 ? "flat" : "neutral", talk: st, hockey: 0.6, look: 0.6, blink: f % 113 < 4 };
  const cPose: Pose = { face: cm.face, skate: cm.ph, mood: chomp > 0 ? "happy" : "neutral", talk: cv, carry, chomp, look: 0.5 };
  return <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={shake(f, t.b2 + 6, 0.08, 10)} />
    <color attach="background" args={["#e6dccb"]} />
    <fog attach="fog" args={["#e8dccb", 20, 70]} />
    <ambientLight intensity={1.05} color="#efe3d0" />
    <directionalLight position={[12, 7, 8]} intensity={2.4} color="#ffd9a6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <SkyPlane night={false} f={f} />
    <Mountains z={-40} color="#9aa7b8" cap="#f4f1ea" />
    <SnowGround color="#ece6da" />
    <IceDisc r={8} color="#bcd6e2" seed={3} />
    <Hut pos={[-6.5, 0, -5]} />
    <Fire pos={[-4.6, 0, -3.6]} f={f} />
    {[[-7, -1, 1, 1], [-8.5, 2.5, 1.2, 2], [6.8, -3.5, 1.1, 3], [8.2, -0.5, 0.9, 4], [5.5, -7, 1.3, 5], [-3, -9, 1.0, 6], [1, -10, 1.2, 7], [9, 3.5, 1.0, 8]].map(([x, z, s, k], i) => <Birch key={i} pos={[x, 0, z]} s={s} seed={k} />)}
    {[[-9, -6, 1.2], [10, -6, 1.3], [-10.5, 0, 1.0]].map(([x, z, s], i) => <Pine key={i} pos={[x, 0, z]} s={s} />)}
    {f >= t.b2 - 8 && <Stick costume="sticky" pose={sPose} pos={[S2[0], sy + landBounce, S2[2]]} h={1.7} f={f} />}
    <Stick costume="caveman" pose={cPose} pos={cm.p} h={1.85} f={f} />
    {id !== "feet" || true ? <Pucky pose={pp} pos={pPos} f={f} scale={0.95} rot={f < t.old ? [0, 0, Math.sin(f * 0.3) * 0.15] : [0, 0, 0]} /> : null}
    <Portal pos={[S2[0], 6, S2[2] - 0.5]} open={portal} f={f} size={3.2} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- overlays
const Tag: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; rot?: number; bg?: string; color?: string; size?: number }> = ({ x, y, s, children, rot = -3, bg = "#fbf4e2", color = INK, size = 44 }) =>
  s <= 0.01 ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color, fontFamily: FONT.slab, fontSize: size, padding: "6px 22px", border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</div>;
const Burst: React.FC<{ x: number; y: number; s: number; text: string; color?: string; size?: number }> = ({ x, y, s, text, color = "#f2b632", size = 90 }) => s <= 0.01 ? null :
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(${x} ${y}) scale(${s}) rotate(-6)`}>
    {[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 120} ${Math.sin(a) * 75} L${Math.cos(a + 0.17) * 270} ${Math.sin(a + 0.17) * 180} L${Math.cos(a + 0.34) * 120} ${Math.sin(a + 0.34) * 75}`} fill={color} stroke={INK} strokeWidth={6} />; })}
    <ellipse rx={230} ry={130} fill={color} stroke={INK} strokeWidth={8} /><text textAnchor="middle" y={size * 0.33} fontFamily={FONT.slab} fontSize={size} fill="#d9483b" stroke={INK} strokeWidth={3}>{text}</text></g></svg>;

const yearLabel = (y: number) => (y > 0 ? `${Math.round(y)}` : `${Math.round(-y)} BC`);
const Overlay: React.FC<{ f: number }> = ({ f }) => {
  const t = t0;
  const warpK = interpolate(f, [t.warp, t.wait], [0, 1], clamp);
  const year = 2026 - (2026 + 2000) * Math.pow(warpK, 1.6);
  const scene = f < t.warp ? "pond" : f < t.wait ? "warp" : "stone";
  const cam = scene === "stone" ? stoneCam(f) : null; const cm = cavePos(f).p;
  const feetPt = cam && cam.id === "feet" ? project(cam.cam, [cm[0] + 0.05, 0.12, cm[2]]) : null;
  return <>
    {scene === "pond" && f < t.c2 && <Tag x={420} y={130} s={pop(f, 14)} size={44}>A FROZEN POND · MIDNIGHT</Tag>}
    {scene === "pond" && f >= t.winds && f < t.hit && <Tag x={1500} y={150} s={pop(f, t.winds + 4)} rot={4} size={40} bg="#f2b632">WIND-UP…</Tag>}
    {scene === "pond" && f >= t.hit && f < t.hit + 40 && <Burst x={760} y={360} s={pop(f, t.hit, 8, 240) * 0.85} text="KA-CRACK!" />}
    {scene === "warp" && <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: FONT.slab, fontSize: 88, color: "#fbf4e2", textShadow: `6px 6px 0 ${INK}` }}>{yearLabel(year)}</div>
      <div style={{ position: "absolute", left: 960, top: 520, transform: `translate(-50%,-50%) scale(${pop(f, t.warp + 6) * interpolate(f, [t.wait - 30, t.wait - 18], [1, 0], clamp)}) rotate(-3deg)`, textAlign: "center" }}>
        <div style={{ fontFamily: FONT.slab, fontSize: 132, color: "#f2b632", WebkitTextStroke: `4px ${INK}`, textShadow: `8px 8px 0 ${INK}`, lineHeight: 1 }}>STICKY &amp; PUCKY</div>
        <div style={{ fontFamily: FONT.brush, fontSize: 70, color: "#fbf4e2", textShadow: `4px 4px 0 ${INK}`, marginTop: 10 }}>The Puck That Broke Time</div></div></>}
    {scene === "stone" && cam && <>
      {cam.id === "reveal" && <><Tag x={460} y={130} s={pop(f, t.b1 + 4)} size={46}>NORTHERN EUROPE</Tag><Tag x={520} y={215} s={pop(f, t.b1 + 30)} size={34} rot={2} bg="#f2b632">≈ 4,000 YEARS AGO · MAYBE MORE</Tag></>}
      {cam.id === "stickyland" && f > t.b2 + 6 && <Burst x={1480} y={260} s={pop(f, t.b2 + 6, 8, 240) * 0.6} text="THUD!" color="#fbf4e2" size={100} />}
      {cam.id === "feet" && feetPt && <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <path d={`M${feetPt.x} ${feetPt.y - 30} Q ${feetPt.x + 200} ${feetPt.y - 260} ${1380} 300`} fill="none" stroke="#fbf4e2" strokeWidth={10} strokeDasharray="22 14" opacity={pop(f, t.under + 10)} />
        <path d={`M${feetPt.x} ${feetPt.y - 30} Q ${feetPt.x + 200} ${feetPt.y - 260} ${1380} 300`} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="22 14" opacity={pop(f, t.under + 10)} /></svg>}
      {cam.id === "feet" && <><Tag x={1500} y={260} s={pop(f, t.under + 14)} size={60} bg="#f2b632" rot={4}>BONE SKATES</Tag><Tag x={1500} y={350} s={pop(f, t.under + 30)} size={30} rot={2}>animal bone · leather straps</Tag></>}
      {cam.id === "card" && <Tag x={960} y={150} s={pop(f, t.oldest + 2)} size={52}>OLDEST SKATES EVER FOUND = BONE</Tag>}
      {cam.id === "two" && <LakeMap f={f} />}
      {cam.id === "overhead" && <EnergyCard f={f} />}
      {cam.id === "snack" && f > t.snackW - 4 && <Burst x={430} y={280} s={pop(f, t.snackW - 4, 8, 240) * 0.6} text="NOT A SNACK!" size={64} />}
    </>}
  </>;
};

const LakeMap: React.FC<{ f: number }> = ({ f }) => {
  const t = t0; const s = pop(f, t.walk - 6);
  const dw = interpolate(f, [t.walk, t.walk + 40], [1, 0], clamp), ds = interpolate(f, [t.slide, t.slide + 16], [1, 0], clamp);
  return <svg width={1920} height={1080} style={{ position: "absolute" }}><g transform={`translate(560 300) scale(${s * 0.85}) rotate(-3)`}>
    <rect x={-330} y={-230} width={660} height={460} fill="#fbf4e2" stroke={INK} strokeWidth={7} /><rect x={-322} y={-222} width={644} height={444} fill="none" stroke="#d9cbb0" strokeWidth={3} />
    <path d="M-170 -60 C -150 -150, 120 -170, 190 -70 C 240 10, 150 120, 20 110 C -120 100, -200 30, -170 -60 Z" fill="#bcd6e2" stroke={INK} strokeWidth={6} />
    <circle cx={-250} cy={0} r={18} fill="#d9483b" stroke={INK} strokeWidth={5} /><circle cx={260} cy={0} r={18} fill="#3f9a8c" stroke={INK} strokeWidth={5} />
    <path d="M-250 0 C -240 -190, 200 -220, 260 0" fill="none" stroke="#7a5230" strokeWidth={8} strokeDasharray="1000" strokeDashoffset={1000 * dw} />
    <path d="M-250 0 L 260 0" fill="none" stroke="#d9483b" strokeWidth={10} strokeDasharray="520" strokeDashoffset={520 * ds} />
    <text x={-10} y={-185} textAnchor="middle" fontFamily={FONT.brush} fontSize={46} fill="#7a5230" opacity={1 - dw}>walk around: all day</text>
    <text x={0} y={60} textAnchor="middle" fontFamily={FONT.brush} fontSize={50} fill="#d9483b" opacity={1 - ds}>slide across: faster!</text></g></svg>;
};
const EnergyCard: React.FC<{ f: number }> = ({ f }) => {
  const t = t0; const s = pop(f, t.b7 + 6); const bar = interpolate(f, [t.ten - 30, t.ten], [0, 1], clamp);
  const fin = pop(f, t.finland - 4);
  return <div style={{ position: "absolute", left: 1150, top: 160, width: 680, transform: `scale(${s}) rotate(2deg)`, transformOrigin: "top left", background: "#fbf4e2", border: `7px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "26px 34px", fontFamily: FONT.slab, color: INK }}>
    <div style={{ fontSize: 34, color: "#d9483b" }}>LAB TEST · REPLICA BONE SKATES</div>
    <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 18, opacity: fin }}>
      <svg width={150} height={190} viewBox="0 0 150 190"><path d="M60 5 C 90 10, 110 30, 105 60 C 130 90, 120 130, 95 150 C 80 170, 60 185, 45 175 C 25 160, 30 130, 20 110 C 5 85, 25 60, 35 40 C 40 20, 45 8, 60 5 Z" fill="#eadfc6" stroke={INK} strokeWidth={5} />
        {[...Array(26)].map((_, i) => <ellipse key={i} cx={40 + ((i * 37) % 70)} cy={60 + ((i * 53) % 100)} rx={5} ry={3} fill="#5aa0c8" />)}</svg>
      <div style={{ fontFamily: FONT.brush, fontSize: 46 }}>lake-filled<br />Finland</div></div>
    {[["WALKING", 1, "#7a5230"], ["BONE SKATES", 0.9, "#3f9a8c"]].map(([l, v, c], i) => <div key={i} style={{ marginTop: 16 }}>
      <div style={{ fontSize: 26 }}>{l as string}</div>
      <div style={{ height: 34, border: `5px solid ${INK}`, background: "#fff" }}><div style={{ height: "100%", width: `${(v as number) * 100 * bar}%`, background: c as string }} /></div></div>)}
    <div style={{ marginTop: 18, fontSize: 46, color: "#d9483b", transform: `scale(${pop(f, t.ten)})`, transformOrigin: "left" }}>≈ 10% LESS ENERGY</div>
    <div style={{ marginTop: 6, fontFamily: FONT.fred, fontSize: 20, opacity: 0.7 }}>Formenti &amp; Minetti, 2007 (modelled estimate)</div>
  </div>;
};

// ---------------------------------------------------------------- captions
const GROUPS = (() => {
  const out: { s: number; e: number; words: W[] }[] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length >= 4 || /[.,!?;:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push({ s: cur[0].start, e: cur[cur.length - 1].end, words: cur }); cur = []; } });
  return out;
})();
const ACCENT: Record<string, string> = { am_puck: "#ff6b5a", am_liam: "#f2b632", bm_daniel: "#c8925a", bm_george: "#fbf4e2" };
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS; const g = GROUPS.find((x) => t >= x.s - 0.05 && t <= x.e + 0.2); if (!g) return null;
  const acc = ACCENT[VOICE[g.words[0].segment]] ?? "#fff";
  return <div style={{ position: "absolute", left: 0, right: 0, top: 935, display: "flex", justifyContent: "center", gap: 18 }}>
    {g.words.map((w, i) => { const act = t >= w.start && t <= w.end + 0.08; return <span key={i} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 64, color: w.keyword ? "#f2b632" : "#fff", WebkitTextStroke: "10px #1f1b16", paintOrder: "stroke", opacity: t >= w.start - 0.03 ? 1 : 0.45, borderBottom: act ? `7px solid ${acc}` : "7px solid transparent" }}>{w.display}</span>; })}
  </div>;
};

// ---------------------------------------------------------------- composition
const sfxAt = (at: number, n: string, v = 0.6) => <Sequence key={n + at} from={Math.max(0, at)} durationInFrames={90}><Audio src={staticFile(`pagesand/sticky/${n}.mp3`)} volume={v} /></Sequence>;
export const StickyPilot: React.FC<{ full?: boolean }> = ({ full }) => {
  const f = useCurrentFrame(); const t = t0;
  const scene = f < t.warp ? "pond" : f < t.wait ? "warp" : "stone";
  const flash = Math.max(interpolate(f, [t.warp - 4, t.warp, t.warp + 8], [0, 1, 0], clamp), interpolate(f, [t.wait - 3, t.wait, t.wait + 10], [0, 1, 0], clamp), interpolate(f, [CRACK2, CRACK2 + 3, ENDCARD + 4], [0, 1, 0], clamp));
  const end = f >= ENDCARD;
  const fade = interpolate(f, [STICKY_PILOT_DURATION - 16, STICKY_PILOT_DURATION - 1], [0, 1], clamp);
  return <AbsoluteFill style={{ background: "#000" }}>
    {!end && scene === "pond" && <PondWorld f={f} />}
    {!end && scene === "warp" && <WarpWorld f={f} />}
    {!end && scene === "stone" && <StoneWorld f={f} />}
    {!end && <Overlay f={f} />}
    {end && <EndCard f={f - ENDCARD} />}
    <Grain id="gsp" o={0.22} />
    <Vignette a={scene === "pond" ? 0.5 : 0.35} />
    {!end && <Captions f={f} />}
    <div style={{ position: "absolute", right: 36, top: 26, fontFamily: FONT.slab, fontSize: 26, color: "#fbf4e2", opacity: 0.75, textShadow: `2px 2px 0 ${INK}` }}>PAGESAND</div>
    <AbsoluteFill style={{ background: "#fbf4e2", opacity: flash }} />
    <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    <Audio src={staticFile("pagesand/sticky/vo.mp3")} />
    <Audio src={staticFile("pagesand/sticky/music.mp3")} volume={(fr) => 0.85 * interpolate(fr, [CRACK2 - 4, CRACK2], [1, 0], clamp)} />
    {[sfxAt(t.winds, "windup", 0.6), sfxAt(t.hit - 1, "crack", 1.0), sfxAt(t.hit + 6, "portal", 0.7), sfxAt(t.warp, "whoosh", 0.7), sfxAt(t.wait - 2, "thud", 0.8), sfxAt(t.wait + 4, "boing", 0.5),
      sfxAt(t.b1 + 4, "pop", 0.5), sfxAt(t.b2 - 20, "portal", 0.6), sfxAt(t.b2 + 6, "thud", 0.9), sfxAt(t.b3 + 10, "skate", 0.5), sfxAt(t.b4, "skate", 0.5), sfxAt(t.under + 14, "pop", 0.5),
      sfxAt(t.oldest + 2, "pop", 0.5), sfxAt(t.walk - 6, "whoosh", 0.4), sfxAt(t.slide, "skate", 0.5), sfxAt(t.b7 + 6, "whoosh", 0.4), sfxAt(t.ten, "pop", 0.6), sfxAt(t.love, "sparkle", 0.5),
      sfxAt(t.sn - 10, "whoosh", 0.5), sfxAt(t.snackW - 4, "chomp", 0.8), sfxAt(t.snE + 8, "windup", 0.6), sfxAt(CRACK2 - 1, "crack", 1.0), ...(full ? [] : [sfxAt(ENDCARD, "sting", 0.8)])]}
  </AbsoluteFill>;
};

const EndCard: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3a2a7a, #120a2a)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ transform: `scale(${pop(f, 2)}) rotate(-3deg)`, textAlign: "center" }}>
      <div style={{ fontFamily: FONT.brush, fontSize: 80, color: "#fbf4e2", textShadow: `4px 4px 0 ${INK}` }}>to be continued…</div>
      <div style={{ fontFamily: FONT.slab, fontSize: 140, color: "#f2b632", WebkitTextStroke: `4px ${INK}`, textShadow: `8px 8px 0 ${INK}`, lineHeight: 1.05 }}>STICKY &amp; PUCKY</div>
      <div style={{ fontFamily: FONT.slab, fontSize: 40, color: "#fbf4e2", letterSpacing: 5, marginTop: 16, opacity: pop(f, 18) }}>NEXT: MEET THE FIRST PUCK EVER</div>
    </div>
  </AbsoluteFill>
);
