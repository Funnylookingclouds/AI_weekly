/** Sticky & Pucky – part 2 (chapters 2–5 + home): painting, Montreal 1875, rubber workshop, California 1949, back to the pond. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT, Grain, Vignette } from "../car/core";
import { CamRig, Cam, lerp, clamp, FPS, INK, shake } from "../car3d/kit3d";
import { Stick, Pose, Costume } from "../car3d/stick";
import { Pucky, PuckyPose } from "./Pucky";
import { Pine, Mountains, SkyPlane, IceDisc, SnowGround, Goal, Lantern, Snow, Portal, Tunnel } from "./sets";
import { GableHouse, Windmill, BareTree, Ball, PaintSky, RinkHall, WoodPuck, Workshop, RubberBall, Freezer, Rink49, Resurfacer } from "./sets2";
import words from "../data/pagesand-sticky-part2.words.json";
import meta from "../data/pagesand-sticky-part2.json";

type V3 = [number, number, number];
type W = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
export const PRE = 14;                                    // frames of warp before the first word
const WORDS = (words as W[]).map((w) => ({ ...w, start: w.start + PRE / FPS, end: w.end + PRE / FPS }));
const META = meta as unknown as { segments: { id: string; start: number; end: number; voice: string }[]; total: number };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const wf = (seg: string, prefix: string) => { const w = WORDS.find((x) => x.segment === seg && norm(x.word).startsWith(prefix)); if (!w) throw new Error(`no word ${seg}/${prefix}`); return Math.round(w.start * FPS); };
const sf = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.start * FPS) + PRE;
const se = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.end * FPS) + PRE;
const VOICE: Record<string, string> = Object.fromEntries(META.segments.map((s) => [s.id, s.voice]));
const talk = (f: number, voice: string) => { const t = f / FPS; const w = WORDS.find((x) => VOICE[x.segment] === voice && t >= x.start && t <= x.end); return w ? 0.3 + 0.6 * Math.abs(Math.sin(t * 21)) : 0; };
const pop = (f: number, a: number, d = 11, s = 170) => (f < a ? 0 : spring({ frame: f - a, fps: FPS, config: { damping: d, stiffness: s } }));
const inR = (f: number, a: number, b: number) => f >= a && f < b;

// ---------------------------------------------------------------- timeline
const t = {
  paint: wf("wrong_01", "painting"), w2: sf("wrong_02"), w3: sf("wrong_03"), nobody: wf("wrong_03", "nobody"), cold: wf("wrong_03", "cold"), w4: sf("wrong_04"), w5: sf("wrong_05"),
  canada: wf("wrong_05", "canada"), britain: wf("wrong_05", "britain"), neth: wf("wrong_05", "netherlands"), w6: sf("wrong_06"), write: wf("wrong_06", "write"), w7: sf("wrong_07"), w8: sf("wrong_08"), w8e: se("wrong_08"),
  m1: sf("mtl_01"), m2: sf("mtl_02"), nine: wf("mtl_02", "nine"), m3: sf("mtl_03"), forty: wf("mtl_03", "forty"), m4: sf("mtl_04"), crowd: wf("mtl_04", "crowd"), m5: sf("mtl_05"), flat: wf("mtl_05", "flat"),
  slid: wf("mtl_05", "slid"), stayed: wf("mtl_05", "stayed"), apuck: wf("mtl_05", "puck"), m6: sf("mtl_06"), m7: sf("mtl_07"), m8: sf("mtl_08"), m9: sf("mtl_09"), score: wf("mtl_09", "two"), paper: wf("mtl_09", "morning"), m9e: se("mtl_09"),
  r1: sf("rub_01"), later: wf("rub_01", "later"), r2: sf("rub_02"), r3: sf("rub_03"), sliced: wf("rub_03", "sliced"), slide: wf("rub_03", "slide"), diff: wf("rub_03", "different"), boston: wf("rub_03", "boston"),
  r4: sf("rub_04"), diet: wf("rub_04", "diet"), r5: sf("rub_05"), r6: sf("rub_06"), r7: sf("rub_07"), frozen: wf("rub_07", "frozen"), r8: sf("rub_08"), r8e: se("rub_08"),
  c1: sf("mach_01"), cal: wf("mach_01", "california"), c2: sf("mach_02"), c3: sf("mach_03"), job: wf("mach_03", "job"), now: wf("mach_03", "now"), c4: sf("mach_04"), shiny: wf("mach_04", "shiny"), c5: sf("mach_05"), c6: sf("mach_06"), harder: wf("mach_06", "harder"), c6e: se("mach_06"),
  h1: sf("home_01"), bone: wf("home_01", "bone"), wooden: wf("home_01", "wooden"), slicedH: wf("home_01", "sliced"), disc: wf("home_01", "one"), h2: sf("home_02"), h3: sf("home_03"), h4: sf("home_04"), goal: wf("home_04", "goal"), h4e: se("home_04"),
};
const HIT = { a: t.w8e + 6, b: t.m9e + 12, c: t.r8e + 12, d: t.c6e + 16 };            // slapshots that end each chapter
const SC = { paint: t.paint, warp2: HIT.a + 6, mtl: t.m1 + 4, warp3: HIT.b + 6, shop: t.later + 12, warp4: HIT.c + 6, r49: t.cal - 4, warp5: HIT.d + 6, home: t.h1 - 8, end: t.h4e + 40 };
export const PART2_DURATION = SC.end + 190;
type Scene = "warp1" | "paint" | "warp2" | "mtl" | "warp3" | "shop" | "warp4" | "r49" | "warp5" | "home" | "end";
const sceneAt = (f: number): Scene => f < SC.paint ? "warp1" : f < SC.warp2 ? "paint" : f < SC.mtl ? "warp2" : f < SC.warp3 ? "mtl" : f < SC.shop ? "warp3" : f < SC.warp4 ? "shop" : f < SC.r49 ? "warp4" : f < SC.warp5 ? "r49" : f < SC.home ? "warp5" : f < SC.end ? "home" : "end";

const stickyHockey = (f: number, winds: number, hit: number) => f < winds ? 0.6 : f < hit - 6 ? lerp(f, winds, winds + 14, 0.6, -2.3) : f < hit ? lerp(f, hit - 6, hit, -2.3, 0.9, (x) => x * x) : lerp(f, hit, hit + 10, 0.9, 2.0);
/** drop from the sky with a bounce (y offset) */
const drop = (f: number, at: number, from = 5.5) => f < at ? 99 : Math.max(0, from - Math.pow((f - at) / 13, 2) * from) + (f >= at + 13 && f < at + 23 ? Math.sin(((f - at - 13) / 10) * Math.PI) * 0.15 : 0);
const shots = (f: number, list: [number, (f: number) => Cam][]): { cam: Cam; i: number } => { let i = 0; while (i < list.length - 1 && f >= list[i + 1][0]) i++; return { cam: list[i][1](f), i }; };
const C = (pos: V3, look: V3, fov = 34): Cam => ({ pos, look, fov });

const pk = (f: number) => talk(f, "am_puck"), st = (f: number) => talk(f, "am_liam");
const stickyPose = (f: number, o: Partial<Pose> = {}): Pose => ({ face: 1, mood: "neutral", talk: st(f), hockey: 0.6, look: 0.6, blink: f % 113 < 4, ...o });

// ---------------------------------------------------------------- warp (between chapters)
const WarpWorld: React.FC<{ f: number }> = ({ f }) => (
  <ThreeCanvas width={1920} height={1080} linear={false} gl={{ antialias: true }}>
    <CamRig c={{ pos: [Math.sin(f / 20) * 0.3, Math.cos(f / 25) * 0.2, 3], look: [0, 0, -10], fov: 60 }} />
    <color attach="background" args={["#160b33"]} />
    <ambientLight intensity={1.6} />
    <pointLight position={[0, 0, 2]} intensity={20} color="#c8a0ff" />
    <Tunnel f={f * 1.3} />
    <Pucky pose={{ talk: pk(f), mood: "happy", armL: 2, armR: 2, legs: false }} pos={[Math.sin(f / 14) * 0.4, Math.cos(f / 17) * 0.25, -0.6]} f={f} scale={1.1} rot={[0.2, Math.sin(f / 10) * 0.4, -f * 0.35]} />
  </ThreeCanvas>
);
const WARPS: Record<string, [number, number, number, number]> = { warp1: [0, SC.paint, -2000, 1600], warp2: [SC.warp2, SC.mtl, 1600, 1875], warp3: [SC.warp3, SC.shop, 1875, 1880], warp4: [SC.warp4, SC.r49, 1880, 1949], warp5: [SC.warp5, SC.home, 1949, 2026] };
const yearLabel = (y: number) => (y > 0 ? `${Math.round(y)}` : `${Math.round(-y)} BC`);

