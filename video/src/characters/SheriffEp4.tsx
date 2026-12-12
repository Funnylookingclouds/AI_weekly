/** Sheriff Byte ep 4 – "Three Cases, Three Disguises". Each case gets its own Blender world + disguise + score section:
 *  Bounce Gulch (sheriff) → observatory (grey-haired professor, big black glasses) → radiology room (doctor in white coat + cowboy hat)
 *  → Viking fjord (bearded viking) → Bounce Gulch (loop). Worlds: scripts/blender/{gulch3d,observatory,radiology,fjord}.py.
 *  Voice Kokoro am_fenrir + am_michael (quote), temp/sheriff/ep4.md. Score: scripts/make_sheriff_ep4_audio.py. */
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stick2D, Pose2D, Mood2D } from "./Concepts";
import { Captions, Stamp, Burst, Flash } from "../facts/Facts";
import { Planet } from "./SheriffEp3";
import words from "./data/sheriff-ep4.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const W = words as Wd[];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#f2c14e", RED = "#c8322f", MOON = "#9fc4ff", CYAN = "#4ff0ff", FIRE = "#ff9a40", GREEN = "#3fd98a";
const tw = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d + n); };
export const SHERIFF4_DURATION = Math.ceil((W[W.length - 1].end - OFF + 0.95) * FPS);
const mouthAt = (f: number) => { const t = f / FPS + OFF; const w = W.find((x) => t >= x.start && t <= x.end + 0.02); return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0; };
const sp = (f: number, at: number, d = 12, s = 220) => spring({ frame: f - at, fps: FPS, config: { damping: d, stiffness: s } });
const sfx = (at: number, src: string, v = 0.5) => <Sequence key={src + at} from={Math.max(0, Math.round(at))} durationInFrames={150}><Audio src={staticFile(src)} volume={v} /></Sequence>;

