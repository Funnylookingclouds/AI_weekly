/** Sheriff Byte ep 2 – "The Not-So-Lost Temple" (pulp-adventure genre, own designs only).
 * 48 AI agents + NASA lidar "found" a lost Maya site in 72 h – archaeologists had mapped it in a 2025 study.
 * Fact-short formula: ≤15 s, starts mid-chase, counters, ends back in the chase (loop). Voice Kokoro am_fenrir (temp/sheriff/ep2.md). */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stick2D, Pose2D, Mood2D } from "./Concepts";
import { Captions, Stamp, Burst, Flash } from "../facts/Facts";
import words from "./data/sheriff-ep2.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const W = words as Wd[];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#f2c14e", RED = "#c8322f", CYAN = "#3ff0e0", INK = "#2b2622";
const tw = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d); };
export const SHERIFF2_DURATION = Math.ceil((W[W.length - 1].end - OFF + 0.8) * FPS);
const mouthAt = (f: number) => { const t = f / FPS + OFF; const w = W.find((x) => t >= x.start && t <= x.end + 0.02); return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0; };
const sfx = (at: number, name: string, v = 0.5) => <Sequence key={name + at} from={Math.max(0, Math.round(at))} durationInFrames={120}><Audio src={staticFile(`sheriff/${name}.mp3`)} volume={v} /></Sequence>;

const runPose = (ct: number): Pose2D => { const p = ct * 0.32, s = Math.sin(p);
  return { legL: [40 * s, 30 + 25 * Math.max(0, -s)], legR: [-40 * s, 30 + 25 * Math.max(0, s)], armL: [-45 * s, 85], armR: [35 * s + 20, 70], lean: 12 }; };
const STAND: Pose2D = { armL: [-25, 70], armR: [40, 40], legL: [-14, 0], legR: [14, 0], lean: 0 };
const CHOP: (k: number) => Pose2D = (k) => ({ armL: [-30, 60], armR: [150 - 110 * k, -20], legL: [-22, 6], legR: [18, 0], lean: 6 });
const PROUD: Pose2D = { armL: [-150, -20], armR: [40, 40], legL: [-18, 0], legR: [18, 0], lean: -3 };
const SHRUG: Pose2D = { armL: [-100, -60], armR: [100, 60], legL: [-14, 0], legR: [14, 0], lean: 0 };

// ---------------------------------------------------------------- HUD
const Counter: React.FC<{ label: string; value: string; color: string; o: number; x?: number; w?: number }> = ({ label, value, color, o, x = 0, w = 1080 }) =>
  <div style={{ position: "absolute", left: x, width: w, top: 140, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", background: "rgba(12,10,8,0.8)", border: `6px solid ${color}`, borderRadius: 22, padding: "8px 34px 14px" }}>
      <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: "#fff" }}>{label}</div>
      <div style={{ fontFamily: "Alfa Slab One", fontSize: 104, lineHeight: 1, color, textShadow: "0 8px 0 #000" }}>{value}</div>
    </div>
  </div>;
const Drone: React.FC<{ x: number; y: number; s?: number; f: number; beam?: number }> = ({ x, y, s = 1, f, beam = 0 }) =>
  <g transform={`translate(${x} ${y + Math.sin(f / 7 + x) * 6}) scale(${s})`}>
    {beam > 0 && <path d={`M-6 14 L-60 ${beam} L60 ${beam} L6 14 Z`} fill={CYAN} opacity={0.18} />}
    <path d={`M-46 -12 L46 -12`} stroke="#111" strokeWidth={6} /><ellipse cx={-46} cy={-16} rx={22} ry={5} fill="#fff" opacity={0.7} transform={`rotate(${(f * 40) % 360 > 180 ? 8 : -8} -46 -16)`} /><ellipse cx={46} cy={-16} rx={22} ry={5} fill="#fff" opacity={0.7} />
    <rect x={-26} y={-10} width={52} height={30} rx={10} fill="#e8e4ff" stroke="#111" strokeWidth={5} /><rect x={-18} y={-4} width={36} height={16} rx={5} fill="#1d1430" />
    <circle cx={-8} cy={4} r={3.5} fill={CYAN} /><circle cx={8} cy={4} r={3.5} fill={CYAN} />
  </g>;