// ---------------------------------------------------------------- chapter 2: the painting
const PP: V3 = [0.5, 0, 1.6], PS: V3 = [-1.4, 0, 2.0];
const villager = (f: number, i: number): { p: V3; face: 1 | -1; ph: number; hk: number } => {
  const sp = [0.035, -0.03, 0.028, -0.04][i]; const z = [-2.2, -3.4, -1.2, -4.4][i];
  const x = (((f * sp + i * 5.3) % 24) + 24) % 24 - 12;
  return { p: [x, 0, z], face: sp > 0 ? 1 : -1, ph: f * 0.11 + i, hk: 0.6 + Math.sin(f * 0.08 + i * 2) * 0.5 };
};
const paintCam = (f: number) => shots(f, [
  [SC.paint, () => C([0, 2.0, 8.5], [0, 1.3, -2], 40)],
  [t.w2, (g) => C([PP[0] + 0.4, 0.85, PP[2] + lerp(g, t.w2, t.w3, 2.5, 2.2)], [PP[0], 0.6, PP[2]], 32)],
  [t.w3, (g) => C([lerp(g, t.w3, t.w4, -4, 3), 2.4, 6.5], [lerp(g, t.w3, t.w4, -3, 3), 1.0, -2.5], 40)],
  [t.w4, () => C([PS[0] - 0.6, 1.55, PS[2] + 3.0], [PS[0] + 0.1, 1.2, PS[2]], 32)],
  [t.w5, (g) => C([-0.4, 1.4, lerp(g, t.w5, t.w6, 5.6, 5.0)], [-0.4, 1.0, 1.6], 36)],
  [t.w6, (g) => C([PP[0] - 0.3, 0.8, PP[2] + lerp(g, t.w6, t.w7, 2.3, 1.9)], [PP[0] - 0.1, 0.62, PP[2]], 30)],
  [t.w7, () => C([PS[0] - 0.2, 1.5, PS[2] + 2.5], [PS[0] + 0.05, 1.3, PS[2]], 30)],
  [t.w8, () => C([-0.5, 1.2, 5.2], [-0.4, 0.9, 1.7], 36)],
]);
const PaintWorld: React.FC<{ f: number }> = ({ f }) => {
  const { cam } = paintCam(f);
  const py = drop(f, SC.paint + 8, 4);
  const sy = drop(f, t.w3 + 25, 5.5);
  const ball = villager(f, 0); const bx = ball.p[0] + 0.55 * ball.face;
  const pp: PuckyPose = { talk: pk(f), mood: f < t.w2 + 10 ? "dizzy" : inR(f, t.w2 + 10, t.w3) ? "shock" : inR(f, t.w6, t.w7) ? "cocky" : inR(f, t.w7, t.w8) ? "shock" : "cocky",
    armL: inR(f, t.w8, t.w8e) ? 1.9 : inR(f, t.w6, t.w7) ? 1.5 : 0.4, armR: inR(f, t.w8, t.w8e) ? 1.9 : inR(f, t.w2, t.w3) ? 1.3 : 0.4, look: inR(f, t.w2, t.w3) ? -0.6 : -0.5, blink: f % 97 < 4 };
  const sp = stickyPose(f, { mood: inR(f, t.w7, t.w8) ? "flat" : "neutral", hockey: stickyHockey(f, t.w8 + 2, HIT.a) });
  if (f >= t.w8) sp.mood = "strain";
  return <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={shake(f, t.w3 + 38, 0.06, 10)} />
    <color attach="background" args={["#d8cdb4"]} />
    <fog attach="fog" args={["#e2d6bb", 14, 55]} />
    <ambientLight intensity={1.2} color="#f1e4c8" />
    <directionalLight position={[10, 9, 6]} intensity={1.9} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <PaintSky />
    <SnowGround color="#e7ddc8" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1]} receiveShadow><planeGeometry args={[60, 9]} /><meshToonMaterial color="#c4cfc8" /></mesh>
    {[["#8a3f2c", 2.2, 3.2], ["#a35a3a", 2.0, 3.8], ["#6e3a2a", 2.4, 3.0], ["#9a4a32", 1.9, 3.6], ["#7a4432", 2.2, 3.4], ["#a85c40", 2.0, 3.1], ["#82402e", 2.3, 3.7]].map(([c, w, h], i) => <GableHouse key={i} pos={[-11 + i * 2.6, 0, -7.6 - (i % 2) * 0.4]} w={w as number} h={h as number} col={c as string} seed={i * 7} />)}
    <Windmill pos={[11, 0, -12]} f={f} s={1.3} />
    {[[-14, -9, 1.2, 1], [8, -8.5, 1.0, 2], [13, -6, 1.3, 3], [-9, -12, 1.1, 4]].map(([x, z, s, k], i) => <BareTree key={i} pos={[x, 0, z]} s={s} seed={k} />)}
    {[0, 1, 2, 3].map((i) => { const v = villager(f, i); return <Stick key={i} costume={(i % 2 ? "dutchw" : "dutch") as Costume} pose={{ face: v.face, skate: v.ph, hockey: v.hk, mood: "happy" }} pos={v.p} h={1.6} f={f} />; })}
    <Ball pos={[bx, 0.07, ball.p[2] + 0.2]} />
    {f >= t.w3 + 25 && <Stick costume="sticky" pose={sp} pos={[PS[0], sy, PS[2]]} h={1.7} f={f} />}
    {f >= SC.paint + 8 && <Pucky pose={pp} pos={f >= HIT.a ? [PP[0] + (f - HIT.a) * 0.4, 0.3 + (f - HIT.a) * 0.25, PP[2] - (f - HIT.a) * 0.5] : [PP[0], py, PP[2]]} f={f} scale={0.95} rot={f >= HIT.a ? [0.3, 0, -f * 0.5] : [0, 0, 0]} />}
    <Portal pos={[PS[0], 6, PS[2] - 0.5]} open={f < t.w3 + 10 ? 0 : interpolate(f, [t.w3 + 10, t.w3 + 20, t.w3 + 40, t.w3 + 52], [0, 1, 1, 0], clamp)} f={f} size={3} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- chapter 3: Montreal, 1875
