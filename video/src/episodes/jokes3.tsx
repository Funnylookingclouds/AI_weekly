/**
 * Three-joke Comedy Club template: Bouncy does a 3-joke set, a cast member heckles after joke 2.
 * Segments in the episode JSON: intro, s1, p1, s2, p2, heckle, s3, p3, closer.
 */
import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { CHARACTERS } from "../presenter/characters";
import { seg, type Show, type Plate } from "../presenter/Show";
import { P, HAND, PaperCard, Hand, Stamp, useTwos, clamp } from "../presenter/kit";
import { ComicBurst } from "../presenter/banana";
import { Confetti } from "../presenter/Bouncy";
import { CAST, type CastId } from "../cast/cast";
import type { Expr } from "../cast/rig";
import WORDS from "../data/words.json";

type W = { segment: string; end: number };
const FPS = 60;
const segEnd = (id: string) => Math.max(...(WORDS as W[]).filter((w) => w.segment === id).map((w) => w.end));

export type Joke = { setup: string; punch: string; emoji: string };
export type JokeSet = {
  n: number; theme: string; emoji: string; title: string;
  opener: string; closer: string; jokes: [Joke, Joke, Joke];
  heckler: { id: CastId; expr: Expr; line: string };
};

const TINTS = ["#22d3ee", "#f59e0b", "#a855f7", "#22c55e", "#ef4444"];

