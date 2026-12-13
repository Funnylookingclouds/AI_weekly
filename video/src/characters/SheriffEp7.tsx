/** Sheriff Byte ep 7 (sheriff_7) – "This rolled-up paper changed medicine, partner."  Laennec's paper tube (Paris 1816) → AI stethoscope (UK TRICORDER trial).
 *  v2 style after the owner's notes (2026-12-13): fast, dynamic 3D camera, colourful lit sets, expressive diverse cast, hard metallic score, retention tools.
 *  The whole film is one Blender render: scripts/blender/stetho_v2.py (cast3d.py cast, sets_stetho_v2.py sets, per-frame camera path, 24 fps)
 *  → video/public/sheriff7/film.mp4. Remotion adds: heartbeat ECG monitor + BPM (the "something to watch" that flatlines in the silence hole and
 *  spikes on BA-DUM), year counter, sheriff stamps (VERIFIED ✓ / IN A TRIAL), 15-second scan dial, ×2 card with the caveat, one-word captions.
 *  Loop: the film's last 0.45 s whip back into frame 0.  Voice Kokoro am_fenrir (temp/sheriff/ep7.md) · score scripts/make_sheriff_ep7_audio.py. */
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, interpolate, spring } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stamp, Flash } from "../facts/Facts";
import { Source, Counter, Tag } from "../ticktock/TickTock1";
import "@fontsource/nunito/900.css";
import words from "./data/sheriff-ep7.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const W = words as Wd[];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#ffcf4a", AMBER = "#ffb050", RED = "#ff3a4a", CYAN = "#3ae0ff", PAPER = "#f4ecd4", GREEN = "#3fd98a";
const tw = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase().replace(/[^a-z-]/g, "") === d && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d + n); };
const S = (sec: number) => Math.round(sec * FPS);
export const SHERIFF7_DURATION = S(28.6);
const D = SHERIFF7_DURATION;
const sp = (f: number, at: number, d = 12, s = 220) => spring({ frame: f - at, fps: FPS, config: { damping: d, stiffness: s } });
// Blender shot boundaries (stetho_v2.py)
const TE = S(13.0), BOOM = S(13.78), TG = S(16.3), TL = S(28.15);