const MP: V3 = [0.4, 0, 2.2], MS: V3 = [-1.6, 0, 2.6], REF: V3 = [2.4, 0, 1.4];
const player = (f: number, i: number): { p: V3; face: 1 | -1; ph: number } => {
  const a = f * (0.009 + (i % 3) * 0.0015) + i * 1.05; const x = Math.cos(a) * (8 - (i % 2) * 2), z = -3.4 + Math.sin(a) * 1.8;
  return { p: [x, 0, z], face: -Math.sin(a) > 0 ? 1 : -1, ph: f * 0.12 + i };
};
const woodPos = (f: number): V3 => { const k = lerp(f, t.flat - 10, t.stayed, 0, 1, (x) => 1 - Math.pow(1 - x, 2)); const base: V3 = [7.5 - 6.25 * k, 0.07, 2.05]; if (f >= t.m6 - 6) return [1.25, 0.07, 2.05]; return base; };
const ballArc = (f: number): V3 | null => { if (f < t.m4 || f > t.crowd + 30) return null; if (f < t.crowd - 30) return [REF[0] - 0.45, 1.55, REF[2] + 0.1]; const k = lerp(f, t.crowd - 30, t.crowd + 6, 0, 1, (x) => x); const bounce = Math.abs(Math.sin(k * Math.PI * 3)) * (1.2 - k * 0.6); return [REF[0] - 0.45 + k * 1.5, 0.1 + bounce + k * 2.0, REF[2] + 0.1 - k * 8.6]; };
const mtlCam = (f: number) => shots(f, [
  [SC.mtl, (g) => C([lerp(g, SC.mtl, t.m2, -2, 1), lerp(g, SC.mtl, t.m2, 5.6, 4.6), 13], [0, 1.6, -3], 46)],
  [t.m2, () => C([MS[0] - 1.6, 1.5, MS[2] + 3.4], [MS[0] + 1.6, 1.1, MS[2] - 2], 38)],
  [t.m3, (g) => C([lerp(g, t.m3, t.m4, -3, 3), 2.2, 4.2], [lerp(g, t.m3, t.m4, -3, 3), 2.6, -8], 46)],
  [t.m4, () => C([REF[0] + 0.25, 1.45, REF[2] + 2.8], [REF[0] - 0.1, 1.25, REF[2]], 32)],
  [t.crowd - 8, () => C([REF[0] - 1.0, 1.6, REF[2] + 4.0], [REF[0] + 0.6, 2.6, -7.5], 46)],
  [t.m5, (g) => { const w = woodPos(g); return C([w[0] + 1.6, 0.4, w[2] + 1.6], [w[0] - 0.4, 0.15, w[2]], 34); }],
  [t.slid + 18, () => C([0.6, 0.5, 4.2], [1.0, 0.25, 2.0], 32)],
  [t.m6, (g) => C([0.9, 0.7, lerp(g, t.m6, t.m7, 4.0, 3.5)], [0.85, 0.5, 2.1], 30)],
  [t.m7, () => C([MS[0] - 0.2, 1.5, MS[2] + 2.5], [MS[0] + 0.05, 1.3, MS[2]], 30)],
  [t.m8, () => C([0.7, 0.75, 4.3], [0.7, 0.55, 2.1], 30)],
  [t.m9, (g) => C([lerp(g, t.m9, t.m9e, 0, -1.2), 2.4, lerp(g, t.m9, t.m9e, 9.5, 7.5)], [-0.4, 1.2, 0], 42)],
]);
const MtlWorld: React.FC<{ f: number }> = ({ f }) => {
  const { cam } = mtlCam(f);
  const py = drop(f, SC.mtl + 2, 4.5);
  const sy = drop(f, t.m1 + 70, 5.5);
  const cheer = inR(f, t.forty - 10, t.m4) || inR(f, t.score, t.m9e) ? 1 : 0.15;
  const hug = inR(f, t.m6, t.m8);
  const pPos: V3 = f >= HIT.b ? [MP[0] + (f - HIT.b) * 0.4, 0.3 + (f - HIT.b) * 0.25, MP[2] - (f - HIT.b) * 0.5] : hug ? [0.82, 0, 2.1] : [MP[0], py, MP[2]];
  const pp: PuckyPose = { talk: pk(f), mood: f < SC.mtl + 30 ? "dizzy" : hug ? (f < t.m7 ? "love" : "happy") : f >= t.m8 ? "cocky" : "happy", armL: hug ? 1.0 : 0.4, armR: hug ? 1.0 : 0.4, look: hug ? 0.8 : -0.4, blink: f % 97 < 4 };
  const sp = stickyPose(f, { mood: inR(f, t.m7, t.m8) ? "flat" : f >= t.m9e - 20 ? "strain" : "neutral", hockey: stickyHockey(f, t.m9e - 16, HIT.b), look: -0.2 });
  const ball = ballArc(f);
  const rp: Pose = { face: -1, mood: "neutral", talk: talk(f, "am_fenrir"), carry: inR(f, t.m4, t.crowd - 30) ? 0.7 : 0, cup: inR(f, t.crowd - 30, t.m5) ? 1 : 0, look: 0.4 };
  return <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={shake(f, SC.mtl + 15, 0.08, 10)} />
    <color attach="background" args={["#3a2a20"]} />
    <fog attach="fog" args={["#4a3626", 18, 50]} />
    <ambientLight intensity={1.0} color="#f2d8b0" />
    <directionalLight position={[-6, 12, 8]} intensity={1.4} color="#ffd8a0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <RinkHall f={f} cheer={cheer} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const v = player(f, i); return <Stick key={i} costume={(i % 2 ? "blue75" : "red75") as Costume} pose={{ face: v.face, skate: v.ph, hockey: 0.6 + Math.sin(f * 0.07 + i) * 0.3, mood: "happy" }} pos={v.p} h={1.65} f={f} />; })}
    {f < t.m5 && <Stick costume="ref" pose={rp} pos={REF} h={1.75} f={f} />}
    {ball && <Ball pos={ball} r={0.09} color="#e8e0cc" />}
    {f >= t.flat - 10 && <WoodPuck pos={woodPos(f)} />}
    {f >= t.m1 + 70 && <Stick costume="sticky" pose={sp} pos={[MS[0], sy, MS[2]]} h={1.7} f={f} />}
    <Pucky pose={pp} pos={pPos} f={f} scale={0.95} rot={f >= HIT.b ? [0.3, 0, -f * 0.5] : [0, 0, hug ? -0.15 : 0]} />
    <Portal pos={[MS[0], 6, MS[2] - 0.5]} open={interpolate(f, [t.m1 + 55, t.m1 + 65, t.m1 + 85, t.m1 + 97], [0, 1, 1, 0], clamp)} f={f} size={3} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- chapter 4: rubber workshop
const SP: V3 = [-0.9, 0, 1.0], SS: V3 = [-2.7, 0, 1.6], WK: V3 = [1.05, 0, -2.05], BALL: V3 = [0.5, 1.29, -1.25], FRZ: V3 = [-4.3, 0, -2.4];
const shopCam = (f: number) => shots(f, [
  [SC.shop, () => C([0, 2.4, 6.6], [-0.4, 1.2, -1.5], 42)],
  [t.r2, () => C([SS[0] - 0.4, 1.5, SS[2] + 2.8], [SS[0] + 0.3, 1.25, SS[2]], 32)],
  [t.r3, (g) => C([BALL[0] - 0.2, 1.75, BALL[2] + lerp(g, t.r3, t.diff, 3.6, 3.1)], [BALL[0] + 0.1, 1.55, BALL[2] - 0.5], 36)],
  [t.diff, (g) => C([lerp(g, t.diff, t.r4, -1, 0.5), 2.2, 5.8], [0, 1.2, -1.5], 40)],
  [t.r4, () => C([SP[0] + 0.4, 0.8, SP[2] + 2.3], [SP[0], 0.6, SP[2]], 30)],
  [t.r5, () => C([SS[0] - 0.2, 1.5, SS[2] + 2.5], [SS[0] + 0.05, 1.3, SS[2]], 30)],
  [t.r6, () => C([SP[0] + 0.3, 0.75, SP[2] + 2.0], [SP[0], 0.62, SP[2]], 28)],
  [t.r7, (g) => C([FRZ[0] + 1.8, lerp(g, t.r7, t.r8, 2.6, 2.2), FRZ[2] + 3.8], [FRZ[0] + 0.2, 0.9, FRZ[2]], 36)],
  [t.r8, () => C([-1.1, 0.9, 2.9], [-1.3, 0.6, 0.7], 32)],
  [t.r8e - 20, () => C([SS[0] + 0.6, 1.3, SS[2] + 4.0], [SS[0] + 1.0, 1.0, SS[2]], 36)],
]);
const ShopWorld: React.FC<{ f: number }> = ({ f }) => {
  const { cam } = shopCam(f);
  const py = drop(f, SC.shop + 2, 4.5);
  const cut = f < t.sliced + 8 ? 0 : lerp(f, t.sliced + 8, t.sliced + 30, 0.01, 1);
  const cold = inR(f, t.r8, HIT.c);
  const nearFrz: V3 = [-1.3, 0, 0.7];
  const pPos: V3 = f >= HIT.c ? [SS[0] + 1.0 + (f - HIT.c) * 0.4, 0.3 + (f - HIT.c) * 0.25, SS[2] - (f - HIT.c) * 0.5] : f >= t.r8 - 10 ? [nearFrz[0] + (cold ? Math.sin(f * 1.7) * 0.02 : 0), 0, nearFrz[2]] : [SP[0], py, SP[2]];
  const pp: PuckyPose = { talk: pk(f), mood: f < SC.shop + 28 ? "dizzy" : inR(f, t.r4, t.r5) ? "shock" : inR(f, t.r6, t.r7) ? "cocky" : cold ? "scared" : "happy", armR: inR(f, t.r6, t.r7) ? 1.9 : cold ? 1.2 : 0.4, armL: cold ? 1.2 : 0.4, look: inR(f, SC.shop, t.r4) ? 0.6 : -0.3, blink: f % 97 < 4 };
  const sp = stickyPose(f, { mood: f >= t.r8e - 20 ? "strain" : "neutral", hockey: stickyHockey(f, t.r8e - 14, HIT.c) });
  const wp: Pose = { face: -1, mood: f >= t.sliced + 8 ? "happy" : "neutral", knife: inR(f, t.r3 - 30, t.sliced + 10) ? f * 0.5 : 0, look: 0.5 };
  return <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={shake(f, SC.shop + 15, 0.07, 10)} />
    <color attach="background" args={["#2a1f18"]} />
    <ambientLight intensity={0.95} color="#f0d4a8" />
    <directionalLight position={[5, 8, 7]} intensity={1.3} color="#ffd9a6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={8} shadow-camera-bottom={-8} />
    <Workshop f={f} />
    <Stick costume="worker" pose={wp} pos={WK} h={1.75} f={f} />
    <RubberBall pos={BALL} cut={cut} />
    {[[1.6, -1.0], [1.85, -1.3]].map(([x, z], i) => <RubberBall key={i} pos={[x, 1.27, z]} cut={0} s={0.8} />)}
    <Freezer pos={FRZ} open={interpolate(f, [t.frozen - 10, t.frozen + 8], [0, 1], clamp)} f={f} />
    <Stick costume="sticky" pose={sp} pos={[SS[0], drop(f, SC.shop + 10, 5), SS[2]]} h={1.7} f={f} />
    <Pucky pose={pp} pos={pPos} f={f} scale={0.95} rot={f >= HIT.c ? [0.3, 0, -f * 0.5] : [0, 0, 0]} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- chapter 5: California, 1949
const CP: V3 = [0.4, 0, 2.6], CS: V3 = [-1.6, 0, 3.0];
const machX = (f: number) => lerp(f, t.c2 - 10, t.c5, -12, 11, (x) => x);
const r49Cam = (f: number) => shots(f, [
  [SC.r49, (g) => C([lerp(g, SC.r49, t.c2, 2, -1), 4.8, 13], [0, 1.4, -3], 46)],
  [t.c2, () => C([CS[0] - 0.4, 1.5, CS[2] + 2.8], [CS[0] + 0.3, 1.3, CS[2]], 32)],
  [t.c3, (g) => { const x = machX(g); return C([x - 1.8, 2.3, 4.6], [x, 1.6, -2.2], 42); }],
  [t.job, (g) => C([lerp(g, t.job, t.c4, -2, 1), 2.6, 7.5], [0, 1.0, -2], 44)],
  [t.c4, () => C([CP[0] + 0.3, 0.8, CP[2] + 2.3], [CP[0], 0.62, CP[2]], 30)],
  [t.c5, () => C([CS[0] - 0.2, 1.5, CS[2] + 2.5], [CS[0] + 0.05, 1.3, CS[2]], 30)],
  [t.c6, (g) => C([-0.6, 1.2, lerp(g, t.c6, t.c6e, 5.6, 4.8)], [-0.5, 0.9, 2.8], 36)],
]);
const R49World: React.FC<{ f: number }> = ({ f }) => {
  const { cam } = r49Cam(f);
  const py = drop(f, SC.r49 + 2, 4.5), sy = drop(f, SC.r49 + 26, 5.5);
  const mx = machX(f);
  const pPos: V3 = f >= HIT.d ? [CP[0] + (f - HIT.d) * 0.45, 0.3 + (f - HIT.d) * 0.3, CP[2] - (f - HIT.d) * 0.55] : [CP[0], py, CP[2]];
  const pp: PuckyPose = { talk: pk(f), mood: f < SC.r49 + 28 ? "dizzy" : inR(f, t.c4, t.c5) ? "love" : f >= t.c6 ? "cocky" : "happy", armL: inR(f, t.c4, t.c5) ? 1.6 : 0.4, armR: inR(f, t.harder - 20, HIT.d) ? 1.9 : 0.4, look: inR(f, t.c4, t.c5) ? -0.7 : -0.4, blink: f % 97 < 4 };
  const sp = stickyPose(f, { mood: f >= t.harder - 6 ? "strain" : "neutral", hockey: stickyHockey(f, t.harder - 4, HIT.d), look: inR(f, t.c2, t.c3) ? -0.4 : 0.6 });
  return <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={shake(f, HIT.d, 0.2, 18)} />
    <color attach="background" args={["#f1e6cf"]} />
    <fog attach="fog" args={["#f1e6cf", 22, 60]} />
    <ambientLight intensity={1.25} color="#fff6e6" />
    <directionalLight position={[8, 12, 9]} intensity={1.6} color="#fff0d0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <Rink49 f={f} />
    <Resurfacer pos={[mx, 0, -2.2]} yaw={0} spin={mx * 3} f={f} trail={Math.max(0, mx + 12 - 1.3)} />
    <Stick costume="driver" pose={{ face: 1, sit: true, mood: "happy", wave: inR(f, t.c4, t.c5) ? f * 0.4 : undefined }} pos={[mx - 0.55, 2.0, -2.2]} h={1.3} f={f} />
    <Stick costume="sticky" pose={sp} pos={[CS[0], sy, CS[2]]} h={1.7} f={f} />
    <Pucky pose={pp} pos={pPos} f={f} scale={0.95} rot={f >= HIT.d ? [0.3, 0, -f * 0.5] : [0, 0, 0]} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- home: midnight pond
const HP: V3 = [0.3, 0, 0.75], HS: V3 = [-1.0, 0, 0.6], GOAL: V3 = [3.4, 0, -1.4];
const slideStart = t.h4 - 6;
const homePuck = (f: number): V3 => { if (f < slideStart) return [HP[0], drop(f, SC.home + 2, 5), HP[2]]; const k = lerp(f, slideStart, t.goal, 0, 1, (x) => x * x * (3 - 2 * x)); return [HP[0] + (GOAL[0] - HP[0]) * k, 0, HP[2] + (GOAL[2] - 0.35 - HP[2]) * k]; };
const homeCam = (f: number) => shots(f, [
  [SC.home, (g) => C([lerp(g, SC.home, t.h2, 4, -1), lerp(g, SC.home, t.h2, 5, 3.4), lerp(g, SC.home, t.h2, 13, 9)], [0, 1.0, -1], 42)],
  [t.h2, () => C([-0.35, 1.25, 4.6], [-0.35, 0.95, 0.65], 36)],
  [t.h3, () => C([HP[0] + 0.3, 0.8, HP[2] + 2.2], [HP[0], 0.62, HP[2]], 30)],
  [slideStart, (g) => { const p = homePuck(g); return C([p[0] - 1.6, 1.0, p[2] + 3.2], [p[0] + 0.6, 0.5, p[2] - 0.3], 38); }],
]);
const HomeWorld: React.FC<{ f: number }> = ({ f }) => {
  const { cam } = homeCam(f);
  const sy = drop(f, SC.home + 24, 5.5);
  const scored = f >= t.goal;
  const pp: PuckyPose = { talk: pk(f), mood: f < SC.home + 30 ? "dizzy" : scored ? "happy" : f >= t.h3 ? "cocky" : "happy", armL: f >= slideStart ? 1.9 : 0.4, armR: f >= slideStart || inR(f, t.h3, slideStart) ? 1.9 : 0.4, legs: true, look: -0.5, blink: f % 97 < 4 };
  const sp = stickyPose(f, { mood: scored ? "happy" : "neutral", arms: scored ? 1 : undefined, hockey: scored ? undefined : 0.6 });
  return <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={shake(f, t.goal, 0.1, 12)} />
    <color attach="background" args={["#1a2244"]} />
    <fog attach="fog" args={["#2a3260", 16, 60]} />
    <ambientLight intensity={1.15} color="#9fb2e6" />
    <directionalLight position={[-8, 12, 6]} intensity={1.6} color="#cfdcff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <SkyPlane night f={f} />
    <Mountains z={-42} color="#4a5584" cap="#c9d4ea" />
    <SnowGround color="#d9e2ef" />
    <IceDisc r={6.5} color="#a9c6de" />
    <Goal pos={GOAL} rotY={-0.6} />
    {scored && <pointLight position={[GOAL[0], 2, GOAL[2]]} intensity={30 * (0.6 + 0.4 * Math.sin(f * 0.8))} distance={8} color="#ff5a3a" />}
    <Lantern pos={[-3.2, 0, -1.2]} f={f} />
    {[[-6, -4, 1.3], [-8, -1, 1.0], [-4.5, -7, 1.5], [6.5, -5, 1.4], [8.5, -2, 1.1], [2, -9, 1.6], [-2, -10, 1.2], [9, 2.5, 1.0], [-8.5, 3, 1.2], [5, -8, 1.0]].map(([x, z, s], i) => <Pine key={i} pos={[x, 0, z]} s={s} />)}
    <Snow f={f} />
    <Stick costume="sticky" pose={sp} pos={[HS[0], sy, HS[2]]} h={1.7} f={f} />
    <Pucky pose={pp} pos={homePuck(f)} f={f} scale={0.95} yaw={f >= slideStart ? -0.5 : 0} />
  </ThreeCanvas>;
};

// ---------------------------------------------------------------- overlays
const Tag: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; rot?: number; bg?: string; color?: string; size?: number }> = ({ x, y, s, children, rot = -3, bg = "#fbf4e2", color = INK, size = 44 }) =>
  s <= 0.01 ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color, fontFamily: FONT.slab, fontSize: size, padding: "6px 22px", border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</div>;
const Burst: React.FC<{ x: number; y: number; s: number; text: string; color?: string; size?: number }> = ({ x, y, s, text, color = "#f2b632", size = 90 }) => s <= 0.01 ? null :
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}><g transform={`translate(${x} ${y}) scale(${s}) rotate(-6)`}>
    {[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 120} ${Math.sin(a) * 75} L${Math.cos(a + 0.17) * 270} ${Math.sin(a + 0.17) * 180} L${Math.cos(a + 0.34) * 120} ${Math.sin(a + 0.34) * 75}`} fill={color} stroke={INK} strokeWidth={6} />; })}
    <ellipse rx={230} ry={130} fill={color} stroke={INK} strokeWidth={8} /><text textAnchor="middle" y={size * 0.33} fontFamily={FONT.slab} fontSize={size} fill="#d9483b" stroke={INK} strokeWidth={3}>{text}</text></g></svg>;
const Card: React.FC<{ x: number; y: number; w: number; s: number; rot?: number; children: React.ReactNode }> = ({ x, y, w, s, rot = 2, children }) => s <= 0.01 ? null :
  <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${s}) rotate(${rot}deg)`, transformOrigin: "top left", background: "#fbf4e2", border: `7px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "24px 32px", fontFamily: FONT.slab, color: INK }}>{children}</div>;

const MapCard: React.FC<{ f: number }> = ({ f }) => {
  const s = pop(f, t.w5 + 4);
  const pins: [string, number, number, number][] = [["CANADA", 150, 170, t.canada], ["BRITAIN", 430, 140, t.britain], ["NETHERLANDS", 500, 215, t.neth]];
  return <svg width={1920} height={1080} style={{ position: "absolute" }}><g transform={`translate(1150 170) scale(${s}) rotate(2)`}>
    <rect x={0} y={0} width={680} height={400} fill="#fbf4e2" stroke={INK} strokeWidth={7} />
    <text x={340} y={56} textAnchor="middle" fontFamily={FONT.slab} fontSize={38} fill="#d9483b">WHO INVENTED HOCKEY?</text>
    <path d="M40 140 C 90 100, 200 110, 250 150 C 270 210, 220 280, 150 300 C 90 290, 50 230, 40 140 Z" fill="#d7c9a8" stroke={INK} strokeWidth={4} />
    <path d="M400 120 C 430 100, 470 110, 460 150 C 470 190, 440 220, 420 200 C 395 180, 390 150, 400 120 Z" fill="#d7c9a8" stroke={INK} strokeWidth={4} />
    <path d="M480 190 C 520 175, 560 185, 560 215 C 560 245, 520 250, 490 235 Z" fill="#d7c9a8" stroke={INK} strokeWidth={4} />
    {pins.map(([n, x, y, at], i) => { const k = pop(f, at, 9, 220); return k > 0.01 && <g key={i} transform={`translate(${x} ${y}) scale(${k})`}><path d="M0 0 C -18 -24, -18 -44, 0 -48 C 18 -44, 18 -24, 0 0 Z" fill="#d9483b" stroke={INK} strokeWidth={4} /><circle cy={-34} r={7} fill="#fbf4e2" /><text y={36} textAnchor="middle" fontFamily={FONT.slab} fontSize={26} fill={INK}>{n}</text></g>; })}
    <text x={340} y={375} textAnchor="middle" fontFamily={FONT.brush} fontSize={40} fill="#3f9a8c" opacity={pop(f, t.neth + 20)}>historians still argue…</text>
  </g></svg>;
};
const NineCard: React.FC<{ f: number }> = ({ f }) => {
  const s = pop(f, t.nine - 4);
  return <Card x={1230} y={150} w={560} s={s}>
    <div style={{ fontSize: 40, textAlign: "center" }}>9 <span style={{ color: "#c43a2e" }}>vs</span> 9</div>
    {["#c43a2e", "#2f5d9a"].map((c, r) => <div key={r} style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 14 }}>{[...Array(9)].map((_, i) => <div key={i} style={{ width: 40, height: 40, borderRadius: 20, background: c, border: `4px solid ${INK}`, transform: `scale(${pop(f, t.nine + i * 2 + r * 6, 9, 220)})` }} />)}</div>)}
  </Card>;
};
const ScoreCard: React.FC<{ f: number }> = ({ f }) => <>
  <Card x={1180} y={140} w={600} s={pop(f, t.score - 4)} rot={-2}>
    <div style={{ fontSize: 30, color: "#d9483b", textAlign: "center" }}>FINAL SCORE</div>
    <div style={{ fontSize: 120, textAlign: "center", lineHeight: 1 }}>2 – 1</div>
  </Card>
  <div style={{ position: "absolute", left: 1220, top: 470, width: 520, transform: `scale(${pop(f, t.paper)}) rotate(3deg)`, transformOrigin: "top left", background: "#efe6cf", border: `5px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, padding: "14px 22px", fontFamily: FONT.fell, color: INK }}>
    <div style={{ fontSize: 22, textAlign: "center", letterSpacing: 4, borderBottom: `3px double ${INK}` }}>THE MORNING PAPER · 1875</div>
    <div style={{ fontSize: 46, textAlign: "center", fontWeight: 700, marginTop: 6 }}>HOCKEY ON ICE!</div>
    <div style={{ display: "flex", gap: 10, marginTop: 8 }}>{[0, 1, 2].map((k) => <div key={k} style={{ flex: 1 }}>{[...Array(5)].map((_, i) => <div key={i} style={{ height: 6, background: "#8a7a62", margin: "7px 0", width: `${70 + ((i * 37 + k * 13) % 30)}%` }} />)}</div>)}</div>
    <div style={{ fontFamily: FONT.fred, fontSize: 16, textAlign: "center", opacity: 0.7 }}>(illustration)</div>
  </div>
