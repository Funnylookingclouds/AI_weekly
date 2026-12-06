/**
 * Pagesand #1 – "The First Car Was a Disaster – Then His Wife Stole It". 16:9, 30 fps, ~8:55.
 * Voice: Kokoro bm_george (pagesand/scripts/kokoro_tts.py). Scenes keyed to segment ids / words.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, FPS, BoilDefs, Grain, YearBadge, Bug, SANS, clamp } from "./kit";
import { WORDS, META, segS, SceneCtx } from "./time";
import * as A from "./scenes1";
import * as B from "./scenes2";
import * as D from "./scenes3";

type SceneDef = { seg: string; C: React.FC; year: string };
const SCENES: SceneDef[] = [
  { seg: "cold_01", C: A.Cold1, year: "1888" }, { seg: "cold_02", C: A.Cold2, year: "1888" }, { seg: "cold_03", C: A.Cold3, year: "1888" },
  { seg: "cold_04", C: A.Cold4, year: "1888" }, { seg: "cold_05", C: A.Cold5, year: "1888" },
  { seg: "ch1_01", C: A.C1Street, year: "1880s" }, { seg: "ch1_03", C: A.C1Cugnot, year: "1769" }, { seg: "ch1_04", C: A.C1Wall, year: "1771?" },
  { seg: "ch1_05", C: A.C1RedFlag, year: "1865" }, { seg: "ch1_06", C: A.C1Future, year: "1865" }, { seg: "ch1_07", C: A.C1Germany, year: "1880s" },
  { seg: "ch2_01", C: A.C2Karl, year: "1870s" }, { seg: "ch2_03", C: A.C2Bertha, year: "1870s" }, { seg: "ch2_04", C: A.C2Dowry, year: "≈1870" },
  { seg: "ch2_05", C: A.C2Fail, year: "1880s" }, { seg: "ch2_06", C: A.C2Patent, year: "1886" }, { seg: "ch2_08", C: A.C2Nobody, year: "1886" },
  { seg: "ch3_01", C: B.C3Specs, year: "1886" }, { seg: "ch3_03", C: B.C3Race, year: "1886" }, { seg: "ch3_04", C: B.C3Mannheim, year: "1886" },
  { seg: "ch3_05", C: B.C3Tinker, year: "1887" }, { seg: "ch3_07", C: B.C3Daimler, year: "1886" }, { seg: "ch3_08", C: B.C3Toy, year: "1888" },
  { seg: "ch3_10", C: B.C3Decide, year: "1888" },
  { seg: "ch4_01", C: B.C4RollOut, year: "1888" }, { seg: "ch4_02", C: B.C4Map, year: "1888" }, { seg: "ch4_04", C: B.C4Pharmacy, year: "1888" },
  { seg: "ch4_06", C: () => <B.C4Fix kind="hatpin" />, year: "1888" }, { seg: "ch4_07", C: () => <B.C4Fix kind="garter" />, year: "1888" },
  { seg: "ch4_08", C: B.C4Hill, year: "1888" }, { seg: "ch4_09", C: B.C4Brakes, year: "1888" }, { seg: "ch4_10", C: B.C4Arrive, year: "1888" },
  { seg: "ch5_01", C: D.C5News, year: "1888" }, { seg: "ch5_03", C: D.C5Notes, year: "1888" }, { seg: "ch5_04", C: D.C5Velo, year: "1894" },
  { seg: "ch5_05", C: D.C5Ford, year: "1913" }, { seg: "ch5_06", C: D.C5Price, year: "1925" }, { seg: "ch5_07", C: D.C5Earth, year: "TODAY" },
  { seg: "ch5_08", C: D.C5Route, year: "TODAY" }, { seg: "end_01", C: D.End1, year: "1888" },
];
const LEAD = 0.2;
const LAST_WORD = WORDS[WORDS.length - 1].end;
export const END_START = Math.round((LAST_WORD + 1.2) * FPS);
export const END_LEN = 20 * FPS;
export const FC_DURATION = END_START + END_LEN;
const starts = SCENES.map((s, i) => (i === 0 ? 0 : Math.round((segS(s.seg) - LEAD) * FPS)));
const CHAPTERS = META.chapters.filter((c) => c.id.startsWith("ch")).map((c) => ({ n: c.id.slice(2), title: c.title.split("–")[1].trim(), at: Math.round((c.start - 2.3) * FPS) }));
const STING_AT = CHAPTERS[0].at - 40;
CHAPTERS[0].at = CHAPTERS[0].at + 4;

// ---------------------------------------------------------------- captions (2–3 words, lower third)
const GROUPS: { words: typeof WORDS; s: number; e: number }[] = (() => {
  const g: { words: typeof WORDS; s: number; e: number }[] = []; let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const nx = WORDS[i + 1];
    const brk = !nx || nx.segment !== w.segment || /[.,!?;:…—]$/.test(w.display) || cur.length >= 3 || nx.start - w.end > 0.35;
    if (brk) { g.push({ words: cur, s: cur[0].start, e: w.end }); cur = []; }
  });
  return g;
})();
const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const g = GROUPS.find((x) => t >= x.s - 0.05 && t <= x.e + 0.25);
  if (!g) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 952, display: "flex", justifyContent: "center", gap: 18, pointerEvents: "none" }}>
      {g.words.map((w, i) => {
        const on = t >= w.start - 0.03;
        return (
          <span key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 62, color: w.keyword ? C.sun : "#fff", WebkitTextStroke: "11px #1f1b16", paintOrder: "stroke fill", letterSpacing: 0.5, opacity: on ? 1 : 0.55, transform: `translateY(${on ? 0 : 6}px)`, borderBottom: t >= w.start && t <= w.end + 0.08 ? `7px solid ${C.teal2}` : "7px solid transparent" }}>
            {w.display.replace(/^["“]|["”]$/g, "")}
          </span>
        );
      })}
    </div>
  );
};

/** paper swipe between scenes */
const Swipe: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 12], [-2400, 2400], clamp);
  return <div style={{ position: "absolute", left: x, top: -200, width: 900, height: 1500, background: C.sand, transform: "rotate(14deg)", borderLeft: `10px solid ${C.ink}`, borderRight: `10px solid ${C.ink}`, boxShadow: `0 0 60px ${C.ink}55` }} />;
};