// ---------------------------------------------------------------- scene A – temple corridor chase
const Corridor: React.FC<{ ct: number; f: number }> = ({ ct, f }) => {
  const off = (((ct * 14) % 240) + 240) % 240;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <rect width={1080} height={1920} fill="#2a2018" />
    {[...Array(12)].map((_, r) => [...Array(7)].map((_, c) => { const x = c * 240 - off + (r % 2) * 120 - 120, y = 260 + r * 90;
      return <rect key={`${r}-${c}`} x={x} y={y} width={232} height={82} rx={8} fill={["#5a4632", "#634c36", "#54412e"][(((r + c + Math.floor((ct * 14) / 240)) % 3) + 3) % 3]} stroke="#1a130d" strokeWidth={6} />; }))}
    {[0, 1, 2, 3].map((i) => { const x = ((i * 360 - ct * 14) % 1440 + 1440) % 1440 - 120; const k = Math.sin(f / 3 + i) * 6;
      return <g key={i} transform={`translate(${x} 560)`}><circle r={140} fill="#ffb347" opacity={0.16} /><rect x={-10} y={0} width={20} height={80} fill="#3a2414" stroke="#111" strokeWidth={5} />
        <path d={`M-22 0 Q-26 ${-50 - k} 0 ${-80 - k} Q26 ${-50 + k} 22 0 Z`} fill="#ff8a1f" stroke="#111" strokeWidth={5} /></g>; })}
    <rect x={0} y={1250} width={1080} height={670} fill="#3a2a1c" /><path d="M0 1250 L1080 1250" stroke="#111" strokeWidth={8} />
    {[...Array(8)].map((_, i) => <path key={i} d={`M${((i * 160 - ct * 14) % 1280 + 1280) % 1280 - 100} 1250 l-60 670`} stroke="#2a1d12" strokeWidth={6} />)}
    {/* glyph band */}
    <rect x={0} y={170} width={1080} height={80} fill="#4a3a28" stroke="#111" strokeWidth={6} />
    {[...Array(10)].map((_, i) => { const x = ((i * 130 - ct * 14) % 1300 + 1300) % 1300 - 60; return <g key={i} transform={`translate(${x} 210)`} stroke={GOLD} strokeWidth={5} fill="none" opacity={0.7}><rect x={-26} y={-26} width={52} height={52} rx={14} /><circle cx={-8} cy={-4} r={6} /><path d="M6 -10 L14 10 M-14 14 L14 14" /></g>; })}
  </svg>;
};
const Boulder: React.FC<{ ct: number; x: number }> = ({ ct, x }) =>
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <g transform={`translate(${x} ${1250 - 300 - Math.abs(Math.sin(ct / 6)) * 14}) rotate(${ct * 7})`}>
      <circle r={300} fill="#8a7a66" stroke="#111" strokeWidth={14} /><circle r={300} fill="url(#bshade)" />
      <path d="M-120 -160 L-40 -60 L-90 40 M100 -200 L60 -80 L150 0 M-200 120 L-60 150 L20 240 M120 120 L200 200" stroke="#3a3026" strokeWidth={10} fill="none" strokeLinecap="round" />
    </g>
    <defs><radialGradient id="bshade" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" stopOpacity={0.25} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></radialGradient></defs>
    {[...Array(6)].map((_, i) => { const k = ((ct * 3 + i * 17) % 40) / 40; return <circle key={i} cx={x + 240 + k * 120} cy={1240 - k * 60 - i * 8} r={20 * (1 - k) + 6} fill="#b89a76" opacity={0.5 * (1 - k)} />; })}
  </svg>;