</>;
const SliceCard: React.FC<{ f: number }> = ({ f }) => {
  const s = pop(f, t.r3 + 6); const cut = interpolate(f, [t.sliced, t.sliced + 30], [0, 1], clamp); const res = pop(f, t.slide - 6);
  return <svg width={1920} height={1080} style={{ position: "absolute" }}><g transform={`translate(1180 150) scale(${s}) rotate(2)`}>
    <rect x={0} y={0} width={640} height={420} fill="#fbf4e2" stroke={INK} strokeWidth={7} />
    <text x={320} y={52} textAnchor="middle" fontFamily={FONT.slab} fontSize={34} fill="#d9483b">THE LEGEND</text>
    <circle cx={150} cy={210} r={90} fill="#2e2926" stroke={INK} strokeWidth={5} />
    <rect x={40} y={140 - cut * 60} width={220} height={20} fill="#fbf4e2" opacity={cut > 0.05 ? 1 : 0} />
    <line x1={40} y1={150} x2={260} y2={150} stroke="#d9483b" strokeWidth={5} strokeDasharray="14 10" />
    <line x1={40} y1={270} x2={260} y2={270} stroke="#d9483b" strokeWidth={5} strokeDasharray="14 10" />
    <path d={`M${80} ${150 - cut * 70} A 90 90 0 0 1 220 ${150 - cut * 70} Z`} fill="#2e2926" stroke={INK} strokeWidth={4} opacity={cut} />
    <path d={`M${80} ${270 + cut * 70} A 90 90 0 0 0 220 ${270 + cut * 70} Z`} fill="#2e2926" stroke={INK} strokeWidth={4} opacity={cut} />
    <text x={320} y={225} textAnchor="middle" fontFamily={FONT.slab} fontSize={60} fill={INK}>→</text>
    <g opacity={res}><ellipse cx={490} cy={235} rx={95} ry={26} fill="#2e2926" stroke={INK} strokeWidth={5} /><rect x={395} y={200} width={190} height={35} fill="#2e2926" /><ellipse cx={490} cy={200} rx={95} ry={26} fill="#3a3430" stroke={INK} strokeWidth={5} /><line x1={395} y1={200} x2={395} y2={235} stroke={INK} strokeWidth={5} /><line x1={585} y1={200} x2={585} y2={235} stroke={INK} strokeWidth={5} /></g>
    <text x={150} y={360} textAnchor="middle" fontFamily={FONT.brush} fontSize={42} fill="#7a5230">bounce ✗</text>
    <text x={490} y={360} textAnchor="middle" fontFamily={FONT.brush} fontSize={42} fill="#3f9a8c" opacity={res}>slide ✓</text>
  </g></svg>;
};
const FreezeCard: React.FC<{ f: number }> = ({ f }) => <Card x={1150} y={150} w={640} s={pop(f, t.r7 + 6)}>
  <div style={{ fontSize: 32, color: "#d9483b" }}>TODAY'S PRO PUCK</div>
  <div style={{ fontSize: 40, marginTop: 10 }}>vulcanised rubber</div>
  <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14, opacity: pop(f, t.frozen - 4) }}>
    <div style={{ fontSize: 70, color: "#5aa0c8" }}>❄</div><div style={{ fontSize: 36 }}>frozen before the game<br /><span style={{ color: "#3f9a8c" }}>→ bounces less</span></div></div>
