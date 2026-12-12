/** Test week 1 (strategy 2026-12-12): three ≤15 s looping pilots in three formats, same day, compared after 48 h.
 *  A  TW1Sheriff – Sheriff Byte claim check: an unreleased test model wrote "they should not see it" → "Gaberil".
 *  B  TW1Fact    – fact short: 11 radiologists × 564 brain MRIs, 8/11 more accurate with AI, AI+doctors 84.2 % vs 82.4 %.
 *  C  TW1Planet  – talking-object split: the dwarf-planet candidate TESS TNO-2 talks, space-run "gameplay" below.
 *  Voices Kokoro (temp/tw1/*.md); beds/SFX reused from facts/, sheriff/, sheriff3/. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stick2D, WesternBG, Pose2D, Mood2D } from "../characters/Concepts";
import { Planet, Starfield } from "../characters/SheriffEp3";
import { Captions, Stamp, Burst, Flash } from "../facts/Facts";
import wa from "../characters/data/tw1-a.words.json";
import wb from "../characters/data/tw1-b.words.json";
import wc from "../characters/data/tw1-c.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#f2c14e", RED = "#ff4f5e", CYAN = "#3ff0e0", GREEN = "#5ef0a0", PAPER = "#f3ead6";
const mk = (W: Wd[]) => ({
  tw: (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d); },
  mouth: (f: number) => { const t = f / FPS + OFF; const w = W.find((x) => t >= x.start && t <= x.end + 0.02); return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0; },
  dur: Math.ceil((W[W.length - 1].end - OFF + 0.8) * FPS),
});
const A = mk(wa as Wd[]), B = mk(wb as Wd[]), C = mk(wc as Wd[]);
export const TW1A_DURATION = A.dur, TW1B_DURATION = B.dur, TW1C_DURATION = C.dur;
const sfx = (at: number, src: string, v = 0.5) => <Sequence key={src + at} from={Math.max(0, Math.round(at))} durationInFrames={150}><Audio src={staticFile(src)} volume={v} /></Sequence>;
const sp = (f: number, at: number, damping = 12, stiffness = 220) => spring({ frame: f - at, fps: FPS, config: { damping, stiffness } });
const Chip: React.FC<{ text: string; color: string }> = ({ text, color }) =>
  <div style={{ position: "absolute", left: 50, top: 60, fontFamily: FONT.grot, fontWeight: 700, fontSize: 28, letterSpacing: 3 }}><span style={{ background: color, color: "#111", padding: "6px 14px", borderRadius: 8 }}>{text}</span></div>;
const Source: React.FC<{ text: string; top?: number }> = ({ text, top = 1272 }) => <div style={{ position: "absolute", left: 50, right: 50, top, fontFamily: FONT.grot, fontSize: 24, color: "#fff", opacity: 0.8, textShadow: "0 2px 6px #000" }}>{text}</div>;
const BigCounter: React.FC<{ label: string; value: string; color: string; o: number; y: number; x?: number; w?: number }> = ({ label, value, color, o, y, x = 0, w = 1080 }) =>
  o <= 0 ? null : <div style={{ position: "absolute", left: x, width: w, top: y, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", background: "rgba(6,5,14,0.82)", border: `6px solid ${color}`, borderRadius: 22, padding: "6px 30px 12px" }}>
      <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 28, letterSpacing: 5, color: "#fff" }}>{label}</div>
      <div style={{ fontFamily: "Alfa Slab One", fontSize: 100, lineHeight: 1, color, textShadow: "0 7px 0 #000" }}>{value}</div></div></div>;

// ================================================================ A · Sheriff – Gaberil
const GIB = ["vrel ka'thun osk merrid", "ul-gaa threm voskil an", "zhor ep naveth kuul", "ilm'ra doss ketheru", "aa vorn plith gaberil"];
const HOLD: Pose2D = { armL: [-120, -30], armR: [25, 30], legL: [-14, 0], legR: [14, 0] };
const POINT: Pose2D = { armL: [-25, 70], armR: [115, -25], legL: [-16, 0], legR: [16, 0], lean: 2 };
const INSPECT: Pose2D = { armL: [-30, 60], armR: [78, -40], legL: [-24, 8], legR: [20, 0], lean: 10 };
const TIP: Pose2D = { armL: [-170, 35], armR: [30, 30], legL: [-14, 0], legR: [14, 0], lean: -3 };
const lerpPose = (a: Pose2D, b: Pose2D, t: number): Pose2D => { const L = (x: [number, number], y: [number, number]) => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t] as [number, number];
  return { armL: L(a.armL, b.armL), armR: L(a.armR, b.armR), legL: L(a.legL, b.legL), legR: L(a.legR, b.legR), lean: (a.lean ?? 0) + ((b.lean ?? 0) - (a.lean ?? 0)) * t }; };
const poseTrack = (f: number, keys: [number, Pose2D][]) => { let cur = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [k, v] = keys[i]; if (f < k) break; cur = lerpPose(cur, v, Easing.out(Easing.back(1.5))(Math.min(1, (f - k) / 12))); } return cur; };

export const TW1Sheriff: React.FC = () => {
  const f = useCurrentFrame(); const D = A.dur, t = A.tw;
  const tWrote = t("wrote"), tThey = t("they"), tSwitch = t("switched"), tGab = t("gaberil"), tDid = t("did"), tNot = t("not", 2), tCase = t("case"), END = D - 26;
  const line = "> they should not see it.";
  const typed = Math.floor(interpolate(f, [tThey - 4, tThey + 46], [0, line.length], cl));
  const glitch = f >= tSwitch && f < tGab + 20;
  const gab = f >= tSwitch;
  const reset = interpolate(f, [END, END + 18], [1, 0], cl);
  const pose = poseTrack(f, [[0, HOLD], [tWrote - 8, POINT], [tDid - 6, INSPECT], [tCase, TIP], [END, HOLD]]);
  const mood: Mood2D = f < tWrote ? "determined" : f < tSwitch ? "smug" : f < tDid ? "shock" : f < tCase ? "determined" : f < END ? "grin" : "determined";
  const hatTip = interpolate(f, [tCase + 10, tCase + 24, END - 4, END + 10], [0, 1, 1, 0], cl);
  const camS = interpolate(f, [0, tWrote - 6, tWrote + 8, tDid - 4, tDid + 10, END, D], [1.35, 1.35, 1.0, 1.0, 1.18, 1.18, 1.35], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const camX = interpolate(f, [0, tWrote - 6, tWrote + 8, tDid - 4, tDid + 10, END, D], [380, 380, 540, 540, 600, 600, 380], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const shake = f >= tNot && f < tNot + 12 ? Math.sin(f * 3) * 10 * (1 - (f - tNot) / 12) : 0;
  return <AbsoluteFill style={{ background: "#3a1f3a", overflow: "hidden" }}>
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${540 - camX * camS + shake}px, ${960 - 860 * camS}px) scale(${camS})` }}>
      <WesternBG poster={false} tumble={false} />
      {/* terminal "poster" nailed to the saloon */}
      <div style={{ position: "absolute", left: 520, top: 380, width: 520, height: 600, transform: `rotate(-2deg)`, background: "#0b0f14", border: "10px solid #111", borderRadius: 14, boxShadow: "0 18px 0 rgba(0,0,0,0.35)", overflow: "hidden" }}>
        <div style={{ background: "#232a36", padding: "10px 16px", fontFamily: FONT.grot, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: "#cfd6e4", display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ width: 14, height: 14, borderRadius: 7, background: RED }} /><span style={{ width: 14, height: 14, borderRadius: 7, background: GOLD }} /><span style={{ width: 14, height: 14, borderRadius: 7, background: GREEN }} />
          &nbsp;TEST MODEL · NOT RELEASED</div>
        <div style={{ padding: "18px 22px", fontFamily: "monospace", fontSize: 31, lineHeight: 1.45, color: "#7dffb0", opacity: reset }}>
          <div style={{ color: "#6f7a8c" }}>// physics task: count bound states</div>
          <div>{line.slice(0, typed)}{f >= tThey - 4 && f < tSwitch && Math.floor(f / 15) % 2 ? "▌" : ""}</div>
          {gab && GIB.map((g, i) => { if (f < tSwitch + i * 6) return null; const jit = glitch ? (random(`j${f}${i}`) - 0.5) * 16 : 0;
            return <div key={i} style={{ color: i % 2 ? "#ff9bd2" : "#b9a6ff", transform: `translateX(${jit}px)`, filter: glitch && random(`b${f}${i}`) < 0.2 ? "blur(2px)" : undefined }}>{g}</div>; })}
          {f >= tGab && <div style={{ marginTop: 10, fontFamily: FONT.grot, fontWeight: 700, fontSize: 28, color: GOLD }}>LANGUAGE: "GABERIL" ???</div>}
        </div>
        {glitch && random(`g${Math.floor(f / 3)}`) < 0.5 && <div style={{ position: "absolute", left: 0, right: 0, top: 120 + random(`gy${f}`) * 400, height: 24, background: "#ff4fb366" }} />}
        <div style={{ position: "absolute", bottom: 10, right: 14, fontFamily: FONT.grot, fontSize: 18, color: "#6f7a8c" }}>ILLUSTRATION</div>
      </div>
      {f >= tNot && f < END + 18 && <div style={{ position: "absolute", left: 520, top: 380, width: 520, height: 600, opacity: reset }}>
        <Stamp at={tNot} text="NOT PROVEN" color={RED} x={260} y={330} rot={-12} size={62} />
        <Stamp at={tCase} text="CASE OPEN" color={GOLD} x={290} y={460} rot={6} size={44} /></div>}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Stick2D x={290} y={1250 + Math.sin(f / 18) * 3} s={1.1} pose={pose} mood={mood} outfit="sheriff" look={f > tWrote - 8 && f < END ? 1 : 0} open={A.mouth(f)} hatTip={hatTip} /></svg>
      {f >= tDid && f < tNot && <div style={{ position: "absolute", left: 560, top: 1000, fontFamily: "Alfa Slab One", fontSize: 120, color: GOLD, WebkitTextStroke: "6px #111", transform: `rotate(${Math.sin(f / 6) * 8}deg)` }}>?</div>}
      <Burst at={tNot} x={780} y={700} colors={[RED, "#fff", GOLD]} n={30} />
    </AbsoluteFill>
    <Chip text="SHERIFF BYTE · CLAIM CHECK" color={GOLD} />
    <Source text="Anthropic test transcript, published Dec 9 · effect unclear · released Claude models not involved" />
    <Captions words={wa as Wd[]} accent={GOLD} top={1330} />
    <Flash at={tGab} color="#ff4fb3" /><Flash at={tNot} color="#ff3b5c" />
    <Vignette />
    <Audio src={staticFile("tw1/vo_a.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("sheriff/bed_western.mp3")} volume={0.3} />
    {sfx(4, "sheriff/ding.mp3", 0.3)}{sfx(tThey - 4, "sheriff3/typing.mp3", 0.5)}{sfx(tSwitch, "sheriff3/zoom.mp3", 0.3)}{sfx(tGab, "sheriff3/blip.mp3", 0.4)}{sfx(tNot, "sheriff/thud.mp3", 0.6)}{sfx(tCase, "sheriff3/stamp.mp3", 0.45)}{sfx(tCase + 10, "sheriff/spur.mp3", 0.35)}
  </AbsoluteFill>;
};

// ================================================================ B · Fact – doctors + AI
const Doc: React.FC<{ x: number; y: number; s: number; on: number; f: number }> = ({ x, y, s, on, f }) =>
  <g transform={`translate(${x} ${y - on * Math.abs(Math.sin(f / 7 + x)) * 8}) scale(${s})`}>
    <circle cy={-70} r={30} fill={PAPER} stroke="#111" strokeWidth={6} />
    <path d="M-40 -30 Q0 -46 40 -30 L36 50 L-36 50 Z" fill={on > 0 ? "#e8fff2" : "#d8dde6"} stroke="#111" strokeWidth={6} />
    <path d="M-12 -34 L0 0 L12 -34" fill="none" stroke="#2a9d5c" strokeWidth={5} /><circle cx={-12} cy={-76} r={4} /><circle cx={12} cy={-76} r={4} />
    <path d={on > 0 ? "M-10 -60 Q0 -50 10 -60" : "M-10 -58 L10 -58"} stroke="#111" strokeWidth={4} fill="none" />
    {on > 0 && <g transform={`translate(30 -100) scale(${on})`}><circle r={22} fill={GREEN} stroke="#111" strokeWidth={5} /><path d="M-10 0 L-2 9 L12 -9" stroke="#111" strokeWidth={6} fill="none" strokeLinecap="round" /></g>}
  </g>;
const BETTER = [0, 1, 2, 4, 5, 7, 8, 10];
export const TW1Fact: React.FC = () => {
  const f = useCurrentFrame(); const D = B.dur, t = B.tw;
  const tFive = t("five"), tScans = t("scans"), tEight = t("eight"), tAcc = t("accurate"), tAnd = t("and"), tBetter = t("better"), tTeam = t("team-up"), END = D - 24;
  const scans = Math.round(interpolate(f, [tFive - 6, tScans + 20], [0, 564], cl));
  const lit = (i: number) => { const k = BETTER.indexOf(i); if (k < 0 || f >= END) return 0; return f >= tEight + k * 4 ? Math.min(1, sp(f, tEight + k * 4, 9, 300)) : 0; };
  const bars = f >= tAnd - 6 && f < END + 10;
  const bk = bars ? interpolate(f, [tAnd - 6, tBetter + 20], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 0;
  const fade = interpolate(f, [END, END + 14], [1, 0], cl);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 35%, #12354a, #070611 72%)", overflow: "hidden" }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.15 }}>{[...Array(24)].map((_, i) => <line key={i} x1={0} y1={i * 84 + (f % 84)} x2={1080} y2={i * 84 + (f % 84)} stroke={CYAN} />)}</svg>
    {/* 11 doctors from frame 0 */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {[...Array(11)].map((_, i) => { const row = i < 6 ? 0 : 1; const x = row ? 180 + (i - 6) * 180 : 90 + i * 180; const y = row ? 560 : 360;
        return <Doc key={i} x={x} y={y} s={1.1} on={lit(i)} f={f} />; })}
    </svg>
    {/* MRI tiles */}
    {f >= tFive - 6 && f < tAnd - 6 && <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{[...Array(Math.min(60, Math.floor(scans / 9.4)))].map((_, i) => {
      const x = 110 + (i % 12) * 72, y = 700 + Math.floor(i / 12) * 72; return <g key={i} transform={`translate(${x} ${y})`}><rect width={62} height={62} rx={8} fill="#0b1a24" stroke={CYAN} strokeWidth={2} /><ellipse cx={31} cy={31} rx={20} ry={24} fill="#5a7a8a" /><circle cx={24 + (i % 3) * 6} cy={26 + (i % 4) * 4} r={5} fill={i % 7 === 0 ? RED : "#9fb6c2"} /></g>; })}</svg>}
    {f < tAnd - 6 && <BigCounter label={f < tEight ? "BRAIN SCANS" : "MORE ACCURATE WITH AI"} value={f < tEight ? String(scans) : `${BETTER.filter((_, k) => f >= tEight + k * 4).length} / 11`} color={f < tEight ? CYAN : GREEN} o={f < tFive - 6 ? 0 : 1} y={1040} />}
    {bars && <div style={{ position: "absolute", left: 90, right: 90, top: 760, opacity: fade }}>
      {[["AI ALONE", 82.4, "#8a93a8"], ["AI + DOCTORS", 84.2, GOLD]].map(([n, v, c], i) => <div key={i} style={{ marginBottom: 34 }}>
        <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 36, color: "#fff", letterSpacing: 3 }}>{n}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}><div style={{ height: 70, width: `${((v as number) - 60) / 30 * 100 * bk}%`, maxWidth: "78%", background: c as string, border: "5px solid #111", borderRadius: 12 }} />
          <div style={{ fontFamily: "Alfa Slab One", fontSize: 62, color: c as string, textShadow: "0 5px 0 #000" }}>{((v as number) * Math.min(1, bk * 1.2)).toFixed(1)}%</div></div></div>)}
      <div style={{ fontFamily: FONT.grot, fontSize: 24, color: "#fff", opacity: 0.7 }}>AI accuracy on the MRI task · bar scale starts at 60 %</div>
    </div>}
    {f >= tTeam && f < END + 10 && <div style={{ position: "absolute", left: 0, right: 0, top: 1105, textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 92, color: GOLD, WebkitTextStroke: "5px #111", opacity: fade, transform: `scale(${sp(f, tTeam, 9, 260)}) rotate(-3deg)` }}>TEAM-UP WINS</div>}
    <Burst at={tTeam} x={540} y={1150} colors={[GOLD, GREEN, CYAN, "#fff"]} n={40} />
    <Chip text="AI FACT · BRAIN TUMOUR MRI" color={CYAN} />
    <Source text="UCL · Nature Communications · Dec 10, 2026 · 11 radiologists, 564 scans, one MRI task" top={1250} />
    <Captions words={wb as Wd[]} accent={GOLD} top={1320} />
    <Flash at={tEight} color={GREEN} /><Flash at={tTeam} color="#fff" />
    <Vignette />
    <Audio src={staticFile("tw1/vo_b.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("facts/bed_security.mp3")} volume={0.28} />
    {sfx(tFive - 6, "facts/tick.mp3", 0.4)}{sfx(tEight, "facts/reveal.mp3", 0.45)}{sfx(tAcc, "sheriff3/sparkle.mp3", 0.35)}{sfx(tAnd - 6, "sheriff3/whoosh.mp3", 0.4)}{sfx(tTeam, "facts/stamp.mp3", 0.5)}
  </AbsoluteFill>;
};

// ================================================================ C · talking planet + space-run
const TOP = 1000;
const TalkingPlanet: React.FC<{ f: number; open: number; mood: "happy" | "shock" | "smug" }> = ({ f, open, mood }) => {
  const blink = (f + 50) % 160 < 7; const r = 280;
  return <div style={{ position: "absolute", left: 540 - r, top: 470 - r, width: r * 2, height: r * 2, transform: `rotate(${Math.sin(f / 50) * 3}deg) translateY(${Math.sin(f / 22) * 10}px)` }}>
    <Planet r={r} x={r} y={r} f={f} />
    <svg width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {[-90, 90].map((x) => <g key={x}><ellipse cx={x} cy={-40} rx={42} ry={blink ? 5 : mood === "shock" ? 56 : 50} fill="#fff" stroke="#111" strokeWidth={8} />
        {!blink && <circle cx={x + 10} cy={-34} r={mood === "shock" ? 16 : 22} fill="#111" />}{!blink && <circle cx={x + 18} cy={-46} r={7} fill="#fff" />}</g>)}
      <path d={mood === "smug" ? "M-150 -110 L-50 -96 M150 -110 L50 -96" : "M-140 -118 Q-90 -136 -40 -118 M140 -118 Q90 -136 40 -118"} stroke="#111" strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={-170} cy={40} rx={38} ry={20} fill="#ff8fa3" opacity={0.5} /><ellipse cx={170} cy={40} rx={38} ry={20} fill="#ff8fa3" opacity={0.5} />
      {open > 0.05 ? <ellipse cx={0} cy={70} rx={50 + 10 * open} ry={10 + 44 * open} fill="#3a1020" stroke="#111" strokeWidth={8} /> : <path d="M-60 60 Q0 110 60 60" stroke="#111" strokeWidth={10} fill="none" strokeLinecap="round" />}
    </svg></div>;
};
const ROCKS = [...Array(40)].map((_, i) => ({ x: i * 230 + random(`rx${i}`) * 120, y: TOP + 140 + random(`ry${i}`) * 700, r: 34 + random(`rr${i}`) * 40 }));
const SpaceRun: React.FC<{ f: number }> = ({ f }) => {
  const off = f * 9; const shipY = TOP + 520 + Math.sin(f / 23) * 260 + Math.sin(f / 9) * 30;
  return <svg width={1080} height={920} viewBox={`0 ${TOP} 1080 920`} style={{ position: "absolute", left: 0, top: TOP }}>
    <rect x={0} y={TOP} width={1080} height={920} fill="#0a0820" />
    {[...Array(70)].map((_, i) => { const x = ((random(`bx${i}`) * 1400 - off * (0.3 + (i % 3) * 0.2)) % 1400 + 1400) % 1400 - 160; return <circle key={i} cx={x} cy={TOP + random(`by${i}`) * 920} r={1 + (i % 3)} fill="#fff" opacity={0.6} />; })}
    {ROCKS.map((r, i) => { const x = ((r.x - off) % 9200 + 9200) % 9200 - 200; if (x < -150 || x > 1250) return null; const dy = Math.abs(r.y - shipY) < r.r + 60 && Math.abs(x - 300) < 200 ? (r.y > shipY ? 60 : -60) : 0;
      return <g key={i} transform={`translate(${x} ${r.y + dy}) rotate(${f * 2 + i * 40})`}><path d={`M${-r.r} 0 L${-r.r * 0.6} ${-r.r * 0.8} L${r.r * 0.4} ${-r.r} L${r.r} ${-r.r * 0.2} L${r.r * 0.7} ${r.r * 0.8} L${-r.r * 0.3} ${r.r}Z`} fill="#6b5a7a" stroke="#111" strokeWidth={6} /><circle cx={-r.r * 0.2} cy={-r.r * 0.2} r={r.r * 0.2} fill="#54476a" /></g>; })}
    <g transform={`translate(300 ${shipY}) rotate(${Math.cos(f / 23) * 14})`}>
      <path d={`M-70 -16 Q${-130 - (f % 6) * 8} 0 -70 16 Z`} fill="#ffb347" /><path d="M-70 -30 L40 -30 Q100 0 40 30 L-70 30 Z" fill="#eef1f7" stroke="#111" strokeWidth={7} />
      <circle cx={20} cy={0} r={14} fill={CYAN} stroke="#111" strokeWidth={5} /><path d="M-60 -30 L-90 -60 L-40 -30 Z M-60 30 L-90 60 L-40 30 Z" fill={RED} stroke="#111" strokeWidth={5} />
    </g>
    <rect x={720} y={TOP + 40} width={320} height={84} rx={14} fill="rgba(0,0,0,0.6)" stroke={GOLD} strokeWidth={5} />
    <text x={880} y={TOP + 100} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={46} fill={GOLD}>{String(Math.floor(f * 13.7)).padStart(6, "0")}</text>
  </svg>;
};
export const TW1Planet: React.FC = () => {
  const f = useCurrentFrame(); const D = C.dur, t = C.tw;
  const tDwarf = t("dwarf"), tTele = t("telescope"), tThen = t("then"), tP9 = t("planet", 2), tFound = t("found"), tFive = t("five"), tNine = t("nine", 2), tName = t("name"), END = D - 20;
  const mood = f >= tFound && f < tFound + 50 ? "shock" : f >= tName ? "smug" : "happy";
  return <AbsoluteFill style={{ background: "#05040c", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: TOP, overflow: "hidden" }}>
      <Starfield f={f} tint="#203a6a" />
      <TalkingPlanet f={f} open={C.mouth(f)} mood={mood} />
      {f >= tTele - 6 && f < tThen && <div style={{ position: "absolute", left: 200, top: 130, width: 680, height: 680, border: "6px solid #cfd6ff", boxShadow: "0 0 0 2000px rgba(0,0,0,0.25)", opacity: Math.min(1, (f - tTele + 6) / 6) }}>
        <div style={{ position: "absolute", bottom: 8, left: 12, fontFamily: FONT.grot, fontSize: 24, color: "#cfd6ff" }}>OLD TELESCOPE IMAGE · REC ●</div></div>}
      {f >= tP9 - 6 && f < tFound + 20 && <div style={{ position: "absolute", left: 790, top: 160, width: 240, height: 240, transform: `scale(${sp(f, tP9 - 6, 10, 240)})` }}>
        <svg width={240} height={240} viewBox="-120 -120 240 240"><circle r={90} fill="none" stroke="#9aa3c8" strokeWidth={6} strokeDasharray="14 10" /><text y={16} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={46} fill="#9aa3c8">P9?</text>
          {f >= tFound && <path d="M-100 -100 L100 100 M100 -100 L-100 100" stroke={RED} strokeWidth={14} strokeLinecap="round" />}</svg></div>}
      {f >= tDwarf && <div style={{ position: "absolute", left: 60, top: 160, transform: `rotate(-6deg) scale(${sp(f, tDwarf, 10, 260)})`, background: GOLD, border: "4px solid #111", borderRadius: 10, padding: "4px 14px", fontFamily: FONT.grot, fontWeight: 700, fontSize: 30 }}>CANDIDATE</div>}
      <BigCounter label="FOUND IN" value={`${Math.min(5, Math.floor(interpolate(f, [tFive - 20, tFive + 16], [0, 5], cl)))} h`} color={CYAN} o={interpolate(f, [tFive - 24, tFive - 14, tNine - 10, tNine - 2], [0, 1, 1, 0], cl)} y={700} x={540} w={500} />
      <BigCounter label="UP TO" value={`${Math.round(interpolate(f, [tNine, tNine + 50], [0, 900], cl))} km`} color={GOLD} o={interpolate(f, [tNine - 6, tNine, tName - 8, tName], [0, 1, 1, 0], cl)} y={700} x={540} w={500} />
      {f >= tName && f < END + 14 && <div style={{ position: "absolute", left: 140, right: 140, top: 760, transform: `scale(${sp(f, tName, 10, 240)})`, background: PAPER, border: "7px solid #111", borderRadius: 18, padding: "10px 20px", fontFamily: "Alfa Slab One", fontSize: 54, color: "#2b2622", textAlign: "center", opacity: interpolate(f, [END, END + 14], [1, 0], cl) }}>
        NAME: {"_".repeat(Math.max(0, Math.floor((f - tName) / 4)) % 9)}<span style={{ opacity: Math.floor(f / 12) % 2 }}>|</span></div>}
    </div>
    <SpaceRun f={f} />
    <div style={{ position: "absolute", left: 0, right: 0, top: TOP - 8, height: 16, background: `linear-gradient(90deg, ${CYAN}, #7a5cff, #ff4fb3)` }} />
    <Chip text="POV: THE PLANET AI FOUND" color={CYAN} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 112, fontFamily: FONT.grot, fontSize: 22, color: "#fff", opacity: 0.75 }}>TESS TNO-2 · Claude + NASA TESS · candidate, also in an MIT study · ILLUSTRATION</div>
    <Captions words={wc as Wd[]} accent={GOLD} top={TOP - 70} />
    <Flash at={tFound} color={GOLD} />
    <Vignette />
    <Audio src={staticFile("tw1/vo_c.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("sheriff3/score_ep3.mp3")} volume={0.3} />
    {sfx(tTele - 6, "sheriff3/servo.mp3", 0.35)}{sfx(tP9 - 6, "sheriff3/whoosh.mp3", 0.35)}{sfx(tFound, "sheriff3/blip.mp3", 0.5)}{sfx(tFive, "facts/tick.mp3", 0.4)}{sfx(tName, "sheriff3/typing.mp3", 0.45)}
  </AbsoluteFill>;
};