export const FirstCar: React.FC = () => {
  const f = useCurrentFrame();
  const idx = Math.max(0, starts.findIndex((s, i) => f >= s && (i === starts.length - 1 || f < starts[i + 1])));
  return (
    <AbsoluteFill style={{ background: C.sand }}>
      <BoilDefs />
      {SCENES.map((s, i) => {
        const from = starts[i], to = i === SCENES.length - 1 ? END_START : starts[i + 1];
        const t0 = from / FPS;
        return (
          <Sequence key={s.seg} from={from} durationInFrames={to - from} layout="none">
            <SceneCtx.Provider value={t0}><AbsoluteFill><s.C /></AbsoluteFill></SceneCtx.Provider>
          </Sequence>
        );
      })}
      {f < END_START && <YearBadge year={SCENES[idx].year} at={starts[idx]} />}
      {f < END_START && <Bug />}
      {starts.slice(1).map((s, i) => <Sequence key={"sw" + i} from={s - 6} durationInFrames={13} layout="none"><Swipe /></Sequence>)}
      <Sequence from={STING_AT} durationInFrames={44} layout="none"><SceneCtx.Provider value={STING_AT / FPS}><D.Sting /></SceneCtx.Provider></Sequence>
      {CHAPTERS.map((c) => <Sequence key={c.n} from={c.at} durationInFrames={84} layout="none"><ChapterWrap n={c.n} title={c.title} /></Sequence>)}
      {f < END_START && <Captions />}
      <Sequence from={END_START} durationInFrames={END_LEN} layout="none"><EndWrap /></Sequence>
      <Grain />
      {/* audio */}
      <Audio src={staticFile("pagesand/first-car-vo.mp3")} />
      <Audio src={staticFile("pagesand/music.mp3")} volume={(fr) => interpolate(fr, [0, 20, END_START - 30, END_START + 30, FC_DURATION - 60, FC_DURATION], [0, 1, 1, 1.8, 1.8, 0], clamp)} />
      {starts.slice(1).map((s, i) => <Sequence key={"wh" + i} from={s - 6} durationInFrames={20}><Audio src={staticFile("pagesand/whoosh.mp3")} volume={0.35} /></Sequence>)}
      {CHAPTERS.map((c) => <Sequence key={"fl" + c.n} from={c.at} durationInFrames={20}><Audio src={staticFile("pagesand/flip.mp3")} volume={0.6} /></Sequence>)}
      <Sequence from={STING_AT + 4} durationInFrames={60}><Audio src={staticFile("pagesand/ding.mp3")} volume={0.5} /></Sequence>
      <Sequence from={END_START + 20} durationInFrames={150}><Audio src={staticFile("pagesand/endscreen_vo.mp3")} /></Sequence>
      <Sequence from={END_START + 4} durationInFrames={60}><Audio src={staticFile("pagesand/ding.mp3")} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};
const ChapterWrap: React.FC<{ n: string; title: string }> = ({ n, title }) => <D.ChapterCard n={n} title={title} f={useCurrentFrame()} />;
const EndWrap: React.FC = () => <D.EndScreen f={useCurrentFrame()} />;