// scene bounds (frames)
const X1 = tw("case", 1) - 20, X2 = tw("case", 3) - 20, X3 = tw("case", 4) - 20, X4 = tw("three", 4) - 20, D = SHERIFF4_DURATION;
const SCENES: { a: number; b: number; src: string; clip: number; from?: number }[] = [
  { a: 0, b: X1, src: "gulch3d/bg.mp4", clip: 2.5, from: 5.5 },
  { a: X1, b: X2, src: "sheriff4/bg_obs.mp4", clip: 5.83 },
  { a: X2, b: X3, src: "sheriff4/bg_rad.mp4", clip: 4.83 },
  { a: X3, b: X4, src: "sheriff4/bg_fj.mp4", clip: 5.03 },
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
// disguise icons (for the "three disguises" teaser + finale)
const Icon: React.FC<{ kind: "glasses" | "steth" | "helmet" | "hat"; s?: number }> = ({ kind, s = 1 }) => <svg width={120 * s} height={90 * s} viewBox="-60 -45 120 90">
  {kind === "glasses" && <><rect x={-52} y={-18} width={44} height={36} rx={10} fill="none" stroke="#111" strokeWidth={8} /><rect x={8} y={-18} width={44} height={36} rx={10} fill="none" stroke="#111" strokeWidth={8} /><path d="M-8 -4 L8 -4" stroke="#111" strokeWidth={7} /></>}
  {kind === "steth" && <><path d="M-30 -34 Q-40 20 0 26 Q40 20 30 -34" stroke="#111" strokeWidth={7} fill="none" /><circle cx={0} cy={28} r={12} fill="#aab" stroke="#111" strokeWidth={5} /></>}
  {kind === "helmet" && <><path d="M-44 14 Q-46 -40 0 -42 Q46 -40 44 14 Z" fill="#8a929c" stroke="#111" strokeWidth={7} /><path d="M-44 10 L44 10 M0 -42 L0 10" stroke="#5a626c" strokeWidth={7} /><rect x={-6} y={6} width={12} height={30} rx={4} fill="#8a929c" stroke="#111" strokeWidth={5} /></>}
  {kind === "hat" && <><path d="M-56 18 Q-40 4 0 8 Q40 4 56 18 Q46 28 0 26 Q-46 28 -56 18 Z" fill="#a8672f" stroke="#111" strokeWidth={6} /><path d="M-28 12 Q-30 -30 -10 -30 Q0 -22 10 -30 Q30 -30 28 12 Z" fill="#c8873e" stroke="#111" strokeWidth={6} /></>}
</svg>;
const Card: React.FC<{ children: React.ReactNode; color: string; label?: string }> = ({ children, color, label }) =>
  <div style={{ width: 200, height: 210, background: "#f3ead6", border: "7px solid #111", borderRadius: 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 10px 0 rgba(0,0,0,0.4), 0 0 30px ${color}88` }}>
    {children}{label && <div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: "#111", marginTop: 4 }}>{label}</div>}</div>;
// runes drawn as strokes (no font needed): fehu, uruz, thurisaz, raido, kaunan, algiz
const RUNES = ["M0 -30 L0 30 M0 -30 L18 -14 M0 -10 L18 6", "M-10 30 L-10 -30 L12 -14 L12 30", "M-10 -30 L-10 30 M-10 -14 L10 0 L-10 14", "M-10 30 L-10 -30 L10 -18 L-10 -4 L10 30", "M10 -30 L-10 0 L10 30", "M0 30 L0 -30 M0 -8 L-16 -28 M0 -8 L16 -28"];
const Runes: React.FC<{ n: number; color?: string }> = ({ n, color = RED }) => <svg width={n * 46} height={80} viewBox={`-23 -40 ${n * 46} 80`}>
  {[...Array(n)].map((_, i) => <path key={i} d={RUNES[i % RUNES.length]} transform={`translate(${i * 46} 0)`} stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />)}</svg>;

const GIB = ["vrel ka'thun osk merrid", "ul-gaa threm voskil an", "zhor ep naveth kuul", "ilm'ra doss ketheru"];

// ---------------------------------------------------------------- light overlays per world
const Dust: React.FC<{ f: number; col: string; n?: number; up?: boolean }> = ({ f, col, n = 40, up }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
  {[...Array(n)].map((_, i) => { const x = ((random(`x${i}`) * 1300 + f * (0.4 + random(`v${i}`))) % 1300) - 110;
    const y = up ? 1900 - ((random(`y${i}`) * 1500 + f * (1.2 + random(`u${i}`) * 2)) % 1500) : 300 + random(`y${i}`) * 1500 + Math.sin(f / 30 + i) * 14;
    return <circle key={i} cx={x} cy={y} r={1.5 + random(`r${i}`) * (up ? 4 : 3)} fill={col} opacity={0.25 + 0.4 * random(`o${i}`)} />; })}</svg>;
const World: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  if (i === 0 || i === 4) return <><Dust f={f} col="#ffd9a0" /><AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 45% 42%, rgba(255,170,90,0.22), transparent 70%)", mixBlendMode: "screen" }} /></>;
  if (i === 1) return <><AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(160,190,255,0) 0%, rgba(160,190,255,0.0) 20%, rgba(170,200,255,0.16) 60%, rgba(170,200,255,0) 100%)", clipPath: "polygon(44% 0, 58% 0, 78% 100%, 24% 100%)", mixBlendMode: "screen", opacity: 0.8 + 0.2 * Math.sin(f / 40) }} /><Dust f={f} col="#cfe0ff" n={50} /></>;
  if (i === 2) { const sweep = ((f * 7) % 2600) - 300; const flick = f % 211 < 4 ? 0.12 : 0;
    return <><AbsoluteFill style={{ background: `linear-gradient(180deg, transparent ${sweep - 40}px, rgba(79,240,255,0.18) ${sweep}px, transparent ${sweep + 40}px)`, mixBlendMode: "screen" }} /><AbsoluteFill style={{ background: "#000", opacity: flick }} /></>; }
  return <><svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{[0, 1, 2, 3].map((k) => <ellipse key={k} cx={((f * (0.6 + k * 0.25) + k * 400) % 1800) - 300} cy={980 + k * 70} rx={620} ry={60} fill="#b8c6ff" opacity={0.07} style={{ filter: "blur(18px)" }} />)}</svg><Dust f={f} col={FIRE} n={30} up /></>;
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

export const SheriffEp4: React.FC = () => {
  const f = useCurrentFrame();
  const si = SCENES.findIndex((s) => f >= s.a && f < s.b); const sc = SCENES[Math.max(0, si)];
  const act = si <= 0 ? 0 : si === 4 ? 4 : si;
  const accent = [GOLD, MOON, CYAN, FIRE, GOLD][Math.max(0, si)];

  // word times
  const tHold = tw("hold"), tThree1 = tw("three", 1), tDisg = tw("disguises");
  const tNine = tw("nine", 1), tTele = tw("telescope"), tElse = tw("else"), tDwarf = tw("dwarf"), tNine2 = tw("nine", 2), tFive = tw("five", 1), tCand = tw("candidate"), tOpen = tw("open");
  const tEleven = tw("eleven"), tFive2 = tw("five", 2), tEight = tw("eight"), tBetter = tw("better"), tPartners = tw("partners");
  const tUnrel = tw("unreleased"), tThey = tw("they"), tSwitch = tw("switched"), tGab = tw("gaberil"), tRunes = tw("runes"), tNot = tw("not", 3), tHats = tw("hats"), tFacts = tw("facts");

  // camera: slow push per scene + zoom-through transitions + keyword punch
  const local = f - sc.a, len = sc.b - sc.a;
  const zin = local < 22 ? 1.28 - 0.28 * Easing.out(Easing.cubic)(local / 22) : 1;
  const zout = si < 4 && f > sc.b - 14 ? 1 + 1.4 * Easing.in(Easing.cubic)((f - (sc.b - 14)) / 14) : 1;
  const punchAt = [tThree1, tDisg, tElse, tDwarf, tNine2, tCand, tEleven, tEight, tPartners, tGab, tNot, tHats];
  const punch = punchAt.reduce((s, k) => s + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 0.035 : 0), 0);
  const push = 1 + 0.06 * (local / len);
  const camScale = push * zin * zout * (1 + punch);
  const blur = (zout - 1) * 6 + (zin - 1) * 14;

  // sheriff disguise + spin swap at each scene change
  const swapAt = [X1, X2, X3, X4];
  const sw = swapAt.find((k) => f >= k - 9 && f < k + 9);
  const spin = sw !== undefined ? Math.cos(((f - (sw - 9)) / 18) * Math.PI) : 1;
  const outfit = (["sheriff", "professor", "doctorhat", "viking", "sheriff"] as const)[Math.max(0, si)];
  const HX = [520, 400, 330, 470, 520][Math.max(0, si)];
  const pose = track(f, [
    [0, P([-25, 70], [110, -20])], [tThree1, P([-150, -20], [40, 40])], [tDisg, P([-60, -40], [60, 40])],
    [X1, P([-30, 40], [150, 10], -2)], [tElse, P([-60, -30], [150, 10], 4)], [tDwarf, P([-30, 40], [160, 20], -3)], [tCand, P([-25, 70], [100, -10])],
    [X2, P([-25, 60], [70, -40])], [tEight, P([-150, -10], [70, -40])], [tEight + 40, P([-25, 60], [70, -40])], [tPartners, P([-120, -40], [120, -40])],
    [X3, P([-30, 60], [72, -15], 8, [[-24, 8], [20, 0]])], [tGab, P([-150, 30], [72, -15], -6)], [tRunes, P([-30, 60], [100, -30], 2)], [tNot, P([-25, 70], [110, -20])],
    [X4, P([-25, 70], [110, -20])], [tFacts, P([-170, 35], [30, 30], -3)],
  ]);
  const mood: Mood2D = si <= 0 ? (f < tDisg ? "determined" : "grin") : si === 1 ? (f >= tElse && f < tElse + 50 ? "shock" : f >= tCand ? "smug" : "grin")
    : si === 2 ? (f >= tPartners ? "happy" : "determined") : si === 3 ? (f >= tGab && f < tGab + 60 ? "shock" : f >= tRunes && f < tNot ? "smug" : "determined") : "smug";
  const hatTip = f >= tFacts ? Math.sin(Math.min(1, (f - tFacts) / 40) * Math.PI) : 0;
  const hopAt = [tThree1, tDisg, tElse, tDwarf, tEleven, tEight, tPartners, tGab, tRunes, tNot, tHats];
  const hop = hopAt.reduce((h, k) => h + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 18 : 0), 0);
  const sheriff = <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <ellipse cx={HX} cy={1426} rx={150} ry={26} fill="rgba(0,0,0,0.35)" />
    <g transform={`translate(${HX} 0) scale(${spin} 1) translate(${-HX} 0)`}><Stick2D x={HX} y={1420 - hop + Math.sin(f / 18) * 3} s={0.95} pose={pose} mood={mood} outfit={outfit} look={0.5} open={mouthAt(f)} hatTip={hatTip} /></g>
  </svg>;

  // ---------------------------------------------------------------- overlays per scene
  let hud: React.ReactNode = null;
  if (si === 0) {
    const cards = f >= tDisg;
    hud = <>
      <Stamp at={tThree1} text="3 CASES" color={GOLD} x={540} y={330} rot={-6} size={80} />
      {cards && <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", gap: 26 }}>
        {(["glasses", "steth", "helmet"] as const).map((k, i) => { const s = sp(f, tDisg + i * 6, 10, 260); const flip = f > X1 - 30;
          return <div key={k} style={{ transform: `scale(${s}) rotate(${(i - 1) * 6}deg)` }}><Card color={accent} label={flip ? ["?", "?", "?"][i] : undefined}>{flip ? <div style={{ fontFamily: "Alfa Slab One", fontSize: 110, color: "#111" }}>?</div> : <Icon kind={k} s={1.4} />}</Card></div>; })}
      </div>}
    </>;
  } else if (si === 1) {
    const ghostX = f >= tElse; const dotT = Math.max(0, f - tTele);
    hud = <>
      <Source text="Univ. of Toronto + Claude · old NASA TESS images · candidate, not yet confirmed" />
      {f >= tNine - 10 && f < tDwarf && <div style={{ position: "absolute", left: 90, top: 250, transform: `scale(${sp(f, tNine - 10, 10, 240)})` }}>
        <svg width={260} height={260} viewBox="-130 -130 260 260"><circle r={110} fill="rgba(0,0,0,0.35)" stroke="#cfd6ff" strokeWidth={7} strokeDasharray="16 12" /><text y={18} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={58} fill="#cfd6ff">P9 ?</text>
          {ghostX && <path d="M-110 -110 L110 110 M110 -110 L-110 110" stroke={RED} strokeWidth={16} strokeLinecap="round" />}</svg></div>}
      {f >= tTele - 6 && f < tDwarf && <div style={{ position: "absolute", left: 640, top: 240, width: 360, height: 360, borderRadius: "50%", overflow: "hidden", border: "8px solid #c8963e", boxShadow: "0 0 0 6px #111, 0 0 40px rgba(160,190,255,0.5)", background: "#05060f", transform: `scale(${sp(f, tTele - 6, 11, 240)})` }}>
        <svg width={360} height={360}>{[...Array(40)].map((_, i) => <circle key={i} cx={random(`sx${i}`) * 360} cy={random(`sy${i}`) * 360} r={1 + random(`sr${i}`) * 2.5} fill="#fff" opacity={0.8} />)}
          {Math.floor(dotT / 14) % 2 === 0 && <circle cx={150 + dotT * 0.35} cy={200 - dotT * 0.15} r={7} fill={GOLD} />}</svg>
        <div style={{ position: "absolute", bottom: 58, left: 0, right: 0, textAlign: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 17, letterSpacing: 2, color: "#cfd6ff" }}>OLD TELESCOPE IMAGES</div></div>}
      {f >= tElse && f < tDwarf && <Tag f={f} at={tElse} text="SOMETHING ELSE!" color={GOLD} x={820} y={640} rot={5} />}
      {f >= tDwarf - 6 && <>
        <Planet r={115 * Math.min(1, sp(f, tDwarf - 6, 10, 200))} x={800} y={420} f={f} c1="#c9b8a6" c2="#5a4a6a" />
        <Tag f={f} at={tDwarf + 10} text="POSSIBLE DWARF PLANET" color={MOON} x={800} y={590} rot={-3} size={26} />
      </>}
      <Counter f={f} at={tNine2 - 6} until={tFive - 4} label="UP TO" value={`${Math.round(interpolate(f, [tNine2 - 6, tNine2 + 40], [0, 900], cl))} km`} color={MOON} x={300} y={300} />
      <Counter f={f} at={tFive - 4} until={X2} label="FOUND IN" value={`< ${Math.round(interpolate(f, [tFive - 4, tFive + 30], [0, 5], cl))} h`} color={GOLD} x={300} y={300} />
      <Stamp at={tCand} text="CANDIDATE" color={MOON} x={300} y={560} rot={-8} size={62} />
      <Stamp at={tOpen - 6} text="CASE OPEN" color={GOLD} x={760} y={720} rot={6} size={58} />
    </>;
  } else if (si === 2) {
    const nLit = f >= tEight ? Math.min(8, Math.floor((f - tEight) / 4) + 1) : 0; const LIT = [0, 1, 2, 4, 5, 7, 8, 10];
    hud = <>
      <Source text="UCL · Nature Communications · Dec 10, 2026 · 11 radiologists, 564 brain-tumour MRI scans" />
      {f >= tEleven - 6 && <svg width={1080} height={300} style={{ position: "absolute", left: 0, top: 190 }}>
        {[...Array(11)].map((_, i) => { const row = i < 6 ? 0 : 1; const x = row ? 210 + (i - 6) * 165 : 128 + i * 165; const y = row ? 220 : 90; const on = LIT.indexOf(i) >= 0 && LIT.indexOf(i) < nLit; const s = Math.min(1, sp(f, tEleven - 6 + i * 2, 11, 260));
          return <g key={i} transform={`translate(${x} ${y}) scale(${s * 0.85})`}><circle cy={-40} r={26} fill="#f3ead6" stroke="#111" strokeWidth={6} />
            <path d="M-36 -6 Q0 -20 36 -6 L32 56 L-32 56 Z" fill={on ? "#e8fff2" : "#d8dde6"} stroke="#111" strokeWidth={6} /><path d="M-10 -10 L0 18 L10 -10" fill="none" stroke="#2a9d5c" strokeWidth={5} />
            {on && <g transform="translate(30 -70)"><circle r={20} fill={GREEN} stroke="#111" strokeWidth={5} /><path d="M-9 0 L-2 8 L11 -8" stroke="#111" strokeWidth={6} fill="none" strokeLinecap="round" /></g>}</g>; })}</svg>}
      <Counter f={f} at={tFive2 - 6} until={tEight - 4} label="BRAIN SCANS" value={String(Math.round(interpolate(f, [tFive2 - 6, tFive2 + 70], [0, 564], cl)))} color={CYAN} x={760} y={560} />
      <Counter f={f} at={tEight} until={tPartners} label="MORE ACCURATE WITH AI" value={`${nLit} / 11`} color={GREEN} x={760} y={560} />
      <Tag f={f} at={tBetter} until={tPartners} text="AI ↑ BETTER TOO" color={CYAN} x={760} y={845} rot={-4} />
      <Stamp at={tPartners} text="PARTNERS, NOT RIVALS" color={GOLD} x={560} y={640} rot={-5} size={58} />
    </>;
  } else if (si === 3) {
    const typed = "> they should not see it.".slice(0, Math.max(0, Math.floor((f - tThey + 4) / 2.4)));
    const glitch = f >= tSwitch; const gl = glitch ? GIB.slice(0, Math.min(4, Math.floor((f - tSwitch) / 9) + 1)) : [];
    hud = <>
      <Source text="Anthropic test transcript, Dec 9 · unreleased model · effect unclear" />
      {f >= tUnrel - 10 && <div style={{ position: "absolute", left: 60, right: 60, top: 200, background: "rgba(10,12,18,0.92)", border: "5px solid #2a3140", borderRadius: 16, padding: "10px 22px 16px", fontFamily: "monospace", fontSize: 36, color: "#cfd6e6", transform: `scale(${sp(f, tUnrel - 10, 12, 220)}) rotate(-1deg)`, boxShadow: "0 16px 40px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>{[RED, GOLD, GREEN].map((c) => <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, display: "inline-block" }} />)}
          <span style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: "#fff", marginLeft: 10 }}>TEST MODEL · NOT RELEASED</span><span style={{ marginLeft: "auto", fontFamily: FONT.grot, fontSize: 18, opacity: 0.6 }}>ILLUSTRATION</span></div>
        <div style={{ color: "#8a93a8" }}>// physics task: count bound states</div>
        {f >= tThey - 4 && <div style={{ color: GREEN }}>{typed}{f % 30 < 15 ? "▌" : ""}</div>}
        {gl.map((g, i) => <div key={i} style={{ color: "#d9b8ff", transform: `translateX(${f - tSwitch < 40 ? Math.sin(f * 3 + i) * 6 : 0}px)` }}>{g}</div>)}
        {f >= tGab && <div style={{ marginTop: 6, fontFamily: FONT.grot, fontWeight: 800, fontSize: 30, color: GOLD }}>LANGUAGE: "GABERIL" ???</div>}
      </div>}
      {f >= tRunes - 4 && <div style={{ position: "absolute", left: 810, top: 1130, transform: `translate(-50%,0) scale(${sp(f, tRunes - 4, 10, 240)}) rotate(-3deg)`, background: "#b0a898", border: "6px solid #111", borderRadius: "40px 40px 12px 12px", padding: "14px 22px 10px", textAlign: "center", boxShadow: "0 10px 0 rgba(0,0,0,0.4)" }}>
        <Runes n={6} /><div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 24, color: "#111", letterSpacing: 2 }}>RUNES ✓ READABLE</div></div>}
      <Stamp at={tNot} text="NOT PROVEN" color={RED} x={560} y={560} rot={-7} size={76} />
    </>;
  } else {
    const items: [("glasses" | "steth" | "helmet"), string, string][] = [["glasses", "CANDIDATE", MOON], ["steth", "TEAM-UP ✓", GREEN], ["helmet", "NOT PROVEN", RED]];
    hud = <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", gap: 22 }}>
        {items.map(([k, lab, c], i) => { const s = sp(f, X4 + 6 + i * 8, 10, 260);
          return <div key={k} style={{ transform: `scale(${s}) rotate(${(i - 1) * 5}deg)`, textAlign: "center" }}><Card color={c}><Icon kind={k} s={1.3} /><div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 22, color: "#111", marginTop: 6 }}>CASE {i + 1}</div></Card>
            <div style={{ marginTop: 10, background: c, color: "#111", fontFamily: FONT.grot, fontWeight: 800, fontSize: 22, padding: "4px 10px", borderRadius: 8, border: "4px solid #111" }}>{lab}</div></div>; })}
      </div>
      {f >= tFacts && <div style={{ position: "absolute", left: 0, right: 0, top: 548, textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 76, color: "#fff", WebkitTextStroke: "6px #111", transform: `scale(${sp(f, tFacts, 9, 260)}) rotate(-2deg)` }}>
        FACTS FIRST,<br /><span style={{ color: GOLD }}>PARTNER.</span></div>}
    </>;
  }

  return <AbsoluteFill style={{ background: "#0a0a14", overflow: "hidden" }}>
    {/* world (Blender background) with camera */}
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
    <Flash at={tGab} color="#d9b8ff" />
    <Vignette a={0.42} />

    {/* audio: voice, world score (ducked under speech), foley */}
    <Audio src={staticFile("sheriff4/vo_ep4.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("sheriff4/score_ep4.mp3")} volume={(fr) => { const t = fr / FPS + OFF; const talking = W.some((w) => t >= w.start - 0.05 && t <= w.end + 0.15); return (talking ? 0.3 : 0.5) * interpolate(fr, [D - 30, D], [1, 0], cl); }} />
    {swapAt.map((k) => <React.Fragment key={k}>{sfx(k - 12, "sheriff3/swap.mp3", 0.45)}{sfx(k - 4, "sheriff3/zoom.mp3", 0.3)}</React.Fragment>)}
    {sfx(tThree1, "sheriff/slap.mp3", 0.4)}{sfx(tDisg, "sheriff3/sparkle.mp3", 0.35)}{sfx(4, "sheriff/spur.mp3", 0.3)}
    {sfx(tElse, "sheriff/thud.mp3", 0.4)}{sfx(tDwarf, "sheriff3/sparkle.mp3", 0.4)}{sfx(tNine2, "sheriff3/blip.mp3", 0.35)}{sfx(tCand, "sheriff3/stamp.mp3", 0.4)}{sfx(tOpen, "sheriff/ding.mp3", 0.4)}
    {sfx(tEleven, "sheriff3/blip.mp3", 0.3)}{sfx(tEight, "sheriff/ding.mp3", 0.35)}{sfx(tPartners, "sheriff3/stamp.mp3", 0.45)}
    {sfx(tThey - 6, "sheriff3/typing.mp3", 0.45)}{sfx(tSwitch, "sheriff3/blip.mp3", 0.4)}{sfx(tRunes, "sheriff/slap.mp3", 0.35)}{sfx(tNot, "sheriff3/stamp.mp3", 0.5)}
    {sfx(tHats, "sheriff/ding.mp3", 0.3)}{sfx(tFacts, "sheriff/spur.mp3", 0.35)}
  </AbsoluteFill>;
};