// ---------------------------------------------------------------- scene B/D – jungle + temple
const Temple: React.FC<{ glow?: number }> = ({ glow = 0 }) => <g transform="translate(830 1250)">
  {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-260 + i * 40} y={-110 - i * 110} width={520 - i * 80} height={112} fill={["#7d8a70", "#748264", "#6c7a5c", "#647254", "#5c6a4c"][i]} stroke="#111" strokeWidth={9} />)}
  <rect x={-40} y={-550} width={80} height={550} fill="#8f9a80" stroke="#111" strokeWidth={8} />{[...Array(11)].map((_, i) => <path key={i} d={`M-40 ${-50 * i - 10} L40 ${-50 * i - 10}`} stroke="#111" strokeWidth={5} />)}
  <rect x={-90} y={-700} width={180} height={150} fill="#6c7a5c" stroke="#111" strokeWidth={9} /><rect x={-30} y={-660} width={60} height={110} fill="#1a1410" />
  <path d="M-110 -700 L110 -700 L80 -740 L-80 -740 Z" fill="#7d8a70" stroke="#111" strokeWidth={8} />
  {[...Array(10)].map((_, i) => <path key={`v${i}`} d={`M${-240 + i * 50} ${-110 - (i % 4) * 110} q${10} 60 ${-6} 120`} stroke="#2f7a3a" strokeWidth={8} fill="none" />)}
  {glow > 0 && <path d="M-260 0 L-260 -110 L-220 -110 L-220 -220 L-180 -220 L-180 -330 L-140 -330 L-140 -440 L-100 -440 L-100 -550 L-90 -550 L-90 -700 L90 -700 L90 -550 L100 -550 L100 -440 L140 -440 L140 -330 L180 -330 L180 -220 L220 -220 L220 -110 L260 -110 L260 0 Z" fill="none" stroke={CYAN} strokeWidth={8} opacity={glow} style={{ filter: `drop-shadow(0 0 14px ${CYAN})` }} />}
</g>;
const Tree: React.FC<{ x: number; s: number; c: string; f: number }> = ({ x, s, c, f }) => <g transform={`translate(${x} 1260) scale(${s}) rotate(${Math.sin(f / 40 + x) * 1.5})`}>
  <path d="M-22 0 Q-30 -300 -8 -560 L12 -560 Q30 -300 22 0 Z" fill="#5a3a22" stroke="#111" strokeWidth={8} />
  {[[-120, -560, 130], [100, -590, 120], [0, -680, 140], [-60, -470, 90], [80, -480, 90]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={c} stroke="#111" strokeWidth={8} />)}
</g>;
const Jungle: React.FC<{ f: number; vines: number; glow?: number }> = ({ f, vines, glow = 0 }) =>
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs><linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd98a" /><stop offset="0.45" stopColor="#9fd6a0" /><stop offset="1" stopColor="#2f6b4a" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#jsky)" />
    <circle cx={300} cy={420} r={120} fill="#fff4c2" opacity={0.8} />
    {[...Array(14)].map((_, i) => <circle key={i} cx={i * 90 - 20} cy={820 + (i % 3) * 30} r={110 + (i % 4) * 20} fill="#3f8a5a" opacity={0.7} />)}
    <Temple glow={glow} />
    <rect x={0} y={1250} width={1080} height={670} fill="#5a6a3a" /><path d="M0 1250 L1080 1250" stroke="#111" strokeWidth={8} />
    <Tree x={-40} s={1.15} c="#2f8a46" f={f} /><Tree x={1090} s={1.0} c="#277a3c" f={f} />
    {/* hanging vines that get chopped */}
    {[...Array(5)].map((_, i) => { const cut = vines > i; const x = 380 + i * 34; const k = cut ? Math.min(1, (vines - i) * 1.2) : 0;
      return <path key={i} d={`M${x} 0 Q${x + 30 + Math.sin(f / 20 + i) * 12} 500 ${x - 10} ${1060 - k * 700}`} stroke="#2f7a3a" strokeWidth={14} fill="none" strokeLinecap="round" opacity={1 - k * 0.6} />; })}
  </svg>;
