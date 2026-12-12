/** TICK TOCK ep 1 – "Before AI / After AI": weather forecast by hand (L.F. Richardson, ~1917/1922) vs GraphCast (2023).
 *  New series (owner's go 2026-12-12). Host: Tick, a time-hopping stickman with a giant pocket watch (Stick2D outfits tick / flatcap / hoodie).
 *  Two Blender worlds per episode: scripts/blender/{farmhouse,opsroom}.py → video/public/ticktock1/bg_*.mp4.
 *  Voice Kokoro bm_fable (temp/ticktock/ep1.md) · score scripts/make_ticktock_ep1_audio.py. Loop: opens and closes on the watch dial. */
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stick2D, Pose2D, Mood2D } from "../characters/Concepts";
import { Captions, Stamp, Burst, Flash } from "../facts/Facts";
import words from "../characters/data/ticktock-ep1.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const W = words as Wd[];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#e8c060", AMBER = "#ffb050", RED = "#c8322f", CYAN = "#3ae0ff", VIOLET = "#b06aff", GREEN = "#3fd98a", PAPER = "#efe3c4";
const tw = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d + n); };
export const TICKTOCK1_DURATION = Math.ceil((W[W.length - 1].end - OFF + 0.85) * FPS);
const mouthAt = (f: number) => { const t = f / FPS + OFF; const w = W.find((x) => t >= x.start && t <= x.end + 0.02); return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0; };
const sp = (f: number, at: number, d = 12, s = 220) => spring({ frame: f - at, fps: FPS, config: { damping: d, stiffness: s } });
const sfx = (at: number, src: string, v = 0.5) => <Sequence key={src + at} from={Math.max(0, Math.round(at))} durationInFrames={150}><Audio src={staticFile(src)} volume={v} /></Sequence>;

const D = TICKTOCK1_DURATION;
const XB = tw("lewis") - 14;            // hook → before (costume: flat cap)
const XA = tw("twenty") - 21;           // before → after (watch zoom-through)
const XE = tw("six", 2) - 18;           // after → end (split screen)
const TCLOSE = tw("tick");              // watch closes → loops to frame 0

// ---------------------------------------------------------------- pieces
export const Badge: React.FC<{ after: boolean; end: boolean }> = ({ after, end }) =>
  <div style={{ position: "absolute", left: 44, top: 70, display: "flex", gap: 12, alignItems: "center", fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: "#fff", textShadow: "0 3px 0 #000" }}>
    <span style={{ background: GOLD, color: "#111", padding: "4px 12px", borderRadius: 6, textShadow: "none" }}>⏱ TICK TOCK</span>
    <span style={{ padding: "3px 10px", borderRadius: 6, border: "3px solid #fff", background: !after || end ? AMBER : "transparent", color: !after || end ? "#111" : "#fff", textShadow: "none" }}>BEFORE AI</span>
    <span style={{ padding: "3px 10px", borderRadius: 6, border: "3px solid #fff", background: after ? CYAN : "transparent", color: after ? "#111" : "#fff", textShadow: "none" }}>AFTER AI</span>
  </div>;
export const Source: React.FC<{ text: string }> = ({ text }) =>
  <div style={{ position: "absolute", left: 46, right: 46, top: 122, fontFamily: FONT.grot, fontSize: 23, color: "#fff", opacity: 0.75, textShadow: "0 2px 4px #000" }}>{text}</div>;