</Card>;
const MachCard: React.FC<{ f: number }> = ({ f }) => {
  const s = pop(f, t.job - 4), b = pop(f, t.now - 4);
  const Clock: React.FC<{ fill: number; c: string }> = ({ fill, c }) => <svg width={110} height={110} viewBox="-55 -55 110 110"><circle r={48} fill="#fff" stroke={INK} strokeWidth={6} /><path d={`M0 0 L0 -44 A44 44 0 ${fill > 0.5 ? 1 : 0} 1 ${Math.sin(fill * Math.PI * 2) * 44} ${-Math.cos(fill * Math.PI * 2) * 44} Z`} fill={c} /><circle r={5} fill={INK} /></svg>;
  return <Card x={1120} y={140} w={700} s={s}>
    <div style={{ display: "flex", gap: 24, alignItems: "center" }}><Clock fill={Math.min(0.999, interpolate(f, [t.job, t.now], [0, 1], clamp) * 1.5 % 1 || 0.999)} c="#c98f4f" />
      <div><div style={{ fontSize: 28, color: "#7a5230" }}>BEFORE</div><div style={{ fontSize: 38 }}>a crew · ≈ 1½ hours</div></div></div>
    <div style={{ display: "flex", gap: 24, alignItems: "center", marginTop: 18, opacity: b }}><Clock fill={0.25 * interpolate(f, [t.now, t.now + 40], [0, 1], clamp) + 0.001} c="#3f9a8c" />
      <div><div style={{ fontSize: 28, color: "#3f9a8c" }}>WITH THE MACHINE</div><div style={{ fontSize: 38 }}>1 driver · ≈ 15 minutes</div></div></div>
  </Card>;
};
const HistoryStrip: React.FC<{ f: number }> = ({ f }) => {
  const items: [string, number, React.ReactNode][] = [
    ["BONE SKATES", t.bone, <g key="a"><ellipse cx={0} cy={10} rx={70} ry={16} fill="#f1ead8" stroke={INK} strokeWidth={5} /><circle cx={-58} cy={10} r={16} fill="#f1ead8" stroke={INK} strokeWidth={5} /><circle cx={58} cy={10} r={16} fill="#f1ead8" stroke={INK} strokeWidth={5} /></g>],
    ["WOODEN PUCK", t.wooden, <g key="b"><ellipse cx={0} cy={20} rx={70} ry={20} fill="#a8743f" stroke={INK} strokeWidth={5} /><rect x={-70} y={-4} width={140} height={24} fill="#a8743f" /><ellipse cx={0} cy={-4} rx={70} ry={20} fill="#c08a50" stroke={INK} strokeWidth={5} /></g>],
    ["SLICED BALL", t.slicedH, <g key="c"><circle r={52} fill="#2e2926" stroke={INK} strokeWidth={5} /><line x1={-70} y1={-26} x2={70} y2={-26} stroke="#d9483b" strokeWidth={5} strokeDasharray="10 8" /><line x1={-70} y1={26} x2={70} y2={26} stroke="#d9483b" strokeWidth={5} strokeDasharray="10 8" /></g>],
    ["PUCKY", t.disc, <g key="d"><ellipse cx={0} cy={20} rx={70} ry={20} fill="#202024" stroke={INK} strokeWidth={5} /><rect x={-70} y={-4} width={140} height={24} fill="#202024" /><ellipse cx={0} cy={-4} rx={70} ry={20} fill="#2a2a30" stroke={INK} strokeWidth={5} /><rect x={-70} y={-2} width={140} height={10} fill="#d9483b" /></g>],
  ];
  return <svg width={1920} height={1080} style={{ position: "absolute" }}>
    <g opacity={pop(f, t.bone - 6)}><line x1={260} y1={250} x2={1660} y2={250} stroke="#fbf4e2" strokeWidth={8} strokeDasharray="20 14" /></g>
    {items.map(([n, at, g], i) => { const k = pop(f, at - 2, 9, 200); const x = 300 + i * 440; return k > 0.01 && <g key={i} transform={`translate(${x} 250) scale(${k})`}>
      <circle r={95} fill="#fbf4e2" stroke={INK} strokeWidth={7} />{g}<rect x={-110} y={110} width={220} height={50} fill={i === 3 ? "#f2b632" : "#fbf4e2"} stroke={INK} strokeWidth={5} /><text y={146} textAnchor="middle" fontFamily={FONT.slab} fontSize={28} fill={INK}>{n}</text>
      {i < 3 && <text x={220} y={14} textAnchor="middle" fontFamily={FONT.slab} fontSize={60} fill="#fbf4e2" stroke={INK} strokeWidth={3}>→</text>}</g>; })}
  </svg>;
};

