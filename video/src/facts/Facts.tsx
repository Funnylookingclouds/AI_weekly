/** AI Bounce "fact shorts": 12–14 s, one fact, payoff from frame 0, counter to wait for, loops back to the start.
 * Built from channel analytics (Dec 2026): the 13 s looping short reached 111 % avg view duration vs 35–50 % for 40–50 s ones.
 * 1080×1920, 60 fps, 2D only (fast render). Voice: Kokoro am_michael. Music/SFX: scripts/make_facts_audio.py. */
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Bouncy } from "../presenter/Bouncy";
import kidneyWords from "./data/fact-kidney.words.json";
import robloxWords from "./data/fact-roblox.words.json";
import roblox2Words from "./data/fact-roblox2.words.json";
import securityWords from "./data/fact-security.words.json";
import mathWords from "./data/fact-math.words.json";

const FPS = 60, OFF = 0.22;                       // trim Kokoro's leading silence so speech starts at once
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const C = { cyan: "#28d7f0", purple: "#7a5cff", pink: "#ff4fb3", gold: "#ffcf3f", red: "#ff3b5c", green: "#4ef08a", bg: "#070611", ink: "#f4f1ff" };
const tw = (words: Wd[], d: string, n = 1) => { let k = 0; for (const w of words) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d); };
export const KIDNEY_DURATION = Math.ceil(((kidneyWords as Wd[])[(kidneyWords as Wd[]).length - 1].end - OFF + 0.75) * FPS);
export const ROBLOX_DURATION = Math.ceil(((robloxWords as Wd[])[(robloxWords as Wd[]).length - 1].end - OFF + 0.9) * FPS);

// ---------------------------------------------------------------- shared pieces
export const Captions: React.FC<{ words: Wd[]; accent: string; top?: number }> = ({ words, accent, top = 1215 }) => {
  const f = useCurrentFrame(); const t = f / FPS + OFF;
  // chunk into groups of ≤3 words, breaking at punctuation
  const groups: Wd[][] = []; let g: Wd[] = [];
  words.forEach((w) => { g.push(w); if (g.length === 3 || /[.!?…,]$/.test(w.display)) { groups.push(g); g = []; } }); if (g.length) groups.push(g);
  const gi = groups.findIndex((gr, i) => t >= gr[0].start - 0.05 && (i === groups.length - 1 || t < groups[i + 1][0].start - 0.05));
  if (gi < 0) return null; const gr = groups[gi]; if (t > gr[gr.length - 1].end + 0.6) return null;
  const pop = spring({ frame: f - (gr[0].start - OFF - 0.05) * FPS, fps: FPS, config: { damping: 14, stiffness: 260 } });
  return <div style={{ position: "absolute", left: 60, right: 170, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px", transform: `scale(${0.85 + 0.15 * pop})` }}>
    {gr.map((w, i) => { const on = t >= w.start - 0.03; return <span key={i} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 92, lineHeight: 1.08, color: w.keyword ? accent : "#fff", opacity: on ? 1 : 0.35, WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 #000", textTransform: "uppercase" }}>{w.display.replace(/["…]/g, "").replace(/\.\.\.$/, "…")}</span>; })}
  </div>;
};
const Chip: React.FC<{ text: string; color: string }> = ({ text, color }) =>
  <div style={{ position: "absolute", left: 50, top: 70, display: "flex", gap: 14, alignItems: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: "#fff" }}>
    <span style={{ background: color, color: "#000", padding: "6px 14px", borderRadius: 8 }}>{text}</span><span style={{ opacity: 0.75 }}>AI BOUNCE · WK 50</span>
  </div>;
const Source: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 50, top: 1150, fontFamily: FONT.grot, fontSize: 26, color: "#fff", opacity: 0.55, letterSpacing: 1 }}>{text}</div>;
export const Stamp: React.FC<{ at: number; text: string; color: string; x: number; y: number; rot?: number; size?: number }> = ({ at, text, color, x, y, rot = -8, size = 64 }) => {
  const f = useCurrentFrame() - at; if (f < 0) return null; const s = spring({ frame: f, fps: FPS, config: { damping: 9, stiffness: 300 } });
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, f / 4), border: `8px solid ${color}`, color, borderRadius: 14, padding: "6px 22px", fontFamily: FONT.grot, fontWeight: 700, fontSize: size, letterSpacing: 4, whiteSpace: "nowrap", background: "rgba(7,6,17,0.75)", boxShadow: `0 0 30px ${color}66` }}>{text}</div>;
};
export const Flash: React.FC<{ at: number; color?: string }> = ({ at, color = "#fff" }) => { const f = useCurrentFrame() - at; if (f < 0 || f > 14) return null; return <AbsoluteFill style={{ background: color, opacity: 0.45 * (1 - f / 14), mixBlendMode: "screen" }} />; };
export const Burst: React.FC<{ at: number; x: number; y: number; colors?: string[]; n?: number }> = ({ at, x, y, colors = [C.cyan, C.pink, C.gold, C.purple], n = 40 }) => {
  const f = useCurrentFrame() - at; if (f < 0 || f > 70) return null;
  return <>{[...Array(n)].map((_, i) => { const a = random(`a${at}${i}`) * Math.PI * 2, v = 10 + random(`v${at}${i}`) * 18; const px = x + Math.cos(a) * v * f, py = y + Math.sin(a) * v * f + 0.25 * f * f;
    return <div key={i} style={{ position: "absolute", left: px, top: py, width: 16, height: 10, background: colors[i % colors.length], transform: `rotate(${f * 12 + i * 40}deg)`, opacity: 1 - f / 70 }} />; })}</>;
};
const BG: React.FC<{ tint: string }> = ({ tint }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 55% at 50% 35%, ${tint}33, ${C.bg} 70%)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.18 }}>{[...Array(24)].map((_, i) => <line key={i} x1={0} y1={i * 84 + (f % 84)} x2={1080} y2={i * 84 + (f % 84)} stroke={tint} strokeWidth={1} />)}</svg>
  </AbsoluteFill>;
};
const sfx = (at: number, name: string, v = 0.5) => <Sequence key={name + at} from={Math.max(0, Math.round(at))} durationInFrames={120}><Audio src={staticFile(`facts/${name}.mp3`)} volume={v} /></Sequence>;

// ================================================================ 1) KIDNEY 13/13
const KW = kidneyWords as Wd[];
const COLS = 63, ROWS = 64;                      // ≈4,000 people
const GX = 90, GY = 330, GW = 900, GH = 780;
const CANCER = [...Array(13)].map((_, i) => Math.floor(random(`c${i}`) * COLS * ROWS));
const MISSED = 7;                                 // the one the original screening missed
const cellXY = (i: number) => ({ x: GX + ((i % COLS) + 0.5) * (GW / COLS), y: GY + (Math.floor(i / COLS) + 0.5) * (GH / ROWS) });

