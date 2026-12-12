/** Sheriff Byte ep 5 – "Three Times AI Made History". Same format as ep 4 (one Blender world + disguise + score section per case):
 *  Bounce Gulch (sheriff) → 1997 chess hall (grandmaster in tux) → protein lab (scientist, goggles, purple gloves)
 *  → Herculaneum villa under Vesuvius (roman in toga + laurel) → Bounce Gulch (loop).
 *  Worlds: scripts/blender/{chess1997,protein,herculaneum}.py · voice Kokoro am_fenrir, temp/sheriff/ep5.md · score scripts/make_sheriff_ep5_audio.py. */
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stick2D, Pose2D, Mood2D } from "./Concepts";
import { Captions, Stamp, Burst, Flash } from "../facts/Facts";
import words from "./data/sheriff-ep5.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const W = words as Wd[];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#f2c14e", RED = "#c8322f", BLUE = "#3aa0ff", TEAL = "#2ef2d0", PURPLE = "#b050ff", FIRE = "#ff8a30", GREEN = "#3fd98a";
const tw = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d + n); };
export const SHERIFF5_DURATION = Math.ceil((W[W.length - 1].end - OFF + 0.95) * FPS);
const mouthAt = (f: number) => { const t = f / FPS + OFF; const w = W.find((x) => t >= x.start && t <= x.end + 0.02); return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0; };
const sp = (f: number, at: number, d = 12, s = 220) => spring({ frame: f - at, fps: FPS, config: { damping: d, stiffness: s } });
const sfx = (at: number, src: string, v = 0.5) => <Sequence key={src + at} from={Math.max(0, Math.round(at))} durationInFrames={150}><Audio src={staticFile(src)} volume={v} /></Sequence>;

// scene bounds (frames)
const X1 = tw("case", 1) - 20, X2 = tw("case", 2) - 20, X3 = tw("case", 3) - 20, X4 = tw("chess", 2) - 30, D = SHERIFF5_DURATION;
const SCENES: { a: number; b: number; src: string; clip: number; from?: number }[] = [
  { a: 0, b: X1, src: "gulch3d/bg.mp4", clip: 2.5, from: 5.5 },
  { a: X1, b: X2, src: "sheriff5/bg_chess.mp4", clip: 4.93 },
  { a: X2, b: X3, src: "sheriff5/bg_lab.mp4", clip: 4.93 },
  { a: X3, b: X4, src: "sheriff5/bg_rome.mp4", clip: 4.93 },
  { a: X4, b: D, src: "gulch3d/bg.mp4", clip: 2.5, from: 5.5 },
];

// ---------------------------------------------------------------- small pieces
const CaseMeter: React.FC<{ act: number; color: string }> = ({ act, color }) =>
  <div style={{ position: "absolute", left: 44, top: 70, display: "flex", gap: 10, alignItems: "center", fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: "#fff", textShadow: "0 3px 0 #000" }}>
    <span style={{ background: color, color: "#111", padding: "4px 12px", borderRadius: 6, textShadow: "none" }}>SHERIFF BYTE</span>
    <span>CASE</span>
    {[1, 2, 3].map((i) => <div key={i} style={{ width: 62, height: 20, borderRadius: 6, border: "3px solid #fff", background: i < act ? GOLD : i === act ? `linear-gradient(90deg, ${GOLD} 60%, transparent 60%)` : "rgba(0,0,0,0.3)", opacity: i <= act ? 1 : 0.55 }} />)}
    <span>{act >= 1 && act <= 3 ? `${act}/3` : act > 3 ? "CLOSED" : "FILES"}</span>
  </div>;
const Source: React.FC<{ text: string }> = ({ text }) =>
  <div style={{ position: "absolute", left: 46, right: 46, top: 122, fontFamily: FONT.grot, fontSize: 23, color: "#fff", opacity: 0.75, textShadow: "0 2px 4px #000" }}>{text}</div>;