const Flag: React.FC<{ at: number; f: number; x: number }> = ({ at, f, x }) => {
  const k = f - at; if (k < 0) return null; const s = spring({ frame: k, fps: FPS, config: { damping: 9, stiffness: 260 } });
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}><g transform={`translate(${x} ${1262 - 40 * (1 - s)})`}>
    <rect x={-6} y={-420} width={12} height={420} fill="#5a3a22" stroke="#111" strokeWidth={4} />
    <path d={`M6 -410 Q70 ${-430 + Math.sin(f / 5) * 14} 150 -410 Q220 ${-390 + Math.sin(f / 5 + 1) * 14} 260 -400 L260 -300 Q200 ${-290 + Math.sin(f / 5 + 2) * 14} 140 -310 Q70 ${-330 + Math.sin(f / 5) * 14} 6 -310 Z`} fill={RED} stroke="#111" strokeWidth={6} />
    <text x={130} y={-344} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={50} fill="#fff" stroke="#111" strokeWidth={2}>FOUND!</text>
  </g></svg>;
};

// ---------------------------------------------------------------- scene C – lidar top-down
const CAN = [...Array(150)].map((_, i) => ({ x: random(`cx${i}`) * 1160 - 40, y: 300 + random(`cy${i}`) * 920, r: 50 + random(`cr${i}`) * 50, c: ["#2f8a46", "#3fa05a", "#277a3c", "#4fb36a"][i % 4] }));
const Lidar: React.FC<{ f: number; scan: number }> = ({ f, scan }) => {
  const sx = interpolate(scan, [0, 1], [-60, 1140]);
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><clipPath id="unscanned"><rect x={sx} y={0} width={1200} height={1920} /></clipPath><clipPath id="scanned"><rect x={-100} y={0} width={sx + 100} height={1920} /></clipPath></defs>
    <rect width={1080} height={1920} fill="#0c1418" />
    {/* bare-earth hillshade + structures */}
    <g clipPath="url(#scanned)">
      <rect width={1080} height={1920} fill="#1a2a30" />
      {[...Array(40)].map((_, i) => <path key={i} d={`M-50 ${300 + i * 24} Q300 ${280 + i * 24 + Math.sin(i) * 30} 540 ${300 + i * 24} T1130 ${300 + i * 24}`} stroke="#2f4a52" strokeWidth={3} fill="none" />)}
      <g transform="translate(620 760)" style={{ filter: `drop-shadow(0 0 12px ${CYAN})` }} stroke={CYAN} fill="none" strokeWidth={6}>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-150 + i * 30} y={-150 + i * 30} width={300 - i * 60} height={300 - i * 60} />)}
        <rect x={-430} y={-80} width={200} height={160} strokeDasharray="14 10" /><rect x={-380} y={190} width={140} height={120} /><rect x={210} y={180} width={160} height={110} /><path d="M-230 0 L-150 0 M0 150 L0 300" />
      </g>
    </g>
    <g clipPath="url(#unscanned)">{CAN.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={c.c} stroke="#14361f" strokeWidth={5} />)}</g>
    <rect x={sx - 6} y={260} width={12} height={1000} fill={CYAN} style={{ filter: `drop-shadow(0 0 18px ${CYAN})` }} />
    <rect x={sx - 80} y={260} width={80} height={1000} fill={CYAN} opacity={0.12} />
    {[...Array(6)].map((_, i) => <Drone key={i} x={sx - 30 + (i % 2) * 20} y={300 + i * 170} s={0.7} f={f + i * 9} />)}
    <rect x={0} y={250} width={1080} height={10} fill="#000" /><rect x={0} y={1260} width={1080} height={10} fill="#000" />
  </svg>;
};

// ---------------------------------------------------------------- the 2025 study book
const Book: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) =>
  <div style={{ position: "absolute", left: x - 120 * s, top: y - 90 * s, width: 240 * s, height: 180 * s, transform: `rotate(${rot}deg)`, background: "#7a3a2a", border: `${8 * s}px solid #111`, borderRadius: 10 * s, boxShadow: "0 12px 0 rgba(0,0,0,0.3)", textAlign: "center" }}>
    <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 22 * s, background: "#f3ead6", borderLeft: `${4 * s}px solid #111` }} />
    <div style={{ fontFamily: "Alfa Slab One", fontSize: 50 * s, color: GOLD, marginTop: 22 * s, lineHeight: 1 }}>2025</div>
    <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 26 * s, letterSpacing: 3, color: "#f3ead6" }}>LIDAR STUDY</div>
  </div>;