const PeopleGrid: React.FC<{ f: number; scan: number; reds: number; found: number }> = ({ f, scan, reds, found }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext("2d")!; c.clearRect(0, 0, 1080, 1920);
    const sy = GY + scan * GH;
    for (let i = 0; i < COLS * ROWS; i++) {
      const { x, y } = cellXY(i); const done = y < sy;
      c.fillStyle = done ? "rgba(40,215,240,0.75)" : "rgba(160,150,220,0.28)";
      c.beginPath(); c.arc(x, y - 3, 2.4, 0, Math.PI * 2); c.fill(); c.fillRect(x - 2, y, 4, 4);   // tiny person: head + body
    }
    CANCER.forEach((ci, k) => { if (k >= reds) return; const { x, y } = cellXY(ci); const pulse = 1 + 0.35 * Math.sin(f / 5 + k);
      c.fillStyle = C.red; c.shadowColor = C.red; c.shadowBlur = 20; c.beginPath(); c.arc(x, y, 7 * pulse, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0; });
    CANCER.forEach((ci, k) => { if (k >= found) return; const { x, y } = cellXY(ci);
      c.strokeStyle = C.green; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x - 14, y); c.moveTo(x + 14, y); c.lineTo(x + 30, y); c.stroke(); });
    if (scan > 0 && scan < 1) { const g = c.createLinearGradient(0, sy - 60, 0, sy); g.addColorStop(0, "rgba(40,215,240,0)"); g.addColorStop(1, "rgba(40,215,240,0.55)"); c.fillStyle = g; c.fillRect(GX - 20, sy - 60, GW + 40, 60); c.fillStyle = "#bff6ff"; c.fillRect(GX - 20, sy - 3, GW + 40, 5); }
  });
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />;
};

export const Counter: React.FC<{ label: string; value: string; color: string; y: number; big?: number }> = ({ label, value, color, y, big = 1 }) =>
  <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center" }}>
    <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: "#fff", opacity: 0.8 }}>{label}</div>
    <div style={{ fontFamily: FONT.orb, fontWeight: 900, fontSize: 120 * big, lineHeight: 1, color, textShadow: `0 0 30px ${color}aa, 0 8px 0 #000` }}>{value}</div>
  </div>;