export const Counter: React.FC<{ f: number; at: number; until: number; label: string; value: string; color: string; x: number; y: number; size?: number }> = ({ f, at, until, label, value, color, x, y, size = 88 }) => {
  if (f < at || f > until) return null; const s = sp(f, at, 11, 240); const o = interpolate(f, [until - 10, until], [1, 0], cl);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,0) scale(${s})`, opacity: o, textAlign: "center", background: "rgba(6,5,14,0.82)", border: `6px solid ${color}`, borderRadius: 22, padding: "4px 30px 10px", boxShadow: `0 0 30px ${color}66` }}>
    <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 26, letterSpacing: 5, color: "#fff" }}>{label}</div>
    <div style={{ fontFamily: "Alfa Slab One", fontSize: size, lineHeight: 1, color, textShadow: "0 6px 0 #000", whiteSpace: "nowrap" }}>{value}</div>
  </div>;
};
export const Tag: React.FC<{ f: number; at: number; until?: number; text: string; color: string; x: number; y: number; rot?: number; size?: number }> = ({ f, at, until = 1e9, text, color, x, y, rot = -4, size = 32 }) => {
  if (f < at || f > until) return null; const s = sp(f, at, 10, 260);
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: "#111", fontFamily: FONT.grot, fontWeight: 800, fontSize: size, letterSpacing: 2, padding: "6px 16px", borderRadius: 10, border: "4px solid #111", whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>{text}</div>;
};
// the time machine: giant pocket watch dial (open / spinning / closing)
export const Watch: React.FC<{ f: number; spin: number; lid: number; scale: number; opacity?: number }> = ({ f, spin, lid, scale, opacity = 1 }) =>
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }} viewBox="-540 -960 1080 1920">
    <g transform={`scale(${scale})`}>
      <circle r={430} fill="#c8963e" stroke="#111" strokeWidth={22} /><circle r={392} fill="#e8c060" stroke="#8a5a20" strokeWidth={10} />
      <circle r={350} fill="#fbf4e0" stroke="#111" strokeWidth={10} />
      {[...Array(60)].map((_, k) => <path key={k} d={`M0 -330 L0 ${k % 5 ? -312 : -290}`} transform={`rotate(${k * 6})`} stroke="#111" strokeWidth={k % 5 ? 4 : 10} />)}
      {["XII", "III", "VI", "IX"].map((n, k) => <text key={n} x={Math.sin(k * Math.PI / 2) * 240} y={-Math.cos(k * Math.PI / 2) * 240 + 26} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={72} fill="#111">{n}</text>)}
      <text y={120} textAnchor="middle" fontFamily={FONT.grot} fontWeight={800} fontSize={34} letterSpacing={6} fill="#8a5a20">TICK TOCK</text>
      <path d="M0 30 L0 -270" transform={`rotate(${spin * 12 + f * 1.2})`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <path d="M0 24 L0 -200" transform={`rotate(${spin + f * 0.1})`} stroke="#111" strokeWidth={18} strokeLinecap="round" />
      <circle r={22} fill="#111" />
      <rect x={-50} y={-500} width={100} height={70} rx={16} fill="#c8963e" stroke="#111" strokeWidth={14} /><circle cy={-530} r={36} fill="none" stroke="#c8963e" strokeWidth={18} />
      {lid > 0 && <g transform={`scale(1 ${lid})`}><circle r={432} fill="#d8a648" stroke="#111" strokeWidth={22} /><circle r={330} fill="none" stroke="#a87a20" strokeWidth={10} />
        {[...Array(12)].map((_, k) => <path key={k} d="M0 -120 L0 -300" transform={`rotate(${k * 30})`} stroke="#b8862e" strokeWidth={8} />)}<circle r={90} fill="#c8963e" stroke="#a87a20" strokeWidth={8} /></g>}
    </g></svg>;
// sea of human calculators (Richardson's "forecast factory" dream) – code-drawn heads in tiers
const Hall: React.FC<{ f: number; at: number }> = ({ f, at }) => { const s = Math.min(1, sp(f, at, 14, 160));
  return <svg width={650} height={433} style={{ position: "absolute", left: 24, top: 560, opacity: s }} viewBox="0 0 1080 720">
    <defs><radialGradient id="hallg" cx="50%" cy="40%" r="70%"><stop offset="0" stopColor="#3a2a1a" /><stop offset="1" stopColor="#120c08" /></radialGradient></defs>
    <rect width={1080} height={720} rx={30} fill="url(#hallg)" stroke="#111" strokeWidth={8} />
    {[...Array(11)].map((_, row) => [...Array(16 + row * 2)].map((_, i) => { const n = 16 + row * 2; const x = 540 + (i - (n - 1) / 2) * (60 - row * 2.5); const y = 90 + row * 56; const r = 11 - row * 0.4; const bob = Math.sin(f / 6 + i + row) * 2;
      const on = row * 30 + i < (f - at) * 3;
      return on ? <g key={`${row}-${i}`}><rect x={x - r * 1.5} y={y + 10} width={r * 3} height={r * 0.8} fill={PAPER} opacity={0.8} /><circle cx={x} cy={y + bob} r={r} fill="#f3ead6" stroke="#111" strokeWidth={2} /></g> : null; }))}
    <circle cx={540} cy={40} r={22} fill={AMBER} stroke="#111" strokeWidth={4} /><path d="M540 18 L540 0" stroke="#111" strokeWidth={6} />
  </svg>; };
const Rain: React.FC<{ f: number }> = ({ f }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
  {[...Array(70)].map((_, i) => { const x = ((random(`rx${i}`) * 1300 + f * 4) % 1300) - 110; const y = ((random(`ry${i}`) * 2100 + f * (24 + random(`rv${i}`) * 10)) % 2100) - 100;
    return <path key={i} d={`M${x} ${y} l-10 46`} stroke="#9fb8e0" strokeWidth={2} opacity={0.18 + 0.2 * random(`ro${i}`)} />; })}</svg>;
const Stopwatch: React.FC<{ f: number; at: number; x: number; y: number }> = ({ f, at, x, y }) => { const s = sp(f, at, 10, 240); const a = Math.min(330, (f - at) * 7);
  return <svg width={240} height={260} viewBox="-120 -140 240 260" style={{ position: "absolute", left: x - 120, top: y, transform: `scale(${s})` }}>
    <rect x={-18} y={-136} width={36} height={30} rx={6} fill="#ccd" stroke="#111" strokeWidth={6} /><circle r={104} fill="#0a2a3a" stroke={CYAN} strokeWidth={10} />
    <path d={`M0 0 L0 -90 A90 90 0 ${a > 180 ? 1 : 0} 1 ${90 * Math.sin(a * Math.PI / 180)} ${-90 * Math.cos(a * Math.PI / 180)} Z`} fill={CYAN} opacity={0.35} />
    <path d="M0 0 L0 -84" transform={`rotate(${a})`} stroke="#fff" strokeWidth={8} strokeLinecap="round" /><circle r={10} fill="#fff" />
    <text y={60} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={34} fill="#fff">{"< 1 MIN"}</text></svg>; };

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

export const TickTock1: React.FC = () => {
  const f = useCurrentFrame();
  const tHund = tw("hundred"), tHand = tw("hand", 1), tLewis = tw("lewis"), tSix = tw("six", 1), tWeeks = tw("weeks", 1), tSixH = tw("six-hour"), tWrong = tw("wrong"), tHall = tw("hall"), tSixty = tw("sixty-four"), tCalc = tw("calculators");
  const tTwenty = tw("twenty"), tGoogle = tw("google"), tGC = tw("graphcast"), tTen = tw("ten"), tMinute = tw("minute", 1), tBeat = tw("beat"), tNinety = tw("ninety"), tTests = tw("tests");
  const tSix3 = tw("six", 2), tOne = tw("one", 2), tAI = tw("ai");
  const si = f < XB ? 0 : f < XA ? 1 : f < XE ? 2 : 3;
  const after = si >= 2;

  // camera: push + zoom-through on the watch transition + keyword punch
  const segA = si <= 1 ? 0 : si === 2 ? XA : XE, segB = si <= 1 ? XA : si === 2 ? XE : D;
  const local = f - segA, len = segB - segA;
  const zin = local < 22 ? 1.28 - 0.28 * Easing.out(Easing.cubic)(local / 22) : 1;
  const punchAt = [tHund, tHand, tWeeks, tWrong, tSixty, tGC, tMinute, tNinety, tSix3, tAI];
  const punch = punchAt.reduce((s, k) => s + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 0.035 : 0), 0);
  const camScale = (1 + 0.06 * (local / len)) * zin * (1 + punch);
  const blur = (zin - 1) * 14;

  // the watch: opens at frame 0 (from the loop), spins on the time jump, closes on "tick tock"
  const openT = interpolate(f, [0, 26], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const jumpT = interpolate(f, [XA - 40, XA], [0, 1], cl);
  const closeT = interpolate(f, [TCLOSE - 10, TCLOSE + 24], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  let watch: React.ReactNode = null;
  if (f < 28) watch = <Watch f={f} spin={0} lid={0} scale={0.9 + openT * 5} opacity={1 - openT} />;
  else if (f >= XA - 40 && f < XA + 4) watch = <Watch f={f} spin={-jumpT * jumpT * 3600} lid={0} scale={0.25 + jumpT * jumpT * 6} opacity={Math.min(1, (f - (XA - 40)) / 8) * (1 - Math.max(0, jumpT - 0.8) * 5)} />;
  else if (f >= TCLOSE - 10) watch = <Watch f={0} spin={-(1 - closeT) * 720} lid={interpolate(f, [TCLOSE + 30, TCLOSE + 42], [0, 0], cl)} scale={0.9 + (1 - closeT) * 4} opacity={closeT} />;

  // Tick + disguise per world (spin at each change)
  const swapAt = [XB, XA, XE];
  const sw = swapAt.find((k) => f >= k - 9 && f < k + 9);
  const spin = sw !== undefined ? Math.cos(((f - (sw - 9)) / 18) * Math.PI) : 1;
  const outfit = (["tick", "flatcap", "hoodie", "tick"] as const)[si];
  const HX = [560, 780, 790, 540][si];
  const flip = si === 1;
  const pose = track(f, [
    [0, P([-30, 50], [80, -40])], [tHund, P([-150, -20], [80, -40])], [tHand, P([-40, 60], [90, -30], -3)],
    [XB, P([-30, 40], [90, -40], 2)], [tWeeks, P([-150, 10], [90, -40], 4)], [tWrong, P([-60, -70], [60, 70], -6)], [tHall, P([-140, -40], [140, -40])], [tCalc + 40, P([-25, 70], [90, -40])],
    [XA, P([-25, 60], [100, -40])], [tMinute, P([-150, -10], [100, -40])], [tNinety, P([-120, -40], [120, -40])], [tTests + 30, P([-25, 60], [100, -40])],
    [XE, P([-30, 50], [80, -40])], [tAI, P([-170, 35], [80, -40], -3)],
  ]);
  const mood: Mood2D = si === 0 ? (f >= tHand ? "shock" : "grin") : si === 1 ? (f >= tWrong && f < tHall ? "shock" : f >= tHall ? "happy" : "determined")
    : si === 2 ? (f >= tMinute && f < tMinute + 60 ? "shock" : f >= tNinety ? "happy" : "grin") : "smug";
  const hopAt = [tHund, tHand, tWeeks, tWrong, tSixty, tGC, tMinute, tNinety, tSix3, tAI];
  const hop = hopAt.reduce((h, k) => h + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 18 : 0), 0);
  const tick = <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <ellipse cx={HX} cy={1426} rx={150} ry={26} fill="rgba(0,0,0,0.35)" />
    <g transform={`translate(${HX} 0) scale(${spin} 1) translate(${-HX} 0)`}><Stick2D x={HX} y={1420 - hop + Math.sin(f / 18) * 3} s={0.95} pose={pose} mood={mood} outfit={outfit} look={flip ? -0.5 : 0.5} flip={flip} open={mouthAt(f)} fl={f} /></g>
  </svg>;

  // backgrounds
  const bgVid = (src: string, a: number, b: number, clip = 4.93) => <Sequence from={a} durationInFrames={b - a} layout="none">
    <AbsoluteFill><OffthreadVideo src={staticFile(src)} muted playbackRate={clip / ((b - a) / FPS) * 0.98} style={{ width: 1080, height: 1920, objectFit: "cover" }} /></AbsoluteFill></Sequence>;

  // ---------------------------------------------------------------- overlays
  let hud: React.ReactNode = null;
  if (si <= 1) {
    const yr = Math.round(interpolate(f, [tHund - 6, tHund + 50], [2026, 1922], { ...cl, easing: Easing.out(Easing.cubic) }));
    hud = <>
      {si === 1 && <Source text="L. F. Richardson · hand calculation during WWI · published in Weather Prediction by Numerical Process (1922)" />}
      <Counter f={f} at={tHund - 6} until={XB} label="TICKING BACK TO" value={String(yr)} color={AMBER} x={540} y={250} />
      {si === 0 && <Tag f={f} at={tHand - 4} text="BY HAND ✎" color={PAPER} x={540} y={520} rot={-4} size={46} />}
      {f >= tLewis && f < tSix && <Tag f={f} at={tLewis} text="LEWIS FRY RICHARDSON · MATHEMATICIAN" color={PAPER} x={540} y={300} rot={-2} size={28} />}
      {f >= tSix - 4 && f < tHall - 6 && <div style={{ position: "absolute", left: 60, top: 240, transform: `scale(${sp(f, tSix - 4, 11, 240)}) rotate(-4deg)` }}>
        <svg width={300} height={300} viewBox="0 0 300 300">{[...Array(6)].map((_, k) => { const on = k < Math.min(6, Math.floor((f - tSix) / 7) + 1);
          return <g key={k} transform={`translate(${20 + (k % 3) * 92} ${30 + Math.floor(k / 3) * 130})`}><rect width={82} height={112} rx={8} fill={on ? PAPER : "#5a4a3a"} stroke="#111" strokeWidth={5} /><rect width={82} height={26} rx={6} fill={RED} stroke="#111" strokeWidth={5} />
            <text x={41} y={80} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={44} fill="#111">{on ? `W${k + 1}` : ""}</text>{on && <path d="M12 96 L70 40" stroke={RED} strokeWidth={6} strokeLinecap="round" />}</g>; })}</svg></div>}
      <Counter f={f} at={tWeeks - 4} until={tHall - 6} label="PENCIL MATH" value="6 WEEKS" color={AMBER} x={730} y={260} />
      <Tag f={f} at={tSixH - 4} until={tHall - 6} text="→ FOR A 6-HOUR FORECAST" color={PAPER} x={730} y={470} rot={3} size={30} />
      {f < tHall - 6 && <Stamp at={tWrong} text="WILDLY WRONG ✕" color={RED} x={540} y={640} rot={-7} size={70} />}
      {f >= tHall - 6 && <><Hall f={f} at={tHall - 6} />
        <Counter f={f} at={tSixty - 6} until={XA} label="HIS DREAM: HUMAN CALCULATORS" value={Math.round(interpolate(f, [tSixty - 6, tCalc + 20], [0, 64000], cl)).toLocaleString("en-US")} color={AMBER} x={540} y={250} />
        <Tag f={f} at={tCalc + 10} text="ILLUSTRATION" color="#ddd" x={560} y={975} rot={0} size={18} /></>}
    </>;
  } else if (si === 2) {
    hud = <>
      <Source text="Lam et al., Science, Nov 2023 · GraphCast vs ECMWF's HRES · better on 90% of 1,380 test targets" />
      <Counter f={f} at={XA + 6} until={tGoogle + 30} label="TICKING FORWARD TO" value="2023" color={CYAN} x={540} y={250} />
      {f >= tGoogle - 4 && f < tNinety - 6 && <Tag f={f} at={tGoogle - 4} text="GRAPHCAST · GOOGLE DEEPMIND" color={CYAN} x={540} y={250 + (f > tGoogle + 30 ? 0 : 230)} rot={-2} size={32} />}
      {f >= tTen - 4 && f < tNinety - 6 && <div style={{ position: "absolute", left: 60, top: 340, display: "flex", gap: 6, flexWrap: "wrap", width: 420, transform: `scale(${sp(f, tTen - 4, 11, 240)})` }}>
        {[...Array(10)].map((_, k) => { const on = k < Math.min(10, Math.floor((f - tTen) / 3) + 1);
          return <div key={k} style={{ width: 74, height: 84, borderRadius: 10, border: "4px solid #111", background: on ? "#0a2a3a" : "rgba(0,0,0,0.4)", color: CYAN, fontFamily: "Alfa Slab One", fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on ? `0 0 14px ${CYAN}88` : "none" }}>{on ? ["☀", "☁", "☂", "☀", "⛅", "☂", "☁", "☀", "⛅", "☀"][k] : ""}</div>; })}
        <div style={{ width: "100%", fontFamily: FONT.grot, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: "#fff", textShadow: "0 3px 0 #000" }}>10-DAY FORECAST</div></div>}
      {f >= tMinute - 6 && f < tNinety - 6 && <Stopwatch f={f} at={tMinute - 6} x={800} y={360} />}
      {f >= tNinety - 6 && <div style={{ position: "absolute", left: 90, right: 90, top: 300, transform: `scale(${sp(f, tNinety - 6, 11, 240)})`, textAlign: "center" }}>
        <div style={{ fontFamily: "Alfa Slab One", fontSize: 150, lineHeight: 1, color: CYAN, WebkitTextStroke: "5px #111", textShadow: `0 0 40px ${CYAN}` }}>{Math.round(interpolate(f, [tNinety - 6, tNinety + 40], [0, 90], cl))}%</div>
        <div style={{ height: 40, border: "5px solid #111", borderRadius: 20, background: "rgba(0,0,0,0.5)", overflow: "hidden", marginTop: 8 }}><div style={{ height: "100%", width: `${interpolate(f, [tNinety - 6, tNinety + 40], [0, 90], cl)}%`, background: `linear-gradient(90deg, ${CYAN}, ${VIOLET})` }} /></div>
        <div style={{ marginTop: 10, fontFamily: FONT.grot, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: "#fff", textShadow: "0 3px 0 #000" }}>OF TESTS · BEAT THE TOP SYSTEM</div></div>}
    </>;
  } else {
    hud = <>
      <div style={{ position: "absolute", left: 60, top: 260, transform: `scale(${sp(f, tSix3 - 6, 10, 240)}) rotate(-4deg)`, background: PAPER, border: "7px solid #111", borderRadius: 18, padding: "8px 26px 12px", textAlign: "center", boxShadow: "0 10px 0 rgba(0,0,0,0.4)" }}>
        <div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: "#5a3a1a" }}>BEFORE AI</div><div style={{ fontFamily: "Alfa Slab One", fontSize: 80, color: "#111", lineHeight: 1 }}>6 WEEKS</div></div>
      {f >= tOne - 6 && <div style={{ position: "absolute", right: 60, top: 520, transform: `scale(${sp(f, tOne - 6, 10, 240)}) rotate(4deg)`, background: "#0a2a3a", border: `7px solid ${CYAN}`, borderRadius: 18, padding: "8px 26px 12px", textAlign: "center", boxShadow: `0 0 40px ${CYAN}88` }}>
        <div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: CYAN }}>AFTER AI</div><div style={{ fontFamily: "Alfa Slab One", fontSize: 80, color: "#fff", lineHeight: 1 }}>{"< 1 MIN"}</div></div>}
    </>;
  }

  const split = si === 3;
  return <AbsoluteFill style={{ background: "#0a0a14", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${camScale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      {bgVid("ticktock1/bg_farm.mp4", 0, XA)}
      {bgVid("ticktock1/bg_ops.mp4", XA, XE)}
      {split && <Sequence from={XE} durationInFrames={D - XE} layout="none">
        <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 42%, 0 58%)" }}><OffthreadVideo src={staticFile("ticktock1/bg_farm.mp4")} muted startFrom={60} playbackRate={0.4} style={{ width: 1080, height: 1920, objectFit: "cover" }} /></AbsoluteFill>
        <AbsoluteFill style={{ clipPath: "polygon(0 58%, 100% 42%, 100% 100%, 0 100%)" }}><OffthreadVideo src={staticFile("ticktock1/bg_ops.mp4")} muted startFrom={120} playbackRate={0.4} style={{ width: 1080, height: 1920, objectFit: "cover" }} /></AbsoluteFill>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d="M0 1114 L1080 806" stroke="#111" strokeWidth={22} /><path d="M0 1114 L1080 806" stroke={GOLD} strokeWidth={8} /></svg>
      </Sequence>}
      {si <= 1 && <><Rain f={f} /><AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 30% at 25% 55%, rgba(255,170,80,0.22), transparent 70%)", mixBlendMode: "screen" }} /></>}
      {si === 2 && <AbsoluteFill style={{ background: `repeating-linear-gradient(180deg, rgba(58,224,255,0.05) 0 2px, transparent 2px 9px)`, backgroundPosition: `0 ${f * 1.5}px`, mixBlendMode: "screen" }} />}
      {tick}
    </AbsoluteFill>
    {hud}
    <Badge after={after} end={split} />
    <Captions words={W} accent={after && !split ? CYAN : GOLD} top={1452} />
    {swapAt.map((k) => <React.Fragment key={k}><Flash at={k - 2} color="#fff" /><Burst at={k} x={HX} y={1050} colors={[GOLD, "#fff", after ? CYAN : AMBER]} n={30} /></React.Fragment>)}
    <Flash at={tWrong} color="#ff9a8a" />
    {watch}
    <Vignette a={0.42} />

    <Audio src={staticFile("ticktock1/vo_tt1.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("ticktock1/score_tt1.mp3")} volume={(fr) => { const t = fr / FPS + OFF; const talking = W.some((w) => t >= w.start - 0.05 && t <= w.end + 0.15); return (talking ? 0.32 : 0.55) * interpolate(fr, [D - 20, D], [1, 0.6], cl); }} />
    {swapAt.map((k) => <React.Fragment key={k}>{sfx(k - 12, "sheriff3/swap.mp3", 0.4)}{sfx(k - 4, "sheriff3/zoom.mp3", 0.3)}</React.Fragment>)}
    {sfx(tHund, "sheriff/whoosh.mp3", 0.35)}{sfx(tHand, "sheriff/slap.mp3", 0.35)}{sfx(tWeeks, "sheriff3/blip.mp3", 0.3)}{sfx(tWrong, "sheriff3/stamp.mp3", 0.45)}{sfx(tSixty, "sheriff3/typing.mp3", 0.3)}
    {sfx(tGC, "sheriff3/sparkle.mp3", 0.35)}{sfx(tMinute, "sheriff/ding.mp3", 0.4)}{sfx(tNinety, "sheriff3/blip.mp3", 0.35)}{sfx(tSix3, "sheriff/thud.mp3", 0.3)}{sfx(tOne, "sheriff3/sparkle.mp3", 0.3)}
  </AbsoluteFill>;
};
