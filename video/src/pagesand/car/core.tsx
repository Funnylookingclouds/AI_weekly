/** Pagesand style-shift pilot – shared timing, fonts and effects. Absolute-frame based (no Sequences inside eras). */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, Easing } from "remotion";
import words from "../data/pagesand-car-full.words.json";
import meta from "../data/pagesand-car-full.json";
import "@fontsource/im-fell-english/400.css";
import "@fontsource/im-fell-english/400-italic.css";
import "@fontsource/limelight/400.css";
import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/700.css";
import "@fontsource/pacifico/400.css";
import "@fontsource/monoton/400.css";
import "@fontsource/orbitron/700.css";
import "@fontsource/orbitron/900.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/caveat-brush/400.css";
import "@fontsource/vt323/400.css";
import "@fontsource/alfa-slab-one/400.css";
import "@fontsource/shrikhand/400.css";
import "@fontsource/bungee/400.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/900.css";
import "@fontsource/press-start-2p/400.css";

export const FPS = 30, W = 1920, H = 1080;
export const F = {
  brush: "'Caveat Brush', cursive", fell: "'IM Fell English', serif", lime: "Limelight, serif", fred: "Fredoka, sans-serif",
  paci: "Pacifico, cursive", mono: "Monoton, sans-serif", orb: "Orbitron, sans-serif", grot: "'Space Grotesk', sans-serif",
  cin: "Cinzel, serif", vt: "VT323, monospace", slab: "'Alfa Slab One', serif",
  groovy: "Shrikhand, cursive", bungee: "Bungee, sans-serif", aero: "Nunito, sans-serif", pixel: "'Press Start 2P', monospace",
};
export { Easing };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const sp = (f: number, d = 12, s = 150) => spring({ frame: f, fps: FPS, config: { damping: d, stiffness: s } });
export const lerp = (f: number, a: number, b: number, from: number, to: number, e = ease) => interpolate(f, [a, b], [from, to], { ...clamp, easing: e });
export const rnd = (s: string | number) => random(String(s));

export type Word = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
export const WORDS = words as Word[];
export type Chap = { id: string; title: string; start: number; end: number; voice: string };
export const META = meta as unknown as { chapters: Chap[]; segments: { id: string; start: number; end: number }[]; total: number };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** absolute frame of the nth word in segment starting with prefix */
export const wf = (seg: string, prefix: string, nth = 0) => {
  const p = norm(prefix);
  const hits = WORDS.filter((w) => w.segment === seg && norm(w.word).startsWith(p));
  if (!hits[nth]) throw new Error(`no word ${prefix}#${nth} in ${seg}`);
  return Math.round(hits[nth].start * FPS);
};
export const sf = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.start * FPS);
export const ERA_IDS = ["cold", "ink", "silent", "fifties", "seventies", "eighties", "nineties", "y2k", "today", "end"] as const;
export type EraId = typeof ERA_IDS[number];
export const TRANS = 27; // transition frames before an era's first word
export const chap = (id: EraId) => META.chapters.find((c) => c.id === id)!;
/** first frame of an era (its transition starts here) */
export const eraStart = (id: EraId) => { if (id === "cold") return 0; const i = ERA_IDS.indexOf(id); return Math.round((chap(ERA_IDS[i - 1]).end + (i === 1 ? 1.5 : 0.4)) * FPS); };
/** first spoken word of an era */
export const eraVoice = (id: EraId) => Math.round(chap(id).start * FPS);
export const LAST_WORD = Math.round(WORDS[WORDS.length - 1].end * FPS);
export const ENDSCREEN = sf("end_cta") - 12;
export const PILOT_DURATION = ENDSCREEN + 26 * FPS;
export const isSandy = (seg: string) => seg.includes("sandy");
export const eraEnd = (id: EraId) => { const i = ERA_IDS.indexOf(id); return i === ERA_IDS.length - 1 ? PILOT_DURATION : eraStart(ERA_IDS[i + 1]); };
export const eraAt = (f: number): EraId => [...ERA_IDS].reverse().find((e) => f >= eraStart(e)) ?? "cold";

/** pop-in helper: returns 0..1 spring after frame a (0 before) */
export const pop = (f: number, a: number, d = 10, s = 180) => (f < a ? 0 : sp(f - a, d, s));
/** on for frames [a, b) */
export const on = (f: number, a: number, b = 1e9) => f >= a && f < b;

/** camera shake (decaying) after impact frame */
export const shake = (f: number, at: number, amp = 18, len = 14) => {
  const k = f - at; if (k < 0 || k > len) return { x: 0, y: 0 };
  const a = amp * (1 - k / len);
  return { x: Math.sin(k * 2.7) * a, y: Math.cos(k * 3.3) * a * 0.7 };
};

/** film/paper grain overlay */
export const Grain: React.FC<{ o?: number; seedEvery?: number; tint?: [number, number, number]; blend?: React.CSSProperties["mixBlendMode"]; id: string; freq?: number }> = ({ o = 0.3, seedEvery = 2, tint = [0.3, 0.25, 0.2], blend = "multiply", id, freq = 0.85 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none", mixBlendMode: blend }}>
      <filter id={id}><feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="2" seed={Math.floor(f / seedEvery) % 7} /><feColorMatrix values={`0 0 0 0 ${tint[0]}  0 0 0 0 ${tint[1]}  0 0 0 0 ${tint[2]}  0 0 0 0.35 0`} /></filter>
      <rect width={W} height={H} filter={`url(#${id})`} />
    </svg>
  );
};
export const Vignette: React.FC<{ a?: number; c?: string; inner?: number }> = ({ a = 0.5, c = "0,0,0", inner = 50 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 75% 70% at 50% 48%, transparent ${inner}%, rgba(${c},${a}) 100%)` }} />
);

/** rolling number */
export const roll = (f: number, a: number, b: number, from: number, to: number) => Math.round(lerp(f, a, b, from, to, Easing.out(Easing.cubic)));
export const fmt = (n: number) => n.toLocaleString("en-US");

/** mishap counter data: frame each mishap is stamped */
export const MISHAPS = () => [
  { n: 1, at: wf("ink_01", "mishap"), what: "THE WALL", era: "ink" as EraId },
  { n: 2, at: wf("ink_light", "mishap"), what: "GAS LIGHT", era: "ink" as EraId },
  { n: 3, at: wf("silent_01", "mishap"), what: "SPEEDING", era: "silent" as EraId },
  { n: 4, at: wf("silent_02", "mishap"), what: "THE CRANK", era: "silent" as EraId },
  { n: 5, at: wf("fifties_01", "mishap"), what: "NO BELTS", era: "fifties" as EraId },
  { n: 6, at: wf("seventies_01", "mishap"), what: "NO FUEL", era: "seventies" as EraId },
  { n: 7, at: wf("eighties_01", "mishap"), what: "BANKRUPT", era: "eighties" as EraId },
  { n: 8, at: wf("nineties_01", "mishap"), what: "THE MOOSE", era: "nineties" as EraId },
  { n: 9, at: wf("y2k_01", "mishap"), what: "CRUSHED", era: "y2k" as EraId },
  { n: 10, at: wf("y2k_darpa", "mishap"), what: "NO WINNER", era: "y2k" as EraId },
];
