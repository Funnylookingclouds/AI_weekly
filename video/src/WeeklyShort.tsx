import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./theme";
import { WORDS, FPS, TOTAL_SEC } from "./timing";
import { IntroWarp, OutroLoading, SEG as BRAND_SEG, INTRO_SEG } from "./brand/Brand";
import * as EP from "./episode";
import { PresenterMain, type Show } from "./presenter/Show";
import { BrandBug } from "./cast/room";
import { PosterIntro, PosterOutro, POSTER_IN, POSTER_OUT } from "./brand/Poster";
import type { Beat } from "./types";
const BEATS: Beat[] = (EP as { BEATS?: Beat[] }).BEATS ?? [];
const SHOW: Show | undefined = (EP as { SHOW?: Show }).SHOW;
const { WEEK_LABEL, SEG_COLOR } = EP;
/** optional per-episode music bed: { src, volume, gapBoost } – gapBoost lifts the music between spoken words */
const MUSIC: { src: string; volume?: number; gapBoost?: number } | undefined = (EP as { MUSIC?: { src: string; volume?: number; gapBoost?: number } }).MUSIC;
import { SceneTransition, TRANSITIONS, GlitchDefs, Shockwave, LightSweep, Particles, Overlay, useBeatPulse } from "./Effects";

const segOf = (t: number) => [...WORDS].reverse().find((w) => w.start <= t + 0.01)?.segment ?? "hook";

const SEG_LABEL: Record<string, string> = { hook: "", news1: "1/3", news2: "2/3", news3: "3/3", loop: "" };

const Background: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = useBeatPulse();
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 450, left: -300 + Math.sin(f / 90) * 120, top: 100 + Math.cos(f / 110) * 140, background: `radial-gradient(circle, ${C.purple}44, transparent 65%)` }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, borderRadius: 500, right: -400 + Math.cos(f / 100) * 120, top: 900 + Math.sin(f / 80) * 160, background: `radial-gradient(circle, ${C.cyan}33, transparent 65%)` }} />
      <AbsoluteFill style={{
        backgroundImage: `linear-gradient(${C.text}0d 2px, transparent 2px), linear-gradient(90deg, ${C.text}0d 2px, transparent 2px)`,
        backgroundSize: "90px 90px", backgroundPosition: `0 ${(f * 0.6) % 90}px`,
        transform: `scale(${1 + pulse * 0.012})`, opacity: 0.7 + pulse * 0.6,
      }} />
      <Particles />
    </AbsoluteFill>
  );
};

