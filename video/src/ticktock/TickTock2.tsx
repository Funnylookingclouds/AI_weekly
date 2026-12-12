/** TICK TOCK ep 2 – "Why did a doctor roll up paper to listen to a heart?" Laennec's paper tube (Paris 1816) → AI stethoscope (UK TRICORDER trial).
 *  First FULL-3D story episode (owner's reference: 3D stickman story shorts – one cut ≈ every 1–2 s, one-word centred captions).
 *  The whole film is one Blender render: scripts/blender/stetho.py (+ stick3d.py 3D stick-character kit, 24 fps, 16 camera shots)
 *  → video/public/ticktock2/film.mp4. Remotion adds the watch intro/outro (loop), badges, overlays, split-screen end and captions.
 *  Voice Kokoro bm_fable (temp/ticktock/ep2.md) · score scripts/make_ticktock_ep2_audio.py. */
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stamp, Burst, Flash } from "../facts/Facts";
import { Badge, Source, Counter, Tag, Watch } from "./TickTock1";
import "@fontsource/nunito/900.css";
import words from "../characters/data/ticktock-ep2.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const W = words as Wd[];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#e8c060", AMBER = "#ffb050", RED = "#c8322f", CYAN = "#3ae0ff", PAPER = "#efe3c4";
const tw = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d + n); };
export const TICKTOCK2_DURATION = Math.ceil((W[W.length - 1].end - OFF + 0.85) * FPS);
const sp = (f: number, at: number, d = 12, s = 220) => spring({ frame: f - at, fps: FPS, config: { damping: d, stiffness: s } });
const sfx = (at: number, src: string, v = 0.5) => <Sequence key={src + at} from={Math.max(0, Math.round(at))} durationInFrames={150}><Audio src={staticFile(src)} volume={v} /></Sequence>;
const S = (sec: number) => Math.round(sec * FPS);

const D = TICKTOCK2_DURATION;
const XA = S(24.4);                 // before → after (watch spin; Blender cuts to the clinic here)
const XE = S(36.9);                 // after → split-screen end
const TCLOSE = tw("tick");          // watch closes → loops to frame 0

