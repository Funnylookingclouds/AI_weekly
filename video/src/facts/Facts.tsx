/** AI Bounce "fact shorts": 12–14 s, one fact, payoff from frame 0, counter to wait for, loops back to the start.
 * Built from channel analytics (Dec 2026): the 13 s looping short reached 111 % avg view duration vs 35–50 % for 40–50 s ones.
 * 1080×1920, 60 fps, 2D only (fast render). Voice: Kokoro am_michael. Music/SFX: scripts/make_facts_audio.py. */
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Bouncy } from "../presenter/Bouncy";
import kidneyWords from "./data/fact-kidney.words.json";
import robloxWords from "./data/fact-roblox.words.json";

const FPS = 60, OFF = 0.22;                       // trim Kokoro's leading silence so speech starts at once
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const C = { cyan: "#28d7f0", purple: "#7a5cff", pink: "#ff4fb3", gold: "#ffcf3f", red: "#ff3b5c", green: "#4ef08a", bg: "#070611", ink: "#f4f1ff" };
const tw = (words: Wd[], d: string, n = 1) => { let k = 0; for (const w of words) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d); };
export const KIDNEY_DURATION = Math.ceil(((kidneyWords as Wd[])[(kidneyWords as Wd[]).length - 1].end - OFF + 0.75) * FPS);
export const ROBLOX_DURATION = Math.ceil(((robloxWords as Wd[])[(robloxWords as Wd[]).length - 1].end - OFF + 0.9) * FPS);

// ---------------------------------------------------------------- shared pieces
const Captions: React.FC<{ words: Wd[]; accent: string }> = ({ words, accent }) => {
  const f = useCurrentFrame(); const t = f / FPS + OFF;
  // chunk into groups of ≤3 words, breaking at punctuation
  const groups: Wd[][] = []; let g: Wd[] = [];
  words.forEach((w) => { g.push(w); if (g.length === 3 || /[.!?…,]$/.test(w.display)) { groups.push(g); g = []; } }); if (g.length) groups.push(g);
  const gi = groups.findIndex((gr, i) => t >= gr[0].start - 0.05 && (i === groups.length - 1 || t < groups[i + 1][0].start - 0.05));
  if (gi < 0) return null; const gr = groups[gi]; if (t > gr[gr.length - 1].end + 0.6) return null;
  const pop = spring({ frame: f - (gr[0].start - OFF - 0.05) * FPS, fps: FPS, config: { damping: 14, stiffness: 260 } });
  return <div style={{ position: "absolute", left: 60, right: 170, top: 1215, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 22px", transform: `scale(${0.85 + 0.15 * pop})` }}>
    {gr.map((w, i) => { const on = t >= w.start - 0.03; return <span key={i} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 92, lineHeight: 1.08, color: w.keyword ? accent : "#fff", opacity: on ? 1 : 0.35, WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 8px 0 #000", textTransform: "uppercase" }}>{w.display.replace(/["…]/g, "").replace(/\.\.\.$/, "…")}</span>; })}
  </div>;
};
const Chip: React.FC<{ text: string; color: string }> = ({ text, color }) =>
  <div style={{ position: "absolute", left: 50, top: 70, display: "flex", gap: 14, alignItems: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: "#fff" }}>
    <span style={{ background: color, color: "#000", padding: "6px 14px", borderRadius: 8 }}>{text}</span><span style={{ opacity: 0.75 }}>AI BOUNCE · WK 50</span>
  </div>;
const Source: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 50, top: 1150, fontFamily: FONT.grot, fontSize: 26, color: "#fff", opacity: 0.55, letterSpacing: 1 }}>{text}</div>;
const Stamp: React.FC<{ at: number; text: string; color: string; x: number; y: number; rot?: number; size?: number }> = ({ at, text, color, x, y, rot = -8, size = 64 }) => {
  const f = useCurrentFrame() - at; if (f < 0) return null; const s = spring({ frame: f, fps: FPS, config: { damping: 9, stiffness: 300 } });
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * s})`, opacity: Math.min(1, f / 4), border: `8px solid ${color}`, color, borderRadius: 14, padding: "6px 22px", fontFamily: FONT.grot, fontWeight: 700, fontSize: size, letterSpacing: 4, whiteSpace: "nowrap", background: "rgba(7,6,17,0.75)", boxShadow: `0 0 30px ${color}66` }}>{text}</div>;
};
const Flash: React.FC<{ at: number; color?: string }> = ({ at, color = "#fff" }) => { const f = useCurrentFrame() - at; if (f < 0 || f > 14) return null; return <AbsoluteFill style={{ background: color, opacity: 0.45 * (1 - f / 14), mixBlendMode: "screen" }} />; };
const Burst: React.FC<{ at: number; x: number; y: number; colors?: string[]; n?: number }> = ({ at, x, y, colors = [C.cyan, C.pink, C.gold, C.purple], n = 40 }) => {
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

const Counter: React.FC<{ label: string; value: string; color: string; y: number; big?: number }> = ({ label, value, color, y, big = 1 }) =>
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