const Counter: React.FC<{ f: number; at: number; until: number; label: string; value: string; color: string; x: number; y: number }> = ({ f, at, until, label, value, color, x, y }) => {
  if (f < at || f > until) return null; const s = sp(f, at, 11, 240); const o = interpolate(f, [until - 10, until], [1, 0], cl);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${s})`, opacity: o, textAlign: "center", background: "rgba(6,5,14,0.82)", border: `6px solid ${color}`, borderRadius: 22, padding: "4px 30px 10px", boxShadow: `0 0 30px ${color}66` }}>
    <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 26, letterSpacing: 5, color: "#fff" }}>{label}</div>
    <div style={{ fontFamily: "Alfa Slab One", fontSize: 88, lineHeight: 1, color, textShadow: "0 6px 0 #000", whiteSpace: "nowrap" }}>{value}</div>
  </div>;
};
const Tag: React.FC<{ f: number; at: number; until?: number; text: string; color: string; x: number; y: number; rot?: number; size?: number }> = ({ f, at, until = 1e9, text, color, x, y, rot = -4, size = 32 }) => {
  if (f < at || f > until) return null; const s = sp(f, at, 10, 260);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: "#111", fontFamily: FONT.grot, fontWeight: 800, fontSize: size, letterSpacing: 2, padding: "6px 16px", borderRadius: 10, border: "4px solid #111", whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>{text}</div>;
};
// disguise icons (teaser + finale)
type IK = "king" | "flask" | "scroll" | "hat";
const Icon: React.FC<{ kind: IK; s?: number }> = ({ kind, s = 1 }) => <svg width={120 * s} height={100 * s} viewBox="-60 -50 120 100">
  {kind === "king" && <><path d="M-30 42 L30 42 L22 26 L-22 26 Z M-16 26 L-10 -14 L10 -14 L16 26 Z" fill="#f4efe2" stroke="#111" strokeWidth={6} strokeLinejoin="round" /><circle cy={-24} r={13} fill="#f4efe2" stroke="#111" strokeWidth={6} /><path d="M0 -38 L0 -48 M-8 -44 L8 -44" stroke="#111" strokeWidth={6} strokeLinecap="round" /></>}
  {kind === "flask" && <><path d="M-10 -44 L10 -44 L10 -10 L34 36 Q36 44 26 44 L-26 44 Q-36 44 -34 36 L-10 -10 Z" fill="#dff" stroke="#111" strokeWidth={6} strokeLinejoin="round" /><path d="M-24 22 L24 22 L30 36 Q30 40 26 40 L-26 40 Q-30 40 -30 36 Z" fill={TEAL} /><circle cx={-6} cy={8} r={5} fill={PURPLE} /><circle cx={8} cy={-2} r={4} fill={TEAL} /></>}
  {kind === "scroll" && <><rect x={-44} y={-16} width={88} height={32} rx={16} fill="#3a2a22" stroke="#111" strokeWidth={6} /><ellipse cx={-44} rx={9} ry={16} fill="#2a1c16" stroke="#111" strokeWidth={5} /><ellipse cx={44} rx={9} ry={16} fill="#5a4436" stroke="#111" strokeWidth={5} /><path d="M-24 -4 L-4 -4 M4 6 L26 6" stroke={PURPLE} strokeWidth={5} strokeLinecap="round" /></>}
  {kind === "hat" && <><path d="M-56 18 Q-40 4 0 8 Q40 4 56 18 Q46 28 0 26 Q-46 28 -56 18 Z" fill="#a8672f" stroke="#111" strokeWidth={6} /><path d="M-28 12 Q-30 -30 -10 -30 Q0 -22 10 -30 Q30 -30 28 12 Z" fill="#c8873e" stroke="#111" strokeWidth={6} /></>}
</svg>;
const Card: React.FC<{ children: React.ReactNode; color: string; label?: string }> = ({ children, color, label }) =>
  <div style={{ width: 200, height: 210, background: "#f3ead6", border: "7px solid #111", borderRadius: 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 10px 0 rgba(0,0,0,0.4), 0 0 30px ${color}88` }}>
    {children}{label && <div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: "#111", marginTop: 4 }}>{label}</div>}</div>;
// chess clock (two faces, the active one ticking)
const ChessClock: React.FC<{ f: number; at: number }> = ({ f, at }) => { const s = sp(f, at, 11, 240); const a = ((f - at) / FPS) * 60;
  return <svg width={250} height={150} viewBox="-125 -75 250 150" style={{ position: "absolute", left: 790, top: 190, transform: `scale(${s})` }}>
    <rect x={-118} y={-40} width={236} height={104} rx={14} fill="#6b3f1f" stroke="#111" strokeWidth={7} />
    {[-58, 58].map((x, i) => <g key={x} transform={`translate(${x} 10)`}><circle r={40} fill="#f4efe2" stroke="#111" strokeWidth={6} />
      <path d={`M0 0 L${Math.sin(((i ? a * 0.1 : a) * Math.PI) / 180) * 30} ${-Math.cos(((i ? a * 0.1 : a) * Math.PI) / 180) * 30}`} stroke={i ? "#111" : RED} strokeWidth={5} strokeLinecap="round" />
      <rect x={-8} y={-62} width={16} height={14} rx={3} fill={i ? "#111" : GOLD} stroke="#111" strokeWidth={4} transform={i ? "" : `translate(0 ${Math.floor(f / 30) % 2 ? 4 : 0})`} /></g>)}</svg>; };
