/** Hybrid inserts for the car episode: 3D / stickman scenes time-warped onto the approved voiceover.
 * Each insert = list of segments [episode e0..e1] → [scene-local t0..t1] (linear inside, may jump between segments). */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, interpolate } from "remotion";
import { wf, sf, clamp } from "./core";
import { World3D } from "../car3d/Car3DTest";
import { StickWorld } from "../car3d/StickTest";

type Seg = [number, number, number, number];         // e0, e1, t0, t1
type Ins = { id: "crash" | "engine" | "stick" | "route"; light: boolean; segs: Seg[] };

let CACHE: Ins[] | null = null;
export const INSERTS = (): Ins[] => CACHE ?? (CACHE = [
  { id: "crash", light: false, segs: [
    [sf("ink_01") - 4, wf("ink_01", "1769") + 18, 120, 207],
    [wf("ink_01", "1769") + 18, wf("ink_01", "nicolas"), 207, 226],
    [wf("ink_01", "nicolas"), wf("ink_01", "steam"), 226, 262],
    [wf("ink_01", "steam"), wf("ink_01", "top"), 262, 327],
    [wf("ink_01", "top"), wf("ink_01", "steering"), 327, 393],
    [wf("ink_01", "steering"), wf("ink_01", "legend"), 393, 447],
    [wf("ink_01", "legend"), wf("ink_01", "wall"), 447, 482],
    [wf("ink_01", "wall"), sf("ink_light") - 8, 482, 545],
  ] },
  { id: "engine", light: true, segs: [
    [sf("ink_patent") - 4, wf("ink_patent", "patents"), 514, 548],
    [wf("ink_patent", "patents"), wf("ink_patent", "gas"), 548, 640],
    [wf("ink_patent", "gas"), wf("ink_patent", "modern"), 675, 735],
    [wf("ink_patent", "modern"), wf("ink_patent", "problem"), 735, 837],
    [wf("ink_patent", "problem"), sf("ink_02") - 6, 837, 885],
  ] },
  { id: "stick", light: true, segs: [
    [sf("ink_02") - 6, wf("ink_02", "takes"), 170, 250],
    [wf("ink_02", "takes"), wf("ink_02", "without"), 306, 334],
    [wf("ink_02", "without"), wf("ink_02", "packs"), 363, 406],
    [wf("ink_02", "packs"), wf("ink_02", "drives") - 4, 735, 797],
  ] },
  { id: "route", light: false, segs: [
    [wf("ink_02", "drives") - 4, wf("ink_02", "hundred"), 930, 990],
    [wf("ink_02", "hundred"), wf("ink_02", "when"), 990, 1100],
    [wf("ink_02", "when"), wf("ink_02", "pharmacy"), 1100, 1173],
    [wf("ink_02", "pharmacy"), wf("ink_02", "when", 1) - 2, 1173, 1210],
  ] },
]);

export const insertAt = (f: number) => {
  for (const ins of INSERTS()) for (const [e0, e1, t0, t1] of ins.segs) if (f >= e0 && f < e1) return { ins, t: Math.round((t0 + ((f - e0) / (e1 - e0)) * (t1 - t0)) * 100) / 100 };
  return null;
};
/** episode frame where a scene-local frame t is reached (first match) */
const eAt = (id: Ins["id"], t: number) => { const ins = INSERTS().find((i) => i.id === id)!; for (const [e0, e1, t0, t1] of ins.segs) if (t >= t0 && t <= t1) return Math.round(e0 + ((t - t0) / (t1 - t0 || 1)) * (e1 - e0)); return ins.segs[0][0]; };
export const insertLight = (f: number) => insertAt(f)?.ins.light ?? false;

export const HybridInsert: React.FC<{ f: number }> = ({ f }) => {
  const hit = insertAt(f); if (!hit) return null;
  const { ins, t } = hit; const first = ins.segs[0][0], last = ins.segs[ins.segs.length - 1][1];
  const flash = Math.max(interpolate(f, [first, first + 6], [1, 0], clamp), interpolate(f, [last - 5, last], [0, 1], clamp));
  return <AbsoluteFill>
    {ins.id === "crash" && <World3D scene="A" t={t} />}
    {ins.id === "engine" && <World3D scene="B" t={t} />}
    {ins.id === "route" && <World3D scene="C" t={t} />}
    {ins.id === "stick" && <StickWorld f={t} />}
    <AbsoluteFill style={{ background: "#f2ecde", opacity: flash * 0.7 }} />
  </AbsoluteFill>;
};

const cue = (from: number, dir: string, src: string, vol = 0.6, dur = 90) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={dur}><Audio src={staticFile(`pagesand/${dir}/${src}.mp3`)} volume={vol} /></Sequence>;
export const HybridSfx: React.FC = () => <>{[
  cue(INSERTS()[0].segs[0][0], "car", "whoosh", 0.5), cue(eAt("crash", 207), "car", "vhs_glitch", 0.6), cue(eAt("crash", 234), "car", "sweep", 0.5), cue(wf("ink_01", "wall") + 1, "car", "crunch", 0.8),
  cue(INSERTS()[1].segs[0][0], "car", "whoosh", 0.5), cue(eAt("engine", 548), "car", "crt_on", 0.5), cue(eAt("engine", 675), "car", "tick", 0.5), cue(eAt("engine", 735), "car", "tick", 0.5), cue(eAt("engine", 841), "car", "stamp", 0.8),
  cue(INSERTS()[2].segs[0][0], "car", "whoosh", 0.5), cue(wf("ink_02", "takes") + 2, "carstick", "snore", 0.6, 30), cue(wf("ink_02", "without") + 4, "car", "stamp", 0.5), cue(eAt("stick", 742) - 6, "carstick", "putt", 0.9),
  cue(INSERTS()[3].segs[0][0], "car", "whoosh", 0.5), cue(eAt("route", 980), "car", "bloop", 0.5), cue(eAt("route", 1060), "car", "ding", 0.4), cue(eAt("route", 1094), "car", "ding", 0.5), cue(wf("ink_02", "pharmacy"), "car", "sparkle", 0.6),
]}</>;