const Overlay: React.FC<{ f: number; scene: Scene }> = ({ f, scene }) => {
  if (scene.startsWith("warp")) {
    const [a, b, y0, y1] = WARPS[scene]; const k = interpolate(f, [a + 2, b - 4], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 2) });
    return <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: FONT.slab, fontSize: 88, color: "#fbf4e2", textShadow: `6px 6px 0 ${INK}` }}>{scene === "warp3" && k > 0.95 ? "≈ 1880" : yearLabel(y0 + (y1 - y0) * k)}{scene === "warp1" && k > 0.97 ? "s" : ""}</div>;
  }
  const i = scene === "paint" ? paintCam(f).i : scene === "mtl" ? mtlCam(f).i : scene === "shop" ? shopCam(f).i : scene === "r49" ? r49Cam(f).i : homeCam(f).i;
  return <>
    {scene === "paint" && <>
      {i === 0 && <Tag x={960} y={90} s={pop(f, SC.paint + 30)} size={32} rot={1}>A WINTER PAINTING · 1600s STYLE (ILLUSTRATION)</Tag>}
      {i === 2 && f >= t.cold - 6 && <Tag x={430} y={130} s={pop(f, t.cold - 6)} size={40}>MANY COLD COUNTRIES</Tag>}
      {i === 2 && f >= t.cold && <Tag x={460} y={215} s={pop(f, t.cold + 30)} size={32} rot={2} bg="#f2b632">CURVED STICKS · BALLS · NO NAME YET</Tag>}
      {i === 2 && f >= t.nobody - 4 && <Card x={1300} y={150} w={460} s={pop(f, t.nobody - 4)} rot={-3}><div style={{ fontSize: 40, textAlign: "center" }}>THE RULES</div>{[0, 1, 2].map((k) => <div key={k} style={{ fontFamily: FONT.brush, fontSize: 40, color: "#b0a58e" }}>{k + 1}. ???</div>)}</Card>}
      {i === 4 && <MapCard f={f} />}
      {i === 5 && f >= t.write - 6 && <Card x={1200} y={170} w={580} s={pop(f, t.write - 6)} rot={-2}><div style={{ fontFamily: FONT.fell, fontSize: 34 }}>Inventor of Hockey:</div><div style={{ fontFamily: FONT.brush, fontSize: 90, color: "#d9483b", clipPath: `inset(0 ${100 - interpolate(f, [t.write, t.write + 30], [0, 100], clamp)}% 0 0)` }}>Pucky ✍</div></Card>}
      {i === 7 && f < HIT.a && <Tag x={1450} y={150} s={pop(f, t.w8 + 6)} size={40} rot={4} bg="#f2b632">WIND-UP…</Tag>}
      {f >= HIT.a && <Burst x={760} y={360} s={pop(f, HIT.a, 8, 240) * 0.75} text="KA-CRACK!" />}
    </>}
    {scene === "mtl" && <>
      {i === 0 && <><Tag x={470} y={130} s={pop(f, SC.mtl + 14)} size={46}>MONTREAL · MARCH 3, 1875</Tag><Tag x={420} y={215} s={pop(f, t.m1 + 140)} size={32} rot={2} bg="#f2b632">AN INDOOR RINK</Tag></>}
      {f >= SC.mtl + 15 && f < SC.mtl + 48 && <Burst x={1350} y={300} s={pop(f, SC.mtl + 15, 8, 240) * 0.5} text="BONK!" color="#fbf4e2" size={110} />}
      {i === 1 && <NineCard f={f} />}
      {i === 2 && <><Tag x={960} y={130} s={pop(f, t.m3 + 6)} size={46}>FIRST RECORDED INDOOR GAME</Tag>
        {f >= t.forty - 6 && <Tag x={960} y={225} s={pop(f, t.forty - 6)} size={40} rot={2} bg="#f2b632">SPECTATORS: ≈ {Math.round(interpolate(f, [t.forty - 6, t.forty + 18], [0, 40], clamp))}</Tag>}</>}
      {i === 4 && f > t.crowd && <Burst x={1350} y={240} s={pop(f, t.crowd + 4, 8, 240) * 0.5} text="OOF!" color="#fbf4e2" size={110} />}
      {i === 5 && <><Tag x={430} y={130} s={pop(f, t.flat)} size={44}>A FLAT PIECE OF WOOD</Tag>
        {f >= t.slid && <Tag x={1480} y={140} s={pop(f, t.slid)} size={44} rot={3} bg="#f2b632">SLIDES ✓</Tag>}</>}
      {i === 6 && <><Tag x={1480} y={140} s={1} size={44} rot={3} bg="#f2b632">SLIDES ✓</Tag><Tag x={1480} y={230} s={pop(f, t.stayed)} size={44} rot={-2} bg="#f2b632">STAYS DOWN ✓</Tag>
        {f >= t.apuck && <Burst x={560} y={300} s={pop(f, t.apuck, 8, 240) * 0.6} text="= A PUCK!" size={80} />}</>}
      {i === 7 && f < t.m7 && <Burst x={1350} y={260} s={pop(f, t.m6, 8, 240) * 0.55} text="GRANDPA?!" size={76} color="#ff9ab0" />}
      {i === 10 && <ScoreCard f={f} />}
      {f >= HIT.b && <Burst x={760} y={360} s={pop(f, HIT.b, 8, 240) * 0.75} text="KA-CRACK!" />}
    </>}
    {scene === "shop" && <>
      {i === 0 && <Tag x={470} y={130} s={pop(f, SC.shop + 10)} size={46}>A RUBBER WORKSHOP · ≈ 1880</Tag>}
      {i === 2 && <SliceCard f={f} />}
      {i === 3 && <><Tag x={430} y={130} s={pop(f, t.diff)} size={44}>LEGEND · NOT PROVEN</Tag><Tag x={480} y={215} s={pop(f, t.boston - 4)} size={34} rot={2} bg="#f2b632">BOSTON? MONTREAL? · 1870s–1880s</Tag></>}
      {i === 4 && f >= t.diet && <Burst x={1380} y={280} s={pop(f, t.diet, 8, 240) * 0.55} text="ON A DIET?!" size={70} />}
      {i === 7 && <FreezeCard f={f} />}
      {i === 8 && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(160,210,255,0) 40%, rgba(160,210,255,0.45))" }} />}
      {i === 9 && f < HIT.c && <Tag x={1450} y={150} s={pop(f, t.r8e - 18)} size={40} rot={4} bg="#f2b632">WIND-UP…</Tag>}
      {f >= HIT.c && <Burst x={760} y={360} s={pop(f, HIT.c, 8, 240) * 0.75} text="KA-CRACK!" />}
    </>}
    {scene === "r49" && <>
      {i === 0 && <Tag x={470} y={130} s={pop(f, SC.r49 + 10)} size={46}>CALIFORNIA · 1949</Tag>}
      {i === 2 && <Tag x={520} y={130} s={pop(f, t.c3 + 30)} size={40}>THE FIRST ICE-RESURFACING MACHINE</Tag>}
      {i === 3 && <MachCard f={f} />}
      {i === 4 && f >= t.shiny && <Burst x={1380} y={270} s={pop(f, t.shiny, 8, 240) * 0.5} text="SHINY!" size={100} color="#bfe8ff" />}
      {i === 6 && f >= t.harder - 6 && f < HIT.d && <Tag x={1450} y={150} s={pop(f, t.harder - 6)} size={46} rot={4} bg="#f2b632">HARDER!</Tag>}
      {f >= HIT.d && <Burst x={760} y={360} s={pop(f, HIT.d, 7, 260) * 0.95} text="KA-CRACK!!" size={96} />}
    </>}
    {scene === "home" && <>
      {i === 0 && <HistoryStrip f={f} />}
      {i === 0 && f < t.bone && <Tag x={470} y={130} s={pop(f, SC.home + 10)} size={44}>HOME · THE MIDNIGHT POND</Tag>}
      {f >= t.goal && <Burst x={1300} y={300} s={pop(f, t.goal, 7, 240) * 0.85} text="GOAL!" size={130} color="#f2b632" />}
    </>}
  </>;
};