// split-flap scoreboard
const Flap: React.FC<{ f: number; at: number; text: string; color: string }> = ({ f, at, text, color }) => <div style={{ display: "flex", gap: 6 }}>
  {text.split("").map((ch, i) => { const t = f - at - i * 4; const rolling = t < 14; const shown = rolling ? "0123456789½–"[Math.floor(random(`fl${i}${Math.floor(t / 2)}`) * 12)] : ch;
    return <div key={i} style={{ width: ch === " " ? 18 : 66, height: 96, background: ch === " " ? "transparent" : "#14161e", border: ch === " " ? "none" : "4px solid #000", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Alfa Slab One", fontSize: 70, color, position: "relative", boxShadow: ch === " " ? "none" : "inset 0 -48px 0 rgba(255,255,255,0.04)" }}>
      {ch === " " ? "" : shown}{ch !== " " && <div style={{ position: "absolute", left: 0, right: 0, top: 46, height: 3, background: "#000" }} />}</div>; })}</div>;
// gold prize medal (generic: laurel + year, no portrait)
const Medal: React.FC<{ s: number }> = ({ s }) => <svg width={260} height={330} viewBox="-130 -170 260 330" style={{ transform: `scale(${s})` }}>
  <path d="M-50 -170 L-10 -60 L10 -60 L50 -170 L20 -170 L0 -110 L-20 -170 Z" fill={BLUE} stroke="#111" strokeWidth={6} strokeLinejoin="round" />
  <circle cy={40} r={110} fill="#e8b84a" stroke="#111" strokeWidth={8} /><circle cy={40} r={88} fill="none" stroke="#a87a20" strokeWidth={6} />
  {[-1, 1].map((sd) => [0, 1, 2, 3, 4].map((k) => { const ang = (200 + k * 24) * Math.PI / 180; const x = sd * 66 * Math.cos(ang) * -1, y = 40 + 66 * Math.sin(ang) * -1;
    return <ellipse key={`${sd}${k}`} cx={x} cy={y} rx={14} ry={7} transform={`rotate(${sd * (60 - k * 26)} ${x} ${y})`} fill="#a87a20" />; }))}
  <text y={34} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={50} fill="#5a3a10">2024</text>
  <text y={74} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={800} fontSize={20} letterSpacing={3} fill="#5a3a10">CHEMISTRY</text></svg>;
// little helix glyph that draws itself
const Helix: React.FC<{ p: number }> = ({ p }) => <svg width={300} height={120} viewBox="0 -60 300 120">
  {[0, 1].map((k) => <path key={k} d={[...Array(61)].map((_, i) => `${i ? "L" : "M"}${i * 5} ${Math.sin(i / 4 + k * Math.PI) * 40}`).join(" ")} stroke={k ? PURPLE : TEAL} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - p)} pathLength={400} />)}</svg>;