const Header: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const seg = [...WORDS].reverse().find((w) => w.start <= t)?.segment ?? "hook";
  const prog = t / TOTAL_SEC;
  return (
    <div style={{ position: "absolute", top: 120, left: 70, right: 70, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 70, left: 0, right: 0, height: 6, borderRadius: 3, background: "#ffffff14" }}>
        <div style={{ width: `${prog * 100}%`, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${C.purple}, ${C.cyan})`, boxShadow: `0 0 16px ${C.cyan}` }} />
      </div>
      <div style={{ fontSize: 36, fontWeight: 900, letterSpacing: 3, color: C.text }}>
        <span style={{ color: C.cyan }}>AI</span> SOLVED <span style={{ color: C.muted, fontWeight: 700 }}>· {WEEK_LABEL}</span>
      </div>
      {SEG_LABEL[seg] && (
        <div style={{ fontSize: 34, fontWeight: 900, color: C.bg, background: C.cyan, padding: "8px 22px", borderRadius: 12 }}>{SEG_LABEL[seg]}</div>
      )}
    </div>
  );
};

/** Word-synced captions, lower-middle, kept clear of the right-hand UI rail. */
type Chunk = { words: typeof WORDS; start: number; end: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: typeof WORDS = [];
  // glue standalone "%" onto the preceding number so "97 %" never splits across lines
  const CAP: typeof WORDS = [];
  WORDS.forEach((w) => {
    const prev = CAP[CAP.length - 1];
    if (/^%[.,:;!?–]*$/.test(w.display) && prev) CAP[CAP.length - 1] = { ...prev, display: prev.display + w.display, word: prev.word + w.word, end: w.end, keyword: prev.keyword || w.keyword };
    else CAP.push(w);
  });
  CAP.forEach((w, i) => {
    cur.push(w);
    const len = cur.map((x) => x.display).join(" ").length;
    const brk = /[.,:;!?–]$/.test(w.word) || cur.length >= 3 || len > 18 || i === CAP.length - 1;
    if (brk) { out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; }
  });
  return out;
})();

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const idx = CHUNKS.findIndex((c, i) => t >= c.start - 0.05 && t < (CHUNKS[i + 1]?.start ?? Infinity) - 0.05);
  const ch = CHUNKS[idx];
  if (!ch || t > ch.end + 0.6) return null;
  const pop = interpolate(t - ch.start, [0, 0.12], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 1200, left: 70, right: 170, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 40px", fontFamily: FONT, transform: `scale(${pop})` }}>
      {ch.words.map((w, i) => {
        const active = t >= w.start && t < w.end + 0.08;
        const color = w.keyword ? (i % 2 ? C.purple : C.cyan) : C.text;
        const txt = w.display.replace(/[.,:;!?–]+$/, "").toUpperCase();
        const since = t - w.start;
        const kwPop = w.keyword ? interpolate(since, [0, 0.08, 0.2], [0.7, 1.12, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
        const line = w.keyword ? interpolate(since, [0.05, 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
        return (
          <span key={i} style={{ position: "relative", display: "inline-block",
            fontSize: 92, fontWeight: 900, color, letterSpacing: -1, lineHeight: 1.15,
            WebkitTextStroke: "3px #020617", paintOrder: "stroke fill",
            textShadow: `0 8px 0 #020617, 0 0 ${active ? 34 : 0}px ${w.keyword ? color : "#ffffff55"}`,
            transform: `scale(${(active ? 1.05 : 1) * (since >= 0 ? kwPop : 1)}) translateY(${active ? -8 : 0}px) rotate(${w.keyword && active ? (i % 2 ? 2 : -2) : 0}deg)`,
            opacity: t >= w.start - 0.02 ? 1 : 0.45,
          }}>{txt}{line > 0 && <span style={{ position: "absolute", left: 0, bottom: 4, height: 10, width: `${line * 100}%`, borderRadius: 5, background: color, boxShadow: `0 0 18px ${color}` }} />}</span>
        );
      })}
    </div>
  );
};

/** Main news part (voice + scenes + captions), local time 0 = first word. */
const Main: React.FC = () => {
  const durationInFrames = MAIN_FRAMES;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Background />
      {BEATS.map((b, i) => {
        const from = Math.round(b.t * FPS);
        const to = i + 1 < BEATS.length ? Math.round(BEATS[i + 1].t * FPS) : durationInFrames;
        const dur = to - from;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={b.C.name}>
            <SceneTransition kind={TRANSITIONS[i % TRANSITIONS.length]} i={i} dur={i === BEATS.length - 1 ? dur + 999 : dur}><b.C /></SceneTransition>
            {i > 0 && (b.sfx === "pop" ? <Shockwave color={SEG_COLOR[segOf(b.t)]} /> : <LightSweep />)}
            {b.sfx && <Audio src={staticFile(`${b.sfx}.wav`)} volume={b.sfx === "whoosh" ? 0.55 : 0.6} />}
          </Sequence>
        );
      })}
      <Overlay />
      <GlitchDefs />
      <Header />
      <Captions />
      <Audio src={staticFile("voiceover.mp3")} />
    </AbsoluteFill>
  );
};

/** Cross-fade wrapper for the outro. */
const FadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, frames], [0, 1], { extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>;
};

