/**
 * <ParallaxWorld25D /> – four true Z-depth planes driven by one camera.
 *   bgFar 0.25× · midIsometric 0.6× · characterStage 1.0× · fgProps 1.35×
 * Camera = { x, y } focus point in stage coordinates + zoom z. Each plane moves/zooms by its depth factor,
 * so the stage plane maps the focus exactly to screen centre while far planes lag and the foreground leads.
 * `dof` blurs every plane except the stage (shallow depth of field for portraits).
 *
 * Also: iso() helpers + <IsoBox/> for extruded isometric cardstock sets, and <PortalDive/>,
 * the 12–18 frame match-cut that pushes the camera through an object on the page into a world.
 */
import React from "react";
import { AbsoluteFill, interpolate, Easing } from "remotion";
import { PAL, W4, H4, clamp4 } from "./life";

export type Cam = { x: number; y: number; z: number; rot?: number; dof?: number };
export const DEPTH = { bgFar: 0.25, mid: 0.6, stage: 1, fg: 1.35 } as const;

export const planeStyle = (cam: Cam, d: number, blur = 0): React.CSSProperties => {
  const zd = Math.max(0.2, 1 + (cam.z - 1) * d);
  const tx = (W4 / 2 - cam.x) * d, ty = (H4 / 2 - cam.y) * d;
  return {
    position: "absolute", inset: 0,
    transformOrigin: `${cam.x}px ${cam.y}px`,
    transform: `translate(${tx}px, ${ty}px) scale(${zd}) rotate(${(cam.rot ?? 0) * d}deg)`,
    filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
  };
};

export const ParallaxWorld25D: React.FC<{
  cam: Cam; bgFar?: React.ReactNode; mid?: React.ReactNode; stage?: React.ReactNode; fg?: React.ReactNode; bg?: string;
}> = ({ cam, bgFar, mid, stage, fg, bg = "#0b0712" }) => {
  const dof = cam.dof ?? 0;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <div style={planeStyle(cam, DEPTH.bgFar, 1.2 + dof * 1.2)}>{bgFar}</div>
      <div style={planeStyle(cam, DEPTH.mid, dof * 0.8)}>{mid}</div>
      <div style={planeStyle(cam, DEPTH.stage)}>{stage}</div>
      <div style={planeStyle(cam, DEPTH.fg, 7 + dof * 1.5)}>{fg}</div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ isometric cardstock kit
export const ISO_S = 120;
export const iso = (i: number, j: number, k: number, s = ISO_S) => ({ x: (i - j) * s * 0.866, y: (i + j) * s * 0.5 - k * s });
const pt = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;

/** extruded iso box (w × d footprint, h tall) with ink outlines; draw back-to-front */
export const IsoBox: React.FC<{ i: number; j: number; w?: number; d?: number; h: number; top: string; left: string; right: string; s?: number; stroke?: string; children?: React.ReactNode }> = ({ i, j, w = 1, d = 1, h, top, left, right, s = ISO_S, stroke = PAL.ink }) => {
  const a = iso(i, j, h, s), b = iso(i + w, j, h, s), c = iso(i + w, j + d, h, s), e = iso(i, j + d, h, s);
  const b0 = iso(i + w, j, 0, s), c0 = iso(i + w, j + d, 0, s), e0 = iso(i, j + d, 0, s);
  return (
    <g>
      <polygon points={`${pt(e)} ${pt(c)} ${pt(c0)} ${pt(e0)}`} fill={left} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
      <polygon points={`${pt(c)} ${pt(b)} ${pt(b0)} ${pt(c0)}`} fill={right} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
      <polygon points={`${pt(a)} ${pt(b)} ${pt(c)} ${pt(e)}`} fill={top} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** checkered iso floor */
export const IsoFloor: React.FC<{ n: number; m: number; a: string; b: string; s?: number }> = ({ n, m, a, b, s = ISO_S }) => (
  <g>
    {[...Array(n)].flatMap((_, i) => [...Array(m)].map((__, j) => {
      const p = [iso(i, j, 0, s), iso(i + 1, j, 0, s), iso(i + 1, j + 1, 0, s), iso(i, j + 1, 0, s)];
      return <polygon key={`${i}-${j}`} points={p.map(pt).join(" ")} fill={(i + j) % 2 ? a : b} stroke="#00000030" strokeWidth={2} />;
    }))}
  </g>
);

// ------------------------------------------------------------------ portal dive (match cut)
/**
 * Renders `from` while pushing the camera into (px, py); a circular iris of `to` grows out of that point
 * and takes over. `k` = 0..1 over 12–18 frames. Radial ink streaks sell the speed.
 */
export const PortalDive: React.FC<{ k: number; px: number; py: number; from: React.ReactNode; to: React.ReactNode }> = ({ k, px, py, from, to }) => {
  const zoom = interpolate(k, [0, 1], [1, 9], { ...clamp4, easing: Easing.in(Easing.cubic) });
  const r = interpolate(k, [0.15, 1], [0, 1500], { ...clamp4, easing: Easing.in(Easing.quad) });
  const back = interpolate(k, [0.15, 1], [1.5, 1], clamp4);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: `${px}px ${py}px`, transform: `translate(${(W4 / 2 - px) * Math.min(1, k * 1.6)}px, ${(H4 / 2 - py) * Math.min(1, k * 1.6)}px) scale(${zoom})`, filter: `blur(${(k * 6).toFixed(1)}px)` }}>{from}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r}px at ${W4 / 2}px ${H4 / 2}px)`, transform: `scale(${back})` }}>{to}</AbsoluteFill>
      <svg width={W4} height={H4} style={{ position: "absolute", opacity: Math.sin(k * Math.PI) }}>
        {[...Array(28)].map((_, i) => { const a = (i / 28) * Math.PI * 2; const r1 = 120 + k * 500, r2 = r1 + 260 + (i % 3) * 90; return <line key={i} x1={W4 / 2 + Math.cos(a) * r1} y1={H4 / 2 + Math.sin(a) * r1} x2={W4 / 2 + Math.cos(a) * r2} y2={H4 / 2 + Math.sin(a) * r2} stroke={i % 2 ? PAL.paper : PAL.ink} strokeWidth={6} strokeLinecap="round" />; })}
      </svg>
    </AbsoluteFill>
  );
};