// ---------------------------------------------------------------- light overlays per world
const Dust: React.FC<{ f: number; col: string; n?: number; up?: boolean }> = ({ f, col, n = 40, up }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
  {[...Array(n)].map((_, i) => { const x = ((random(`x${i}`) * 1300 + f * (0.4 + random(`v${i}`))) % 1300) - 110;
    const y = up ? 1900 - ((random(`y${i}`) * 1500 + f * (1.2 + random(`u${i}`) * 2)) % 1500) : 300 + random(`y${i}`) * 1500 + Math.sin(f / 30 + i) * 14;
    return <circle key={i} cx={x} cy={y} r={1.5 + random(`r${i}`) * (up ? 4 : 3)} fill={col} opacity={0.25 + 0.4 * random(`o${i}`)} />; })}</svg>;
const World: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  if (i === 0 || i === 4) return <><Dust f={f} col="#ffd9a0" /><AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 45% 42%, rgba(255,170,90,0.22), transparent 70%)", mixBlendMode: "screen" }} /></>;
  if (i === 1) return <><AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,240,210,0.0) 0%, rgba(255,240,210,0.16) 70%, rgba(255,240,210,0) 100%)", clipPath: "polygon(36% 0, 50% 0, 66% 100%, 6% 100%)", mixBlendMode: "screen", opacity: 0.85 + 0.15 * Math.sin(f / 50) }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 25% at 50% 30%, rgba(58,160,255,${0.12 + 0.06 * Math.sin(f / 7) * Math.sin(f / 13)}), transparent 70%)`, mixBlendMode: "screen" }} /><Dust f={f} col="#cfe0ff" n={30} /></>;
  if (i === 2) return <><AbsoluteFill style={{ background: `repeating-linear-gradient(180deg, rgba(46,242,208,0.05) 0 2px, transparent 2px 9px)`, backgroundPosition: `0 ${f * 1.5}px`, mixBlendMode: "screen" }} /><Dust f={f} col={TEAL} n={26} up /><Dust f={f + 400} col={PURPLE} n={20} up /></>;
  return <><AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 30% at 45% 12%, rgba(255,110,40,0.25), transparent 70%)", mixBlendMode: "screen" }} /><Dust f={f} col="#9a8a86" n={50} /><Dust f={f} col={FIRE} n={22} up /></>;
};

// ---------------------------------------------------------------- poses
const P = (armL: [number, number], armR: [number, number], lean = 0, legs: [[number, number], [number, number]] = [[-14, 0], [14, 0]]): Pose2D => ({ armL, armR, legL: legs[0], legR: legs[1], lean });
const lerpPose = (a: Pose2D, b: Pose2D, t: number): Pose2D => {
  const L = (x: [number, number], y: [number, number]) => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t] as [number, number];
  return { armL: L(a.armL, b.armL), armR: L(a.armR, b.armR), legL: L(a.legL, b.legL), legR: L(a.legR, b.legR), lean: (a.lean ?? 0) + ((b.lean ?? 0) - (a.lean ?? 0)) * t };
};
const track = (f: number, keys: [number, Pose2D][], dur = 10): Pose2D => {
  let cur = keys[0][1];
  for (let k = 1; k < keys.length; k++) { const [at, p] = keys[k]; if (f >= at) { const t = Math.min(1, (f - at) / dur); cur = lerpPose(keys[k - 1][1], p, Easing.out(Easing.cubic)(t)); } }
  return cur;
};

