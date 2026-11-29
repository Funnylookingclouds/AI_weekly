/**
 * Studio v4 – "life" helpers shared by the Margin & Kip rigs:
 * irregular blinks, eye saccades (snap + hold), line-boil seeds and word-timed lip-sync.
 */
import { random } from "remotion";

export const FPS4 = 60;
export const W4 = 1080, H4 = 1920;
export const clamp4 = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const PAL = {
  paper: "#f3ead6", paper2: "#fbf6ea", ink: "#2b2622", teal: "#1d8a8a", tealD: "#145f63",
  mustard: "#d9a227", red: "#b4483b", wax: "#a3241b", candle: "#ffd99a",
};
export const HAND4 = "Caveat, cursive";

/** irregular blink: 0 = open, 1 = closed. Gaps of 1.8–4.6 s, sometimes a double blink. */
export const blinkAt = (f: number, seed: string) => {
  let t = Math.floor(random(`${seed}b0`) * 90);
  for (let i = 0; i < 400 && t <= f; i++) {
    const len = 7;
    if (f < t + len) return Math.sin(((f - t) / len) * Math.PI);
    const dbl = random(`${seed}d${i}`) < 0.18;
    t += dbl ? 12 : Math.round(FPS4 * (1.8 + random(`${seed}g${i}`) * 2.8));
  }
  return 0;
};

/** eye saccades: gaze snaps to a new point every 0.5–1.6 s (fast 4-frame ease), with micro-jitter. */
export const saccade = (f: number, seed: string, bias = { x: 0, y: 0 }, range = 0.8) => {
  let t = 0, i = 0, prev = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  while (i < 600) {
    const next = t + Math.round(FPS4 * (0.5 + random(`${seed}s${i}`) * 1.1));
    if (f < next) break;
    prev = cur;
    cur = { x: (random(`${seed}x${i}`) - 0.5) * 2 * range, y: (random(`${seed}y${i}`) - 0.5) * range };
    t = next; i++;
  }
  const k = Math.min(1, (f - t) / 4);
  const e = 1 - (1 - k) ** 3;
  return { x: bias.x + prev.x + (cur.x - prev.x) * e, y: bias.y + prev.y + (cur.y - prev.y) * e };
};

/** stop-motion line boil: seed changes every `hold` frames (5 = 12 fps on 60). */
export const boilSeed = (f: number, hold = 5, states = 3) => Math.floor(f / hold) % states;

export type Word4 = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };

/** viseme-ish lip-sync for one speaker: open 0..1, round −1..1 (ee … oo), stress 0..1 */
export const lips = (words: Word4[], t: number, speaker: string) => {
  const w = words.find((x) => x.segment.startsWith(speaker) && t >= x.start && t <= x.end + 0.04);
  if (!w) return { open: 0, round: 0, stress: 0, talking: false };
  const syll = Math.max(1, Math.round(w.word.replace(/[^aeiouy]/gi, "").length * 0.8));
  const ph = Math.min(0.999, Math.max(0, (t - w.start) / Math.max(0.08, w.end - w.start)));
  const open = 0.25 + 0.75 * Math.abs(Math.sin(ph * Math.PI * syll));
  const vs = w.word.toLowerCase().replace(/[^aeiouyw]/g, "") || "a";
  const v = vs[Math.floor(ph * vs.length)];
  const round = "ouw".includes(v) ? 1 : "eiy".includes(v) ? -0.6 : 0;
  const stress = (w.keyword ? 1 : 0.35) * Math.max(0, 1 - ph * 1.6);
  return { open, round, stress, talking: true };
};
