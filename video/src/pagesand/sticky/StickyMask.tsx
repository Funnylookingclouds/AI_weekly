/** Sticky & Pucky – "The Puck That Invented the Goalie Mask" (≈42 s, vertical 1080×1920, 30 fps).
 * Pond slapshot → time warp → New York 1959 rink: Plante gets hit by a shot (Pucky!) and returns in a homemade mask. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT, Grain, Vignette } from "../car/core";
import { CamRig, Cam, lerp, clamp, FPS, INK, shake } from "../car3d/kit3d";
import { Stick, Pose } from "../car3d/stick";
import { Pucky, PuckyPose } from "./Pucky";
import { Pine, SkyPlane, IceDisc, SnowGround, Goal, Snow, Tunnel } from "./sets";
import { Crowd, Rink49 } from "./sets2";
import words from "../data/pagesand-sticky-mask.words.json";
import meta from "../data/pagesand-sticky-mask.json";

type V3 = [number, number, number];
type W = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
const WORDS = words as W[];
const META = meta as unknown as { segments: { id: string; start: number; end: number; voice: string }[] };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const wf = (seg: string, prefix: string) => { const w = WORDS.find((x) => x.segment === seg && norm(x.word).startsWith(prefix)); if (!w) throw new Error(`no word ${seg}/${prefix}`); return Math.round(w.start * FPS); };
const sf = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.start * FPS);
const se = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.end * FPS);
const VOICE: Record<string, string> = Object.fromEntries(META.segments.map((s) => [s.id, s.voice]));
const talk = (f: number, voice: string) => { const tt = f / FPS; const w = WORDS.find((x) => VOICE[x.segment] === voice && tt >= x.start && tt <= x.end); return w ? 0.3 + 0.6 * Math.abs(Math.sin(tt * 21)) : 0; };
const pop = (f: number, a: number, d = 11, s = 170) => (f < a ? 0 : spring({ frame: f - a, fps: FPS, config: { damping: d, stiffness: s } }));
const inR = (f: number, a: number, b: number) => f >= a && f < b;
const C = (pos: V3, look: V3, fov = 44): Cam => ({ pos, look, fov });
const shots = (f: number, list: [number, (f: number) => Cam][]) => { let i = 0; while (i < list.length - 1 && f >= list[i + 1][0]) i++; return { cam: list[i][1](f), i }; };
const drop = (f: number, at: number, from = 5.5) => f < at ? 99 : Math.max(0, from - Math.pow((f - at) / 13, 2) * from) + (f >= at + 13 && f < at + 23 ? Math.sin(((f - at - 13) / 10) * Math.PI) * 0.15 : 0);
const stickyHockey = (f: number, winds: number, hit: number) => f < winds ? 0.6 : f < hit - 6 ? lerp(f, winds, winds + 14, 0.6, -2.3) : f < hit ? lerp(f, hit - 6, hit, -2.3, 0.9, (x) => x * x) : lerp(f, hit, hit + 10, 0.9, 2.0);

// ---------------------------------------------------------------- timeline (frames)
const t = {
  swings: wf("m01", "swings"), hit: wf("m01", "pucky") + 2, y59: wf("m01", "1959"), m02: sf("m02"), m03: sf("m03"), plante: wf("m03", "jacques"), andy: wf("m03", "andy"),
  right: wf("m03", "right"), face: wf("m03", "face") + 4, m04: sf("m04"), m05: sf("m05"), m06: sf("m06"), back: wf("m06", "comes"), mask: wf("m06", "mask"), almost: wf("m06", "almost"),
  m07: sf("m07"), three: wf("m07", "three"), keeps: wf("m07", "keeps"), m08: sf("m08"), m09: sf("m09"), m10: sf("m10"), every: wf("m10", "every"), m11: sf("m11"), m11e: se("m11"),
};
const SC = { warp: t.hit + 7, rink: t.y59 - 2, end: t.m11e + 12 };
export const MASK_DURATION = SC.end + 72;
type Scene = "pond" | "warp" | "rink" | "end";
const sceneAt = (f: number): Scene => f < SC.warp ? "pond" : f < SC.rink ? "warp" : f < SC.end ? "rink" : "end";

const pk = (f: number) => talk(f, "am_puck"), st = (f: number) => talk(f, "am_liam");

// ---------------------------------------------------------------- pond (cold open)
const SK0: V3 = [-0.9, 0, 0.5], PK0: V3 = [0.25, 0, 0.7];
const PondWorld: React.FC<{ f: number }> = ({ f }) => {
  const flying = f >= t.hit;
  const k = interpolate(f, [t.hit, t.hit + 12], [0, 1], clamp);
  const pp: PuckyPose = { talk: pk(f), mood: flying ? "dizzy" : "cocky", armL: 0.4, armR: 1.4, legs: !flying, look: -0.6, blink: f % 97 < 4 };
  const sp: Pose = { face: 1, mood: f >= t.hit - 8 ? "strain" : "neutral", talk: st(f), hockey: stickyHockey(f, t.swings - 4, t.hit), look: 0.6, blink: f % 113 < 4 };
  return <ThreeCanvas width={1080} height={1920} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={C([-0.2 + k * 0.6, 1.3 + k * 1.5, 4.6 - k * 0.6], [0.1, 1.0 + k * 1.6, 0], 50)} shake={shake(f, t.hit, 0.12, 14)} />
    <color attach="background" args={["#1a2244"]} />
    <fog attach="fog" args={["#2a3260", 14, 50]} />
    <ambientLight intensity={1.15} color="#9fb2e6" />
    <directionalLight position={[-8, 12, 6]} intensity={1.6} color="#cfdcff" castShadow shadow-mapSize={[2048, 2048]} />
    <SkyPlane night f={f} />
    <SnowGround color="#d9e2ef" />
    <IceDisc r={6.5} color="#a9c6de" />
    <Goal pos={[3.0, 0, -1.6]} rotY={-0.6} />
    {[[-3.5, -4, 1.3], [-5, -1.5, 1.0], [3.8, -4.5, 1.4], [5.5, -2, 1.1], [0.5, -7, 1.6]].map(([x, z, s], i) => <Pine key={i} pos={[x, 0, z]} s={s} />)}
    <Snow f={f} />
    <Stick costume="sticky" pose={sp} pos={SK0} h={1.7} f={f} />
    <Pucky pose={pp} pos={flying ? [PK0[0] + k * 2.5, 0.2 + k * 4.5, PK0[2] - k * 3] : PK0} f={f} scale={0.95} rot={flying ? [0.3, 0, -f * 0.5] : [0, 0, 0]} />
  </ThreeCanvas>;
};
const WarpWorld: React.FC<{ f: number }> = ({ f }) => (
  <ThreeCanvas width={1080} height={1920} linear={false} gl={{ antialias: true }}>
    <CamRig c={{ pos: [Math.sin(f / 20) * 0.3, Math.cos(f / 25) * 0.2, 3], look: [0, 0, -10], fov: 70 }} />
    <color attach="background" args={["#160b33"]} />
    <ambientLight intensity={1.6} />
    <pointLight position={[0, 0, 2]} intensity={20} color="#c8a0ff" />
    <Tunnel f={f * 1.3} />
    <Pucky pose={{ talk: pk(f), mood: "happy", armL: 2, armR: 2, legs: false }} pos={[Math.sin(f / 14) * 0.25, Math.cos(f / 17) * 0.3, -0.4]} f={f} scale={1.0} rot={[0.2, Math.sin(f / 10) * 0.4, -f * 0.35]} />
  </ThreeCanvas>
);

// ---------------------------------------------------------------- New York, 1959
const G: V3 = [-4.2, 0, -1.2], SH: V3 = [-1.1, 0, -0.5], P1: V3 = [0.5, 0, 1.8], S1: V3 = [1.5, 0, 1.4], P2: V3 = [-2.55, 0, 0.9], S2: V3 = [-1.25, 0, 1.25];
const FACE: V3 = [G[0] + 0.28, 1.36, G[2] + 0.05];
const puckPos = (f: number): { p: V3; fly: boolean } => {
  if (f < t.andy) return { p: [P1[0], drop(f, SC.rink + 2, 4.5), P1[2]], fly: false };
  if (f < t.right - 2) return { p: [SH[0] - 0.6, 0, SH[2] + 0.15], fly: false };
  if (f < t.face) { const k = interpolate(f, [t.right - 2, t.face], [0, 1], clamp); const a: V3 = [SH[0] - 0.6, 0.15, SH[2] + 0.15]; return { p: [a[0] + (FACE[0] - a[0]) * k, a[1] + (FACE[1] - 0.25 - a[1]) * k + Math.sin(k * Math.PI) * 0.25, a[2] + (FACE[2] - a[2]) * k], fly: true }; }
  if (f < t.face + 16) { const k = interpolate(f, [t.face, t.face + 16], [0, 1], clamp); return { p: [FACE[0] + (P2[0] - FACE[0]) * k, (FACE[1] - 0.25) * (1 - k) + Math.sin(k * Math.PI) * 0.5, FACE[2] + (P2[2] - FACE[2]) * k], fly: true }; }
  return { p: P2, fly: false };
};
const stickyPos = (f: number): V3 => { if (f < t.face) return [S1[0], drop(f, SC.rink + 24, 5.5), S1[2]]; const k = lerp(f, t.face + 4, t.m04 + 2, 0, 1); return [S1[0] + (S2[0] - S1[0]) * k, 0, S1[2] + (S2[2] - S1[2]) * k]; };
const goaliePos = (f: number): V3 => { if (f < t.m06 || f >= t.back + 40) return G; if (f < t.back) return [G[0] + 1.6, 0, G[2] + 1.4]; const k = lerp(f, t.back, t.back + 40, 0, 1); return [G[0] + 1.6 * (1 - k), 0, G[2] + 1.4 * (1 - k)]; };

const rinkCam = (f: number) => shots(f, [
  [SC.rink, (g) => C([lerp(g, SC.rink, t.m02, 2.5, 1.2), 4.2, 10.5], [-0.6, 1.2, -1.5], 54)],
  [t.m02, (g) => C([P1[0] + 0.25, 0.95, P1[2] + lerp(g, t.m02, t.m03, 3.1, 2.7)], [P1[0], 0.62, P1[2]], 44)],
  [t.m03, (g) => C([lerp(g, t.m03, t.plante, 2.0, -0.6), 3.0, 8.5], [-2.2, 1.3, -2.5], 52)],
  [t.plante, (g) => C([-2.3, 1.45, lerp(g, t.plante, t.andy, 2.1, 1.7)], [G[0], 1.15, G[2]], 42)],
  [t.andy, () => C([0.5, 1.35, 1.9], [SH[0] - 0.2, 0.95, SH[2]], 42)],
  [t.right - 2, () => C([-2.5, 1.6, 3.9], [-2.7, 1.0, -0.8], 46)],
  [t.face, () => C([-2.55, 1.5, 1.7], [G[0] + 0.2, 1.15, G[2]], 42)],
  [t.m04, () => C([-1.9, 1.2, 4.3], [-1.9, 0.85, 1.0], 44)],
  [t.m05, () => C([P2[0] + 0.3, 0.85, P2[2] + 2.7], [P2[0], 0.55, P2[2]], 42)],
  [t.m06, () => C([G[0] + 1.6 + 1.3, 1.45, G[2] + 1.4 + 1.6], [G[0] + 1.6, 1.15, G[2] + 1.4], 40)],
  [t.back, (g) => { const p = goaliePos(g); const z = lerp(g, t.back, t.mask + 6, 3.0, 1.5); return C([p[0] + 0.9, 1.45, p[2] + z], [p[0] + 0.1, 1.3, p[2]], 40); }],
  [t.almost, (g) => C([lerp(g, t.almost, t.m07, 1.5, 0.5), 3.2, 9], [-2, 1.3, -3], 52)],
  [t.m07, (g) => C([1.5, lerp(g, t.m07, t.keeps, 2.6, 3.2), 7.5], [-1.5, 2.0, -7], 52)],
  [t.keeps, () => C([G[0] + 1.7, 1.4, G[2] + 2.6], [G[0] + 0.1, 1.05, G[2]], 42)],
  [t.m08, () => C([-1.9, 1.2, 4.3], [-1.9, 0.85, 1.0], 44)],
  [t.m09, (g) => C([P2[0] + 0.3, 0.85, P2[2] + lerp(g, t.m09, t.m10, 2.9, 2.5)], [P2[0], 0.55, P2[2]], 42)],
  [t.m10, (g) => C([lerp(g, t.m10, t.m11, -1, 1), 3.0, 9], [-2, 1.3, -3], 50)],
  [t.m11, (g) => C([P2[0] + 0.25, 0.82, P2[2] + lerp(g, t.m11, SC.end, 2.7, 2.3)], [P2[0], 0.55, P2[2]], 42)],
]);

const Stands: React.FC<{ f: number; cheer: number }> = ({ f, cheer }) => <group>
  <mesh position={[0, 4.5, -8.6]}><planeGeometry args={[44, 11]} /><meshToonMaterial color="#3a2730" /></mesh>
  {[0, 1, 2].map((r) => <Crowd key={r} pos={[0, 1.4 + r * 1.75, -7.9 - r * 0.25]} w={30} h={2.2} f={f + r * 7} seed={11 + r * 9} cheer={cheer} />)}
  <mesh position={[0, 7.6, -8.4]}><planeGeometry args={[44, 1.2]} /><meshToonMaterial color="#c43a2e" /></mesh>
</group>;

const RinkWorld: React.FC<{ f: number }> = ({ f }) => {
  const { cam } = rinkCam(f);
  const { p: pp0, fly } = puckPos(f);
  const cheer = inR(f, t.three - 4, t.keeps + 60) ? 1 : inR(f, t.face, t.face + 30) ? 0.5 : 0;
  const scared = inR(f, t.andy, t.face);
  const pp: PuckyPose = {
    talk: pk(f), legs: !fly, blink: f % 97 < 4,
    mood: f < SC.rink + 26 ? "dizzy" : inR(f, t.m02, t.m03) || scared ? "scared" : inR(f, t.face, t.m04) ? "dizzy" : inR(f, t.m04, t.m05) ? "shock" : f >= t.m09 ? "cocky" : "happy",
    armL: scared ? 1.7 : f >= t.m11 ? 1.9 : 0.4, armR: scared ? 1.7 : inR(f, t.m09, t.m10) ? 1.5 : f >= t.m11 ? 1.9 : 0.4, look: scared ? -0.8 : 0.3,
  };
  const gm = interpolate(f, [t.back, t.back + 10], [0, 1], clamp);
  const gp: Pose = {
    face: 1, front: inR(f, t.m06, t.back) || f >= t.keeps, mood: inR(f, t.face, t.m06) ? "shock" : inR(f, t.m06, t.back) ? "flat" : f >= t.keeps ? "happy" : "neutral",
    hockey: f >= t.keeps && f < t.m08 ? undefined : 0.6, arms: inR(f, t.keeps, t.m08) ? 1 : undefined, mask: f >= t.back ? gm : 0, bandage: f >= t.m06 && f < t.back + 6,
    skate: inR(f, t.back, t.back + 40) ? f * 0.3 : undefined, look: 0.6, blink: f % 101 < 4,
  };
  const sp: Pose = { face: f >= t.face ? -1 : 1, mood: inR(f, t.face, t.m04) ? "shock" : inR(f, t.m08, t.m09) ? "sneaky" : "neutral", talk: st(f), hockey: 0.6, look: 0.6, blink: f % 113 < 4, skate: inR(f, t.face + 4, t.m04 + 2) ? f * 0.3 : undefined };
  const shooter: Pose = { face: -1, mood: inR(f, t.right - 8, t.face + 20) ? "strain" : "neutral", hockey: stickyHockey(f, t.andy + 8, t.right - 2), look: 0.6, skate: f < t.andy ? f * 0.25 : undefined };
  const shPos: V3 = f < t.andy ? [SH[0] + 3 - ((f * 0.05) % 6), 0, SH[2] - 1.8] : SH;
  return <ThreeCanvas width={1080} height={1920} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={shake(f, t.face, 0.08, 16)} />
    <color attach="background" args={["#2a1e24"]} />
    <ambientLight intensity={1.2} color="#fff2e0" />
    <directionalLight position={[6, 12, 9]} intensity={1.5} color="#fff0d0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <Rink49 f={f} />
    <Stands f={f} cheer={cheer} />
    <Goal pos={[G[0] - 0.35, 0, G[2]]} rotY={Math.PI / 2} />
    <Stick costume="goalie59" pose={gp} pos={goaliePos(f)} h={1.75} f={f} />
    <Stick costume="blue59" pose={shooter} pos={shPos} h={1.75} f={f} />
    <Stick costume="red59" pose={{ face: 1, skate: f * 0.27, hockey: 0.6, look: 0.6 }} pos={[2.5 - ((f * 0.04) % 7), 0, -3.6]} h={1.7} f={f} />
    <Stick costume="blue59" pose={{ face: -1, skate: f * 0.25 + 1, hockey: 0.6, look: 0.6 }} pos={[-3.5 + ((f * 0.035) % 7), 0, -4.6]} h={1.7} f={f} />
    <Stick costume="sticky" pose={sp} pos={stickyPos(f)} h={1.7} f={f} />
    <Pucky pose={pp} pos={pp0} f={f} scale={0.95} rot={fly ? [0.3, 0, -f * 0.6] : [0, 0, 0]} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- 2D overlays (1080 wide)
const Tag: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; rot?: number; bg?: string; color?: string; size?: number }> = ({ x, y, s, children, rot = -3, bg = "#fbf4e2", color = INK, size = 48 }) =>
  s <= 0.01 ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color, fontFamily: FONT.slab, fontSize: size, padding: "6px 22px", border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</div>;
const Burst: React.FC<{ x: number; y: number; s: number; text: string; color?: string; size?: number }> = ({ x, y, s, text, color = "#f2b632", size = 90 }) => s <= 0.01 ? null :
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(${x} ${y}) scale(${s}) rotate(-6)`}>
    {[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 120} ${Math.sin(a) * 75} L${Math.cos(a + 0.17) * 270} ${Math.sin(a + 0.17) * 180} L${Math.cos(a + 0.34) * 120} ${Math.sin(a + 0.34) * 75}`} fill={color} stroke={INK} strokeWidth={6} />; })}
    <ellipse rx={230} ry={130} fill={color} stroke={INK} strokeWidth={8} /><text textAnchor="middle" y={size * 0.33} fontFamily={FONT.slab} fontSize={size} fill="#d9483b" stroke={INK} strokeWidth={3}>{text}</text></g></svg>;
const Card: React.FC<{ x: number; y: number; w: number; s: number; rot?: number; children: React.ReactNode }> = ({ x, y, w, s, rot = 2, children }) => s <= 0.01 ? null :
  <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: "50% 0", background: "#fbf4e2", border: `7px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "24px 32px", fontFamily: FONT.slab, color: INK }}>{children}</div>;

const Head: React.FC<{ mask?: boolean; k: number }> = ({ mask, k }) => <svg width={110} height={110} viewBox="-55 -55 110 110" style={{ transform: `scale(${k})` }}>
  <circle r={46} fill="#fbfaf5" stroke={INK} strokeWidth={6} />
  {mask ? <><ellipse rx={38} ry={44} cy={3} fill="#f1ead8" stroke={INK} strokeWidth={5} /><ellipse cx={-14} cy={-6} rx={9} ry={6} fill={INK} /><ellipse cx={14} cy={-6} rx={9} ry={6} fill={INK} />{[-12, 0, 12].map((x) => <circle key={x} cx={x} cy={22} r={3} fill={INK} />)}</>
    : <><circle cx={-14} cy={-6} r={6} fill={INK} /><circle cx={14} cy={-6} r={6} fill={INK} /><path d="M-16 18 Q0 8 16 18" stroke={INK} strokeWidth={5} fill="none" /></>}
</svg>;
const MaskCount: React.FC<{ f: number }> = ({ f }) => <Card x={110} y={200} w={860} s={pop(f, t.almost - 4)} rot={-2}>
  <div style={{ fontSize: 46, textAlign: "center" }}>NHL GOALIES · 1959</div>
  <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 16 }}>{[0, 1, 2, 3, 4, 5].map((i) => <Head key={i} mask={i === 5} k={pop(f, t.almost + 4 + i * 4, 9, 220)} />)}</div>
  <div style={{ fontFamily: FONT.brush, fontSize: 56, color: "#d9483b", textAlign: "center", marginTop: 8, opacity: pop(f, t.almost + 34) }}>masks? almost nobody!</div>
</Card>;
const ScoreCard: React.FC<{ f: number }> = ({ f }) => <Card x={140} y={230} w={800} s={pop(f, t.three - 6)} rot={2}>
  <div style={{ fontSize: 34, textAlign: "center", color: "#7a6a52" }}>NOV. 1, 1959 · FINAL</div>
  <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", marginTop: 10 }}>
    <div style={{ textAlign: "center" }}><div style={{ fontSize: 40, color: "#c43a2e" }}>MONTREAL</div><div style={{ fontSize: 130 }}>{f >= t.three ? 3 : 0}</div></div>
    <div style={{ fontSize: 60 }}>–</div>
    <div style={{ textAlign: "center" }}><div style={{ fontSize: 40, color: "#2f5d9a" }}>NEW YORK</div><div style={{ fontSize: 130 }}>{f >= t.three + 4 ? 1 : 0}</div></div>
  </div>
</Card>;
const ThenNow: React.FC<{ f: number }> = ({ f }) => { const b = pop(f, t.every - 2);
  return <Card x={90} y={200} w={900} s={pop(f, t.m10 + 2)} rot={-1}>
    <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
      <div style={{ textAlign: "center" }}><svg width={260} height={300} viewBox="-130 -150 260 300"><ellipse rx={95} ry={125} fill="#f1ead8" stroke={INK} strokeWidth={8} /><ellipse cx={-36} cy={-22} rx={24} ry={15} fill={INK} /><ellipse cx={36} cy={-22} rx={24} ry={15} fill={INK} />{[...Array(12)].map((_, i) => <circle key={i} cx={-40 + (i % 5) * 20 + (Math.floor(i / 5) % 2) * 10} cy={40 + Math.floor(i / 5) * 20} r={5} fill={INK} />)}</svg>
        <div style={{ fontSize: 40, color: "#c43a2e" }}>1959</div></div>
      <div style={{ fontSize: 80, paddingBottom: 110 }}>→</div>
      <div style={{ textAlign: "center", opacity: b, transform: `scale(${0.6 + 0.4 * b})` }}><svg width={260} height={300} viewBox="-130 -150 260 300"><path d="M-105 30 C -110 -90, -50 -140, 0 -140 C 50 -140, 110 -90, 105 30 L 80 110 L -80 110 Z" fill="#3f9a8c" stroke={INK} strokeWidth={8} />
        <rect x={-70} y={-40} width={140} height={140} rx={20} fill="none" stroke={INK} strokeWidth={8} />{[-35, 0, 35].map((x) => <line key={x} x1={x} y1={-40} x2={x} y2={100} stroke="#d8dde3" strokeWidth={7} />)}{[0, 40].map((y) => <line key={y} x1={-70} y1={y} x2={70} y2={y} stroke="#d8dde3" strokeWidth={7} />)}<path d="M-90 -60 Q 0 -110 90 -60" stroke="#f2b632" strokeWidth={10} fill="none" /></svg>
        <div style={{ fontSize: 40, color: "#3f9a8c" }}>TODAY</div></div>
    </div>
    <div style={{ fontSize: 42, textAlign: "center", marginTop: 8, opacity: b }}>BY 1975: <span style={{ color: "#c43a2e" }}>EVERY NHL GOALIE</span></div>
  </Card>; };

const Overlay: React.FC<{ f: number; scene: Scene }> = ({ f, scene }) => {
  if (scene === "warp") { const k = interpolate(f, [SC.warp + 2, SC.rink - 4], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 2) });
    return <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontFamily: FONT.slab, fontSize: 130, color: "#fbf4e2", textShadow: `8px 8px 0 ${INK}` }}>{Math.round(2026 + (1959 - 2026) * k)}</div>; }
  if (scene !== "rink") return null;
  const { i } = rinkCam(f);
  return <>
    {i === 0 && <><Tag x={540} y={250} s={pop(f, SC.rink + 8)} size={60}>NEW YORK · 1959</Tag><Tag x={540} y={345} s={pop(f, SC.rink + 20)} size={38} rot={2} bg="#f2b632">AN NHL RINK (CARTOON)</Tag></>}
    {f >= SC.rink + 15 && f < SC.rink + 40 && <Burst x={700} y={760} s={pop(f, SC.rink + 15, 8, 240) * 0.55} text="BONK!" color="#fbf4e2" size={110} />}
    {i === 1 && <Burst x={540} y={420} s={pop(f, t.m02 + 2, 8, 240) * 0.6} text="UH-OH…" size={92} color="#bfe8ff" />}
    {i === 2 && <Tag x={540} y={260} s={pop(f, t.m03 + 4)} size={64}>NOVEMBER 1, 1959</Tag>}
    {i === 3 && <><Tag x={540} y={250} s={pop(f, t.plante + 2)} size={56}>JACQUES PLANTE</Tag><Tag x={540} y={340} s={pop(f, t.plante + 12)} size={36} rot={2} bg="#f2b632">MONTREAL GOALIE · NO MASK</Tag></>}
    {i === 4 && <><Tag x={540} y={250} s={pop(f, t.andy + 2)} size={56}>ANDY BATHGATE</Tag><Tag x={540} y={340} s={pop(f, t.andy + 12)} size={36} rot={2} bg="#f2b632">NEW YORK · SHOOTS…</Tag></>}
    {i === 5 && <Tag x={540} y={260} s={pop(f, t.right - 2)} size={52} bg="#bfe8ff">SLOW-MO REPLAY</Tag>}
    {f >= t.face && f < t.m04 && <Burst x={560} y={520} s={pop(f, t.face, 7, 260) * 0.95} text="BONK!!" size={110} />}
    {i === 7 && <Burst x={540} y={430} s={pop(f, t.m04 + 2, 8, 240) * 0.55} text="PUCKY!" size={96} color="#ff9ab0" />}
    {i === 9 && <Tag x={540} y={300} s={pop(f, t.m06 + 6)} size={56}>STITCHED UP</Tag>}
    {i === 10 && f >= t.mask - 4 && <><Burst x={540} y={420} s={pop(f, t.mask - 4, 8, 240) * 0.6} text="A MASK!" size={100} color="#fbf4e2" /><Tag x={540} y={620} s={pop(f, t.mask + 8)} size={38} rot={2} bg="#f2b632">HOMEMADE · FIBREGLASS</Tag></>}
    {i === 11 && <MaskCount f={f} />}
    {i === 12 && <ScoreCard f={f} />}
    {i === 13 && <Tag x={540} y={300} s={pop(f, t.keeps + 4)} size={50} rot={3} bg="#f2b632">…AND HE KEEPS THE MASK</Tag>}
    {i === 14 && <Burst x={540} y={430} s={pop(f, t.m08 + 4, 8, 240) * 0.5} text="INVENTOR?!" size={84} color="#bfe8ff" />}
    {i === 15 && <Tag x={540} y={330} s={pop(f, wf("m09", "big"))} size={60} rot={-4} bg="#f2b632">INSPIRED ≠ INVENTED</Tag>}
    {i === 16 && <ThenNow f={f} />}
    {i === 17 && <Burst x={540} y={430} s={pop(f, t.m11 + 4, 8, 240) * 0.55} text="YOU'RE WELCOME!" size={66} color="#f2b632" />}
  </>;
};

// ---------------------------------------------------------------- captions
const GROUPS = (() => {
  const out: { s: number; e: number; words: W[] }[] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length >= 3 || /[.,!?;:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push({ s: cur[0].start, e: cur[cur.length - 1].end, words: cur }); cur = []; } });
  return out;
})();
const ACCENT: Record<string, string> = { am_puck: "#ff6b5a", am_liam: "#f2b632", bm_george: "#fbf4e2" };
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const tt = f / FPS; const g = GROUPS.find((x) => tt >= x.s - 0.05 && tt <= x.e + 0.2); if (!g) return null;
  const acc = ACCENT[VOICE[g.words[0].segment]] ?? "#fff";
  return <div style={{ position: "absolute", left: 40, right: 40, top: 1380, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 20px" }}>
    {g.words.map((w, i) => { const act = tt >= w.start && tt <= w.end + 0.08; return <span key={i} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 82, color: w.keyword ? "#f2b632" : "#fff", WebkitTextStroke: "12px #1f1b16", paintOrder: "stroke", opacity: tt >= w.start - 0.03 ? 1 : 0.45, borderBottom: act ? `9px solid ${acc}` : "9px solid transparent" }}>{w.display}</span>; })}
  </div>;
};

const EndCard: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3a2a7a, #120a2a)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ transform: `scale(${pop(f, 2)}) rotate(-3deg)`, textAlign: "center", padding: "0 60px" }}>
      <div style={{ fontFamily: FONT.brush, fontSize: 90, color: "#fbf4e2", textShadow: `4px 4px 0 ${INK}` }}>the end!</div>
      <div style={{ fontFamily: FONT.slab, fontSize: 150, color: "#f2b632", WebkitTextStroke: `4px ${INK}`, textShadow: `8px 8px 0 ${INK}`, lineHeight: 1.0 }}>STICKY<br />&amp; PUCKY</div>
      <div style={{ fontFamily: FONT.brush, fontSize: 64, color: "#fbf4e2", textShadow: `3px 3px 0 ${INK}`, marginTop: 14, opacity: pop(f, 12) }}>The Puck That Invented the Goalie Mask</div>
      <div style={{ fontFamily: FONT.slab, fontSize: 40, color: "#fbf4e2", letterSpacing: 4, marginTop: 34, opacity: pop(f, 30) }}>FULL SPECIAL ON PAGESAND</div>
    </div>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- composition
const sfx = (at: number, n: string, v = 0.6, dir = "sticky") => <Sequence key={n + at} from={Math.max(0, at)} durationInFrames={120}><Audio src={staticFile(`pagesand/${dir}/${n}.mp3`)} volume={v} /></Sequence>;
const s2 = (at: number, n: string, v = 0.6) => sfx(at, n, v, "sticky2");
export const StickyMask: React.FC = () => {
  const f = useCurrentFrame();
  const scene = sceneAt(f);
  const cuts = [SC.warp, SC.rink, SC.end];
  const flash = Math.max(interpolate(f, [0, 8], [1, 0], clamp), (f >= t.face ? interpolate(f, [t.face, t.face + 6], [0.8, 0], clamp) : 0), ...cuts.map((c) => interpolate(f, [c - 3, c, c + 9], [0, 1, 0], clamp)));
  const fade = interpolate(f, [MASK_DURATION - 15, MASK_DURATION - 1], [0, 1], clamp);
  const world = scene === "pond" ? <PondWorld f={f} /> : scene === "warp" ? <WarpWorld f={f} /> : scene === "rink" ? <RinkWorld f={f} /> : null;
  return <AbsoluteFill style={{ background: "#000" }}>
    {world}
    <Overlay f={f} scene={scene} />
    {scene === "end" && <EndCard f={f - SC.end} />}
    <Grain id="gsm" o={0.22} />
    <Vignette a={0.38} />
    {scene !== "end" && <Captions f={f} />}
    <div style={{ position: "absolute", right: 40, top: 60, fontFamily: FONT.slab, fontSize: 34, color: "#fbf4e2", opacity: 0.8, textShadow: `3px 3px 0 ${INK}` }}>PAGESAND</div>
    <AbsoluteFill style={{ background: "#fbf4e2", opacity: flash }} />
    <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    <Audio src={staticFile("pagesand/sticky3/vo.mp3")} />
    <Audio src={staticFile("pagesand/sticky3/music.mp3")} volume={0.85} />
    {[sfx(t.swings - 4, "windup", 0.6), sfx(t.hit - 1, "crack", 1.0), sfx(SC.warp, "portal", 0.7), sfx(SC.rink - 2, "whoosh", 0.6),
      s2(SC.rink + 15, "bonk", 0.8), sfx(SC.rink + 37, "thud", 0.7), sfx(t.andy, "skate", 0.5), sfx(t.right - 3, "crack", 0.8), s2(t.face, "bonk", 1.0), s2(t.face + 4, "cheer", 0.35),
      sfx(t.m06 + 4, "pop", 0.5), sfx(t.mask - 4, "sparkle", 0.7), sfx(t.almost + 4, "pop", 0.4), sfx(t.three - 10, "charge", 0.6, "sticky3"), s2(t.three, "cheer", 0.55), s2(t.three + 6, "goal", 0.5),
      sfx(wf("m09", "big"), "pop", 0.5), sfx(t.m10 + 2, "whoosh", 0.5), sfx(t.every, "pop", 0.5), sfx(t.m11 + 4, "sparkle", 0.5), sfx(SC.end, "sting", 0.8)]}
  </AbsoluteFill>;
};