export const SheriffEp5: React.FC = () => {
  const f = useCurrentFrame();
  const si = SCENES.findIndex((s) => f >= s.a && f < s.b); const sc = SCENES[Math.max(0, si)];
  const act = si <= 0 ? 0 : si === 4 ? 4 : si;
  const accent = [GOLD, BLUE, TEAL, FIRE, GOLD][Math.max(0, si)];

  // word times
  const tThree1 = tw("three", 1), tHist = tw("history"), tDisg = tw("disguises");
  const t1997 = tw("1997"), tDeep = tw("deep"), tKasp = tw("kasparov"), tFirst = tw("first", 1), tMatch = tw("match", 1), tScore = tw("three", 3), tHalf2 = tw("half", 2);
  const tProt = tw("proteins"), tYears = tw("years", 1), tAF = tw("alphafold"), tMin = tw("minutes"), tTwo3 = tw("two", 3), tMill = tw("million"), tCreat = tw("creators"), tNobel = tw("nobel");
  const tScrolls = tw("scrolls"), tVes = tw("vesuvius"), t79 = tw("79"), tFrag = tw("fragile"), t2023 = tw("2023"), tStud = tw("student's"), tPurple = tw("purple", 1), tPass = tw("passages"), tTwo4 = tw("two", 4), tThou = tw("thousand");
  const tChess2 = tw("chess", 2), tProt2 = tw("protein"), tPurple2 = tw("purple", 2), tFacts = tw("facts");

  // camera: slow push per scene + zoom-through transitions + keyword punch
  const local = f - sc.a, len = sc.b - sc.a;
  const zin = local < 22 ? 1.28 - 0.28 * Easing.out(Easing.cubic)(local / 22) : 1;
  const zout = si < 4 && f > sc.b - 14 ? 1 + 1.4 * Easing.in(Easing.cubic)((f - (sc.b - 14)) / 14) : 1;
  const punchAt = [tThree1, tDisg, tDeep, tFirst, tScore, tMin, tMill, tNobel, tVes, tFrag, tPurple, tThou];
  const punch = punchAt.reduce((s, k) => s + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 0.035 : 0), 0);
  const push = 1 + 0.06 * (local / len);
  const camScale = push * zin * zout * (1 + punch);
  const blur = (zout - 1) * 6 + (zin - 1) * 14;

  // sheriff disguise + spin swap at each scene change
  const swapAt = [X1, X2, X3, X4];
  const sw = swapAt.find((k) => f >= k - 9 && f < k + 9);
  const spin = sw !== undefined ? Math.cos(((f - (sw - 9)) / 18) * Math.PI) : 1;
  const outfit = (["sheriff", "grandmaster", "scientist", "roman", "sheriff"] as const)[Math.max(0, si)];
  const HX = [520, 760, 830, 300, 520][Math.max(0, si)];
  const flip = si === 1 || si === 2;
  const pose = track(f, [
    [0, P([-25, 70], [110, -20])], [tThree1, P([-150, -20], [40, 40])], [tDisg, P([-60, -40], [60, 40])],
    [X1, P([-30, 40], [100, -30], -2)], [tDeep, P([-150, 10], [100, -30], 4)], [tFirst, P([-30, 40], [160, 20], -3)], [tScore, P([-150, -30], [150, -30])], [tHalf2 + 30, P([-25, 70], [110, -20])],
    [X2, P([-25, 60], [100, -40])], [tMin, P([-150, -10], [100, -40])], [tMin + 40, P([-25, 60], [100, -40])], [tNobel, P([-120, -40], [120, -40])],
    [X3, P([-30, 60], [80, -25], 4)], [tFrag, P([-60, -70], [60, 70], -6)], [t2023 + 30, P([-30, 60], [100, -30], 2)], [tPurple, P([-160, -20], [150, -20])], [tPass, P([-25, 70], [100, -30])],
    [X4, P([-25, 70], [110, -20])], [tFacts, P([-170, 35], [30, 30], -3)],
  ]);
  const mood: Mood2D = si <= 0 ? (f < tDisg ? "determined" : "grin") : si === 1 ? (f >= tScore ? "happy" : f >= tFirst ? "shock" : "determined")
    : si === 2 ? (f >= tMin && f < tMin + 60 ? "shock" : f >= tNobel ? "happy" : "grin") : si === 3 ? (f >= tPurple && f < tPurple + 70 ? "shock" : f >= tFrag && f < t2023 ? "determined" : f >= tPass ? "happy" : "grin") : "smug";
  const hatTip = f >= tFacts ? Math.sin(Math.min(1, (f - tFacts) / 40) * Math.PI) : 0;
  const hopAt = [tThree1, tDisg, tDeep, tFirst, tScore, tMin, tMill, tNobel, tVes, tPurple, tThou];
  const hop = hopAt.reduce((h, k) => h + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 18 : 0), 0);
  const sheriff = <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <ellipse cx={HX} cy={1426} rx={150} ry={26} fill="rgba(0,0,0,0.35)" />
    <g transform={`translate(${HX} 0) scale(${spin} 1) translate(${-HX} 0)`}><Stick2D x={HX} y={1420 - hop + Math.sin(f / 18) * 3} s={0.95} pose={pose} mood={mood} outfit={outfit} look={flip ? -0.5 : 0.5} flip={flip} open={mouthAt(f)} hatTip={hatTip} /></g>
  </svg>;

  // ---------------------------------------------------------------- overlays per scene
  let hud: React.ReactNode = null;
  if (si === 0) {
    const cards = f >= tDisg;
    hud = <>
      <Stamp at={tThree1} text="3 TIMES" color={GOLD} x={540} y={300} rot={-6} size={80} />
      {f >= tHist - 6 && f < tDisg && <Tag f={f} at={tHist - 6} text="AI MADE HISTORY" color={GOLD} x={540} y={470} rot={3} size={44} />}
      {cards && <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", gap: 26 }}>
        {(["king", "flask", "scroll"] as const).map((k, i) => { const s = sp(f, tDisg + i * 6, 10, 260); const fl = f > X1 - 14;
          return <div key={k} style={{ transform: `scale(${s}) rotate(${(i - 1) * 6}deg)` }}><Card color={accent}>{fl ? <div style={{ fontFamily: "Alfa Slab One", fontSize: 110, color: "#111" }}>?</div> : <Icon kind={k} s={1.4} />}</Card></div>; })}
      </div>}
    </>;
  } else if (si === 1) {
    hud = <>
      <Source text="New York, May 1997 · Deep Blue vs. world champion Garry Kasparov · 6-game rematch" />
      <ChessClock f={f} at={X1 + 10} />
      <Counter f={f} at={t1997 - 6} until={tDeep - 2} label="NEW YORK" value={String(Math.round(interpolate(f, [t1997 - 6, t1997 + 30], [1900, 1997], cl)))} color={GOLD} x={330} y={230} />
      {f >= tDeep - 4 && f < tScore - 6 && <div style={{ position: "absolute", left: 60, top: 230, display: "flex", gap: 18, alignItems: "center" }}>
        <div style={{ transform: `scale(${sp(f, tDeep - 4, 10, 240)}) rotate(-3deg)`, background: "#0c1424", border: `6px solid ${BLUE}`, borderRadius: 16, padding: "10px 20px", boxShadow: `0 0 30px ${BLUE}88`, textAlign: "center" }}>
          <svg width={120} height={110} viewBox="0 0 120 110"><rect x={10} y={4} width={100} height={102} rx={6} fill="#15181f" stroke="#000" strokeWidth={4} />{[...Array(24)].map((_, k) => <rect key={k} x={20 + (k % 4) * 22} y={14 + Math.floor(k / 4) * 15} width={12} height={5} fill={(k + Math.floor(f / 6)) % 5 ? BLUE : "#7ff0ff"} />)}</svg>
          <div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 30, color: "#fff", letterSpacing: 2 }}>THE MACHINE</div></div>
        {f >= tKasp - 4 && <div style={{ fontFamily: "Alfa Slab One", fontSize: 64, color: "#fff", WebkitTextStroke: "4px #111", transform: `scale(${sp(f, tKasp - 4, 9, 260)})` }}>VS</div>}
        {f >= tKasp - 4 && <div style={{ transform: `scale(${sp(f, tKasp, 10, 240)}) rotate(3deg)`, background: "#f3ead6", border: "6px solid #111", borderRadius: 16, padding: "10px 20px", textAlign: "center" }}>
          <Icon kind="king" s={1.1} /><div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, color: "#111", letterSpacing: 1 }}>WORLD CHAMP</div></div>}
      </div>}
      <Stamp at={tFirst} text="FIRST EVER" color={BLUE} x={290} y={720} rot={-7} size={64} />
      {f >= tScore - 6 && <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${sp(f, tScore - 6, 11, 240)})` }}>
        <div style={{ display: "flex", gap: 120, fontFamily: FONT.grot, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: "#fff", textShadow: "0 3px 0 #000" }}><span style={{ color: BLUE }}>MACHINE</span><span>CHAMP</span></div>
        <div style={{ background: "#2a2a30", padding: 14, borderRadius: 16, border: "6px solid #111", boxShadow: `0 0 40px ${BLUE}66` }}><Flap f={f} at={tScore - 6} text="3½ – 2½" color={GOLD} /></div>
      </div>}
      {f >= tHalf2 + 10 && <Tag f={f} at={tHalf2 + 10} text="FINAL SCORE ✓" color={GREEN} x={540} y={530} rot={-3} size={34} />}
    </>;
  } else if (si === 2) {
    const n = Math.round(interpolate(f, [tTwo3 - 6, tMill + 40], [0, 200_000_000], { ...cl, easing: Easing.out(Easing.cubic) }));
    hud = <>
      <Source text="Google DeepMind · AlphaFold Protein Structure Database: 200M+ predicted structures · Nobel Prize in Chemistry 2024" />
      {f >= tProt - 6 && f < tTwo3 - 8 && <div style={{ position: "absolute", left: 40, top: 250, transform: `scale(${sp(f, tProt - 6, 11, 240)})` }}><Helix p={interpolate(f, [tProt - 6, tProt + 50], [0, 1], cl)} /></div>}
      <Counter f={f} at={tYears - 6} until={tAF - 4} label="ONE STRUCTURE TOOK" value="YEARS" color={RED} x={330} y={420} />
      <Counter f={f} at={tAF - 4} until={tTwo3 - 8} label="ALPHAFOLD" value={f >= tMin - 4 ? "MINUTES" : "…"} color={TEAL} x={330} y={420} />
      <Counter f={f} at={tTwo3 - 6} until={tNobel - 8} label="STRUCTURES PREDICTED" value={n.toLocaleString("en-US")} color={TEAL} x={540} y={250} />
      {f >= tNobel - 8 && <div style={{ position: "absolute", left: 60, top: 250 }}><Medal s={1.15 * Math.min(1, sp(f, tNobel - 8, 10, 220))} /></div>}
      {f >= tCreat && <Tag f={f} at={tNobel + 6} text="HASSABIS + JUMPER (SHARED W/ BAKER)" color={GOLD} x={540} y={680} rot={-2} size={28} />}
      <Stamp at={tNobel + 20} text="NOBEL ✓" color={GOLD} x={760} y={380} rot={8} size={70} />
    </>;
  } else if (si === 3) {
    const year = f < t2023 - 4 ? 79 : Math.round(interpolate(f, [t2023 - 4, t2023 + 70], [79, 2023], { ...cl, easing: Easing.inOut(Easing.cubic) }));
    const glow = f >= tPurple ? 1 : 0;
    hud = <>
      <Source text="Vesuvius Challenge · first word read Oct 2023 by a student using AI on X-ray scans · Herculaneum papyri" />
      <Counter f={f} at={t79 - 8} until={tPurple - 8} label={year === 79 ? "BURIED BY VESUVIUS" : "READ AT LAST"} value={`${year} AD`} color={year === 79 ? FIRE : TEAL} x={700} y={230} />
      {f >= tFrag - 4 && f < t2023 - 4 && <Tag f={f} at={tFrag - 4} text="TOO FRAGILE TO OPEN ✕" color={RED} x={700} y={470} rot={4} size={34} />}
      {f >= tStud - 10 && f < tPurple && <Tag f={f} at={tStud - 10} text="AI · X-RAY SCAN" color={TEAL} x={700} y={470} rot={-3} size={34} />}
      {glow > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", transform: `scale(${sp(f, tPurple, 9, 220)})` }}>
        <div style={{ display: "inline-block", background: "rgba(20,10,6,0.85)", border: `6px solid ${PURPLE}`, borderRadius: 20, padding: "8px 34px 14px", boxShadow: `0 0 60px ${PURPLE}` }}>
          <div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, letterSpacing: 5, color: "#fff" }}>FIRST WORD</div>
          <div style={{ fontFamily: "serif", fontWeight: 700, fontSize: 104, letterSpacing: 8, color: "#e8c8ff", textShadow: `0 0 24px ${PURPLE}, 0 0 50px ${PURPLE}` }}>ΠΟΡΦΥΡΑΣ</div>
          <div style={{ fontFamily: "Alfa Slab One", fontSize: 54, color: PURPLE, WebkitTextStroke: "2px #111" }}>= “PURPLE”</div></div></div>}
      {f >= tTwo4 - 6 && <div style={{ position: "absolute", left: 120, right: 120, top: 640, transform: `scale(${sp(f, tTwo4 - 6, 11, 240)})` }}>
        <div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: "#fff", textShadow: "0 3px 0 #000", textAlign: "center" }}>SILENT FOR {Math.round(interpolate(f, [tTwo4, tThou + 30], [0, 2000], cl)).toLocaleString("en-US")} YEARS</div>
        <div style={{ height: 34, border: "5px solid #111", borderRadius: 18, background: "rgba(0,0,0,0.4)", overflow: "hidden", marginTop: 8 }}><div style={{ height: "100%", width: `${interpolate(f, [tTwo4, tThou + 30], [0, 100], cl)}%`, background: `linear-gradient(90deg, ${FIRE}, ${PURPLE})` }} /></div></div>}
    </>;
  } else {
    const items: [IK, string, string][] = [["king", "1997 ✓", BLUE], ["flask", "NOBEL ✓", TEAL], ["scroll", "PURPLE ✓", PURPLE]];
    const at = [tChess2, tProt2, tPurple2];
    hud = <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", gap: 22 }}>
        {items.map(([k, lab, c], i) => { const s = sp(f, at[i] - 8, 10, 260);
          return <div key={k} style={{ transform: `scale(${s}) rotate(${(i - 1) * 5}deg)`, textAlign: "center" }}><Card color={c}><Icon kind={k} s={1.3} /><div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 22, color: "#111", marginTop: 6 }}>CASE {i + 1}</div></Card>
            <div style={{ marginTop: 10, background: c, color: "#111", fontFamily: FONT.grot, fontWeight: 800, fontSize: 22, padding: "4px 10px", borderRadius: 8, border: "4px solid #111" }}>{lab}</div></div>; })}
      </div>
      {f >= tFacts && <div style={{ position: "absolute", left: 0, right: 0, top: 548, textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 76, color: "#fff", WebkitTextStroke: "6px #111", transform: `scale(${sp(f, tFacts, 9, 260)}) rotate(-2deg)` }}>
        FACTS FIRST,<br /><span style={{ color: GOLD }}>PARTNER.</span></div>}
    </>;
  }

  return <AbsoluteFill style={{ background: "#0a0a14", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${camScale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      {SCENES.map((s, i) => <Sequence key={i} from={s.a} durationInFrames={s.b - s.a} layout="none">
        <AbsoluteFill><OffthreadVideo src={staticFile(s.src)} muted startFrom={Math.round((s.from ?? 0) * FPS)} playbackRate={s.clip / ((s.b - s.a) / FPS) * 0.98} style={{ width: 1080, height: 1920, objectFit: "cover" }} /></AbsoluteFill>
      </Sequence>)}
      <World i={Math.max(0, si)} f={f} />
      {sheriff}
    </AbsoluteFill>
    {hud}
    <CaseMeter act={act} color={accent} />
    <Captions words={W} accent={accent} top={1452} />
    {swapAt.map((k) => <React.Fragment key={k}><Flash at={k - 2} color="#fff" /><Burst at={k} x={HX} y={1050} colors={[accent, "#fff", GOLD]} n={30} /></React.Fragment>)}
    <Flash at={tPurple} color="#e8c8ff" /><Burst at={tPurple} x={540} y={400} colors={[PURPLE, "#fff", GOLD]} n={36} />
    <Flash at={tNobel} color="#fff3c8" />
    <Vignette a={0.42} />

    {/* audio: voice, era score (ducked under speech), foley */}
    <Audio src={staticFile("sheriff5/vo_ep5.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("sheriff5/score_ep5.mp3")} volume={(fr) => { const t = fr / FPS + OFF; const talking = W.some((w) => t >= w.start - 0.05 && t <= w.end + 0.15); return (talking ? 0.3 : 0.5) * interpolate(fr, [D - 30, D], [1, 0], cl); }} />
    {swapAt.map((k) => <React.Fragment key={k}>{sfx(k - 12, "sheriff3/swap.mp3", 0.45)}{sfx(k - 4, "sheriff3/zoom.mp3", 0.3)}</React.Fragment>)}
    {sfx(tThree1, "sheriff/slap.mp3", 0.4)}{sfx(tDisg, "sheriff3/sparkle.mp3", 0.35)}{sfx(4, "sheriff/spur.mp3", 0.3)}
    {sfx(t1997, "sheriff3/blip.mp3", 0.3)}{sfx(tKasp, "sheriff/thud.mp3", 0.35)}{sfx(tFirst, "sheriff3/stamp.mp3", 0.4)}{sfx(tScore - 6, "sheriff3/typing.mp3", 0.35)}{sfx(tHalf2 + 10, "sheriff/ding.mp3", 0.4)}
    {sfx(tMin, "sheriff3/sparkle.mp3", 0.35)}{sfx(tTwo3, "sheriff3/blip.mp3", 0.3)}{sfx(tNobel, "sheriff/ding.mp3", 0.45)}{sfx(tNobel + 20, "sheriff3/stamp.mp3", 0.4)}
    {sfx(t79, "sheriff/rumble.mp3", 0.4)}{sfx(tFrag, "sheriff/thud.mp3", 0.3)}{sfx(t2023, "sheriff/scan.mp3", 0.4)}{sfx(tPurple, "sheriff3/sparkle.mp3", 0.5)}{sfx(tTwo4, "sheriff3/blip.mp3", 0.3)}
    {sfx(tChess2, "sheriff3/blip.mp3", 0.3)}{sfx(tProt2, "sheriff3/blip.mp3", 0.3)}{sfx(tPurple2, "sheriff3/blip.mp3", 0.3)}{sfx(tFacts, "sheriff/spur.mp3", 0.35)}
  </AbsoluteFill>;
};
