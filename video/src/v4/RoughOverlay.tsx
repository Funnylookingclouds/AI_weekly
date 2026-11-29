/**
 * <RoughOverlay /> – deterministic roughjs fountain-pen ink keyed to word timestamps (frames).
 * Self-drawing strokes (stroke-dashoffset), 3-state line boil on twos, red wax/ink stamps that slam in
 * with a 4-frame micro camera shake (use `stampShake` on the camera), handwritten labels, ink threads.
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, Easing } from "remotion";
// @ts-expect-error – roughjs bundled build has no matching type entry
import rough from "roughjs/bundled/rough.cjs.js";
import { FONT } from "../theme";
import { PAL, HAND4, boilSeed, clamp4 } from "./life";

const gen = rough.generator();
type Base = { at: number; dur?: number; color?: string; width?: number; until?: number };

const InkPaths: React.FC<Base & { make: (seed: number) => unknown; rough?: number }> = ({ make, at, dur = 18, color = PAL.red, width = 7, until }) => {
  const f = useCurrentFrame();
  const seed = 1 + boilSeed(f, 6, 3);
  const paths = useMemo(() => gen.toPaths(make(seed)) as { d: string }[], [seed, make]);
  if (f < at || (until !== undefined && f > until + 8)) return null;
  const k = interpolate(f, [at, at + dur], [1, 0], { ...clamp4, easing: Easing.out(Easing.cubic) });
  const fade = until !== undefined ? interpolate(f, [until, until + 8], [1, 0], clamp4) : 1;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: fade, filter: "drop-shadow(2px 3px 0 #0004)", pointerEvents: "none" }}>
      {paths.map((p, i) => <path key={i} d={p.d} pathLength={1} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={k} />)}
    </svg>
  );
};

export const RoughCircle: React.FC<Base & { cx: number; cy: number; rx: number; ry: number }> = ({ cx, cy, rx, ry, ...p }) => {
  const make = useMemo(() => (seed: number) => gen.ellipse(cx, cy, rx * 2, ry * 2, { seed, roughness: 1.8, bowing: 1.5, curveStepCount: 14 }), [cx, cy, rx, ry]);
  return <InkPaths {...p} make={make} />;
};

export const RoughArrow: React.FC<Base & { x1: number; y1: number; x2: number; y2: number; bend?: number }> = ({ x1, y1, x2, y2, bend = 0.18, ...p }) => {
  const make = useMemo(() => (seed: number) => {
    const mx = (x1 + x2) / 2 + (y2 - y1) * bend, my = (y1 + y2) / 2 - (x2 - x1) * bend;
    const a = Math.atan2(y2 - my, x2 - mx), L = 44;
    const h1 = [x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], h2 = [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)];
    return gen.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2} M${h1[0]} ${h1[1]} L${x2} ${y2} L${h2[0]} ${h2[1]}`, { seed, roughness: 1.3, bowing: 1 });
  }, [x1, y1, x2, y2, bend]);
  return <InkPaths {...p} make={make} />;
};

/** red "evidence thread" through a list of points (like string on a cork board), with pin heads */
export const RoughThread: React.FC<Base & { pts: [number, number][] }> = ({ pts, ...p }) => {
  const f = useCurrentFrame();
  const make = useMemo(() => (seed: number) => gen.linearPath(pts, { seed, roughness: 1.1, bowing: 2 }), [pts]);
  const per = (p.dur ?? 30) / Math.max(1, pts.length - 1);
  return (
    <>
      <InkPaths {...p} make={make} />
      {f >= p.at && (p.until === undefined || f <= p.until) && pts.map(([x, y], i) => f >= p.at + i * per && (
        <div key={i} style={{ position: "absolute", left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: 11, background: p.color ?? PAL.red, border: `3px solid ${PAL.ink}`, transform: `scale(${interpolate(f - p.at - i * per, [0, 4, 7], [0, 1.4, 1], clamp4)})` }} />
      ))}
    </>
  );
};