/** mock CT slice (illustration) with the small missed lesion */
const CTSlice: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  const ring = 1 + Math.sin(f / 6) * 0.08;
  return <svg width={760} height={760} viewBox="-380 -380 760 760" style={{ position: "absolute", left: 160, top: 260, opacity: k, transform: `scale(${0.6 + 0.4 * k})` }}>
    <defs><radialGradient id="ctg" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#5d5a66" /><stop offset="100%" stopColor="#1b1a22" /></radialGradient></defs>
    <circle r={370} fill="#000" stroke={C.cyan} strokeWidth={4} />
    <ellipse rx={330} ry={250} fill="url(#ctg)" />
    <ellipse rx={300} ry={220} fill="none" stroke="#8d8a99" strokeWidth={10} opacity={0.5} />
    <circle cx={0} cy={110} r={45} fill="#d9d6e0" /><circle cx={0} cy={-10} r={35} fill="#3c3a45" />
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * 150} 70) rotate(${s * 20})`}><ellipse rx={60} ry={95} fill="#8f8a9c" /><ellipse rx={30} ry={55} fill="#5c5868" /></g>)}
    <circle cx={-128} cy={20} r={17} fill="#c9c3d6" />
    <circle cx={-128} cy={20} r={48 * ring} fill="none" stroke={C.green} strokeWidth={7} />
    <text x={0} y={-300} textAnchor="middle" fill="#fff" opacity={0.55} fontSize={26} fontFamily="Space Grotesk" letterSpacing={3}>ILLUSTRATION · NOT A REAL SCAN</text>
  </svg>;
};

export const FactKidney: React.FC = () => {
  const f = useCurrentFrame(); const W = KW;
  const tThirteen = tw(W, "thirteen"), tFound = tw(W, "found"), tAll = tw(W, "thirteen", 2), tEven = tw(W, "even"), tMost = tw(W, "most"), tCatch = tw(W, "ai", 2), END = KIDNEY_DURATION;
  // scan: runs from frame 0 (loop: ends back at 0 near the end)
  const scan = f < tThirteen ? interpolate(f, [0, tThirteen - 6], [0.08, 1], cl) : f < tCatch ? 1 : interpolate(f, [tCatch, END], [1, 1.0], cl);
  const reds = Math.floor(interpolate(f, [tThirteen - 4, tThirteen + 40], [0, 13], cl));
  const found = Math.floor(interpolate(f, [tFound, tAll + 2], [0, 13], cl));
  const people = Math.round(interpolate(f, [0, tThirteen - 6], [320, 4000], cl));
  const zoom = interpolate(f, [tEven - 8, tEven + 14, tMost - 6, tMost + 8], [0, 1, 1, 0], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const quiet = interpolate(f, [tMost - 2, tMost + 12, tCatch - 6, tCatch + 6], [0, 1, 1, 0], cl);
  const outro = interpolate(f, [tCatch, END - 10], [0, 1], cl);                 // loop: grid re-scans from the top like frame 0
  const loopScan = f >= tCatch ? interpolate(f, [tCatch + 10, END], [0, 0.08], cl) : null;
  const gridO = 1 - Math.max(zoom, quiet);
  const missed = cellXY(CANCER[MISSED]);
  const tickTimes = [...Array(13)].map((_, k) => tThirteen - 4 + (k + 1) * 44 / 13);
  const foundTimes = [...Array(13)].map((_, k) => tFound + (k + 1) * (tAll + 2 - tFound) / 13);
  return <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <BG tint={f >= tAll ? C.green : f >= tThirteen ? C.red : C.cyan} />
    <AbsoluteFill style={{ opacity: gridO, transform: `scale(${1 + zoom * 2.5})`, transformOrigin: `${missed.x}px ${missed.y}px` }}>
      <PeopleGrid f={f} scan={loopScan ?? scan} reds={loopScan !== null ? 0 : reds} found={loopScan !== null ? 0 : found} />
    </AbsoluteFill>
    {/* counters (one at a time, top) */}
    <div style={{ opacity: gridO }}>
      {f < tThirteen - 4 || loopScan !== null ? <Counter label="PEOPLE SCANNED" value={(loopScan !== null ? 320 : people).toLocaleString("en-US")} color={C.cyan} y={150} big={1.15} />
        : f < tFound ? <Counter label="HAD KIDNEY CANCER" value={`${reds}`} color={C.red} y={150} big={1.15} />
        : <Counter label="AI FOUND" value={`${found}/13`} color={C.green} y={150} big={f >= tAll ? 1.4 + 0.4 * Math.max(0, 1 - (f - tAll) / 20) : 1.15} />}
    </div>
    <CTSlice f={f} k={zoom} />
    {zoom > 0.5 && <Stamp at={tw(W, "missed")} text="MISSED BY THE SCREENING" color={C.gold} x={540} y={1060} size={46} rot={-4} />}
    {zoom > 0.5 && <Stamp at={tw(W, "missed") + 22} text="AI CAUGHT IT ✓" color={C.green} x={540} y={225} size={58} rot={3} />}
    {/* no symptoms */}
    {quiet > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", flexDirection: "column", alignItems: "center", opacity: quiet, transform: `translateY(${(1 - quiet) * 40}px)` }}>
      <svg width={420} height={700} viewBox="-210 -80 420 700">
        <circle cx={0} cy={40} r={80} fill="none" stroke="#fff" strokeWidth={14} />
        <path d="M-30 55 Q0 85 30 55" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" /><circle cx={-28} cy={25} r={9} fill="#fff" /><circle cx={28} cy={25} r={9} fill="#fff" />
        <path d="M0 120 L0 380 M0 180 L-110 280 M0 180 L110 280 M0 380 L-80 560 M0 380 L80 560" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" />
        <circle cx={-34} cy={330} r={14 + Math.sin(f / 5) * 4} fill={C.red} style={{ filter: `drop-shadow(0 0 16px ${C.red})` }} />
      </svg>
      <div style={{ marginTop: 10, fontFamily: FONT.grot, fontWeight: 700, fontSize: 52, color: "#fff", textAlign: "center", lineHeight: 1.15 }}>FEELS FINE.<br /><span style={{ color: C.red }}>~9 IN 10 EARLY CASES:<br />NO SYMPTOMS</span></div>
    </div>}
    <Flash at={tAll} color={C.green} /><Burst at={tAll} x={540} y={260} colors={[C.green, C.cyan, "#fff", C.gold]} />
    <Chip text="MEDICINE" color={f >= tAll ? C.green : C.cyan} />
    <Source text="Univ. of Cambridge · Nature Health · Dec 2026 · ~4,000 people, 13 cancers" />
    <Captions words={W} accent={C.cyan} />
    <Vignette a={0.55} />
    <Audio src={staticFile("facts/vo_kidney.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("facts/bed_kidney.mp3")} volume={(fr) => interpolate(fr, [0, 6, END - 20, END], [0.32, 0.32, 0.32, 0.0], cl)} />
    {tickTimes.map((t) => sfx(t, "tick", 0.35))}
    {foundTimes.map((t) => sfx(t, "key", 0.35))}
    {sfx(tAll, "reveal", 0.55)}{sfx(tw(W, "missed"), "stamp", 0.5)}{sfx(tw(W, "missed") + 22, "stamp", 0.4)}
  </AbsoluteFill>;
};

// ================================================================ 2) ROBLOX – one sentence = one game
const RW = robloxWords as Wd[];
const PROMPT = "zombie dodgeball on the moon";
const Block: React.FC<{ x: number; y: number; w: number; h: number; c: string; at: number; f: number; from?: number }> = ({ x, y, w, h, c, at, f, from = -600 }) => {
  const k = f - at; if (k < 0) return null; const s = spring({ frame: k, fps: FPS, config: { damping: 11, stiffness: 220 } });
  return <div style={{ position: "absolute", left: x, top: from + (y - from) * s, width: w, height: h, background: c, border: "5px solid #000", borderRadius: 8, boxShadow: "inset -10px -10px 0 rgba(0,0,0,0.25), inset 8px 8px 0 rgba(255,255,255,0.2)" }} />;
};
const Zombie: React.FC<{ x: number; y: number; f: number; at: number; hit?: number }> = ({ x, y, f, at, hit }) => {
  const k = f - at; if (k < 0) return null; const s = spring({ frame: k, fps: FPS, config: { damping: 10 } });
  const bonk = hit !== undefined && f >= hit ? Math.min(1, (f - hit) / 30) : 0;
  const walk = Math.sin(f / 8) * 8;
  return <div style={{ position: "absolute", left: x + bonk * 260, top: y - (1 - s) * 400 - Math.sin(bonk * Math.PI) * 220, transform: `rotate(${bonk * 300}deg)`, width: 90, height: 170 }}>
    <div style={{ position: "absolute", left: 15, top: 0, width: 60, height: 60, background: "#7ed957", border: "5px solid #000", borderRadius: 6 }}>
      <div style={{ position: "absolute", left: 8, top: 16, width: 12, height: 12, background: "#000" }} /><div style={{ position: "absolute", right: 8, top: 16, width: 12, height: 12, background: "#000" }} /><div style={{ position: "absolute", left: 14, top: 36, width: 26, height: 7, background: "#000" }} /></div>
    <div style={{ position: "absolute", left: 20, top: 60, width: 50, height: 60, background: "#4a6fa5", border: "5px solid #000" }} />
    <div style={{ position: "absolute", left: -18, top: 66, width: 50, height: 16, background: "#7ed957", border: "4px solid #000", transform: `rotate(${-10 + walk}deg)` }} />
    <div style={{ position: "absolute", left: 22, top: 118, width: 20, height: 50, background: "#3b3b52", border: "4px solid #000", transform: `rotate(${walk}deg)` }} />
    <div style={{ position: "absolute", left: 48, top: 118, width: 20, height: 50, background: "#3b3b52", border: "4px solid #000", transform: `rotate(${-walk}deg)` }} />
  </div>;
};

export const FactRoblox: React.FC = () => {
  const f = useCurrentFrame(); const W = RW; const END = ROBLOX_DURATION;
  const tGet = tw(W, "get"), tRob = tw(W, "roblox"), tUS = tw(W, "us"), tZ = tw(W, "zombie"), tDone = tw(W, "done"), tNo = tw(W, "no"), tWhat = tw(W, "what");
  // prompt typing: types from frame 0 (hook), enter at "Get"; at the end it empties and starts typing again → loop
  const typed = f < tWhat ? Math.floor(interpolate(f, [0, tGet - 8], [3, PROMPT.length], cl)) : Math.floor(interpolate(f, [tWhat + 20, END], [0, 3], cl));
  const entered = f >= tGet - 4 && f < tWhat;
  const promptY = interpolate(f, [tGet - 4, tGet + 14, tWhat - 4, tWhat + 14], [430, 180, 180, 430], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const world = interpolate(f, [tGet, tGet + 20, tWhat - 6, tWhat + 10], [0, 1, 1, 0], cl);
  const blocks: [number, number, number, number, string][] = [
    [80, 1000, 920, 90, "#9a9aa8"], [140, 930, 220, 70, "#b9b9c6"], [700, 920, 250, 80, "#b9b9c6"], [400, 960, 260, 40, "#7e7e8c"],
    [880, 360, 60, 60, "#ffcf3f"],
  ];
  const ballX = interpolate(f, [tZ + 20, tDone - 2], [180, 610], { ...cl, easing: Easing.in(Easing.quad) });
  const ballY = 820 - Math.sin(interpolate(f, [tZ + 20, tDone - 2], [0, Math.PI], cl)) * 260;
  const keys = [...Array(PROMPT.length)].map((_, i) => interpolate(i, [3, PROMPT.length], [0, tGet - 8], cl)).filter((t, i) => i >= 3);
  return <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <BG tint={C.purple} />
    {/* the game world assembling (our own blocky illustration) */}
    <AbsoluteFill style={{ opacity: world }}>
      <div style={{ position: "absolute", left: 60, top: 300, width: 960, height: 820, borderRadius: 30, background: "linear-gradient(#0b0a2a, #1d1650)", border: `6px solid ${C.purple}`, overflow: "hidden" }}>
        {[...Array(40)].map((_, i) => <div key={i} style={{ position: "absolute", left: random(`s${i}`) * 960, top: random(`t${i}`) * 500, width: 4, height: 4, background: "#fff", opacity: 0.3 + 0.7 * random(`o${i}`) }} />)}
      </div>
      {f >= tGet + 2 && <div style={{ position: "absolute", left: 110, top: 360, width: 190, height: 190, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #fffbe8, #d8cfa8)", border: "6px solid #000", transform: `scale(${spring({ frame: f - tGet - 2, fps: FPS, config: { damping: 10 } })})`, boxShadow: "0 0 60px #fff3b0aa" }}>
        {[[40, 50, 34], [110, 90, 24], [70, 120, 18]].map(([x, y, r], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: "#bdb38c" }} />)}</div>}
      {blocks.map(([x, y, w, h, c], i) => <Block key={i} x={x} y={y - 0} w={w} h={h} c={c} at={tGet + 6 + i * 7} f={f} />)}
      <Zombie x={330} y={760} f={f} at={tGet + 40} />
      <Zombie x={600} y={760} f={f} at={tGet + 50} hit={tDone - 2} />
      <Zombie x={800} y={750} f={f} at={tGet + 60} />
      {f >= tZ + 20 && f < tDone + 40 && <div style={{ position: "absolute", left: ballX, top: ballY, width: 64, height: 64, borderRadius: 32, background: `radial-gradient(circle at 35% 35%, #ff9ad5, ${C.pink})`, border: "5px solid #000" }} />}
      <div style={{ position: "absolute", left: 80, top: 1060, fontFamily: FONT.grot, fontWeight: 700, fontSize: 24, color: "#fff", opacity: 0.6, letterSpacing: 3 }}>ILLUSTRATION · NOT THE REAL APP</div>
      {f >= tRob && f < tZ && <Stamp at={tUS} text="NOW IN THE US" color={C.gold} x={540} y={640} size={66} />}
    </AbsoluteFill>
    {/* prompt box */}
    <div style={{ position: "absolute", left: 70, width: 940, top: promptY, background: "#14122b", border: `6px solid ${entered ? C.green : C.cyan}`, borderRadius: 26, padding: "26px 34px", boxShadow: `0 0 40px ${entered ? C.green : C.cyan}66`, display: "flex", alignItems: "center", gap: 20 }}>
      <span style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 38, color: C.cyan }}>✨</span>
      <span style={{ flex: 1, fontFamily: FONT.grot, fontWeight: 700, fontSize: 42, color: "#fff", whiteSpace: "nowrap", overflow: "hidden" }}>{PROMPT.slice(0, typed)}<span style={{ opacity: Math.floor(f / 18) % 2 ? 0 : 1, color: C.cyan }}>|</span></span>
      <span style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 34, background: entered ? C.green : "#2b2850", color: "#000", padding: "8px 18px", borderRadius: 12 }}>⏎</span>
    </div>
    {f < tGet && <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", fontFamily: FONT.fred, fontWeight: 700, fontSize: 110, color: "#fff", lineHeight: 1.05, textShadow: `0 0 30px ${C.purple}, 0 8px 0 #000` }}>1 SENTENCE<br /><span style={{ color: C.gold }}>=</span> 1 GAME</div>}
    {f >= tDone && f < tWhat && <Stamp at={tDone} text="DONE ✓" color={C.green} x={540} y={560} size={96} rot={-6} />}
    {f >= tNo && f < tWhat && <Stamp at={tNo + 10} text="0 LINES OF CODE" color={C.pink} x={540} y={720} size={56} rot={4} />}
    <Flash at={tDone} color={C.green} /><Burst at={tDone} x={640} y={760} />
    {f >= tWhat - 4 && <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", fontFamily: FONT.fred, fontWeight: 700, fontSize: 80, color: "#fff", lineHeight: 1.1, opacity: interpolate(f, [tWhat - 4, tWhat + 8], [0, 1], cl) }}>WHAT WOULD<br /><span style={{ color: C.gold }}>YOU</span> BUILD? 👇</div>}
    {/* Bouncy cheers in the corner (comic relief) */}
    <div style={{ position: "absolute", left: 20, top: 1380, transform: "scale(0.55)", transformOrigin: "0 0" }}><Bouncy size={300} mood={f >= tDone && f < tDone + 90 ? "laugh" : f >= tGet && f < tGet + 60 ? "wow" : "talk"} open={0} /></div>
    <Chip text="GAMING" color={C.purple} />
    <Source text="Roblox Build · U.S. launch · TechCrunch · Dec 8, 2026" />
    <Captions words={W} accent={C.gold} />
    <Vignette a={0.5} />
    <Audio src={staticFile("facts/vo_roblox.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("facts/bed_roblox.mp3")} volume={(fr) => interpolate(fr, [0, END - 20, END], [0.3, 0.3, 0], cl)} />
    {keys.filter((_, i) => i % 2 === 0).map((t) => sfx(t, "key", 0.4))}
    {sfx(tGet - 4, "build", 0.5)}{[0, 1, 2, 3, 4, 5].map((i) => sfx(tGet + 6 + i * 7 + 10, "tick", 0.3))}
    {sfx(tUS, "stamp", 0.45)}{sfx(tDone, "reveal", 0.5)}{sfx(tDone - 2, "stamp", 0.45)}{sfx(tNo + 10, "stamp", 0.35)}
  </AbsoluteFill>;
};

// ================================================================ 3) SECURITY – AI agents found 266 holes
const SW = securityWords as Wd[];
export const SECURITY_DURATION = Math.ceil((SW[SW.length - 1].end - OFF + 0.8) * FPS);
const CODE = ["if (len > buf.size) {", "  memcpy(dst, src, len);", "for (i = 0; i <= n; i++)", "  free(ptr); use(ptr);", "auth = token ?? guest;", "parse(header, 4096);", "ret = ioctl(fd, cmd, arg);", "kfree(skb->data);", "if (!check(user)) return;", "copy_from_user(k, u, sz);", "mutex_unlock(&lock);", "size_t n = a * b;"];
const BUGS = [...Array(70)].map((_, i) => ({ x: 120 + random(`bx${i}`) * 840, y: 330 + random(`by${i}`) * 720, crit: random(`bc${i}`) < 0.737 }));

export const FactSecurity: React.FC = () => {
  const f = useCurrentFrame(); const W = SW; const END = SECURITY_DURATION;
  const tThey = tw(W, "they"), tTwo = tw(W, "two"), tHoles = tw(W, "holes"), tMost = tw(W, "most"), tGood = tw(W, "good"), tAll = tw(W, "all"), tSo = tw(W, "so"), tUpd = tw(W, "update");
  const count = f < tTwo ? Math.floor(interpolate(f, [0, tTwo], [0, 14], cl)) : Math.floor(interpolate(f, [tTwo, tHoles + 10], [14, 266], { ...cl, easing: Easing.in(Easing.quad) }));
  const loop = f >= tUpd + 50;                                    // last beat: wall resets like frame 0
  const shown = loop ? 0 : Math.min(BUGS.length, Math.round(count / 266 * BUGS.length));
  const patched = f >= tAll;
  const bar = interpolate(f, [tMost, tMost + 40], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const barO = interpolate(f, [tMost - 6, tMost + 6, tGood + 10, tGood + 24], [0, 1, 1, 0], cl);
  const upd = interpolate(f, [tUpd, tUpd + 45], [0, 100], cl);
  const updO = interpolate(f, [tSo - 4, tSo + 8, tUpd + 46, tUpd + 56], [0, 1, 1, 0], cl);
  const scroll = f * 3;
  return <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <BG tint={patched && !loop ? C.green : C.red} />
    {/* code wall */}
    <div style={{ position: "absolute", left: 60, top: 300, width: 960, height: 800, borderRadius: 24, border: `5px solid ${patched && !loop ? C.green : "#3a2b55"}`, background: "#0c0a1c", overflow: "hidden" }}>
      {[...Array(30)].map((_, i) => { const y = ((i * 34 - scroll) % 1020 + 1020) % 1020 - 30; return <div key={i} style={{ position: "absolute", left: 24, top: y, fontFamily: FONT.vt, fontSize: 34, color: "#8f86c9", opacity: 0.45, whiteSpace: "nowrap" }}>{String(100 + i).padStart(4, "0")}  {CODE[i % CODE.length]}</div>; })}
      {/* AI agent sweep beams */}
      {[0, 1, 2].map((k) => { const x = 480 + Math.sin(f / (40 + k * 9) + k * 2) * 420; return <div key={k} style={{ position: "absolute", left: x - 70, top: 0, width: 140, height: 800, background: `linear-gradient(90deg, transparent, ${C.cyan}33, transparent)` }}>
        <div style={{ position: "absolute", left: 40, top: 40 + k * 250 + Math.sin(f / 13 + k) * 40, width: 60, height: 60, borderRadius: 30, background: "#0c0a1c", border: `5px solid ${C.cyan}`, boxShadow: `0 0 24px ${C.cyan}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 22, color: C.cyan }}>AI</div></div>; })}
    </div>
    {BUGS.slice(0, shown).map((b, i) => { const pop = spring({ frame: f - i * 2, fps: FPS, config: { damping: 9 } }); const col = patched ? C.green : b.crit ? C.red : C.gold;
      return <div key={i} style={{ position: "absolute", left: b.x - 18, top: b.y - 18, width: 36, height: 36, borderRadius: 18, background: col, border: "4px solid #000", boxShadow: `0 0 18px ${col}`, transform: `scale(${Math.min(1, pop)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 20, color: "#000" }}>{patched ? "✓" : "!"}</div>; })}
    {/* severity bar */}
    {barO > 0 && <div style={{ position: "absolute", left: 90, right: 90, top: 820, opacity: barO, background: "rgba(7,6,17,0.88)", border: "4px solid #fff", borderRadius: 20, padding: 26 }}>
      <div style={{ display: "flex", height: 70, borderRadius: 12, overflow: "hidden", border: "4px solid #000" }}>
        <div style={{ width: `${73.7 * bar}%`, background: C.red }} /><div style={{ width: `${26.3 * bar}%`, background: C.gold }} /></div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontFamily: FONT.grot, fontWeight: 700, fontSize: 36, color: "#fff" }}><span style={{ color: C.red }}>{Math.round(196 * bar)} CRITICAL / HIGH</span><span style={{ color: C.gold }}>{Math.round(70 * bar)} OTHER</span></div>
    </div>}
    {/* update bar → loop */}
    {updO > 0 && <div style={{ position: "absolute", left: 140, right: 140, top: 600, opacity: updO, background: "#0c0a1c", border: `5px solid ${C.cyan}`, borderRadius: 24, padding: 30, textAlign: "center", boxShadow: `0 0 40px ${C.cyan}55` }}>
      <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 44, color: "#fff" }}>{upd >= 100 ? "UP TO DATE ✓" : "INSTALLING UPDATES…"}</div>
      <div style={{ marginTop: 18, height: 34, borderRadius: 17, background: "#2b2850", overflow: "hidden" }}><div style={{ width: `${upd}%`, height: "100%", background: `linear-gradient(90deg, ${C.cyan}, ${C.green})` }} /></div>
      <div style={{ marginTop: 10, fontFamily: FONT.orb, fontSize: 40, color: C.cyan }}>{Math.round(upd)}%</div>
    </div>}
    <Counter label={patched && !loop ? "PATCHED" : "SECURITY HOLES FOUND"} value={`${loop ? 0 : count}`} color={patched && !loop ? C.green : C.red} y={120} big={f >= tHoles && f < tHoles + 30 ? 1.5 : 1.15} />
    {patched && !loop && f < tSo && <Stamp at={tAll} text="ALL PATCHED ✓" color={C.green} x={540} y={700} size={80} rot={-5} />}
    <Flash at={tHoles} color={C.red} /><Flash at={tAll} color={C.green} /><Burst at={tAll} x={540} y={700} colors={[C.green, C.cyan, "#fff"]} />
    <Chip text="SECURITY" color={C.red} />
    <Source text="Microsoft research · 225 Windows + 41 Linux/open-source CVEs · Dec 2026" />
    <Captions words={W} accent={C.red} />
    <Vignette a={0.55} />
    <Audio src={staticFile("facts/vo_security.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("facts/bed_security.mp3")} volume={(fr) => interpolate(fr, [0, END - 20, END], [0.3, 0.3, 0], cl)} />
    {[...Array(14)].map((_, i) => sfx(tTwo + i * ((tHoles + 10 - tTwo) / 14), "tick", 0.3))}
    {sfx(tHoles, "stamp", 0.5)}{sfx(tAll, "reveal", 0.5)}{sfx(tAll, "stamp", 0.4)}{sfx(tUpd + 45, "build", 0.4)}
  </AbsoluteFill>;
};

// ================================================================ 4) MATH – OpenAI claims "fake" 4D spheres (unverified)
const MW = mathWords as Wd[];
export const MATH_DURATION = Math.ceil((MW[MW.length - 1].end - OFF + 0.8) * FPS);
export const Sphere: React.FC<{ f: number; r: number; x: number; y: number; warp?: number; color?: string; o?: number }> = ({ f, r, x, y, warp = 0, color = C.purple, o = 1 }) => {
  const rot = f / 50; const lines: string[] = [];
  for (let la = -75; la <= 75; la += 25) { const pts: string[] = []; for (let lo = 0; lo <= 360; lo += 10) { const a = lo * Math.PI / 180 + rot, b = la * Math.PI / 180; const w = 1 + warp * 0.18 * Math.sin(3 * a + f / 9) * Math.cos(2 * b); const X = Math.cos(b) * Math.sin(a) * r * w, Y = Math.sin(b) * r * w * 0.95 + Math.cos(b) * Math.cos(a) * r * 0.2; pts.push(`${X.toFixed(1)},${Y.toFixed(1)}`); } lines.push(pts.join(" ")); }
  for (let lo = 0; lo < 180; lo += 30) { const pts: string[] = []; for (let la = -90; la <= 270; la += 10) { const a = lo * Math.PI / 180 + rot, b = la * Math.PI / 180; const w = 1 + warp * 0.18 * Math.sin(3 * a + f / 9) * Math.cos(2 * b); const X = Math.cos(b) * Math.sin(a) * r * w, Y = Math.sin(b) * r * w * 0.95 + Math.cos(b) * Math.cos(a) * r * 0.2; pts.push(`${X.toFixed(1)},${Y.toFixed(1)}`); } lines.push(pts.join(" ")); }
  return <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{ position: "absolute", left: x - r * 1.3, top: y - r * 1.3, opacity: o, overflow: "visible", filter: `drop-shadow(0 0 ${r / 12}px ${color})` }}>
    {lines.map((p, i) => <polyline key={i} points={p} fill="none" stroke={color} strokeWidth={Math.max(1.5, r / 70)} opacity={0.85} />)}
  </svg>;
};
export const FactMath: React.FC = () => {
  const f = useCurrentFrame(); const W = MW; const END = MATH_DURATION;
  const tIt = tw(W, "it"), tInf = tw(W, "infinitely"), tFake = tw(W, "fake"), tThe = tw(W, "the"), tPages = tw(W, "pages"), tNobody = tw(W, "nobody"), tVer = tw(W, "verified"), tWould = tw(W, "would");
  const multi = interpolate(f, [tInf, tInf + 50, tThe - 6, tThe + 10], [0, 1, 1, 0], cl);
  const pagesO = interpolate(f, [tThe - 4, tThe + 10, tWould - 6, tWould + 8], [0, 1, 1, 0], cl);
  const pages = Math.round(interpolate(f, [tThe, tPages + 10], [0, 177], { ...cl, easing: Easing.out(Easing.quad) }));
  const one = 1 - Math.max(multi, pagesO);
  const warp = interpolate(f, [tFake - 6, tFake + 20], [0, 1], cl) * (f < tThe ? 1 : 0);
  const counter = f < tInf ? "1" : f < tInf + 40 ? `${Math.floor(interpolate(f, [tInf, tInf + 40], [1, 99999], { ...cl, easing: Easing.in(Easing.cubic) })).toLocaleString("en-US")}` : "∞";
  return <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <BG tint={C.purple} />
    {one > 0.01 && <Sphere f={f} r={300} x={540} y={680} warp={warp} o={one} color={f >= tWould ? C.cyan : C.purple} />}
    {multi > 0.01 && [...Array(36)].map((_, i) => { const ring = Math.floor(Math.sqrt(i)); const a = i * 2.4; const d = 60 + ring * 95 * multi; const r = Math.max(14, 120 - ring * 18);
      return <Sphere key={i} f={f + i * 7} r={r * (0.4 + 0.6 * multi)} x={540 + Math.cos(a) * d} y={680 + Math.sin(a) * d * 0.9} warp={1} o={multi * (1 - ring * 0.1)} color={[C.purple, C.pink, C.cyan][i % 3]} />; })}
    {f >= tFake && f < tThe && <Stamp at={tFake} text={'"FAKE" SPHERES?'} color={C.pink} x={540} y={1060} size={52} rot={-3} />}
    {/* proof pages */}
    {pagesO > 0.01 && <div style={{ opacity: pagesO }}>
      {[...Array(Math.min(20, Math.ceil(pages / 9)))].map((_, i) => <div key={i} style={{ position: "absolute", left: 300 + (random(`px${i}`) - 0.5) * 40, top: 880 - i * 12, width: 480, height: 220, background: "#f3ead6", border: "4px solid #000", borderRadius: 6, transform: `rotate(${(random(`pr${i}`) - 0.5) * 8}deg)`, boxShadow: "0 6px 0 rgba(0,0,0,0.4)" }}>
        {[...Array(5)].map((_, j) => <div key={j} style={{ margin: "22px 30px 0", height: 10, background: "#2b2622", opacity: 0.35, width: `${60 + random(`l${i}${j}`) * 35}%` }} />)}</div>)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: FONT.orb, fontWeight: 900, fontSize: 150, color: "#fff", textShadow: `0 0 30px ${C.purple}, 0 8px 0 #000` }}>{pages}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 530, textAlign: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 40, letterSpacing: 8, color: "#fff", opacity: 0.85 }}>PAGES OF PROOF</div>
      {f >= tVer && <Stamp at={tVer} text="NOT VERIFIED" color={C.red} x={540} y={760} size={96} rot={-8} />}
    </div>}
    {/* poll → loops back to the single sphere */}
    {f >= tWould - 4 && <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", gap: 40, opacity: interpolate(f, [tWould - 4, tWould + 8, END - 14, END], [0, 1, 1, 0], cl) }}>
      {["YES ✓", "NO ✗"].map((t, i) => <div key={t} style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 54, color: "#000", background: i ? C.pink : C.green, border: "5px solid #000", borderRadius: 18, padding: "12px 40px", transform: `scale(${1 + 0.06 * Math.sin(f / 6 + i * 3)})` }}>{t}</div>)}</div>}
    {one > 0.01 && (f < tWould - 4 || f >= END - 16) && <Counter label="NEW 4D SPHERES" value={f >= END - 16 ? "1" : counter} color={C.purple} y={150} big={1.1} />}
    {multi > 0.3 && <Counter label="NEW 4D SPHERES" value={counter} color={C.pink} y={150} big={counter === "∞" ? 1.6 : 1.1} />}
    <div style={{ position: "absolute", right: 50, top: 70, fontFamily: FONT.grot, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: "#000", background: C.gold, padding: "6px 14px", borderRadius: 8, transform: "rotate(3deg)" }}>CLAIM</div>
    <Flash at={tInf + 40} color={C.pink} /><Burst at={tVer} x={540} y={760} colors={[C.red, "#fff", C.gold]} n={24} />
    <Chip text="MATH" color={C.purple} />
    <Source text="OpenAI preprints (openai/math) · Dec 4, 2026 · not yet peer-reviewed" />
    <Captions words={W} accent={C.pink} />
    <Vignette a={0.55} />
    <Audio src={staticFile("facts/vo_math.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("facts/bed_math.mp3")} volume={(fr) => interpolate(fr, [0, END - 20, END], [0.32, 0.32, 0], cl)} />
    {[...Array(10)].map((_, i) => sfx(tThe + i * ((tPages + 10 - tThe) / 10), "key", 0.35))}
    {sfx(tInf + 40, "reveal", 0.45)}{sfx(tFake, "stamp", 0.35)}{sfx(tVer, "stamp", 0.55)}
  </AbsoluteFill>;
};

// ================================================================ 2b) ROBLOX v2 – "talking object" POV (the game speaks) + split-screen gameplay
// Layout from the Dec 2026 trend scan: talking-object POV (fastest-growing faceless format) on top,
// non-stop "gameplay" underneath (split-screen retention trick), 2-word karaoke captions on the seam.
const GW2 = roblox2Words as Wd[];
export const ROBLOX2_DURATION = Math.ceil((GW2[GW2.length - 1].end - OFF + 0.8) * FPS);
const mouthAt = (words: Wd[], f: number) => { const t = f / FPS + OFF; const w = words.find((x) => t >= x.start && t <= x.end + 0.02); return w ? 0.35 + 0.65 * Math.abs(Math.sin((t - w.start) * 17)) : 0; };

const GameCube: React.FC<{ f: number; open: number; look: number; spin: number; brow: number; size?: number }> = ({ f, open, look, spin, brow, size = 440 }) => {
  const s = size, d = s * 0.28;                                   // depth offset for the fake-3D top/side faces
  const blink = (f + 60) % 170 < 7;
  const arm = Math.sin(f / 9) * 14 + open * 18;
  return <div style={{ position: "relative", width: s + d, height: s + d, transform: `rotate(${spin}deg)` }}>
    <svg width={s + d + 200} height={s + d + 40} viewBox={`-100 -20 ${s + d + 200} ${s + d + 40}`} style={{ position: "absolute", left: -100, top: -20, overflow: "visible" }}>
      <defs>
        <linearGradient id="gcFront" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#8a6bff" /><stop offset="100%" stopColor="#ff4fb3" /></linearGradient>
        <linearGradient id="gcTop" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#7ff0ff" /><stop offset="100%" stopColor="#28d7f0" /></linearGradient>
      </defs>
      {/* arms */}
      <g transform={`translate(-10 ${d + s * 0.55}) rotate(${-30 - arm})`}><rect x={-90} y={-26} width={100} height={52} rx={10} fill="#6b4fe0" stroke="#000" strokeWidth={8} /></g>
      <g transform={`translate(${s + d * 0.9} ${d + s * 0.55}) rotate(${30 + arm})`}><rect x={-10} y={-26} width={100} height={52} rx={10} fill="#c33d93" stroke="#000" strokeWidth={8} /></g>
      {/* cube faces */}
      <polygon points={`0,${d} ${d},0 ${s + d},0 ${s},${d}`} fill="url(#gcTop)" stroke="#000" strokeWidth={10} strokeLinejoin="round" />
      <polygon points={`${s},${d} ${s + d},0 ${s + d},${s} ${s},${s + d}`} fill="#4b2fb0" stroke="#000" strokeWidth={10} strokeLinejoin="round" />
      <rect x={0} y={d} width={s} height={s} rx={18} fill="url(#gcFront)" stroke="#000" strokeWidth={10} />
      {/* pixel sparkle grid on the front */}
      {[...Array(6)].map((_, i) => <rect key={i} x={30 + (i % 3) * 22} y={d + 30 + Math.floor(i / 3) * 22} width={14} height={14} fill="#fff" opacity={0.25 + 0.2 * Math.sin(f / 10 + i)} />)}
      {/* face */}
      {[-1, 1].map((k) => <g key={k} transform={`translate(${s / 2 + k * s * 0.2} ${d + s * 0.4})`}>
        <rect x={-50} y={-66 - brow * 18} width={100} height={18} rx={9} fill="#000" transform={`rotate(${-k * (6 + brow * 4)})`} />
        {blink ? <rect x={-44} y={-6} width={88} height={12} rx={6} fill="#000" /> : <><rect x={-44} y={-44} width={88} height={88} rx={22} fill="#fff" stroke="#000" strokeWidth={8} />
          <rect x={-18 + look * 18} y={-18} width={36} height={40} rx={10} fill="#000" /><rect x={-10 + look * 18} y={-12} width={12} height={12} rx={4} fill="#fff" /></>}
      </g>)}
      <g transform={`translate(${s / 2} ${d + s * 0.72})`}>
        <rect x={-80} y={-14 - open * 34} width={160} height={28 + open * 68} rx={22} fill="#1a0b1f" stroke="#000" strokeWidth={8} />
        {open > 0.3 && <rect x={-45} y={open * 14} width={90} height={22 * open} rx={11} fill="#ff6b9e" />}
      </g>
      <circle cx={s * 0.16} cy={d + s * 0.62} r={26} fill="#ff8fc8" opacity={0.6} /><circle cx={s * 0.84} cy={d + s * 0.62} r={26} fill="#ff8fc8" opacity={0.6} />
    </svg>
  </div>;
};

/** endless zombie-dodgeball "gameplay" (our own illustration), score climbs on every hit */
const Gameplay: React.FC<{ f: number; w: number; h: number }> = ({ f, w, h }) => {
  const P = 52, ground = h - 120;
  const hits = Math.max(0, Math.floor((f - 40) / P) + 1);
  const ks = [...Array(5)].map((_, i) => Math.floor((f - 40) / P) - 1 + i).filter((k) => k >= 0 || k >= -2);
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "linear-gradient(#0b0a2a, #241a5c)" }}>
    {[...Array(30)].map((_, i) => <div key={i} style={{ position: "absolute", left: (random(`gs${i}`) * w - f * 0.6 + w * 4) % w, top: random(`gt${i}`) * (ground - 60), width: 4, height: 4, background: "#fff", opacity: 0.25 + 0.6 * random(`go${i}`) }} />)}
    <div style={{ position: "absolute", left: w - 230, top: 40, width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #7fc8ff, #2a6bd8)", border: "5px solid #000", opacity: 0.85 }} />
    {/* moon ground, scrolling craters */}
    <div style={{ position: "absolute", left: 0, top: ground, width: w, height: 140, background: "#b9b3c9", borderTop: "6px solid #000" }}>
      {[...Array(8)].map((_, i) => <div key={i} style={{ position: "absolute", left: ((i * 190 - f * 2) % (w + 190) + w + 190) % (w + 190) - 90, top: 26 + (i % 3) * 22, width: 90 - (i % 3) * 20, height: 22, borderRadius: "50%", background: "#8d86a3" }} />)}
    </div>
    {/* thrower */}
    {(() => { const ph = ((f - 40) % P + P) % P; const throwA = ph > P - 26 ? -110 : ph < 8 ? 40 : 0; return <div style={{ position: "absolute", left: 90, top: ground - 170, width: 90, height: 170 }}>
      <div style={{ position: "absolute", left: 15, top: 0, width: 60, height: 60, background: "#ffcf3f", border: "5px solid #000", borderRadius: 8 }}><div style={{ position: "absolute", left: 30, top: 18, width: 10, height: 12, background: "#000" }} /><div style={{ position: "absolute", left: 44, top: 18, width: 10, height: 12, background: "#000" }} /></div>
      <div style={{ position: "absolute", left: 20, top: 60, width: 50, height: 60, background: C.cyan, border: "5px solid #000" }} />
      <div style={{ position: "absolute", left: 50, top: 64, width: 56, height: 16, background: "#ffcf3f", border: "4px solid #000", transformOrigin: "0 50%", transform: `rotate(${throwA}deg)` }} />
      <div style={{ position: "absolute", left: 22, top: 118, width: 20, height: 50, background: "#3b3b52", border: "4px solid #000" }} /><div style={{ position: "absolute", left: 48, top: 118, width: 20, height: 50, background: "#3b3b52", border: "4px solid #000" }} />
    </div>; })()}
    {ks.map((k) => { const H = 40 + k * P; const zx = w + 60 - (f - (H - 120)) * 4.4; if (f < H - 140 || f > H + 40) return null;
      const bx = interpolate(f, [H - 24, H], [190, zx + 30], cl), by = ground - 150 - Math.sin(interpolate(f, [H - 24, H], [0, Math.PI], cl)) * 170 + interpolate(f, [H - 24, H], [0, 40], cl);
      return <React.Fragment key={k}>
        <Zombie x={f < H ? zx : w + 60 - 120 * 4.4} y={ground - 168} f={f} at={H - 140} hit={H} />
        {f >= H - 24 && f < H && <div style={{ position: "absolute", left: bx, top: by, width: 50, height: 50, borderRadius: 25, background: `radial-gradient(circle at 35% 35%, #ff9ad5, ${C.pink})`, border: "5px solid #000" }} />}
        {f >= H && f < H + 22 && <div style={{ position: "absolute", left: zx - 30, top: ground - 250 - (f - H) * 2, fontFamily: FONT.fred, fontWeight: 700, fontSize: 54, color: C.gold, WebkitTextStroke: "8px #000", paintOrder: "stroke fill", transform: `scale(${1 + (f - H) / 30})`, opacity: 1 - (f - H) / 22 }}>BONK!</div>}
      </React.Fragment>; })}
    {/* HUD */}
    <div style={{ position: "absolute", left: 24, top: 20, fontFamily: FONT.orb, fontWeight: 900, fontSize: 44, color: "#fff", textShadow: "0 4px 0 #000" }}>SCORE <span style={{ color: C.gold }}>{(hits * 100).toLocaleString("en-US")}</span></div>
    <div style={{ position: "absolute", left: 24, top: 78, fontFamily: FONT.grot, fontWeight: 700, fontSize: 26, color: "#fff", opacity: 0.8 }}>ZOMBIE DODGEBALL · MOON</div>
    <div style={{ position: "absolute", left: 24, bottom: 14, fontFamily: FONT.grot, fontWeight: 700, fontSize: 22, color: "#000", opacity: 0.6, letterSpacing: 2 }}>ILLUSTRATION · NOT THE REAL APP</div>
  </div>;
};

export const FactRobloxTalk: React.FC = () => {
  const f = useCurrentFrame(); const W = GW2; const END = ROBLOX2_DURATION;
  const tNobody = tw(W, "nobody"), tTyped = tw(W, "typed"), tZ = tw(W, "zombie"), tMoon = tw(W, "moon"), tHere = tw(W, "here"), tBuilder = tw(W, "builder"), tUS = tw(W, "us"), tSo = tw(W, "so"), tNext = tw(W, "next");
  const open = mouthAt(W, f);
  const spawn = f >= tHere ? spring({ frame: f - tHere, fps: FPS, config: { damping: 9, stiffness: 160 } }) : 0;
  const spin = f >= tHere && f < tHere + 40 ? (1 - spawn) * -360 : 0;
  const hop = f >= tHere ? Math.max(0, Math.sin(Math.min(1, (f - tHere) / 30) * Math.PI)) * 90 : 0;
  const bob = Math.sin(f / 7) * 6 + open * 8;
  const look = f >= tSo ? 0 : f >= tTyped && f < tHere ? -0.8 : Math.sin(f / 50) * 0.6;
  const brow = f >= tSo ? 1 : f >= tHere && f < tHere + 60 ? 1 : f >= tNobody && f < tTyped ? 0.6 : 0;
  const PROMPT2 = "zombie dodgeball on the moon";
  const typed = Math.floor(interpolate(f, [tZ - 4, tMoon + 18], [0, PROMPT2.length], cl));
  const promptO = interpolate(f, [tTyped - 6, tTyped + 6, tHere - 2, tHere + 6], [0, 1, 1, 0], cl);
  const opts = ["RACING?", "DRAGONS?", "COOKING?"];
  const opt = opts[Math.floor(Math.max(0, f - tSo) / 22) % 3];
  const TOP = 1000;                                               // split line
  return <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    {/* ---------- top: the talking game ---------- */}
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: TOP, overflow: "hidden", background: `radial-gradient(ellipse 80% 60% at 50% 55%, ${C.purple}55, ${C.bg} 75%)` }}>
      {[...Array(40)].map((_, i) => <div key={i} style={{ position: "absolute", left: random(`ts${i}`) * 1080, top: random(`tt${i}`) * 800, width: 5, height: 5, background: "#fff", opacity: (0.3 + 0.7 * random(`to${i}`)) * (0.6 + 0.4 * Math.sin(f / 12 + i)) }} />)}
      <div style={{ position: "absolute", left: -200, top: 840, width: 1480, height: 600, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 20%, #cfc8de, #8d86a3)", border: "8px solid #000" }} />
      <div style={{ position: "absolute", left: 540 - 230, top: 845, width: 460, height: 50, borderRadius: "50%", background: "rgba(0,0,0,0.35)", transform: `scale(${1 - hop / 300})` }} />
      <div style={{ position: "absolute", left: 540 - 283, top: 360 - bob - hop, transform: `scaleY(${1 - open * 0.04}) scaleX(${1 + open * 0.03})`, transformOrigin: "50% 100%" }}>
        <GameCube f={f} open={open} look={look} spin={spin} brow={brow} />
      </div>
      {/* the sentence being typed, above the cube */}
      {promptO > 0.01 && <div style={{ position: "absolute", left: 90, width: 900, top: 205, opacity: promptO, transform: `scale(${0.9 + 0.1 * promptO})`, background: "#14122b", border: `6px solid ${C.cyan}`, borderRadius: 24, padding: "20px 28px", boxShadow: `0 0 36px ${C.cyan}77`, fontFamily: FONT.grot, fontWeight: 700, fontSize: 44, color: "#fff", whiteSpace: "nowrap", overflow: "hidden" }}>
        ✨ {PROMPT2.slice(0, typed)}<span style={{ color: C.cyan, opacity: Math.floor(f / 16) % 2 ? 0 : 1 }}>|</span></div>}
      {f >= tHere && f < tBuilder && <Stamp at={tHere + 8} text="SPAWNED ✓" color={C.green} x={540} y={270} size={72} rot={-5} />}
      {f >= tUS && f < tSo && <Stamp at={tUS} text="NOW IN THE US" color={C.gold} x={540} y={270} size={64} rot={4} />}
      {f >= tSo && <div style={{ position: "absolute", right: 70, top: 230, background: "#fff", color: "#000", border: "6px solid #000", borderRadius: 40, padding: "14px 30px", fontFamily: FONT.fred, fontWeight: 700, fontSize: 52, transform: `scale(${spring({ frame: (f - tSo) % 22, fps: FPS, config: { damping: 12, stiffness: 300 } })})` }}>{opt}</div>}
      {f >= tNext && <div style={{ position: "absolute", left: 60, top: 250, fontFamily: FONT.fred, fontWeight: 700, fontSize: 50, color: C.gold, WebkitTextStroke: "8px #000", paintOrder: "stroke fill", transform: `rotate(-6deg) translateY(${Math.sin(f / 6) * 8}px)` }}>COMMENT 👇</div>}
      <Burst at={tHere} x={540} y={600} />
    </div>
    {/* ---------- bottom: non-stop gameplay ---------- */}
    <div style={{ position: "absolute", left: 0, top: TOP + 80, width: 1080, height: 640, borderTop: `6px solid ${C.purple}` }}><Gameplay f={f} w={1080} h={640} /></div>
    {/* seam band for captions */}
    <div style={{ position: "absolute", left: 0, top: TOP - 6, width: 1080, height: 92, background: "linear-gradient(90deg, #28d7f0, #7a5cff, #ff4fb3)", opacity: 0.9 }} />
    <Captions words={W} accent={C.gold} top={TOP - 70} />
    <Chip text="GAMING" color={C.purple} />
    <div style={{ position: "absolute", left: 50, top: 122, fontFamily: FONT.grot, fontSize: 24, color: "#fff", opacity: 0.55 }}>Roblox Build · U.S. launch · TechCrunch · Dec 8, 2026</div>
    <Flash at={tHere} color={C.cyan} />
    <Vignette a={0.4} />
    <Audio src={staticFile("facts/vo_roblox2.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("facts/bed_roblox.mp3")} volume={(fr) => interpolate(fr, [0, END - 20, END], [0.28, 0.28, 0], cl)} />
    {[...Array(PROMPT2.length)].filter((_, i) => i % 2 === 0).map((_, i) => sfx(tZ - 4 + i * 2 * ((tMoon + 18 - tZ + 4) / PROMPT2.length), "key", 0.35))}
    {[...Array(12)].map((_, k) => sfx(40 + k * 52, "tick", 0.22))}
    {sfx(tHere, "build", 0.5)}{sfx(tHere + 8, "stamp", 0.4)}{sfx(tUS, "stamp", 0.4)}{sfx(tHere, "reveal", 0.35)}
  </AbsoluteFill>;
};