export const makeJokeShow = (J: JokeSet) => {
  const TAG = `AI BOUNCE · AI JOKES #${J.n}`;
  const fit = (s: string, big: number) => (s.length > 70 ? big * 0.68 : s.length > 45 ? big * 0.8 : big);

  const Opener: React.FC = () => {
    const g = useTwos();
    return (
      <PaperCard seed={`j${J.n}o`} rot={-1.5} tag={TAG}>
        <div style={{ textAlign: "center", marginTop: 30 }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: P.muted, letterSpacing: 6 }}>TONIGHT'S SET · 3 JOKES</div>
          <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.0, marginTop: 16 }}>{J.theme.toUpperCase()}</div>
          <div style={{ fontSize: 140, marginTop: 30, transform: `rotate(${Math.sin(g / 5) * 10}deg)` }}>{J.emoji}</div>
        </div>
        <div style={{ position: "absolute", right: 30, bottom: 40 }}><Stamp at={20} size={44} color={P.red} rot={-6}>CERTIFIED GROAN-WORTHY</Stamp></div>
      </PaperCard>
    );
  };

  const Setup: (k: number) => React.FC = (k) => () => {
    const g = useTwos();
    const j = J.jokes[k];
    return (
      <PaperCard seed={`j${J.n}s${k}`} rot={k % 2 ? 1 : -1} tag={TAG}>
        <Hand size={46} color={P.mustard}>joke {k + 1} of 3 · the setup…</Hand>
        <div style={{ marginTop: 40, fontSize: fit(j.setup, 104), fontWeight: 900, lineHeight: 1.08 }}>{j.setup}</div>
        <div style={{ display: "flex", gap: 30, marginTop: 60, justifyContent: "center" }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ fontSize: 130, fontWeight: 900, color: P.teal, transform: `translateY(${-Math.abs(Math.sin((g + i * 8) / 7)) * 28}px)` }}>?</div>)}
        </div>
      </PaperCard>
    );
  };

  const Punch: (k: number) => React.FC = (k) => () => {
    const g = useTwos();
    const j = J.jokes[k];
    const slap = interpolate(g, [0, 8], [2.2, 1], clamp);
    const end = Math.round((segEnd(`p${k + 1}`) - seg(`p${k + 1}`)) * FPS);
    return (
      <PaperCard seed={`j${J.n}p${k}`} rot={k % 2 ? -1 : 1} tag={TAG}>
        <Hand size={46} color={P.mustard}>the punchline:</Hand>
        <div style={{ marginTop: 34, padding: "26px 32px", background: `${P.mustard}55`, border: `6px solid ${P.ink}`, borderRadius: 22, fontSize: fit(j.punch, 78), fontWeight: 900, lineHeight: 1.1, transform: `rotate(${k % 2 ? -1.5 : 1.5}deg) scale(${slap})` }}>
          {j.punch}
        </div>
        <div style={{ fontSize: 130, textAlign: "center", marginTop: 26, transform: `rotate(${Math.sin(g / 3) * 14}deg)` }}>{j.emoji}</div>
        <ComicBurst text="BA-DUM-TSS!" at={end + 6} x={620} y={560} color={P.red} size={0.75} dur={80} />
        <Confetti at={end + 6} n={40} />
        <Sequence from={end + 6}><Audio src={staticFile("brand/rimshot.wav")} volume={0.75} /></Sequence>
      </PaperCard>
    );
  };

  const hk = CAST.find((c) => c.id === J.heckler.id)!;
  const Heckle: React.FC = () => {
    const g = useTwos();
    const s = interpolate(g, [0, 10], [0.3, 1], clamp);
    return (
      <PaperCard seed={`j${J.n}h`} rot={-2} tag={TAG}>
        <div style={{ fontSize: 110, fontWeight: 900, color: P.red, transform: `rotate(-4deg) scale(${s})`, transformOrigin: "left center" }}>HECKLER!</div>
        <Hand size={50} color={P.muted}>{hk.name[0] + hk.name.slice(1).toLowerCase()} from the front row:</Hand>
        <div style={{ marginTop: 30, padding: "26px 34px", background: "#fff", border: `6px solid ${P.ink}`, borderRadius: 40, borderBottomLeftRadius: 4, fontSize: fit(J.heckler.line, 66), fontWeight: 900, lineHeight: 1.12, color: P.ink, boxShadow: `8px 10px 0 ${hk.accent}88` }}>
          "{J.heckler.line}"
        </div>
        <div style={{ position: "absolute", right: 40, bottom: 50, fontFamily: HAND, fontSize: 54, color: P.teal, transform: "rotate(-5deg)" }}>tough crowd…</div>
      </PaperCard>
    );
  };

  const Closer: React.FC = () => {
    const g = useTwos();
    return (
      <PaperCard seed={`j${J.n}c`} rot={1.2} tag={TAG}>
        <Hand size={46} color={P.mustard}>and finally…</Hand>
        <div style={{ marginTop: 40, fontSize: fit(J.closer, 86), fontWeight: 900, lineHeight: 1.08 }}>{J.closer}</div>
        <div style={{ fontSize: 120, textAlign: "center", marginTop: 40, transform: `rotate(${Math.sin(g / 4) * 12}deg)` }}>🎤⬇️</div>
        <div style={{ position: "absolute", right: 30, bottom: 40 }}><Stamp at={16} size={46} color={P.green} rot={-8}>3 / 3 JOKES</Stamp></div>
      </PaperCard>
    );
  };

  const plates: Plate[] = [
    { t: 0, C: Opener, mood: "body", bouncy: "talk", tint: "#ec4899", chip: `AI JOKES #${J.n} · ${J.theme.toUpperCase()}` },
  ];
  [0, 1, 2].forEach((k) => {
    plates.push({ t: seg(`s${k + 1}`), C: Setup(k), mood: "body", from: k % 2 ? "right" : "left", bouncy: "wow", tint: TINTS[(k * 2) % 5], chip: `JOKE ${k + 1}/3 · SETUP` });
    plates.push({ t: seg(`p${k + 1}`), C: Punch(k), mood: "body", bouncy: "talk", tint: TINTS[(k * 2 + 1) % 5], chip: `JOKE ${k + 1}/3 · PUNCHLINE`, laugh: segEnd(`p${k + 1}`) + 0.1 });
    if (k === 1) plates.push({ t: seg("heckle"), C: Heckle, mood: "body", from: "right", bouncy: "bored", tint: hk.accent.slice(0, 7), chip: `HECKLER · ${hk.name.toUpperCase()}`, heckler: { id: J.heckler.id, expr: J.heckler.expr } });
  });
  plates.push({ t: seg("closer"), C: Closer, mood: "body", bouncy: "wink", tint: "#ec4899", chip: "LAST ONE", laugh: segEnd("closer") + 0.1 });

  const SHOW: Show = {
    presenter: CHARACTERS.bouncy,
    scene: "club",
    poster: { title: J.title, kicker: `COMEDY CLUB · AI JOKES #${J.n}` },
    plates,
  };
  return SHOW;
};