// ---------------------------------------------------------------- captions
const GROUPS = (() => {
  const out: { s: number; e: number; words: W[] }[] = []; let cur: W[] = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length >= 4 || /[.,!?;:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push({ s: cur[0].start, e: cur[cur.length - 1].end, words: cur }); cur = []; } });
  return out;
})();
const ACCENT: Record<string, string> = { am_puck: "#ff6b5a", am_liam: "#f2b632", am_fenrir: "#9ab8d8", bm_george: "#fbf4e2" };
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const tt = f / FPS; const g = GROUPS.find((x) => tt >= x.s - 0.05 && tt <= x.e + 0.2); if (!g) return null;
  const acc = ACCENT[VOICE[g.words[0].segment]] ?? "#fff";
  return <div style={{ position: "absolute", left: 0, right: 0, top: 935, display: "flex", justifyContent: "center", gap: 18 }}>
    {g.words.map((w, i) => { const act = tt >= w.start && tt <= w.end + 0.08; return <span key={i} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 64, color: w.keyword ? "#f2b632" : "#fff", WebkitTextStroke: "10px #1f1b16", paintOrder: "stroke", opacity: tt >= w.start - 0.03 ? 1 : 0.45, borderBottom: act ? `7px solid ${acc}` : "7px solid transparent" }}>{w.display}</span>; })}
  </div>;
};