export const INTRO_FRAMES = INTRO_SEG; // 2 s – Intro B "Warp Speed"
export const OUTRO_FRAMES = BRAND_SEG; // 3 s – Outro 2 "Loading next week"
const XFADE = 12;
export const MAIN_FRAMES = Math.ceil(TOTAL_SEC * FPS);

/** cold open: no separate intro – straight into the scene, brand as watermark + animated frame */
const COLD = !!SHOW?.coldOpen;
/** studio / club shows get the poster intro + outro with music jingles */
const STUDIO = !!SHOW && !!(SHOW.stage || SHOW.room || SHOW.scene);
const POSTER = STUDIO && !COLD;
/** studio shows always end on the poster outro (also after a cold open) */
const POSTER_OUTRO = STUDIO;
const CLUB = SHOW?.scene === "club";
const OUTRO = POSTER_OUTRO ? POSTER_OUT : OUTRO_FRAMES;
/** poster intro is 2.5 s, shortened (min 2.0 s) when needed to keep the whole Short ≤ 58 s */
const INTRO = COLD ? 0 : POSTER ? Math.max(120, Math.min(POSTER_IN, 58 * 60 - (Math.ceil(TOTAL_SEC * 60) - 12 + OUTRO))) : INTRO_FRAMES;
const PINFO = SHOW?.poster ?? { title: String(WEEK_LABEL), kicker: "AI BOUNCE" };
const T_IN = SHOW?.plates[0]?.tint ?? (CLUB ? "#ec4899" : "#7c3aed");
const T_OUT = SHOW?.plates[SHOW.plates.length - 1]?.tint ?? T_IN;

/** music level: base volume, lifted (gapBoost) when nobody is speaking – smoothed over ~0.15 s */
const musicDuck = (t: number) => {
  if (!MUSIC) return 1;
  const base = MUSIC.volume ?? 1, boost = MUSIC.gapBoost ?? 1;
  if (boost === 1) return base;
  const near = WORDS.some((w) => t > w.start - 0.15 && t < w.end + 0.2);
  const dist = Math.min(...WORDS.map((w) => (t < w.start ? w.start - t : t > w.end ? t - w.end : 0)));
  const k = near ? 0 : Math.min(1, (dist - 0.15) / 0.15);
  return base * (1 + (boost - 1) * Math.max(0, k));
};

export const WeeklyShort: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    {!COLD && <Sequence durationInFrames={INTRO} name="Intro">{POSTER ? <PosterIntro info={PINFO} tint={T_IN} club={CLUB} /> : <IntroWarp />}</Sequence>}
    <Sequence from={INTRO} durationInFrames={MAIN_FRAMES} name="Main">{SHOW ? <PresenterMain show={SHOW} /> : <Main />}</Sequence>
    {COLD && <Sequence durationInFrames={MAIN_FRAMES} name="BrandBug"><BrandBug /><Audio src={staticFile("brand/impact.wav")} volume={0.7} /></Sequence>}
    <Sequence from={INTRO + MAIN_FRAMES - XFADE} durationInFrames={OUTRO} name="Outro"><FadeIn frames={XFADE}>{POSTER_OUTRO ? <PosterOutro tint={T_OUT} club={CLUB} /> : <OutroLoading />}</FadeIn></Sequence>
    {/* music: under news + outro (classic), or under the news part only when the posters carry their own jingles */}
    {POSTER_OUTRO
      ? <Sequence from={INTRO} durationInFrames={MAIN_FRAMES}><Audio src={staticFile(MUSIC?.src ?? "music.wav")} volume={(fr) => interpolate(fr, [0, COLD ? 1 : 20, MAIN_FRAMES - 24, MAIN_FRAMES], [COLD ? 1 : 0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * musicDuck(fr / FPS)} /></Sequence>
      : <Sequence from={Math.max(0, INTRO - 12)}><Audio src={staticFile("music.wav")} /></Sequence>}
  </AbsoluteFill>
);

export const DURATION = INTRO + MAIN_FRAMES - XFADE + OUTRO;