const KEY = new Set(["paper", "medicine", "paris", "eighteen", "sixteen", "laennec", "heart", "awkward", "kids", "secret", "beam", "tube", "ba-dum", "stethoscope", "born", "hundred", "ai", "brain", "fifteen", "seconds", "failure", "trial", "twice", "diagnosed", "facts", "first", "partner"]);
const OneWord: React.FC<{ f: number; y: number }> = ({ f, y }) => {
  const t = f / FPS + OFF;
  const i = W.findIndex((w, k) => t >= w.start - 0.03 && t < (W[k + 1] ? Math.min(W[k + 1].start - 0.03, w.end + 0.35) : w.end + 0.35));
  if (i < 0) return null;
  const w = W[i]; const s = sp(f, (w.start - 0.03 - OFF) * FPS, 9, 420);
  const key = KEY.has(w.word.toLowerCase().replace(/[^a-z-]/g, ""));
  const txt = (w.display || w.word).replace(/[.,?!…]+$/, "").toUpperCase();
  const size = txt.length > 9 ? 108 : 136;
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", transform: `scale(${0.6 + 0.4 * s}) rotate(${(i % 2 ? 1 : -1) * 2.5}deg)` }}>
    <span style={{ fontFamily: "Nunito", fontWeight: 900, fontStyle: "italic", fontSize: size, color: key ? GOLD : "#fff", WebkitTextStroke: "15px #000", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.55)" }}>{txt}</span>
  </div>;
};

// heartbeat monitor: ECG trace + BPM. Amber (1816) → cyan (AI). Flatlines in the silence hole, huge spike on BA-DUM.
const beatsAt = (sec: number) => { // seconds of every heartbeat the film shows/hears
  const b: number[] = [0.35, 0.59];
  for (let t = 1.2; t < 12.9; t += 0.78) b.push(t);
  b.push(13.78, 14.02); for (let t = 14.8; t < 28.4; t += 0.82) b.push(t);
  return b.filter((x) => x <= sec);
};
const ecg = (x: number) => (x < 0 || x > 0.3 ? 0 : x < 0.04 ? -0.12 * Math.sin((x / 0.04) * Math.PI) : x < 0.1 ? Math.sin(((x - 0.04) / 0.06) * Math.PI) * (x < 0.07 ? 1 : -0.35) : 0.18 * Math.sin(((x - 0.1) / 0.2) * Math.PI));
const Monitor: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS; const ai = f >= TG; const col = ai ? CYAN : AMBER;
  const flat = t >= 13.0 && t < 13.78; const big = (k: number) => (k >= 13.7 && k < 14.1 ? 1.9 : 1);
  const B = beatsAt(t + 0.01); const last = B[B.length - 1] ?? 0; const kick = Math.max(0, 1 - (t - last) / 0.25);
  const span = 2.2, w = 420, h = 96; const pts: string[] = [];
  for (let k = 0; k <= 120; k++) {
    const tt = t - span + (k / 120) * span; let v = 0;
    for (const b of B) if (tt >= b && tt < b + 0.3) v += ecg(tt - b) * big(b);
    pts.push(`${(k / 120) * w},${h / 2 - v * h * 0.42}`);
  }
  const bpm = flat ? 0 : Math.round((ai ? 73 : 77) + 6 * Math.sin(t * 0.7) + (t >= 13.78 && t < 15 ? 40 : 0));
  return <div style={{ position: "absolute", right: 36, top: 210, width: w + 160, height: h + 24, background: "rgba(5,8,14,0.82)", border: `5px solid ${col}`, borderRadius: 18, boxShadow: `0 0 ${20 + 30 * kick}px ${col}88`, display: "flex", alignItems: "center", padding: "0 12px", gap: 10 }}>
    <svg width={w} height={h} style={{ overflow: "visible" }}><polyline points={pts.join(" ")} fill="none" stroke={flat ? "#ff5a5a" : col} strokeWidth={6} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${col})` }} /></svg>
    <div style={{ textAlign: "center", width: 120 }}>
      <div style={{ fontFamily: "Alfa Slab One", fontSize: 50, lineHeight: 1, color: flat ? "#ff5a5a" : "#fff", transform: `scale(${1 + 0.18 * kick})` }}>{flat ? "– –" : bpm}</div>
      <div style={{ fontFamily: FONT.grot, fontWeight: 800, fontSize: 20, letterSpacing: 3, color: col }}>♥ BPM</div>
    </div>
  </div>;
};
const Rings: React.FC<{ f: number; at: number; x: number; y: number; color: string; n?: number; big?: number }> = ({ f, at, x, y, color, n = 3, big = 420 }) => {
  const l = f - at; if (l < 0 || l > 50) return null;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{[...Array(n)].map((_, k) => { const p = Math.max(0, (l - k * 6) / 44); if (p <= 0 || p >= 1) return null;
    return <circle key={k} cx={x} cy={y} r={30 + p * big} fill="none" stroke={color} strokeWidth={16 * (1 - p)} opacity={1 - p} />; })}</svg>;
};
const Scan: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  if (f < a - 10 || f > b + 50) return null; const p = interpolate(f, [a, b], [0, 1], cl); const s = sp(f, a - 10, 11, 240) * interpolate(f, [b + 40, b + 50], [1, 0], cl);
  const secs = Math.max(0, 15 - Math.floor(p * 15)); const done = f >= b;
  return <svg width={300} height={300} viewBox="-150 -150 300 300" style={{ position: "absolute", left: 60, top: 330, transform: `scale(${s})` }}>
    <circle r={120} fill="rgba(4,20,30,0.85)" stroke="#111" strokeWidth={10} /><circle r={104} fill="none" stroke="rgba(58,224,255,0.25)" strokeWidth={16} />
    <circle r={104} fill="none" stroke={done ? GREEN : CYAN} strokeWidth={16} strokeDasharray={`${p * 653} 653`} transform="rotate(-90)" strokeLinecap="round" />
    <text y={done ? 22 : 30} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={done ? 60 : 92} fill="#fff">{done ? "FLAG ⚑" : secs}</text>
    {!done && <text y={78} textAnchor="middle" fontFamily={FONT.grot} fontWeight={700} fontSize={24} letterSpacing={4} fill={CYAN}>SECONDS</text>}
  </svg>;
};
const Chip: React.FC<{ ai: boolean }> = ({ ai }) =>
  <div style={{ position: "absolute", left: 40, top: 66, display: "flex", gap: 10, alignItems: "center", fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, letterSpacing: 3 }}>
    <span style={{ background: GOLD, color: "#111", padding: "4px 12px", borderRadius: 6, border: "3px solid #111" }}>★ SHERIFF BYTE</span>
    <span style={{ background: ai ? CYAN : AMBER, color: "#111", padding: "4px 12px", borderRadius: 6, border: "3px solid #111" }}>{ai ? "CASE: THE AI EAR" : "CASE: THE PAPER TUBE"}</span>
  </div>;

export const SheriffEp7: React.FC<{ bg?: React.ReactNode }> = ({ bg }) => {
  const f = useCurrentFrame(); const ai = f >= TG && f < TL;
  const tParis = tw("paris"), tEight = tw("eighteen"), tLae = tw("laennec"), tHeart = tw("heart"), tAwk = tw("awkward"), tKids = tw("kids"), tBeam = tw("beam");
  const tRolls = tw("rolls"), tBorn = tw("born"), tTwo = tw("two"), tBrain = tw("brain"), tFif = tw("fifteen"), tFail = tw("failure"), tUK = tw("uk"), tTwice = tw("twice");
  const tDiag = tw("diagnosed"), tPaper2 = tw("paper", 3), tAI2 = tw("ai", 2), tFacts = tw("facts");

  // live camera on top of the Blender camera: keyword punch + BA-DUM shake
  const punchAt = [tParis, tLae, tBeam, tBorn, tBrain, tFif, tTwice, tAI2, tFacts];
  const punch = punchAt.reduce((s, k) => s + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 0.035 : 0), 0);
  const shake = f >= BOOM && f < BOOM + 26 ? (1 - (f - BOOM) / 26) * 16 : 0;
  const hole = interpolate(f, [TE + 6, BOOM - 4, BOOM], [0, 0.55, 0], cl); // the room darkens in the silence

  let hud: React.ReactNode = null;
  if (f < TG) {
    const yr = Math.round(interpolate(f, [tParis - 6, tEight + 50], [2026, 1816], cl));
    hud = <>
      {f < S(2.3) && <Tag f={f} at={8} until={S(2.3)} text="1816 · THIS CHANGED MEDICINE" color={PAPER} x={540} y={420} rot={-3} size={38} />}
      <Counter f={f} at={tParis - 6} until={tLae - 4} label="RIDING BACK TO" value={`PARIS ${yr}`} color={AMBER} x={540} y={330} size={80} />
      <Tag f={f} at={tLae - 4} until={tAwk - 10} text="DR RENÉ LAENNEC" color={PAPER} x={540} y={400} rot={-2} size={40} />
      <Tag f={f} at={tHeart} until={tAwk - 10} text="CAN'T HEAR THE HEART ⚠" color={AMBER} x={540} y={490} rot={3} size={34} />
      {f >= tAwk && f < tKids - 6 && <Stamp at={tAwk} text="AWKWARD 😳" color={RED} x={540} y={470} rot={-7} size={72} />}
      {f >= tKids - 6 && f < tRolls - 6 && <>
        {[...Array(10)].map((_, k) => { const at = S(8.6 + k * 0.24 + 0.04); return f >= at && f < at + 20 ? <div key={k} style={{ position: "absolute", left: 110 + (k % 3) * 100, top: 430 + (k % 2) * 80, transform: `rotate(${k % 2 ? 8 : -8}deg) scale(${sp(f, at, 8, 400)})`, fontFamily: "Alfa Slab One", fontSize: 58, color: GOLD, WebkitTextStroke: "3px #111", opacity: 1 - (f - at) / 20 }}>TAP</div> : null; })}
        <Tag f={f} at={tBeam - 4} text="SOUND TRAVELS THROUGH WOOD" color={PAPER} x={540} y={400} rot={-2} size={36} />
      </>}
      {f >= BOOM - 2 && f < tBorn - 8 && <>
        <Rings f={f} at={BOOM} x={540} y={900} color={RED} n={4} big={640} /><Rings f={f} at={BOOM + S(0.24)} x={540} y={900} color={RED} n={3} big={440} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", transform: `scale(${sp(f, BOOM - 2, 7, 420)}) rotate(-5deg)` }}>
          <span style={{ fontFamily: "Alfa Slab One", fontSize: 180, color: RED, WebkitTextStroke: "7px #111", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,0.5)" }}>BA-DUM!</span></div></>}
      {f >= tBorn - 8 && <Stamp at={tBorn - 8} text="1816 · VERIFIED ✓" color={GREEN} x={540} y={450} rot={-6} size={60} />}
      {f >= S(13.0) && f < BOOM && <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 84, color: "#fff", WebkitTextStroke: "4px #111", paintOrder: "stroke fill", opacity: 0.75 + 0.25 * Math.sin(f / 4) }}>· · · LISTEN · · ·</div>}
    </>;
  } else if (f < TL) {
    hud = <>
      <Counter f={f} at={tTwo - 6} until={tFif - 10} label="200 YEARS LATER" value="+ AI BRAIN" color={CYAN} x={540} y={330} size={84} />
      <Scan f={f} a={tFif - 6} b={tFail + S(0.45)} />
      {f >= tFif - 4 && f < tUK - 4 && <Tag f={f} at={tFif - 4} text="ECG + HEART SOUNDS" color={PAPER} x={700} y={470} rot={-4} size={30} />}
      {f >= tUK - 4 && f < tTwice - 6 && <Stamp at={tUK - 4} text="IN A TRIAL" color={AMBER} x={540} y={420} rot={-6} size={70} />}
      {f >= tTwice - 6 && f < tPaper2 - 8 && <div style={{ position: "absolute", left: 60, right: 60, top: 330, textAlign: "center", transform: `scale(${sp(f, tTwice - 6, 10, 260)})` }}>
        <div style={{ fontFamily: "Alfa Slab One", fontSize: 210, lineHeight: 1, color: CYAN, WebkitTextStroke: "7px #111", paintOrder: "stroke fill", textShadow: `0 0 40px ${CYAN}` }}>×2</div>
        <div style={{ display: "inline-block", marginTop: 6, background: "rgba(4,20,30,0.85)", border: `5px solid ${CYAN}`, borderRadius: 14, padding: "6px 18px", fontFamily: FONT.grot, fontWeight: 800, fontSize: 32, letterSpacing: 2, color: "#fff" }}>HEART-FAILURE DIAGNOSES</div>
        {f >= tDiag - 10 && <div style={{ marginTop: 12, fontFamily: FONT.grot, fontWeight: 700, fontSize: 25, color: "#fff", textShadow: "0 2px 4px #000" }}>PATIENTS IT CHECKED · overall trial result: mixed</div>}
      </div>}
      <Tag f={f} at={tPaper2 - 4} text="1816 · PAPER TUBE" color={AMBER} x={330} y={420} rot={-4} size={40} />
      <Tag f={f} at={tAI2 - 4} text="TODAY · AI SCOPE" color={CYAN} x={720} y={500} rot={3} size={40} />
      {f >= tFacts - 4 && <Stamp at={tFacts - 4} text="FACTS FIRST ★" color={GOLD} x={540} y={640} rot={-5} size={64} />}
    </>;
  }

  return <AbsoluteFill style={{ background: "#0a0a14", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 1.9) * shake}px, ${Math.cos(f * 2.3) * shake}px) scale(${1 + punch})` }}>
      {bg ?? <OffthreadVideo src={staticFile("sheriff7/film.mp4")} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 45%, transparent 30%, rgba(0,0,0,0.95))", opacity: hole }} />
    </AbsoluteFill>
    {hud}
    <Monitor f={f} />
    <Chip ai={ai} />
    {f >= S(0.1) && <Source text={ai ? "TRICORDER trial · 205 NHS GP practices · Imperial College London / Eko · overall detection unchanged – many clinics barely used it" : "René Laennec · Necker Hospital, Paris · invented 1816, published 1819"} />}
    <OneWord f={f} y={1240} />
    <Flash at={BOOM} color="#ff9a8a" /><Flash at={TG - 4} color="#fff" /><Flash at={tTwice} color="#bff4ff" />
    <Vignette a={0.32} />

    <Audio src={staticFile("sheriff7/vo_ep7.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("sheriff7/music_ep7.mp3")} volume={(fr) => { const t = fr / FPS + OFF; const talking = W.some((w) => t >= w.start - 0.05 && t <= w.end + 0.15); return talking ? 0.32 : 0.6; }} />
    <Audio src={staticFile("sheriff7/fx_ep7.mp3")} volume={0.75} />
  </AbsoluteFill>;
};