/** collapsing timeline: a rough line whose tick labels slide toward the "now" end */
export const RoughUnderline: React.FC<Base & { x: number; y: number; w: number }> = ({ x, y, w, ...p }) => {
  const make = useMemo(() => (seed: number) => gen.path(`M${x} ${y} Q${x + w / 2} ${y + 10} ${x + w} ${y - 4}`, { seed, roughness: 1.5 }), [x, y, w]);
  return <InkPaths {...p} make={make} />;
};

/** wax/ink stamp slam; pair with stampShake(frame, at) on the camera */
export const InkStamp: React.FC<{ at: number; text: string; x: number; y: number; color?: string; rot?: number; size?: number; until?: number; sub?: string }> = ({ at, text, x, y, color = PAL.red, rot = -9, size = 54, until, sub }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f > until + 6)) return null;
  const s = interpolate(f - at, [0, 5, 9], [2.6, 0.92, 1], clamp4);
  const o = until !== undefined ? interpolate(f, [until, until + 6], [0.95, 0], clamp4) : 0.95;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${s})`, padding: "8px 26px", border: `8px double ${color}`, borderRadius: 14, color, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 4, background: "#fbf6eae0", opacity: o, whiteSpace: "nowrap", textAlign: "center", lineHeight: 1, filter: "url(#v4inkrough)", boxShadow: "0 6px 0 #0002" }}>
      {text}{sub && <div style={{ fontSize: size * 0.42, letterSpacing: 2, marginTop: 4 }}>{sub}</div>}
    </div>
  );
};
export const stampShake = (f: number, at: number) => (f >= at && f < at + 4 ? (random(`sh${at}-${f}`) - 0.5) * 22 : 0);

/** handwritten label that writes itself on (clip reveal left→right) */
export const InkLabel: React.FC<{ at: number; text: string; x: number; y: number; color?: string; size?: number; rot?: number; until?: number; dur?: number }> = ({ at, text, x, y, color = PAL.red, size = 60, rot = -4, until, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f > until + 6)) return null;
  const k = interpolate(f, [at, at + dur], [0, 100], clamp4);
  const o = until !== undefined ? interpolate(f, [until, until + 6], [1, 0], clamp4) : 1;
  return <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, fontFamily: HAND4, fontWeight: 700, fontSize: size, color, clipPath: `inset(-20% ${100 - k}% -20% -5%)`, opacity: o, whiteSpace: "nowrap", textShadow: "0 2px 0 #fff8" }}>{text}</div>;
};

/** the shared SVG filter used by stamps (put once per composition) */
export const InkDefs: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}><defs>
      <filter id="v4inkrough"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={boilSeed(f, 6, 2)} /><feDisplacementMap in="SourceGraphic" scale="5" /></filter>
    </defs></svg>
  );
};

/** fx spec used by episode JSON → rendered by <RoughOverlay fx=... /> */
export type Fx =
  | { k: "stamp"; at: number; until?: number; text: string; sub?: string; x: number; y: number; rot?: number; size?: number; color?: string }
  | { k: "circle"; at: number; until?: number; cx: number; cy: number; rx: number; ry: number; color?: string; width?: number }
  | { k: "arrow"; at: number; until?: number; x1: number; y1: number; x2: number; y2: number; color?: string; width?: number; bend?: number }
  | { k: "thread"; at: number; until?: number; pts: [number, number][]; color?: string; width?: number; dur?: number }
  | { k: "label"; at: number; until?: number; text: string; x: number; y: number; color?: string; size?: number; rot?: number }
  | { k: "underline"; at: number; until?: number; x: number; y: number; w: number; color?: string; width?: number };

const colorOf = (c?: string) => (c && c in PAL ? (PAL as Record<string, string>)[c] : c);
export const RoughOverlay: React.FC<{ fx: Fx[] }> = ({ fx }) => (
  <>
    {fx.map((e, i) => {
      const c = colorOf(e.color);
      switch (e.k) {
        case "stamp": return <InkStamp key={i} {...e} color={c} />;
        case "circle": return <RoughCircle key={i} {...e} color={c} />;
        case "arrow": return <RoughArrow key={i} {...e} color={c} />;
        case "thread": return <RoughThread key={i} {...e} color={c} />;
        case "label": return <InkLabel key={i} {...e} color={c} />;
        case "underline": return <RoughUnderline key={i} {...e} color={c} />;
      }
    })}
  </>
);