// ---------------------------------------------------------------- painting frame (museum wall → zoom into the canvas)
const PaintFrame: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const k = interpolate(f, [SC.paint + 14, SC.paint + 52], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const s = 0.56 + 0.47 * k;
  return <AbsoluteFill style={{ background: "#6e2a2a" }}>
    <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, #6e2a2a 0 60px, #642626 60px 120px)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 170, background: "#3b2418", borderTop: `8px solid ${INK}` }} />
    <div style={{ position: "absolute", left: 960 - 160, top: 845 + k * 300, width: 320, padding: "8px 0", background: "#e8d8a8", border: `4px solid ${INK}`, fontFamily: FONT.fell, fontSize: 24, textAlign: "center", color: INK }}>"Hockey Before Hockey" · illustration</div>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "50% 46%" }}>
      <div style={{ position: "absolute", left: -70, top: -70, width: 2060, height: 1220, background: "linear-gradient(135deg, #d9b25a, #8a6420 40%, #e6c46a 60%, #7a5418)", border: `8px solid ${INK}`, boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }} />
      <div style={{ position: "absolute", left: -18, top: -18, width: 1956, height: 1116, background: "#5a3e18", border: `5px solid ${INK}` }} />
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", filter: "sepia(0.32) saturate(0.9) contrast(1.06)" }}>{children}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.35 }}><filter id="canv"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.06" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 1.4 -0.3" /></filter><rect width={1920} height={1080} filter="url(#canv)" /></svg>
      </div>
    </div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- end card
const EndCard: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3a2a7a, #120a2a)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ transform: `scale(${pop(f, 2)}) rotate(-3deg)`, textAlign: "center" }}>
      <div style={{ fontFamily: FONT.brush, fontSize: 84, color: "#fbf4e2", textShadow: `4px 4px 0 ${INK}` }}>the end!</div>
      <div style={{ fontFamily: FONT.slab, fontSize: 150, color: "#f2b632", WebkitTextStroke: `4px ${INK}`, textShadow: `8px 8px 0 ${INK}`, lineHeight: 1.05 }}>STICKY &amp; PUCKY</div>
      <div style={{ fontFamily: FONT.brush, fontSize: 60, color: "#fbf4e2", textShadow: `3px 3px 0 ${INK}`, marginTop: 6, opacity: pop(f, 14) }}>The Puck That Broke Time</div>
      <div style={{ fontFamily: FONT.slab, fontSize: 38, color: "#fbf4e2", letterSpacing: 5, marginTop: 26, opacity: pop(f, 34) }}>MORE HISTORY ADVENTURES SOON · PAGESAND</div>
    </div>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- composition
const sfx = (at: number, n: string, v = 0.6, dir = "sticky") => <Sequence key={n + at} from={Math.max(0, at)} durationInFrames={120}><Audio src={staticFile(`pagesand/${dir}/${n}.mp3`)} volume={v} /></Sequence>;
const s2 = (at: number, n: string, v = 0.6) => sfx(at, n, v, "sticky2");
export const StickyPart2: React.FC = () => {
  const f = useCurrentFrame();
  const scene = sceneAt(f);
  const cuts = [SC.paint, SC.warp2, SC.mtl, SC.warp3, SC.shop, SC.warp4, SC.r49, SC.warp5, SC.home, SC.end];
  const flash = Math.max(interpolate(f, [0, 10], [1, 0], clamp), ...cuts.map((c) => interpolate(f, [c - 3, c, c + 9], [0, 1, 0], clamp)));
  const fade = interpolate(f, [PART2_DURATION - 20, PART2_DURATION - 1], [0, 1], clamp);
  const world = scene === "paint" ? <PaintFrame f={f}><PaintWorld f={f} /></PaintFrame> : scene === "mtl" ? <MtlWorld f={f} /> : scene === "shop" ? <ShopWorld f={f} /> : scene === "r49" ? <R49World f={f} /> : scene === "home" ? <HomeWorld f={f} /> : scene === "end" ? null : <WarpWorld f={f} />;
  return <AbsoluteFill style={{ background: "#000" }}>
    {world}
    {scene !== "end" && <Overlay f={f} scene={scene} />}
    {scene === "end" && <EndCard f={f - SC.end} />}
    <Grain id="gsp2" o={0.22} />
    <Vignette a={scene === "home" ? 0.5 : 0.35} />
    {scene !== "end" && <Captions f={f} />}
    <div style={{ position: "absolute", right: 36, top: 26, fontFamily: FONT.slab, fontSize: 26, color: "#fbf4e2", opacity: 0.75, textShadow: `2px 2px 0 ${INK}` }}>PAGESAND</div>
    <AbsoluteFill style={{ background: "#fbf4e2", opacity: flash }} />
    <AbsoluteFill style={{ background: "#000", opacity: fade }} />
    <Sequence from={PRE}><Audio src={staticFile("pagesand/sticky2/vo.mp3")} /></Sequence>
    <Audio src={staticFile("pagesand/sticky2/music.mp3")} volume={0.85} />
    {[sfx(0, "portal", 0.6), sfx(SC.paint + 8, "boing", 0.5), sfx(SC.paint + 20, "thud", 0.6), sfx(t.w3 + 10, "portal", 0.5), sfx(t.w3 + 38, "thud", 0.8), s2(t.write, "scribble", 0.6),
      sfx(t.w8 + 2, "windup", 0.6), sfx(HIT.a - 1, "crack", 1.0), sfx(SC.warp2, "whoosh", 0.7),
      s2(SC.mtl + 15, "bonk", 0.9), sfx(t.m1 + 55, "portal", 0.5), sfx(t.m1 + 83, "thud", 0.8), s2(t.forty - 8, "cheer", 0.5), s2(t.crowd + 2, "bonk", 0.7), sfx(t.flat - 10, "skate", 0.6), sfx(t.apuck, "pop", 0.6),
      sfx(t.m6, "sparkle", 0.5), s2(t.score, "cheer", 0.55), sfx(t.paper, "whoosh", 0.4), sfx(t.m9e - 16, "windup", 0.6), sfx(HIT.b - 1, "crack", 1.0), sfx(SC.warp3, "whoosh", 0.7),
      sfx(SC.shop + 15, "thud", 0.7), sfx(SC.shop + 23, "thud", 0.8), s2(t.sliced + 4, "slice", 0.8), sfx(t.slide - 6, "pop", 0.5), sfx(t.diet, "boing", 0.5), s2(t.frozen - 10, "freezer", 0.6), sfx(t.r8e - 14, "windup", 0.6), sfx(HIT.c - 1, "crack", 1.0), sfx(SC.warp4, "whoosh", 0.7),
      s2(SC.r49 + 15, "bonk", 0.8), sfx(SC.r49 + 39, "thud", 0.7), s2(t.c2 - 10, "engine", 0.55), sfx(t.shiny, "sparkle", 0.6), sfx(t.harder - 4, "windup", 0.7), sfx(HIT.d - 1, "crack", 1.0), sfx(HIT.d + 4, "portal", 0.7), sfx(SC.warp5, "whoosh", 0.7),
      sfx(SC.home + 14, "thud", 0.7), sfx(SC.home + 40, "thud", 0.7), sfx(t.bone, "pop", 0.5), sfx(t.wooden, "pop", 0.5), sfx(t.slicedH, "pop", 0.5), sfx(t.disc, "sparkle", 0.5), sfx(slideStart, "skate", 0.6),
      s2(t.goal, "goal", 0.9), s2(t.goal + 6, "cheer", 0.5), sfx(SC.end, "sting", 0.8)]}
  </AbsoluteFill>;
};
export const PART2_T = { ...t, SC, HIT };