const Footnote: React.FC<{ f: number; at: number; hl: number }> = ({ f, at, hl }) => {
  const k = f - at; if (k < 0) return null; const s = spring({ frame: k, fps: FPS, config: { damping: 12, stiffness: 200 } }); const mark = interpolate(f, [hl, hl + 18], [0, 100], cl);
  return <div style={{ position: "absolute", left: 90, top: 330, width: 900, height: 560, transform: `scale(${0.4 + 0.6 * s}) rotate(${-3 * (1 - s) - 1}deg)`, opacity: Math.min(1, k / 5) }}>
    <div style={{ position: "absolute", inset: 0, background: "#7a3a2a", border: "8px solid #111", borderRadius: 18 }} />
    {[0, 1].map((p) => <div key={p} style={{ position: "absolute", top: 18, bottom: 18, left: p ? 452 : 18, width: 430, background: "#f6eedb", border: "5px solid #111", padding: "26px 30px", boxSizing: "border-box" }}>
      {p === 0 ? <><div style={{ fontFamily: "Alfa Slab One", fontSize: 50, color: INK, lineHeight: 1.05 }}>LOST TEMPLE<span style={{ color: RED }}>?</span></div>
        {[...Array(6)].map((_, i) => <div key={i} style={{ height: 10, background: "#c9bfa6", borderRadius: 5, margin: "22px 0", width: `${90 - (i % 3) * 14}%` }} />)}</>
        : <>{[...Array(7)].map((_, i) => <div key={i} style={{ height: 10, background: "#c9bfa6", borderRadius: 5, margin: "22px 0", width: `${92 - (i % 2) * 18}%` }} />)}
          <div style={{ position: "absolute", left: 24, right: 24, bottom: 26, fontFamily: FONT.grot, fontSize: 27, fontWeight: 700, color: INK, lineHeight: 1.2, background: `linear-gradient(90deg, #ffe066aa ${mark}%, transparent ${mark}%)`, padding: "4px 8px", borderTop: "3px solid #2b2622" }}>¹ Site already mapped in a 2025 lidar study.</div></>}
    </div>)}
  </div>;
};

