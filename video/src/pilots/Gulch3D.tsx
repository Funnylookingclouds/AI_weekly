/** Blender test – "Bounce Gulch in 3D". Background = Cycles render of scripts/blender/gulch3d.py
 * (crane over the town → swoop → street level, 240 frames @30 fps, 720×1280 upscaled).
 * The 2D Sheriff Byte walks into the 3D street on top (contact shadow, walk cycle, hat tip). Music-only test, no voice. */
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing, random } from "remotion";
import { F as FONT, Vignette } from "../pagesand/car/core";
import { Stick2D, Pose2D } from "../characters/Concepts";
import { Stamp, Burst, Flash } from "../facts/Facts";

const FPS = 60;
export const GULCH3D_DURATION = 480;
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#f2c14e", RED = "#c8322f";
const sp = (f: number, at: number, d = 12, s = 220) => spring({ frame: f - at, fps: FPS, config: { damping: d, stiffness: s } });
const sfx = (at: number, src: string, v = 0.5) => <Sequence key={src + at} from={Math.max(0, Math.round(at))} durationInFrames={120}><Audio src={staticFile(src)} volume={v} /></Sequence>;

const T_WALK = 300, T_STOP = 372, T_TIP = 396, T_LINE = 410;

const walkPose = (f: number): Pose2D => {
  const p = Math.sin(f / 5.5);
  return { armL: [-25 + p * 28, 20], armR: [25 - p * 28, 20], legL: [-p * 30, p > 0 ? 25 : 5], legR: [p * 30, p < 0 ? 25 : 5], lean: 4 };
};
const STAND: Pose2D = { armL: [-25, 30], armR: [25, 30], legL: [-14, 0], legR: [14, 0], lean: 0 };
const TIP: Pose2D = { armL: [-170, 35], armR: [30, 30], legL: [-14, 0], legR: [14, 0], lean: -3 };

const Dust: React.FC<{ f: number }> = ({ f }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
  {[...Array(46)].map((_, i) => { const x = (random(`dx${i}`) * 1300 + f * (0.6 + random(`dv${i}`) * 1.4)) % 1300 - 110; const y = 700 + random(`dy${i}`) * 1200 + Math.sin(f / 30 + i) * 14;
    return <circle key={i} cx={x} cy={y} r={1.5 + random(`dr${i}`) * 3.5} fill="#ffd9a0" opacity={0.25 + 0.35 * random(`do${i}`)} />; })}
</svg>;

export const Gulch3D: React.FC = () => {
  const f = useCurrentFrame();
  // sheriff: walks in from the right to centre, stops, tips hat
  const sx = interpolate(f, [T_WALK, T_STOP], [1230, 560], { ...cl, easing: Easing.out(Easing.quad) });
  const walking = f >= T_WALK && f < T_STOP;
  const pose = f < T_STOP ? walkPose(f) : f >= T_TIP && f < T_TIP + 50 ? TIP : STAND;
  const bob = walking ? Math.abs(Math.sin(f / 5.5)) * 10 : 0;
  const settle = f >= T_STOP ? (1 - sp(f, T_STOP, 8, 260)) * 14 : 0;
  const hatTip = f >= T_TIP && f < T_TIP + 50 ? Math.sin(((f - T_TIP) / 50) * Math.PI) : 0;
  const titleIn = sp(f, 8, 11, 200), titleOut = interpolate(f, [150, 175], [1, 0], cl);
  const camShake = f >= 176 && f < 196 ? Math.sin(f * 2.3) * (196 - f) * 0.35 : 0;
  return <AbsoluteFill style={{ background: "#1d1a4a", overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `translateY(${camShake}px) scale(1.02)` }}>
      <OffthreadVideo src={staticFile("gulch3d/bg.mp4")} style={{ width: 1080, height: 1920, objectFit: "cover" }} muted />
    </AbsoluteFill>
    <Dust f={f} />
    {/* warm sun haze */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 30% at 45% 42%, rgba(255,170,90,0.22), transparent 70%)", mixBlendMode: "screen" }} />

    {/* title card on the crane shot */}
    {f < 180 && <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: titleOut, transform: `scale(${0.6 + 0.4 * titleIn}) rotate(${-3 + 3 * titleIn}deg)` }}>
      <div style={{ display: "inline-block", background: "#f3ead6", border: "8px solid #2b2622", borderRadius: 10, padding: "18px 44px", boxShadow: "0 14px 0 rgba(0,0,0,0.35)" }}>
        <div style={{ fontFamily: FONT.grot, fontWeight: 800, letterSpacing: 8, fontSize: 34, color: RED }}>WELCOME TO</div>
        <div style={{ fontFamily: "Alfa Slab One", fontSize: 120, color: "#2b2622", lineHeight: 1 }}>BOUNCE GULCH</div>
      </div>
    </div>}
    {f < 180 && <Stamp at={46} text="NOW IN 3D" color={GOLD} x={700} y={560} rot={-10} size={78} />}

    {/* sheriff + contact shadow */}
    {f >= T_WALK && <>
      <div style={{ position: "absolute", left: sx - 120, top: 1590, width: 240, height: 46, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(40,15,10,0.35), transparent 70%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Stick2D x={sx} y={1612 - bob + settle} s={1.35} pose={pose} mood={f >= T_TIP ? "smug" : "determined"} outfit="sheriff" look={f < T_STOP ? -0.6 : 0.3} flip={f < T_STOP} hatTip={hatTip} /></svg>
    </>}
    <Burst at={T_TIP + 6} x={560} y={1060} colors={[GOLD, "#fff", "#ff8a5c"]} n={24} />

    {f >= T_LINE && <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: "Alfa Slab One", fontSize: 96, color: "#fff", WebkitTextStroke: "6px #111", transform: `scale(${sp(f, T_LINE, 9, 260)}) rotate(-2deg)` }}>
      FACTS FIRST,<br /><span style={{ color: GOLD }}>PARTNER.</span></div>}
    <div style={{ position: "absolute", left: 28, top: 70, background: GOLD, color: "#111", fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, letterSpacing: 2, padding: "6px 14px", borderRadius: 6 }}>SHERIFF BYTE · BLENDER TEST</div>
    <Flash at={176} color="#ffd9a0" />
    <Vignette a={0.45} />
    <AbsoluteFill style={{ opacity: interpolate(f, [GULCH3D_DURATION - 14, GULCH3D_DURATION], [0, 1], cl), background: "#1d1a4a" }} />

    <Audio src={staticFile("sheriff/bed_western.mp3")} volume={(fr) => interpolate(fr, [0, 10, GULCH3D_DURATION - 30, GULCH3D_DURATION], [0, 0.55, 0.55, 0], cl)} />
    {sfx(40, "sheriff/slap.mp3", 0.5)}{sfx(150, "sheriff/whoosh.mp3", 0.5)}{sfx(176, "sheriff/thud.mp3", 0.35)}
    {[0, 1, 2, 3, 4, 5].map((k) => sfx(T_WALK + 6 + k * 12, "sheriff/spur.mp3", 0.22))}
    {sfx(T_TIP, "sheriff/ding.mp3", 0.45)}{sfx(T_LINE, "sheriff/slap.mp3", 0.4)}
  </AbsoluteFill>;
};
