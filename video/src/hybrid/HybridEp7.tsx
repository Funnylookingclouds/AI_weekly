/** HYBRID TEST – AI-generated background clips (Sora app / Kling / Veo …) + our own layer on top (owner's request 2026-12-13).
 *  Our layer = everything from SheriffEp7: Kokoro voice, metal score + fx, ECG/BPM monitor, stamps, scan dial, ×2 card with caveat,
 *  one-word captions, keyword punch + BA-DUM shake. Only the background changes: three "slots" filled from video/public/hybrid/clipN.mp4
 *  (prepare uploads with scripts/hybrid_prep.sh: 1080x1920, 30 fps, ping-pong loop). AI clips never carry text/numbers – we add those.
 *  Slots: clip1 = 1816 ward (0–7.95 s, and again for the silence + BA-DUM 13.0–16.3), clip2 = courtyard (7.95–13.0), clip3 = AI clinic (16.3–end).
 *  Transitions: whip-pan (horizontal motion blur + slide) at every slot change; slow push-in inside each slot (hides AI clip edges). */
import React from "react";
import { AbsoluteFill, Loop, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { SheriffEp7, SHERIFF7_DURATION } from "../characters/SheriffEp7";
import { F as FONT } from "../pagesand/car/core";

const FPS = 60;
const S = (s: number) => Math.round(s * FPS);
export const HYBRID7_DURATION = SHERIFF7_DURATION;
const LOOPLEN: Record<string, number> = { clip1: 6.67, clip2: 6.87, clip3: 4.27 }; // seconds of each ping-pong file (updated by hybrid_prep.sh output)
type Slot = { clip: string; a: number; b: number; rate: number; from?: number };
const SLOTS: Slot[] = [
  { clip: "clip1", a: 0, b: 7.95, rate: 0.85 },
  { clip: "clip2", a: 7.95, b: 13.0, rate: 1.0 },
  { clip: "clip1", a: 13.0, b: 16.3, rate: 0.6, from: 1.2 },
  { clip: "clip3", a: 16.3, b: 28.6, rate: 0.8 },
];

const SlotBg: React.FC<{ s: Slot; standin: boolean; n: number }> = ({ s, standin, n }) => {
  const f = useCurrentFrame(); // local to the Sequence
  const len = S(s.b - s.a);
  const push = interpolate(f, [0, len], [1.04, 1.12]);
  const wIn = interpolate(f, [0, 9], [1, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const wOut = interpolate(f, [len - 9, len], [0, 1], { extrapolateLeft: "clamp" });
  const dx = (wOut - wIn) * 420; const blur = (wIn + wOut) * 26;
  const loopFrames = Math.round((LOOPLEN[s.clip] / s.rate) * FPS);
  return <AbsoluteFill style={{ transform: `translateX(${dx}px) scale(${push})`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
    <Loop durationInFrames={loopFrames}>
      <OffthreadVideo src={staticFile(`hybrid/${s.clip}.mp4`)} muted playbackRate={s.rate} startFrom={S(s.from ?? 0)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    </Loop>
    {standin && <div style={{ position: "absolute", left: 40, bottom: 330, fontFamily: FONT.grot, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: "#fff", background: "rgba(200,30,60,0.85)", padding: "6px 14px", borderRadius: 8 }}>STAND-IN · AI CLIP {n}</div>}
  </AbsoluteFill>;
};

export const HybridEp7: React.FC<{ standin?: boolean }> = ({ standin = true }) => {
  const bg = <>{SLOTS.map((s, i) => <Sequence key={i} from={S(s.a)} durationInFrames={S(s.b - s.a)} layout="none">
    <SlotBg s={s} standin={standin} n={Number(s.clip.slice(-1))} /></Sequence>)}
    {/* unify grade: warm 1816 / cool neon AI so mixed AI clips feel like one film */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,150,80,0.10), rgba(60,20,120,0.14))", mixBlendMode: "soft-light" }} />
  </>;
  return <SheriffEp7 bg={bg} />;
};