// ---------------------------------------------------------------- episode
export const SheriffEp2: React.FC = () => {
  const f = useCurrentFrame(); const D = SHERIFF2_DURATION;
  const tAg = tw("agents"), t72 = tw("seventy-two"), tHrs = tw("hours"), tOne = tw("one"), tLost = tw("lost"), tMaya = tw("maya"), tSite = tw("site"), tFound = tw("found"),
    tThey = tw("they"), tJungle = tw("jungle"), tThen = tw("then"), tArch = tw("archaeologists"), tMapped = tw("mapped"), tLast = tw("last"),
    tLost2 = tw("lost", 2), tMore = tw("more"), tFoot = tw("footnote"), tBack = D - 30;
  const scene = f < tOne - 8 ? "A" : f < tThey - 6 ? "B" : f < tThen - 4 ? "C" : f < tBack ? "D" : "A";
  const cuts = [tOne - 8, tThey - 6, tThen - 4, tBack];
  const whip = cuts.reduce((w, c) => (f >= c && f < c + 10 ? 1 - (f - c) / 10 : w), 0);
  const ct = scene === "A" ? (f < tBack ? f : f - D) : 0;
  const fl = f;
  // sheriff per scene
  let pose: Pose2D = STAND, mood: Mood2D = "determined", sx = 300, sy = 1250, ss = 1.1, look = 0, hat = 0;
  if (scene === "A") { pose = runPose(ct); sx = 640; sy = 1250 - Math.abs(Math.sin(ct * 0.32)) * 22; ss = 1.0; mood = "determined"; }
  else if (scene === "B") {
    const chops = [tLost, tMaya, tSite]; const last = chops.filter((c) => f >= c - 6).pop();
    const k = last !== undefined ? Math.min(1, (f - (last - 6)) / 8) : 0;
    pose = f < tFound - 4 ? CHOP(k) : PROUD; mood = f < tFound ? "determined" : "grin"; look = 1;
  } else if (scene === "D") {
    const bonk = tArch + 6;
    pose = f < tLost2 ? (f < bonk ? PROUD : STAND) : SHRUG;
    mood = f < bonk ? "grin" : f < tLost2 ? "shock" : "smug"; look = f < tLost2 ? 0.6 : 0;
    hat = f >= bonk && f < tLost2 ? -0.6 * Math.max(0, 1 - (f - bonk) / 40) : 0;
  }
  const vines = interpolate(f, [tLost, tLost + 8, tMaya, tMaya + 8, tSite, tSite + 8], [0, 1.7, 1.7, 3.4, 3.4, 5], cl);
  // book fall (scene D)
  const bonk = tArch + 6;
  const bookY = f < bonk ? interpolate(f, [tArch - 14, bonk], [-200, 520], { ...cl, easing: Easing.in(Easing.quad) }) : 520 + interpolate(f, [bonk, bonk + 22], [0, 700], { ...cl, easing: Easing.bezier(0.3, -0.8, 0.7, 1) });
  const bookX = f < bonk ? 330 : 330 + interpolate(f, [bonk, bonk + 22], [0, 170], cl);
  // camera per scene
  const camD = interpolate(f, [tLost2 - 10, tLost2 + 12], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const [sc, cx, cy] = scene === "A" ? [1.08, 560, 980] : scene === "B" ? [interpolate(f, [tOne, tFound], [1.25, 1.0], cl), interpolate(f, [tOne, tFound], [460, 540], cl), 960]
    : scene === "C" ? [1, 540, 960] : [1 + camD * 0.35, 540 - camD * 128, 960 - camD * 120];
  const shake = (f >= bonk && f < bonk + 12 ? Math.sin(f * 3) * 12 * (1 - (f - bonk) / 12) : 0) + (scene === "A" ? Math.sin(f * 1.7) * 3 : 0);

  return <AbsoluteFill style={{ background: "#111", overflow: "hidden" }}>
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${540 - cx * sc + shake + whip * 260}px, ${960 - cy * sc}px) scale(${sc})`, filter: whip > 0 ? `blur(${whip * 10}px)` : undefined }}>
      {scene === "A" && <><Corridor ct={ct} f={f} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{[...Array(9)].map((_, i) => <Drone key={i} x={((i * 150 + f * 3) % 1300) - 100} y={360 + (i % 3) * 70} s={0.8} f={f + i * 11} />)}</svg>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}><Stick2D x={sx} y={sy} s={ss} pose={pose} mood={mood} outfit="explorer" look={1} open={mouthAt(f)} fl={fl} /></svg>
        <Boulder ct={ct} x={60 + Math.sin(ct / 20) * 20} /></>}
      {scene === "B" && <><Jungle f={f} vines={vines} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}><Stick2D x={sx} y={sy} s={ss} pose={pose} mood={mood} outfit="explorer" look={look} open={mouthAt(f)} fl={fl} /></svg>
        <Flag at={tFound} f={f} x={500} /><Burst at={tFound} x={640} y={900} colors={[GOLD, "#fff", RED, CYAN]} n={40} /></>}
      {scene === "C" && <Lidar f={f} scan={interpolate(f, [tThey, tJungle + 20], [0, 1], { ...cl, easing: Easing.inOut(Easing.quad) })} />}
      {scene === "D" && <><Jungle f={f} vines={5} glow={0} /><Flag at={-100} f={f} x={500} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}><Stick2D x={sx} y={sy} s={ss} pose={pose} mood={mood} outfit="explorer" look={look} open={mouthAt(f)} fl={fl} hatTip={hat} /></svg>
        {f >= tArch - 14 && f < bonk + 24 && <Book x={bookX} y={bookY} rot={f < bonk ? 8 : (f - bonk) * 9} />}
        {f >= bonk && f < bonk + 40 && <div style={{ position: "absolute", left: 250, top: 380, fontFamily: "Alfa Slab One", fontSize: 90, color: GOLD, WebkitTextStroke: "5px #111", transform: `rotate(-12deg) scale(${spring({ frame: f - bonk, fps: FPS, config: { damping: 8 } })})` }}>BONK!</div>}
        <Stamp at={tMapped} text="ALREADY MAPPED" color={RED} x={720} y={640} rot={-9} size={46} />
        {f >= tLast && <div style={{ position: "absolute", left: 540, top: 700, width: 380, textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 64, color: "#fff", WebkitTextStroke: "4px #111", transform: `rotate(-9deg) scale(${spring({ frame: f - tLast, fps: FPS, config: { damping: 10 } })})` }}>…IN 2025</div>}</>}
    </AbsoluteFill>

    {/* HUD */}
    {scene === "A" && f < tBack && <Counter label="AI AGENTS" value="48" color={CYAN} o={interpolate(f, [t72 - 6, t72 + 4], [1, 0], cl)} />}
    {scene === "A" && f >= tBack && <Counter label="AI AGENTS" value="48" color={CYAN} o={interpolate(f, [D - 8, D], [0, 1], cl)} />}
    {(scene === "A" || scene === "B") && f >= t72 - 4 && f < tFound + 30 && <Counter label="HOURS" value={String(Math.round(interpolate(f, [t72, tHrs + 30], [0, 72], cl)))} color={GOLD} o={interpolate(f, [t72 - 4, t72 + 4, tFound + 20, tFound + 30], [0, 1, 1, 0], cl)} />}
    {scene === "C" && <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: CYAN, textShadow: "0 0 12px #000" }}>NASA LIDAR · ILLUSTRATION</div>}
    {scene === "D" && f >= tMore - 4 && <AbsoluteFill style={{ background: `rgba(10,8,6,${interpolate(f, [tMore - 4, tMore + 8], [0, 0.6], cl)})` }} />}
    {scene === "D" && f >= tMore && <Footnote f={f} at={tMore - 4} hl={tFoot} />}
    <div style={{ position: "absolute", left: 50, top: 66, display: "flex", gap: 14, alignItems: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 28, letterSpacing: 3, color: "#fff" }}>
      <span style={{ background: GOLD, color: "#111", padding: "6px 14px", borderRadius: 8 }}>SHERIFF BYTE · ADVENTURE</span></div>
    <div style={{ position: "absolute", left: 50, top: 1270, fontFamily: FONT.grot, fontSize: 25, color: "#fff", opacity: 0.8, letterSpacing: 1, textShadow: "0 2px 6px #000" }}>AI-agent lidar claim, corrected · site in a 2025 study</div>
    <Captions words={W} accent={GOLD} top={1320} />
    <Flash at={tFound} color="#fff" /><Flash at={tArch + 6} color="#ff3b5c" />
    <Vignette />

    <Audio src={staticFile("sheriff/vo_ep2.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("sheriff/bed_adventure.mp3")} volume={0.3} />
    {sfx(0, "rumble", 0.5)}{sfx(tOne - 8, "whoosh", 0.4)}{sfx(tLost, "chop", 0.5)}{sfx(tMaya, "chop", 0.5)}{sfx(tSite, "chop", 0.5)}{sfx(tFound, "sparkle", 0.45)}
    {sfx(tThey - 6, "whoosh", 0.4)}{sfx(tThey, "scan", 0.35)}{sfx(tThen - 4, "whoosh", 0.4)}{sfx(tArch + 6, "thud", 0.6)}{sfx(tMapped, "slap", 0.5)}{sfx(tBack, "whoosh", 0.4)}{sfx(tBack + 4, "rumble", 0.5)}
  </AbsoluteFill>;
};
