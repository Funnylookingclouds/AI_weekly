import React from "react";
import { useCurrentFrame } from "remotion";
import words from "./data/first-car.words.json";
import meta from "./data/first-car.json";
import { FPS } from "./kit";

export type Word = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
export const WORDS = words as Word[];
export const META = meta as { chapters: { id: string; title: string; start: number }[]; segments: { id: string; start: number; end: number }[]; total: number };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const segS = (id: string) => META.segments.find((s) => s.id === id)!.start;
export const segE = (id: string) => META.segments.find((s) => s.id === id)!.end;
/** absolute seconds of the nth word in seg starting with prefix */
export const wAbs = (seg: string, prefix: string, nth = 0) => {
  const p = norm(prefix);
  const hits = WORDS.filter((w) => w.segment === seg && norm(w.word).startsWith(p));
  if (!hits[nth]) throw new Error(`no word ${prefix}#${nth} in ${seg}`);
  return hits[nth].start;
};
export const SceneCtx = React.createContext(0);
/** inside a scene: local frame of a word / a segment start */
export const useT = () => {
  const t0 = React.useContext(SceneCtx);
  const f = useCurrentFrame();
  return {
    f,
    t: t0 + f / FPS,
    w: (seg: string, prefix: string, nth = 0) => Math.round((wAbs(seg, prefix, nth) - t0) * FPS),
    s: (seg: string) => Math.round((segS(seg) - t0) * FPS),
    e: (seg: string) => Math.round((segE(seg) - t0) * FPS),
  };
};