// one-word centred captions (reference style): big italic white, thick black outline, keywords gold, pop on each word
const KEY = new Set(["paper", "heart", "paris", "eighteen", "sixteen", "laennec", "quiet", "awkward", "kids", "beam", "tube", "booms", "stethoscope", "born", "hundred", "brain", "ai", "trial", "fifteen", "seconds", "twice", "failure", "tick", "tock"]);
const OneWord: React.FC<{ f: number; y: number }> = ({ f, y }) => {
  const t = f / FPS + OFF;
  const i = W.findIndex((w, k) => t >= w.start - 0.03 && t < (W[k + 1] ? Math.min(W[k + 1].start - 0.03, w.end + 0.35) : w.end + 0.35));
  if (i < 0) return null;
  const w = W[i]; const at = (w.start - 0.03 - OFF) * FPS; const s = sp(f, at, 9, 420);
  const key = KEY.has(w.word.toLowerCase().replace(/[^a-z']/g, ""));
  const txt = (w.display || w.word).replace(/[.,?!]+$/, "").toUpperCase();
  const size = txt.length > 10 ? 104 : 128;
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", transform: `scale(${0.6 + 0.4 * s}) rotate(${(i % 2 ? 1 : -1) * 2}deg)` }}>
    <span style={{ fontFamily: "Nunito", fontWeight: 900, fontStyle: "italic", fontSize: size, letterSpacing: 1, color: key ? GOLD : "#fff", WebkitTextStroke: "14px #000", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.55)" }}>{txt}</span>
  </div>;
};

// sound you can see: concentric rings (tap ripples / heartbeat shockwave)
const Rings: React.FC<{ f: number; at: number; x: number; y: number; color: string; n?: number; big?: number }> = ({ f, at, x, y, color, n = 3, big = 420 }) => {
  const l = f - at; if (l < 0 || l > 50) return null;
  return <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{[...Array(n)].map((_, k) => { const p = Math.max(0, (l - k * 6) / 44); if (p <= 0 || p >= 1) return null;
    return <circle key={k} cx={x} cy={y} r={30 + p * big} fill="none" stroke={color} strokeWidth={16 * (1 - p)} opacity={1 - p} />; })}</svg>;
};
const Scan: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  if (f < a - 10 || f > b + 40) return null; const p = interpolate(f, [a, b], [0, 1], cl); const s = sp(f, a - 10, 11, 240);
  const secs = Math.max(0, 15 - Math.floor(p * 15)); const done = f >= b;
  return <svg width={300} height={300} viewBox="-150 -150 300 300" style={{ position: "absolute", left: 760 - 150, top: 280, transform: `scale(${s})` }}>
    <circle r={120} fill="rgba(4,20,30,0.85)" stroke="#111" strokeWidth={10} /><circle r={104} fill="none" stroke="rgba(58,224,255,0.25)" strokeWidth={16} />
    <circle r={104} fill="none" stroke={done ? "#3fd98a" : CYAN} strokeWidth={16} strokeDasharray={`${p * 653} 653`} transform="rotate(-90)" strokeLinecap="round" />
    <text y={done ? 22 : 30} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={done ? 64 : 92} fill="#fff">{done ? "DONE ✓" : secs}</text>
    {!done && <text y={78} textAnchor="middle" fontFamily={FONT.grot} fontWeight={700} fontSize={24} letterSpacing={4} fill={CYAN}>SECONDS</text>}
  </svg>;
};

export const TickTock2: React.FC = () => {
  const f = useCurrentFrame();
  const tParis = tw("paris"), tEight = tw("eighteen"), tLae = tw("laennec"), tProb = tw("problem"), tQuiet = tw("quiet"), tAwk = tw("awkward");
  const tKids = tw("kids"), tTap = tw("tapping"), tBeam = tw("beam"), tRolls = tw("rolls"), tTube = tw("tube", 1), tBooms = tw("booms"), tBorn = tw("born");
  const tTwo = tw("two"), tBrain = tw("brain"), tUK = tw("uk"), tTrial = tw("trial"), tAI = tw("ai", 1), tFif = tw("fifteen"), tTwice = tw("twice"), tFail = tw("failure");
  const tFrom = tw("from"), tAI2 = tw("ai", 2);
  const after = f >= XA; const split = f >= XE;

  // live camera on top of the Blender cuts: keyword punch + boom shake
  const punchAt = [tParis, tLae, tAwk, tBeam, tBooms, tBorn, tBrain, tFif, tTwice, tAI2];
  const punch = punchAt.reduce((s, k) => s + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 0.04 : 0), 0);
  const shake = f >= tBooms && f < tBooms + 24 ? (1 - (f - tBooms) / 24) * 14 : 0;
  const zin = f >= XA && f < XA + 22 ? 1.28 - 0.28 * Easing.out(Easing.cubic)((f - XA) / 22) : 1;
  const camScale = (1 + punch) * zin;
  const blur = (zin - 1) * 14;

  // the watch: opens at frame 0 (from the loop), spins on the time jump, closes on "tick tock"
  const openT = interpolate(f, [0, 26], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const jumpT = interpolate(f, [XA - 40, XA], [0, 1], cl);
  const closeT = interpolate(f, [TCLOSE - 10, TCLOSE + 24], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  let watch: React.ReactNode = null;
  if (f < 28) watch = <Watch f={f} spin={0} lid={0} scale={0.9 + openT * 5} opacity={1 - openT} />;
  else if (f >= XA - 40 && f < XA + 4) watch = <Watch f={f} spin={-jumpT * jumpT * 3600} lid={0} scale={0.25 + jumpT * jumpT * 6} opacity={Math.min(1, (f - (XA - 40)) / 8) * (1 - Math.max(0, jumpT - 0.8) * 5)} />;
  else if (f >= TCLOSE - 10) watch = <Watch f={0} spin={-(1 - closeT) * 720} lid={0} scale={0.9 + (1 - closeT) * 4} opacity={closeT} />;

  // ---------------------------------------------------------------- overlays
  let hud: React.ReactNode = null;
  if (!after) {
    const yr = Math.round(interpolate(f, [tParis - 6, tEight + 50], [2026, 1816], { ...cl, easing: Easing.out(Easing.cubic) }));
    hud = <>
      {f >= tParis - 6 && <Source text="René Laennec · Necker Hospital, Paris · De l'auscultation médiate (1819)" />}
      <Counter f={f} at={tParis - 6} until={tLae - 4} label="TICKING BACK TO" value={`PARIS ${yr}`} color={AMBER} x={540} y={250} size={80} />
      <Tag f={f} at={tLae - 4} until={tQuiet - 6} text="DR RENÉ LAENNEC · AGE 35" color={PAPER} x={540} y={300} rot={-2} size={34} />
      <Tag f={f} at={tProb} until={tQuiet - 6} text="PROBLEM ⚠" color={AMBER} x={540} y={400} rot={4} size={40} />
      {f >= tQuiet && f < tAwk + 50 && <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", transform: `scale(${sp(f, tQuiet, 11, 240)})` }}>
        <span style={{ fontFamily: "Alfa Slab One", fontSize: 72, color: PAPER, WebkitTextStroke: "3px #111", opacity: 0.35 + 0.15 * Math.sin(f / 5) }}>· · · thump? · · ·</span></div>}
      {f >= tAwk && f < tKids - 4 && <Stamp at={tAwk} text="AWKWARD 😳" color={RED} x={540} y={420} rot={-7} size={72} />}
      {f >= tKids - 6 && f < tRolls - 6 && <>
        {[...Array(13)].map((_, k) => { const at = S(13.4 + k * 0.32 + 0.12); return <React.Fragment key={k}>
          {f >= at && f < at + 22 && <div style={{ position: "absolute", left: 120 + (k % 3) * 90, top: 360 + (k % 2) * 70, transform: `rotate(${k % 2 ? 8 : -8}deg) scale(${sp(f, at, 8, 400)})`, fontFamily: "Alfa Slab One", fontSize: 54, color: PAPER, WebkitTextStroke: "3px #111", opacity: 1 - (f - at) / 22 }}>{k % 2 ? "TAP" : "SCRATCH"}</div>}</React.Fragment>; })}
        <Tag f={f} at={tBeam - 4} text="SOUND TRAVELS THROUGH WOOD" color={PAPER} x={540} y={300} rot={-2} size={36} />
      </>}
      {f >= tBooms - 2 && f < tBorn - 4 && <>
        <Rings f={f} at={tBooms} x={540} y={900} color={RED} n={4} big={620} /><Rings f={f} at={tBooms + S(0.85)} x={540} y={900} color={RED} n={3} big={420} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", transform: `scale(${sp(f, tBooms - 2, 7, 420)}) rotate(-5deg)` }}>
          <span style={{ fontFamily: "Alfa Slab One", fontSize: 170, color: RED, WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,0.5)" }}>BA-DUM!</span></div></>}
      {f >= tBorn - 4 && <Stamp at={tBorn - 4} text="1816 · STETHOSCOPE BORN" color={GOLD} x={540} y={360} rot={-5} size={52} />}
    </>;
  } else if (!split) {
    hud = <>
      <Source text="TRICORDER trial · 205 NHS GP practices · Imperial College London / Eko · The Lancet (2026) · overall detection unchanged – many clinics barely used it" />
      <Counter f={f} at={tTwo - 6} until={tUK - 4} label="200 YEARS LATER" value="+ AI BRAIN" color={CYAN} x={540} y={250} size={80} />
      <Tag f={f} at={tTrial - 4} until={tFif - 8} text="IN A TRIAL · 205 UK CLINICS" color={CYAN} x={540} y={300} rot={-2} size={36} />
      <Scan f={f} a={S(29.4)} b={S(32.4)} />
      {f >= tFif - 4 && f < tTwice - 6 && <Tag f={f} at={tFif - 4} text="ECG + HEART SOUNDS" color={PAPER} x={300} y={420} rot={-4} size={30} />}
      {f >= tTwice - 6 && <div style={{ position: "absolute", left: 60, right: 60, top: 260, textAlign: "center", transform: `scale(${sp(f, tTwice - 6, 10, 260)})` }}>
        <div style={{ fontFamily: "Alfa Slab One", fontSize: 200, lineHeight: 1, color: CYAN, WebkitTextStroke: "6px #111", paintOrder: "stroke fill", textShadow: `0 0 40px ${CYAN}` }}>×2</div>
        <div style={{ display: "inline-block", marginTop: 6, background: "rgba(4,20,30,0.85)", border: `5px solid ${CYAN}`, borderRadius: 14, padding: "6px 18px", fontFamily: FONT.grot, fontWeight: 800, fontSize: 32, letterSpacing: 2, color: "#fff" }}>HEART-FAILURE DIAGNOSES</div>
        {f >= tFail && <div style={{ marginTop: 12, fontFamily: FONT.grot, fontWeight: 700, fontSize: 24, color: "#fff", opacity: 0.85, textShadow: "0 2px 4px #000" }}>PATIENTS IT CHECKED · overall trial result: mixed</div>}
      </div>}
    </>;
  }

  return <AbsoluteFill style={{ background: "#0a0a14", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 1.9) * shake}px, ${Math.cos(f * 2.3) * shake}px) scale(${camScale})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      {!split && <OffthreadVideo src={staticFile("ticktock2/film.mp4")} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />}
      {split && <Sequence from={XE} durationInFrames={D - XE} layout="none">
        <AbsoluteFill style={{ clipPath: "polygon(0 0, 100% 0, 100% 42%, 0 58%)" }}><OffthreadVideo src={staticFile("ticktock2/film.mp4")} muted startFrom={S(3.6)} playbackRate={0.35} style={{ width: 1080, height: 1920, objectFit: "cover" }} /></AbsoluteFill>
        <AbsoluteFill style={{ clipPath: "polygon(0 58%, 100% 42%, 100% 100%, 0 100%)" }}><OffthreadVideo src={staticFile("ticktock2/film.mp4")} muted startFrom={S(29.6)} playbackRate={0.35} style={{ width: 1080, height: 1920, objectFit: "cover" }} /></AbsoluteFill>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><path d="M0 1114 L1080 806" stroke="#111" strokeWidth={22} /><path d="M0 1114 L1080 806" stroke={GOLD} strokeWidth={8} /></svg>
        <Tag f={f} at={tFrom - 6} text="1816 · PAPER TUBE" color={AMBER} x={300} y={260} rot={-4} size={40} />
        <Tag f={f} at={tAI2 - 6} text="TODAY · 15-SECOND AI SCAN" color={CYAN} x={640} y={1320} rot={3} size={36} />
      </Sequence>}
      {!after && <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 40%, rgba(255,190,110,0.16), transparent 70%)", mixBlendMode: "screen" }} />}
    </AbsoluteFill>
    {hud}
    <Badge after={after} end={split} />
    <OneWord f={f} y={1180} />
    <Flash at={XA - 2} color="#fff" /><Burst at={XA} x={540} y={900} colors={[GOLD, "#fff", CYAN]} n={30} />
    <Flash at={tBooms} color="#ff9a8a" /><Flash at={XE - 2} color="#fff" />
    {watch}
    <Vignette a={0.38} />

    <Audio src={staticFile("ticktock2/vo_tt2.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("ticktock2/score_tt2.mp3")} volume={(fr) => { const t = fr / FPS + OFF; const talking = W.some((w) => t >= w.start - 0.05 && t <= w.end + 0.15); return (talking ? 0.34 : 0.6) * interpolate(fr, [D - 20, D], [1, 0.6], cl); }} />
    {sfx(XA - 12, "sheriff3/swap.mp3", 0.4)}{sfx(XA - 4, "sheriff3/zoom.mp3", 0.3)}
    {sfx(tParis, "sheriff/whoosh.mp3", 0.35)}{sfx(tAwk, "sheriff3/stamp.mp3", 0.4)}{sfx(tBorn - 4, "sheriff3/stamp.mp3", 0.35)}
    {sfx(tTrial, "sheriff3/blip.mp3", 0.3)}{sfx(tTwice, "sheriff3/sparkle.mp3", 0.35)}{sfx(XE, "sheriff/whoosh.mp3", 0.3)}
  </AbsoluteFill>;
};
