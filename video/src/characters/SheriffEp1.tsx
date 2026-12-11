/** Sheriff Byte ep 1 – "WANTED: One Unverified Math Proof". Fact-short formula (≤15 s, payoff from frame 0, counter, loop).
 * 2D stickman in Bounce Gulch. Voice: Kokoro am_fenrir (temp/sheriff/ep1.md). Music/SFX: scripts/make_sheriff_audio.py. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stick2D, WesternBG, Pose2D, Mood2D } from "./Concepts";
import { Captions, Stamp, Burst, Flash, Sphere } from "../facts/Facts";
import words from "./data/sheriff-ep1.words.json";

const FPS = 60, OFF = 0.22;
type Wd = { word: string; display: string; start: number; end: number; keyword: boolean };
const W = words as Wd[];
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#f2c14e", RED = "#c8322f", INK = "#2b2622";
const tw = (d: string, n = 1) => { let k = 0; for (const w of W) if (w.word.toLowerCase() === d.toLowerCase() && ++k === n) return (w.start - OFF) * FPS; throw new Error("word " + d); };
export const SHERIFF1_DURATION = Math.ceil((W[W.length - 1].end - OFF + 0.8) * FPS);
const mouthAt = (f: number) => { const t = f / FPS + OFF; const w = W.find((x) => t >= x.start && t <= x.end + 0.02); return w ? 0.3 + 0.7 * Math.abs(Math.sin((t - w.start) * 16)) : 0; };
const sfx = (at: number, name: string, v = 0.5) => <Sequence key={name + at} from={Math.max(0, Math.round(at))} durationInFrames={120}><Audio src={staticFile(`sheriff/${name}.mp3`)} volume={v} /></Sequence>;

// ---------------------------------------------------------------- poses
const HOLD: Pose2D = { armL: [-120, -30], armR: [25, 30], legL: [-14, 0], legR: [14, 0], lean: 0 };
const POINT: Pose2D = { armL: [-25, 70], armR: [115, -25], legL: [-16, 0], legR: [16, 0], lean: 2 };
const INSPECT: Pose2D = { armL: [-30, 60], armR: [72, -15], legL: [-24, 8], legR: [20, 0], lean: 10 };
const TIP: Pose2D = { armL: [-170, 35], armR: [30, 30], legL: [-14, 0], legR: [14, 0], lean: -3 };
const lerpPose = (a: Pose2D, b: Pose2D, t: number): Pose2D => {
  const L = (x: [number, number], y: [number, number]) => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t] as [number, number];
  return { armL: L(a.armL, b.armL), armR: L(a.armR, b.armR), legL: L(a.legL, b.legL), legR: L(a.legR, b.legR), lean: (a.lean ?? 0) + ((b.lean ?? 0) - (a.lean ?? 0)) * t };
};
const track = <T,>(f: number, keys: [number, T][], mix: (a: T, b: T, t: number) => T, dur = 10): T => {
  let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [k, v] = keys[i]; if (f < k) break; const t = Easing.out(Easing.back(1.6))(Math.min(1, (f - k) / dur)); cur = mix(cur, v, t); }
  return cur;
};

// ---------------------------------------------------------------- props
const PageCart: React.FC<{ f: number; pages: number }> = ({ f, pages }) => {
  const n = Math.round(pages / 6);
  return <svg width={360} height={360} viewBox="-180 -330 360 360" style={{ position: "absolute", left: -180, top: -330, overflow: "visible" }}>
    {[...Array(n)].map((_, i) => <rect key={i} x={-120 + (random(`p${i}`) - 0.5) * 12} y={-92 - i * 7.5} width={240} height={8} fill={i % 2 ? "#fffaf0" : "#efe6d2"} stroke="#111" strokeWidth={2.5} />)}
    <rect x={-150} y={-90} width={300} height={56} fill="#8a5a2b" stroke="#111" strokeWidth={8} />
    <path d="M150 -70 L210 -110" stroke="#111" strokeWidth={10} strokeLinecap="round" />
    {[-95, 95].map((x) => <g key={x} transform={`translate(${x} -20) rotate(${f * 6})`}><circle r={34} fill="#6b3f1f" stroke="#111" strokeWidth={8} /><path d="M-34 0 L34 0 M0 -34 L0 34 M-24 -24 L24 24 M-24 24 L24 -24" stroke="#111" strokeWidth={5} /></g>)}
  </svg>;
};
const Tumbleweed: React.FC<{ x: number; y: number; r: number; rot: number }> = ({ x, y, r, rot }) =>
  <svg width={r * 2.4} height={r * 2.4} viewBox={`${-r * 1.2} ${-r * 1.2} ${r * 2.4} ${r * 2.4}`} style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2 }}>
    <g transform={`rotate(${rot})`}><circle r={r} fill="none" stroke="#8a5a2b" strokeWidth={8} />
      {[...Array(7)].map((_, i) => <path key={i} d={`M${-r} ${(i - 3) * r / 4} Q0 ${(3 - i) * r / 2} ${r} ${(i - 3) * r / 5}`} stroke="#8a5a2b" strokeWidth={5} fill="none" />)}</g>
  </svg>;
const Glint: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame() - at; if (f < 0 || f > 30) return null; const k = Math.sin((f / 30) * Math.PI);
  return <svg width={200} height={200} style={{ position: "absolute", left: x - 100, top: y - 100 }}><g transform={`translate(100 100) rotate(${f * 3}) scale(${k})`}>
    <path d="M0 -90 L10 -10 L90 0 L10 10 L0 90 L-10 10 L-90 0 L-10 -10 Z" fill="#fff" /><circle r={18} fill="#fff" opacity={0.8} /></g></svg>;
};

// ---------------------------------------------------------------- the poster
const PX = 560, PY = 360, PWd = 470, PHt = 600;
const Poster: React.FC<{ f: number }> = ({ f }) => {
  const tIn = tw("openai"), tClaim = tw("claims"), tInf = tw("infinite"), tFake = tw("fake"), t4 = tw("four"), tRew = tw("reward"), tBrave = tw("brave");
  const s = spring({ frame: f - tIn, fps: FPS, config: { damping: 11, stiffness: 240 } });
  if (f < tIn) return null;
  const end = SHERIFF1_DURATION - 34;                                    // blown away by the wind → loop starts clean
  const blow = interpolate(f, [end, end + 30], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const warp = interpolate(f, [tFake, tFake + 30], [0, 1.2], cl);
  const reward = "1 BRAVE MATHEMATICIAN"; const typed = Math.floor(interpolate(f, [tRew + 18, tBrave + 30], [0, reward.length], cl));
  const txt = reward.slice(0, typed); const [l1, l2] = [txt.slice(0, 7), txt.slice(8)];
  return <div style={{ position: "absolute", left: PX, top: PY, width: PWd, height: PHt, transformOrigin: "50% 0%",
    transform: `translate(${blow * 900}px, ${-blow * 300}px) rotate(${-2 + blow * 70 + Math.sin(f / 23) * 0.8}deg) scale(${1.7 - 0.7 * s})`, opacity: Math.min(1, (f - tIn) / 4) }}>
    <div style={{ position: "absolute", inset: 0, background: "#f3ead6", border: "8px solid #111", boxShadow: "0 18px 0 rgba(0,0,0,0.35)", clipPath: "polygon(0 1%, 4% 0, 30% 1.5%, 60% 0, 96% 1%, 100% 3%, 99% 40%, 100% 97%, 94% 100%, 55% 98.5%, 20% 100%, 1% 98%, 0 60%)" }} />
    <div style={{ position: "absolute", left: PWd / 2 - 12, top: -10, width: 24, height: 24, borderRadius: 12, background: "#555", border: "4px solid #111" }} />
    <div style={{ position: "absolute", top: 22, width: "100%", textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 96, color: INK, letterSpacing: 4 }}>WANTED</div>
    <div style={{ position: "absolute", left: 70, top: 140, width: 330, height: 220, background: "#1d1430", border: "6px solid #111", overflow: "hidden" }}>
      {f >= t4 && <><Sphere f={f} r={70} x={165 - 7} y={110} warp={warp} color="#ff4fb3" o={0.7} /><Sphere f={f} r={70} x={165 + 7} y={110} warp={warp} color="#28d7f0" o={0.7} /></>}
      <Sphere f={f} r={70} x={165} y={110} warp={warp} color="#b9a6ff" />
      {f >= tInf && f < tInf + 40 && random(`g${Math.floor(f / 3)}`) < 0.5 && <div style={{ position: "absolute", left: 0, right: 0, top: random(`gy${f}`) * 200, height: 18, background: "#ff4fb388" }} />}
    </div>
    <div style={{ position: "absolute", top: 378, width: "100%", textAlign: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 30, lineHeight: 1.15, color: RED }}>AI "BROKE" A FAMOUS<br />MATH PROBLEM</div>
    <div style={{ position: "absolute", top: 466, width: "100%", textAlign: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: INK }}>REWARD:</div>
    <div style={{ position: "absolute", top: 494, width: "100%", textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 34, lineHeight: 1.05, color: INK }}>
      {typed === 0 ? <span style={{ opacity: 0.4 }}>_ _ _ _ _ _</span> : <>{l1}<br />{l2}</>}</div>
    <Stamp at={tClaim} text="CLAIM" color={RED} x={380} y={130} rot={12} size={46} />
    <Stamp at={t4} text="4D" color="#7a5cff" x={60} y={330} rot={-14} size={52} />
  </div>;
};

const Counter: React.FC<{ label: string; value: string; color: string; o: number }> = ({ label, value, color, o }) =>
  <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", opacity: o }}>
    <div style={{ display: "inline-block", background: "rgba(20,10,20,0.78)", border: `6px solid ${color}`, borderRadius: 22, padding: "8px 40px 14px" }}>
      <div style={{ fontFamily: FONT.grot, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: "#fff" }}>{label}</div>
      <div style={{ fontFamily: "Alfa Slab One", fontSize: 108, lineHeight: 1, color, textShadow: "0 8px 0 #000" }}>{value}</div>
    </div>
  </div>;

// ---------------------------------------------------------------- episode
export const SheriffEp1: React.FC = () => {
  const f = useCurrentFrame(); const D = SHERIFF1_DURATION;
  const tPartner = tw("partner"), tIn = tw("openai"), tInf = tw("infinite"), tSph = tw("spheres"), tProof = tw("proof"), tOne = tw("one"), tPages = tw("pages"),
    tVer = tw("verified"), tNot = tw("not"), tRew = tw("reward"), tMath = tw("mathematician"), tEnd = D - 34;
  // camera: [frame, scale, cx, cy]
  const CAM: [number, [number, number, number]][] = [[0, [1.55, 360, 770]], [tIn - 6, [1.0, 540, 960]], [tProof - 4, [1.1, 600, 940]], [tVer - 4, [1.32, 560, 990]],
    [tRew - 4, [1.0, 540, 960]], [tEnd, [1.55, 360, 770]]];
  const [sc, cx, cy] = track(f, CAM, (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as [number, number, number], 14);
  const shake = f >= tNot && f < tNot + 12 ? Math.sin(f * 3) * 10 * (1 - (f - tNot) / 12) : 0;
  const pose = track<Pose2D>(f, [[0, HOLD], [tIn - 4, POINT], [tVer - 6, INSPECT], [tRew, HOLD], [tRew + 26, TIP], [tEnd + 4, HOLD]], lerpPose, 12);
  const mood: Mood2D = f < tIn ? "determined" : f < tInf ? "smug" : f < tInf + 70 ? "shock" : f < tPages ? "smug" : f < tPages + 40 ? "shock" : f < tNot ? "determined" : f < tRew ? "smug" : f < tEnd ? "grin" : "determined";
  const hatTip = interpolate(f, [tRew + 26, tRew + 40, tEnd - 6, tEnd + 10], [0, 1, 1, 0], cl);
  const look = f < tIn - 4 ? 0 : f < tEnd ? 1 : 0;
  const hop = [tPartner, tNot, tPages].reduce((h, k) => h + (f >= k && f < k + 16 ? Math.sin(((f - k) / 16) * Math.PI) * 22 : 0), 0);
  const nod = f >= tNot && f < tNot + 30 ? Math.sin((f - tNot) / 4) * 4 : 0;
  // cart + pages
  const cartX = interpolate(f, [tProof - 6, tProof + 24], [1300, 760], { ...cl, easing: Easing.out(Easing.cubic) }) + interpolate(f, [tEnd, tEnd + 30], [0, 700], { ...cl, easing: Easing.in(Easing.quad) });
  const pages = Math.round(interpolate(f, [tOne, tPages + 10], [0, 177], cl));
  // spheres ∞
  const clones = [...Array(26)].map((_, i) => ({ at: tInf + 8 + i * 2.4, x: 40 + random(`sx${i}`) * 1000, y: 120 + random(`sy${i}`) * 260 + (random(`sx${i}`) > 0.45 ? 0 : 140), r: 22 + random(`sr${i}`) * 26, c: ["#b9a6ff", "#ff4fb3", "#28d7f0", "#ffd36b"][i % 4] }));
  const nSph = f < tInf ? 1 : f < tSph + 24 ? Math.min(4096, 2 ** Math.floor((f - tInf) / 5)) : -1;
  const weedX = interpolate(f, [tProof + 30, tVer + 10], [-160, 1260], cl);

  return <AbsoluteFill style={{ background: "#3a1f3a", overflow: "hidden" }}>
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${540 - cx * sc + shake}px, ${960 - cy * sc}px) scale(${sc})` }}>
      <WesternBG poster={false} tumble={false} />
      {/* sky clones */}
      {clones.map((c, i) => { const k = f - c.at; if (k < 0) return null; const s = spring({ frame: k, fps: FPS, config: { damping: 10, stiffness: 220 } });
        const out = interpolate(f, [tProof - 10, tProof + 10], [1, 0], cl); if (out <= 0) return null;
        const x = PX + PWd / 2 + (c.x - PX - PWd / 2) * s, y = PY + 250 + (c.y - PY - 250) * s;
        return <Sphere key={i} f={f + i * 13} r={c.r * Math.min(1, s)} x={x} y={y} warp={1} color={c.c} o={out} />; })}
      <Poster f={f} />
      {/* tumbleweed */}
      {f > tProof + 30 && f < tVer + 10 && <Tumbleweed x={weedX} y={1300 - Math.abs(Math.sin(f / 9)) * 40} r={52} rot={f * 9} />}
      {/* cart */}
      {f >= tProof - 6 && <div style={{ position: "absolute", left: cartX, top: 1280 }}>
        <PageCart f={f} pages={pages} />
        <Stamp at={tNot} text="NOT VERIFIED" color={RED} x={-30} y={-180} rot={-10} size={42} />
      </div>}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <Stick2D x={300} y={1250 - hop + Math.sin(f / 18) * 3} s={1.1} pose={{ ...pose, lean: (pose.lean ?? 0) + nod }} mood={mood} outfit="sheriff" look={look} open={mouthAt(f)} hatTip={hatTip} />
      </svg>
      <Glint at={4} x={263} y={854} />
      <Glint at={tRew + 40} x={263} y={854} />
      {f >= tVer && f < tNot && <div style={{ position: "absolute", left: 640, top: 760, fontFamily: "Alfa Slab One", fontSize: 120, color: GOLD, WebkitTextStroke: "6px #111", transform: `rotate(${Math.sin(f / 6) * 8}deg)` }}>?</div>}
      <Burst at={tNot} x={760} y={1100} colors={[RED, "#fff", GOLD]} n={30} />
      <Burst at={tMath} x={PX + PWd / 2} y={PY + 520} colors={[GOLD, "#fff", "#ff8a3d"]} n={36} />
    </AbsoluteFill>

    {/* HUD (screen space) */}
    {nSph !== -1 || (f >= tSph + 24 && f < tProof - 6) ? <Counter label="FAKE SPHERES" value={f < tInf ? "1" : nSph === -1 || nSph >= 4096 ? "∞" : nSph.toLocaleString("en-US")} color="#b9a6ff" o={f < tInf ? 0 : interpolate(f, [tProof - 16, tProof - 6], [1, 0], cl)} /> : null}
    {f >= tOne - 6 && f < tVer + 6 && <Counter label="PROOF LENGTH · PAGES" value={String(pages)} color={GOLD} o={interpolate(f, [tOne - 6, tOne, tVer - 4, tVer + 6], [0, 1, 1, 0], cl)} />}
    <div style={{ position: "absolute", left: 50, top: 66, display: "flex", gap: 14, alignItems: "center", fontFamily: FONT.grot, fontWeight: 700, fontSize: 28, letterSpacing: 3, color: "#fff" }}>
      <span style={{ background: GOLD, color: "#111", padding: "6px 14px", borderRadius: 8 }}>SHERIFF BYTE · CLAIM CHECK</span></div>
    <div style={{ position: "absolute", left: 50, top: 1270, fontFamily: FONT.grot, fontSize: 25, color: "#fff", opacity: 0.75, letterSpacing: 1, textShadow: "0 2px 6px #000" }}>OpenAI preprints · Dec 4, 2026 · not yet peer-reviewed</div>
    <Captions words={W} accent={GOLD} top={1320} />
    <Flash at={tIn} color="#fff" /><Flash at={tNot} color="#ff3b5c" />
    <Vignette />

    {/* audio */}
    <Audio src={staticFile("sheriff/vo_ep1.mp3")} startFrom={Math.round(OFF * FPS)} />
    <Audio src={staticFile("sheriff/bed_western.mp3")} volume={(fr) => 0.32 * interpolate(fr, [D - 12, D], [1, 0.6], cl)} />
    {sfx(4, "ding", 0.35)}{sfx(tIn, "slap", 0.6)}{sfx(tw("claims"), "thud", 0.35)}{sfx(tInf + 6, "ding", 0.2)}
    {sfx(tProof - 6, "tumble", 0.3)}{sfx(tProof + 30, "tumble", 0.35)}{sfx(tNot, "thud", 0.6)}{sfx(tRew + 26, "spur", 0.4)}{sfx(tMath, "ding", 0.35)}{sfx(tEnd, "tumble", 0.3)}
  </AbsoluteFill>;
};
