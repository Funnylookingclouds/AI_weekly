/** AI Bounce joke 7 "AI Jokes: Chatbots" – stickman-look 3D comedy club (Bouncy on stage, Wattson heckles from
 * the front-row table). 1080×1920, 60 fps. Poster intro (2.5 s) + VO part + poster outro (3 s). Voices: Kokoro. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT, Grain, Vignette } from "../pagesand/car/core";
import { CamRig, INK, shake, type Cam } from "../pagesand/car3d/kit3d";
import { Club3D, Audience3D, Table3D } from "./club3d";
import { Bouncy3D, Wattson3D, type FaceMood } from "./cast3d";
import { PosterCard, LogoPanel } from "../brand/Poster";
import { P, HAND } from "../presenter/kit";
import { FONT as BFONT } from "../theme";
import words from "./data/ai-jokes-07-en.words.json";
import meta from "./data/ai-jokes-07-en.json";

const FPS = 60;
export const J7_IN = 150, J7_OUT = 180;
const MAIN_S = 37.4;
export const J7_MAIN = Math.ceil(MAIN_S * FPS);
export const JOKE7_DURATION = J7_IN + J7_MAIN + J7_OUT;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type W = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
const WS = words as W[];
const SEG = Object.fromEntries((meta.segments as { id: string; start: number; end: number }[]).map((s) => [s.id, s]));
const segWords = (id: string) => WS.filter((w) => w.segment === id);
const lastEnd = (id: string) => { const a = segWords(id); return a[a.length - 1].end; };
const w = (seg: string, word: string) => { const x = WS.find((q) => q.segment === seg && q.word.toLowerCase() === word.toLowerCase()); if (!x) throw new Error(`${seg}/${word}`); return x.start; };
const WATT = new Set(["heckle"]);
const EXTRA_KW = new Set(["ai", "wife", "joke", "sure", "speech"]);

// ---------- cameras ----------
const C: Record<string, Cam> = {
  wide: { pos: [0, 1.75, 6.6], look: [0, 1.45, 0], fov: 52 },
  medB: { pos: [0.2, 1.62, 4.6], look: [0.25, 1.4, 0.1], fov: 38 },
  cuB: { pos: [0.3, 1.6, 3.35], look: [0.25, 1.48, 0.1], fov: 38 },
  angB: { pos: [1.9, 1.45, 3.3], look: [0.05, 1.38, 0.2], fov: 42 },
  cuW: { pos: [-0.4, 1.75, 4.3], look: [-0.85, 1.4, 2.3], fov: 40 },
  aud: { pos: [0.7, 1.05, 5.4], look: [0.15, 1.25, 0], fov: 46 },
  intro: { pos: [0, 2.0, 7.4], look: [0, 2.15, 0], fov: 54 },
};
const T0 = (s: number) => s; // seconds on the VO clock
const p1e = lastEnd("p1"), p2e = lastEnd("p2"), hke = lastEnd("heckle"), p3e = lastEnd("p3"), cle = lastEnd("closer");
const SHOTS: [number, string][] = [
  [0, "wide"], [w("intro", "Just") - 0.15, "medB"],
  [SEG.s1.start + 0.3, "angB"], [w("s1", "time") - 0.1, "medB"], [SEG.p1.start + 0.25, "cuB"], [p1e + 0.12, "aud"],
  [SEG.s2.start + 0.3, "medB"], [w("s2", "hundred") - 0.1, "angB"], [SEG.p2.start + 0.25, "cuB"],
  [SEG.heckle.start + 0.1, "cuW"], [hke + 0.1, "aud"],
  [SEG.s3.start + 0.25, "angB"], [SEG.p3.start + 0.25, "cuB"], [p3e + 0.1, "aud"], [p3e + 0.95, "cuW"],
  [SEG.closer.start + 0.15, "wide"],
];
const shotAt = (t: number) => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++; return { i, name: SHOTS[i][1], t0: SHOTS[i][0] }; };

// laughs / sfx on the VO clock
const LAUGHS: [number, number][] = [[p1e + 0.15, 0.8], [p2e + 0.2, 0.45], [hke + 0.15, 0.7], [p3e + 0.1, 1], [cle + 0.1, 0.9]];
const laughAt = (t: number) => LAUGHS.reduce((a, [s, k]) => a + (t >= s ? k * Math.exp(-(t - s) * 0.9) * Math.min(1, (t - s) / 0.15) : 0), 0);
const KW_HITS = WS.filter((x) => x.keyword).map((x) => x.start);

const talkOf = (t: number, watt: boolean) => {
  const x = WS.find((q) => t >= q.start - 0.02 && t <= q.end + 0.03 && WATT.has(q.segment) === watt);
  if (!x) return 0;
  const k = (t - x.start) / Math.max(0.08, x.end - x.start);
  return 0.25 + 0.75 * Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round((x.end - x.start) / 0.16))));
};
const squashOf = (t: number, watt: boolean) => {
  const x = [...WS].reverse().find((q) => q.start <= t && WATT.has(q.segment) === watt);
  if (!x || t - x.start > 0.4 || t > x.end + 0.2) return 0;
  return (x.keyword ? 0.35 : 0.15) * Math.exp(-(t - x.start) * 9) * Math.sin((t - x.start) * 30 + 1.2);
};

// ---------- small 2D bits ----------
const Burst: React.FC<{ txt: string; x: number; y: number; age: number; col: string; rot?: number; size?: number }> = ({ txt, x, y, age, col, rot = -6, size = 1 }) => {
  if (age < 0 || age > 1.4) return null;
  const s = interpolate(age, [0, 0.12, 0.2], [0.2, 1.15, 1], clamp) * interpolate(age, [1.2, 1.4], [1, 0], clamp) * size;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s * 0.62})` }}>
    <svg width={760} height={460} viewBox="-380 -230 760 460">{[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 160} ${Math.sin(a) * 100} L${Math.cos(a + 0.17) * 360} ${Math.sin(a + 0.17) * 220} L${Math.cos(a + 0.34) * 160} ${Math.sin(a + 0.34) * 100}`} fill={col} stroke={INK} strokeWidth={7} />; })}
      <ellipse rx={300} ry={160} fill={col} stroke={INK} strokeWidth={9} /><text textAnchor="middle" y={30} fontFamily={FONT.slab} fontSize={txt.length > 8 ? 74 : 96} fill="#1f1b16">{txt}</text></svg></div>;
};
const HaHa: React.FC<{ age: number; k: number }> = ({ age, k }) => {
  if (age < 0 || age > 2.6) return null;
  const items = ["HA!", "LOL", "HA HA!", "HA!", "😂", "HAHA"].slice(0, k > 0.7 ? 6 : 3);
  return <>{items.map((s, i) => { const a = age - i * 0.18; if (a < 0) return null; const y = 1180 - a * 260 - (i % 2) * 60; const op = interpolate(a, [0, 0.1, 1.6, 2.1], [0, 1, 1, 0], clamp);
    return <div key={i} style={{ position: "absolute", left: i % 2 ? 790 + (i % 3) * 40 : 60 + (i % 3) * 50, top: y, opacity: op, transform: `rotate(${(i % 2 ? 1 : -1) * 8}deg) scale(${interpolate(a, [0, 0.12], [0.4, 1], clamp)})`, fontFamily: FONT.slab, fontSize: 70, color: ["#f2b632", "#28d7f0", "#ff4fb3"][i % 3], WebkitTextStroke: `10px ${INK}`, paintOrder: "stroke" }}>{s}</div>; })}</>;
};
const Confetti: React.FC<{ age: number }> = ({ age }) => {
  if (age < 0 || age > 3) return null;
  const cols = ["#28d7f0", "#ff4fb3", "#f2b632", "#7a5cff", "#fbf4e2", "#7be05a"];
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{[...Array(70)].map((_, i) => {
    const r = (n: number) => { const x = Math.sin(i * 91.7 + n * 13.1) * 43758.5453; return x - Math.floor(x); };
    const side = i % 2 ? 1 : -1, vx = side * -(300 + r(1) * 700), vy = -(900 + r(2) * 900);
    const x = (side > 0 ? 1080 : 0) + vx * age, y = 1500 + vy * age + 1300 * age * age;
    return <rect key={i} x={x} y={y} width={22} height={12} fill={cols[i % 6]} stroke={INK} strokeWidth={2} transform={`rotate(${age * 600 * (r(3) - 0.5) + i * 20} ${x + 11} ${y + 6})`} opacity={interpolate(age, [2.4, 3], [1, 0], clamp)} />;
  })}</svg>;
};

const Captions: React.FC<{ t: number }> = ({ t }) => {
  // chunks of ≤4 words, broken at punctuation, per segment
  const chunks: W[][] = [];
  let seg = "", cur: W[] = [];
  WS.forEach((x) => { if (x.segment !== seg || cur.length >= 4) { if (cur.length) chunks.push(cur); cur = []; seg = x.segment; } cur.push(x); if (/[.!?…,:]["”']?$/.test(x.display) && cur.length >= 2) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const i = chunks.findIndex((c, k) => t >= c[0].start - 0.06 && t < Math.min(c[c.length - 1].end + 0.35, chunks[k + 1]?.[0].start - 0.06 || 1e9));
  if (i < 0) return null;
  const c = chunks[i]; const watt = WATT.has(c[0].segment); const acc = watt ? "#7be05a" : "#28d7f0";
  const pop = interpolate(t - c[0].start, [-0.06, 0.04], [0.85, 1], clamp);
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1330, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 22px", padding: "0 70px", transform: `scale(${pop})` }}>
    {c.map((x, k) => { const on = t >= x.start && t < (c[k + 1]?.start ?? x.end + 0.35); const kw = x.keyword || EXTRA_KW.has(x.word.toLowerCase());
      return <span key={k} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 84, color: kw ? "#f2b632" : "#fff", WebkitTextStroke: "12px #1f1b16", paintOrder: "stroke", borderBottom: `9px solid ${on ? acc : "transparent"}`, lineHeight: 1.25 }}>{x.display.replace("…", "…")}</span>; })}
  </div>;
};

const Tags: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const segNow = [...(meta.segments as { id: string; start: number }[])].reverse().find((s) => t >= s.start - 0.1)?.id ?? "intro";
  const n = { s1: 1, p1: 1, s2: 2, p2: 2, heckle: 2, s3: 3, p3: 3 }[segNow] ?? 0;
  const nStart = n === 1 ? SEG.s1.start : n === 2 ? SEG.s2.start : n === 3 ? SEG.s3.start : 0;
  const sp = spring({ frame: Math.round((t - nStart + 0.1) * FPS), fps: FPS, config: { damping: 9, stiffness: 200 } });
  const chip = spring({ frame: f, fps: FPS, config: { damping: 10 } });
  return <>
    <div style={{ position: "absolute", left: 60, top: 140, transform: `rotate(-3deg) translateX(${(1 - chip) * -700}px)`, background: "#f2b632", border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, padding: "8px 26px", fontFamily: FONT.slab, fontSize: 52, color: INK }}>AI JOKES · CHATBOTS</div>
    {n > 0 && <div style={{ position: "absolute", left: 90, top: 245, transform: `rotate(2deg) scale(${sp})`, transformOrigin: "0 50%", background: "#fbf4e2", border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, padding: "4px 20px", fontFamily: FONT.slab, fontSize: 36, color: "#d9483b" }}>JOKE {n} / 3</div>}
    <div style={{ position: "absolute", right: 40, top: 60, fontFamily: FONT.slab, fontSize: 34, color: "#fbf4e2", opacity: 0.85, textShadow: `3px 3px 0 ${INK}` }}>AI BOUNCE</div>
  </>;
};

// ---------- 3D scene ----------
const Scene3D: React.FC<{ f: number; lf: number; phase: "in" | "main" | "out"; t: number }> = ({ f, lf, phase, t }) => {
  let cam: Cam, sh = { x: 0, y: 0 };
  let bMood: FaceMood = "talk", wMood: FaceMood = "grumpy", charge = 0.6, armR = 1.4, armL = 1.2, wArmL = 1.6, wArmR = 0.3, bLook = 0.15, wLook = 0.5, bYaw = 0, bHop = 0;
  const bTalk = phase === "main" ? talkOf(t, false) : 0, wTalk = phase === "main" ? talkOf(t, true) : 0;
  const bSq = phase === "main" ? squashOf(t, false) : 0;
  if (phase === "in") {
    const k = lf / J7_IN; cam = { ...C.intro, pos: [C.intro.pos[0], C.intro.pos[1], C.intro.pos[2] - k * 0.5] };
    const s = spring({ frame: lf - 50, fps: FPS, config: { damping: 8, stiffness: 150 } });
    bHop = (1 - s) * -2.2; bMood = "laugh"; armL = 2.2; armR = 1.8;
  } else if (phase === "out") {
    cam = { pos: [0, 2.05, 7.2 - (lf / J7_OUT) * 0.4], look: [0, 2.45, 0], fov: 54 };
    bMood = "wink"; armR = 2.3 + Math.sin(f / 5) * 0.35; armL = 1.0; bHop = Math.abs(Math.sin(f / 9)) * 0.08; wMood = "smug"; charge = 1;
  } else {
    const s = shotAt(t); const base = C[s.name]; const dt = t - s.t0;
    const push = Math.min(1, dt / 4) * 0.045; // continuous push-in
    const dir = base.look.map((x, i) => x - base.pos[i]);
    cam = { ...base, pos: base.pos.map((x, i) => x + dir[i] * push) as Cam["pos"] };
    const kw = KW_HITS.filter((h) => t >= h && t - h < 0.25).length ? 1 : 0;
    cam = { ...cam, fov: cam.fov * (1 - 0.03 * kw) };
    if (Math.abs(t - (p3e + 0.1)) < 0.4) sh = shake(Math.round(t * FPS), Math.round((p3e + 0.1) * FPS), 0.06, 20);
    // acting
    const inSeg = (id: string) => t >= SEG[id].start - 0.05 && t <= SEG[id].end;
    if (t < 4.2) { bMood = "talk"; armL = 1.6 + Math.sin(t * 3) * 0.3; }
    else if (t < SEG.s1.start) { bMood = t > w("intro", "me") ? "laugh" : "talk"; armL = 2.1; }
    if (inSeg("s2")) bMood = "smug";
    if (t > p1e && t < SEG.s2.start - 0.2) { bMood = "wink"; }
    if (t > p2e && t < SEG.heckle.start) bMood = "wink";
    if (inSeg("heckle") || (t > hke && t < SEG.s3.start)) { bMood = "wow"; bLook = -0.7; armL = 0.4; armR = 1.0; bYaw = -0.35; }
    if (t > p3e && t < SEG.closer.start) { bMood = "laugh"; armL = 2.4; armR = 2.0; }
    if (t >= SEG.closer.start) { bMood = t > cle ? "happy" : "talk"; armL = 2.4 + Math.sin(t * 9) * 0.25; }
    if (bTalk > 0 && bMood !== "smug") bMood = "talk";
    // Wattson
    if (inSeg("heckle")) { wMood = wTalk > 0 ? "angry" : "grumpy"; wArmL = 2.0; wArmR = 0.2 + Math.sin(t * 6) * 0.2; wLook = 0.0; charge = interpolate(t, [w("heckle", "charge") - 0.1, w("heckle", "charge") + 0.4], [0.6, 0.15], clamp); }
    else if (t > hke && t < p3e) charge = 0.15;
    if (t > p3e + 0.5) { wMood = "smug"; charge = interpolate(t, [p3e + 1.0, p3e + 1.6], [0.15, 1], clamp); wLook = 0.6; }
    if (t > p1e && t < p1e + 1.0) wMood = "grumpy";
    bHop = Math.max(0, bSq) * 0.12;
  }
  const L = laughAt(t);
  return <ThreeCanvas width={1080} height={1920} shadows linear={false} gl={{ antialias: true }}>
    <CamRig c={cam} shake={sh} />
    <color attach="background" args={["#0e0a14"]} />
    <ambientLight intensity={0.55} color="#c8b0ff" />
    <directionalLight position={[-4, 6, 6]} intensity={0.8} color="#ffe2c0" />
    <Club3D f={f} />
    <Bouncy3D pose={{ mood: bMood, talk: bTalk, armR, armL, mic: true, look: bLook }} pos={[0.25, 0.5 + bHop, 0.1]} f={f} scale={1.15} squash={bSq} yaw={bYaw} />
    <Wattson3D pose={{ mood: wMood, talk: wTalk, charge, armL: wArmL, armR: wArmR, look: wLook }} pos={[-0.95, 0.78, 2.3]} f={f} scale={0.85} yaw={0.45} />
    <Table3D pos={[-0.95, 0, 2.3]} />
    <Audience3D f={f} laugh={Math.min(1, L)} />
  </ThreeCanvas>;
};

// ---------- poster overlays ----------
const IntroOverlay: React.FC<{ f: number }> = ({ f }) => {
  const title = "AI JOKES: CHATBOTS";
  const tw = interpolate(f, [34, 60], [0, title.length], clamp);
  const stamp = spring({ frame: f - 96, fps: FPS, config: { damping: 8, stiffness: 220 } });
  return <>
    <PosterCard f={f} at={4} w={880} h={900} top={150}>
      <div style={{ background: P.red, color: "#fff", fontWeight: 900, fontSize: 34, letterSpacing: 4, padding: "8px 22px", transform: "rotate(-1.5deg)", marginBottom: 26 }}>COMEDY CLUB · JOKE 7</div>
      <LogoPanel f={f} at={14} />
      <div style={{ marginTop: 36, fontSize: 96, fontWeight: 900, lineHeight: 1.05, textAlign: "center", letterSpacing: -1 }}>{title.slice(0, Math.round(tw))}<span style={{ opacity: f % 20 < 10 && tw < title.length ? 1 : 0 }}>|</span></div>
      <div style={{ position: "absolute", bottom: 20, fontFamily: HAND, fontSize: 56, fontWeight: 700, color: P.teal }}>keep up with AI</div>
    </PosterCard>
    <div style={{ position: "absolute", right: 70, top: 930, opacity: f >= 96 ? 1 : 0, transform: `rotate(14deg) scale(${2.2 - 1.2 * stamp})`, border: `8px solid ${P.red}`, borderRadius: 14, padding: "6px 22px", color: P.red, fontFamily: BFONT, fontWeight: 900, fontSize: 64, letterSpacing: 4, background: "#fbf6eaee" }}>LIVE!</div>
  </>;
};
const OutroOverlay: React.FC<{ f: number }> = ({ f }) => {
  const press = interpolate(f, [70, 76, 84], [0, 1, 0], clamp), done = f >= 76;
  const load = interpolate(f, [20, 160], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return <PosterCard f={f} at={2} w={880} h={960} top={130}>
    <LogoPanel f={f} at={8} />
    <div style={{ marginTop: 30, fontSize: 108, fontWeight: 900, lineHeight: 0.95, textAlign: "center", letterSpacing: -2 }}>FOLLOW<br /><span style={{ color: P.teal }}>FOR MORE</span></div>
    <div style={{ marginTop: 26, padding: "18px 44px", borderRadius: 999, background: done ? P.green : P.red, color: "#fff", fontWeight: 900, fontSize: 52, letterSpacing: 2, transform: `scale(${1 - press * 0.12})`, boxShadow: "0 8px 0 #0004" }}>{done ? "SUBSCRIBED ✓" : "▶ SUBSCRIBE"}</div>
    <div style={{ marginTop: 18, fontSize: 44, fontWeight: 900 }}>@AIBounce</div>
    <div style={{ marginTop: 10, fontFamily: HAND, fontSize: 52, fontWeight: 700, color: P.red }}>new AI jokes every week!</div>
    <div style={{ position: "absolute", bottom: 26, left: 30, right: 30 }}>
      <div style={{ fontFamily: HAND, fontSize: 44, fontWeight: 700, color: P.ink, marginBottom: 8 }}>next joke loading… {f > 165 ? "too fast!" : `${Math.round(load * 100)}%`}</div>
      <div style={{ height: 26, borderRadius: 13, border: `4px solid ${P.ink}`, overflow: "hidden" }}><div style={{ width: `${load * 100}%`, height: "100%", background: `repeating-linear-gradient(135deg, ${P.mustard} 0 18px, ${P.red} 18px 36px)` }} /></div>
    </div>
  </PosterCard>;
};

export const Joke7: React.FC = () => {
  const F = useCurrentFrame();
  const phase = F < J7_IN ? "in" : F < J7_IN + J7_MAIN ? "main" : "out";
  const f = phase === "in" ? F : phase === "main" ? F - J7_IN : F - J7_IN - J7_MAIN;
  const t = phase === "main" ? f / FPS : phase === "in" ? -1 : MAIN_S + 1;
  // whip blur into intro, main and outro
  const whip = phase === "main" ? Math.pow(1 - Math.min(1, f / 10), 3) : Math.pow(1 - Math.min(1, f / 12), 3);
  const blur = whip * 40;
  const shot = phase === "main" ? shotAt(t) : null;
  const flash = shot && shot.i > 0 ? interpolate(t - shot.t0, [0, 0.08], [0.35, 0], clamp) : 0;
  return <AbsoluteFill style={{ background: "#0e0a14", overflow: "hidden" }}>
    <svg width={0} height={0} style={{ position: "absolute" }}><defs><filter id="j7w" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${blur.toFixed(1)} 0`} /></filter></defs></svg>
    <AbsoluteFill style={{ filter: blur > 0.6 ? "url(#j7w)" : undefined, transform: `translateX(${whip * 500}px)` }}>
      <Scene3D f={F} lf={f} phase={phase} t={t} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    <Grain id="gj7" o={0.2} /><Vignette a={0.55} />
    {phase === "main" && <>
      <Tags t={t} f={f} />
      <Burst txt="HMPH!" x={720} y={560} age={t - SEG.heckle.start} col="#7be05a" />
      <Burst txt="BA-DUM-TSS!" x={560} y={520} age={t - (p3e + 0.1)} col="#f2b632" rot={5} size={1.1} />
      <Burst txt="BOOM!" x={720} y={560} age={t - (p1e + 0.05)} col="#ff4fb3" rot={6} size={0.8} />
      {shot?.name === "aud" && LAUGHS.slice(0, 4).map(([s, k], i) => <HaHa key={i} age={t - s} k={k} />)}
      <Confetti age={t - (p3e + 0.1)} />
      <Captions t={t} />
    </>}
    {phase === "in" && <IntroOverlay f={f} />}
    {phase === "out" && <OutroOverlay f={f} />}
    {/* audio */}
    <Audio src={staticFile("brand/jingle_intro.wav")} volume={0.9} />
    <Audio src={staticFile("whoosh.wav")} volume={0.5} />
    <Sequence from={J7_IN}>
      <Audio src={staticFile("joke7/vo.mp3")} />
      <Audio src={staticFile("joke7/club_bed.mp3")} volume={(fr) => interpolate(fr, [0, 30, J7_MAIN - 30, J7_MAIN], [0, 1, 1, 0], clamp)} />
      {[p1e, p2e, p3e].map((e, i) => <Sequence key={i} from={Math.round((e + 0.08) * FPS)}><Audio src={staticFile("brand/rimshot.wav")} volume={0.7} /></Sequence>)}
      {LAUGHS.slice(0, 4).map(([s, k], i) => <Sequence key={`l${i}`} from={Math.round(s * FPS)}><Audio src={staticFile(`joke7/${k >= 1 ? "laugh_big" : k > 0.6 ? "laugh_mid" : "laugh_small"}.mp3`)} volume={0.55} /></Sequence>)}
      <Sequence from={Math.round((cle + 0.1) * FPS)}><Audio src={staticFile("joke7/applause.mp3")} volume={0.5} /><Audio src={staticFile("joke7/laugh_small.mp3")} volume={0.35} /></Sequence>
      <Sequence from={Math.round((SEG.heckle.start) * FPS)}><Audio src={staticFile("brand/boing.wav")} volume={0.35} /></Sequence>
      {SHOTS.slice(1).filter(([, n]) => n === "aud").map(([s], i) => <Sequence key={`p${i}`} from={Math.round(s * FPS)}><Audio src={staticFile("pop.wav")} volume={0.3} /></Sequence>)}
    </Sequence>
    <Sequence from={J7_IN + J7_MAIN}>
      <Audio src={staticFile("whoosh.wav")} volume={0.45} />
      <Sequence from={10}><Audio src={staticFile("brand/outro_vo.mp3")} /></Sequence>
      <Audio src={staticFile("brand/jingle_outro.wav")} volume={0.75} />
      <Sequence from={76}><Audio src={staticFile("brand/ding.wav")} volume={0.45} /></Sequence>
    </Sequence>
  </AbsoluteFill>;
};
void T0;
