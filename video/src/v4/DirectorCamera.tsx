/**
 * <DirectorCamera /> – automated shot switching for Studio v4.
 *   BOOK_ESTABLISH  – the open book on the candlelit desk, slow push
 *   WORLD_25D_WIDE  – wide on the 2.5D diorama, handheld drift
 *   WORLD_25D_MID   – mid shot on a focus point (props, evidence)
 *   TIGHT_PORTRAIT  – 1.5–1.75× punch-in on Margin's or Kip's face, shallow DOF on the far planes
 * Shots spring into each other (snappy for portraits), keep a continuous push-in, and pulse on keywords.
 * Also exports <Lighting/>: warm volumetric spot cone + dust motes, cyan/magenta rim lights, vignette.
 */
import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame } from "remotion";
import { Cam } from "./ParallaxWorld25D";
import { FPS4, W4, H4 } from "./life";
import { MARGIN_HEAD } from "./rigs/Margin";
import { KIP_HEAD } from "./rigs/Kip";

export type ShotKind = "BOOK_ESTABLISH" | "WORLD_25D_WIDE" | "WORLD_25D_MID" | "TIGHT_PORTRAIT";
export type Anchor = { x: number; y: number; size: number };
export type Anchors = { margin: Anchor; kip: Anchor };
export type CamShot = { start: number; set: string; cam: ShotKind; target?: "margin" | "kip"; focus?: [number, number]; z?: number };

export const headOf = (who: "margin" | "kip", a: Anchors) => {
  const an = a[who], h = who === "margin" ? MARGIN_HEAD : KIP_HEAD;
  return { x: an.x + h.x * an.size, y: an.y + h.y * an.size };
};

export const shotCam = (s: CamShot, a: Anchors): Cam => {
  switch (s.cam) {
    case "BOOK_ESTABLISH": return { x: s.focus?.[0] ?? W4 / 2, y: s.focus?.[1] ?? H4 / 2, z: s.z ?? 1, dof: 0 };
    case "WORLD_25D_WIDE": return { x: s.focus?.[0] ?? W4 / 2, y: s.focus?.[1] ?? H4 / 2, z: s.z ?? 1.02, dof: 0 };
    case "WORLD_25D_MID": return { x: s.focus?.[0] ?? W4 / 2, y: s.focus?.[1] ?? H4 / 2, z: s.z ?? 1.3, dof: 1.5 };
    case "TIGHT_PORTRAIT": {
      const h = headOf(s.target ?? "margin", a);
      // zoom so the face fills ~⅓ of the frame (scaled by the actor's size), face parked at y≈640
      const z = s.z ?? (s.target === "kip" ? 2.5 * (320 / a.kip.size) : 2.1 * (860 / a.margin.size));
      return { x: h.x, y: h.y + (H4 / 2 - 640) / z, z, dof: 4 };
    }
  }
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** camera for frame f: springs from the previous shot (same set) into the current one */
export const directorCam = (f: number, shots: CamShot[], anchorsFor: (s: CamShot) => Anchors, punches: number[] = []): { cam: Cam; shot: CamShot; idx: number } => {
  let idx = 0;
  shots.forEach((s, i) => { if (f >= s.start) idx = i; });
  const s = shots[idx];
  const target = shotCam(s, anchorsFor(s));
  const prev = idx > 0 && shots[idx - 1].set === s.set ? shotCam(shots[idx - 1], anchorsFor(shots[idx - 1])) : target;
  const snappy = s.cam === "TIGHT_PORTRAIT" || shots[idx - 1]?.cam === "TIGHT_PORTRAIT";
  const k = spring({ frame: f - s.start, fps: FPS4, config: snappy ? { damping: 15, stiffness: 170, mass: 0.7 } : { damping: 20, stiffness: 70 } });
  const local = (f - s.start) / FPS4;
  const push = 1 + Math.min(local, 6) * 0.012;
  const punch = punches.reduce((acc, p) => acc + (f >= p && f < p + 24 ? 0.045 * Math.sin(((f - p) / 24) * Math.PI) : 0), 0);
  const drift = { x: Math.sin(f / 71) * 10 + Math.sin(f / 23) * 2, y: Math.cos(f / 89) * 8 };
  return {
    idx, shot: s,
    cam: {
      x: lerp(prev.x, target.x, k) + drift.x,
      y: lerp(prev.y, target.y, k) + drift.y,
      z: lerp(prev.z, target.z, k) * push + punch,
      rot: Math.sin(f / 97) * 0.4,
      dof: lerp(prev.dof ?? 0, target.dof ?? 0, k),
    },
  };
};

/** volumetric lighting pass (screen-space) */
export const Lighting: React.FC<{ warm?: string; rimL?: string; rimR?: string; spot?: { x: number; y: number }; vignette?: number; rim?: number }> = ({ warm = "#ffd99a", rimL = "#ff3fa4", rimR = "#22d3ee", spot = { x: 540, y: -120 }, vignette = 0.65, rim = 0.45 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W4} height={H4} style={{ position: "absolute", mixBlendMode: "screen", opacity: 0.5 }}>
        <defs><linearGradient id="v4cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={warm} stopOpacity={0.85} /><stop offset="1" stopColor={warm} stopOpacity={0} /></linearGradient></defs>
        <path d={`M${spot.x - 60} ${spot.y} L${spot.x + 60} ${spot.y} L${spot.x + 640} ${H4} L${spot.x - 640} ${H4} Z`} fill="url(#v4cone)" style={{ filter: "blur(30px)" }} />
      </svg>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: rim, background: `radial-gradient(ellipse 45% 55% at -5% 60%, ${rimL}cc, transparent 70%), radial-gradient(ellipse 45% 55% at 105% 55%, ${rimR}cc, transparent 70%)` }} />
      <svg width={W4} height={H4} style={{ position: "absolute", mixBlendMode: "screen" }}>
        {[...Array(46)].map((_, i) => {
          const y0 = (random(`dm${i}`) * H4 - f * (0.4 + random(`dv${i}`))) % H4; const y = y0 < 0 ? y0 + H4 : y0;
          const spread = 60 + (y / H4) * 560; const x = spot.x + (random(`dx${i}`) - 0.5) * 2 * spread + Math.sin(f / 40 + i) * 14;
          return <circle key={i} cx={x} cy={y} r={1.5 + random(`dr${i}`) * 3} fill={warm} opacity={0.25 + 0.35 * Math.sin(f / 18 + i)} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, transparent 48%, rgba(10,5,2,${vignette}) 100%)` }} />
    </AbsoluteFill>
  );
};
