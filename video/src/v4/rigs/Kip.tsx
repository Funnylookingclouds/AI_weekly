/**
 * KIP – plucky origami crash-test daredevil (Studio v4, @pagesand).
 * Code-drawn low-poly rig folded from teal cardstock: faceted head shaded per facet (fake 3D via yaw),
 * big octagonal eyes, folded mustard cap + collar, pointer stick. Lip-sync, irregular blinks,
 * saccades, panic sweat, and slapstick `flat` (0..1 → pancake-thin, pops back when it returns to 0).
 * Origin = between the feet; `size` = rendered height in px.
 */
import React from "react";
import { PAL, blinkAt, boilSeed, saccade } from "../life";

export type KipMood = "happy" | "curious" | "panic" | "determined" | "shocked" | "sad";
export type KipPose = "idle" | "point" | "panic" | "balance" | "wave" | "cheer";

type Props = {
  f: number; size: number; mood?: KipMood; pose?: KipPose;
  open?: number; round?: number; stress?: number; look?: { x: number; y: number };
  yaw?: number; flat?: number; flip?: boolean; id?: string;
};

const LIGHT: [number, number, number] = [-0.45, -0.62, 0.64];
const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join("");
};
const facet = (cx: number, cy: number, pts: [number, number][], R: number, dark: string, light: string) => {
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length - cx, my = pts.reduce((s, p) => s + p[1], 0) / pts.length - cy;
  const nx = mx / R, ny = my / R, nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
  const l = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
  return mix(dark, light, l * 1.1);
};
const poly = (pts: [number, number][]) => pts.map((p) => p.join(",")).join(" ");

const BROW: Record<KipMood, [number, number]> = { happy: [-4, -4], curious: [-10, 2], panic: [-12, -12], determined: [8, 8], shocked: [-14, -14], sad: [-8, -8] };

export const Kip: React.FC<Props> = ({ f, size, mood = "happy", pose = "idle", open = 0, round = 0, stress = 0, look, yaw = 0, flat = 0, flip = false, id = "k" }) => {
  const bs = boilSeed(f);
  const gaze = look ?? saccade(f, `${id}gz`, { x: 0, y: 0 }, 0.9);
  const blink = mood === "shocked" || mood === "panic" ? 0 : blinkAt(f, `${id}bl`);
  const panic = mood === "panic";
  const shake = panic ? Math.sin(f / 1.3) * 3 : 0;
  const bob = Math.sin(f / 9) * (panic ? 4 : 2) - stress * 5;
  const yx = yaw * 26;
  const H = { x: yx * 0.3, y: -170 + bob };
  // ---------- head facets
  const O: [number, number][] = [...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; return [H.x + Math.cos(a) * 92, H.y + Math.sin(a) * 86]; });
  const I: [number, number][] = [...Array(5)].map((_, i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return [H.x + yx + Math.cos(a) * 46, H.y + Math.sin(a) * 42]; });
  const C: [number, number] = [H.x + yx * 1.3, H.y];
  const tris: [number, number][][] = [];
  for (let k = 0; k < 5; k++) {
    const k1 = (k + 1) % 5;
    tris.push([C, I[k], I[k1]], [I[k], O[2 * k], O[2 * k + 1]], [I[k], O[2 * k + 1], I[k1]], [I[k1], O[2 * k + 1], O[(2 * k + 2) % 10]]);
  }
  const [bl, brr] = BROW[mood];
  const eyeR = panic || mood === "shocked" ? 31 : mood === "curious" ? 28 : 26;
  const ex = (s: number) => H.x + s * 36 + yx * 0.55;
  const ey = H.y - 6;
  const oct = (cx: number, cy: number, r: number) => poly([...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.05] as [number, number]; }));
  const eye = (s: number, key: string) => {
    const cx = ex(s), r = eyeR * (mood === "curious" && s > 0 ? 1.12 : 1);
    return (
      <g key={key}>
        <clipPath id={`${id}${key}`}><polygon points={oct(cx, ey, r)} /></clipPath>
        <polygon points={oct(cx, ey, r)} fill="#fff" stroke={PAL.ink} strokeWidth={4} />
        <g clipPath={`url(#${id}${key})`}>
          <circle cx={cx + gaze.x * 10} cy={ey + gaze.y * 8} r={panic ? 8 : 12} fill="#141210" />
          <circle cx={cx + gaze.x * 10 - 4} cy={ey + gaze.y * 8 - 4} r={3.5} fill="#fff" />
          <rect x={cx - r - 2} y={ey - r - 2} width={r * 2 + 4} height={(r * 2 + 4) * blink} fill="#1a9693" />
        </g>
      </g>
    );
  };
  // ---------- mouth
  const mx0 = H.x + yx * 0.7, my0 = H.y + 46;
  const mo = panic ? Math.max(0.7, open) : open;
  const mw = 34 * (1 - 0.4 * Math.max(0, round)) + (round < 0 ? 8 : 0) + (panic ? 10 : 0);
  // ---------- arms
  const shL: [number, number] = [-46, -68], shR: [number, number] = [46, -68];
  const wav = Math.sin(f / 4);
  const ARMS: Record<KipPose, [[number, number], [number, number], [number, number], [number, number]]> = {
    idle: [[-70, -20], [-74, 26], [70, -20], [76, 24]],
    point: [[-72, -20], [-76, 24], [92, -96], [128, -140]],
    panic: [[-92, -120 + wav * 10], [-84, -186 + wav * 18], [92, -120 - wav * 10], [84, -186 - wav * 18]],
    balance: [[-110, -78 + wav * 12], [-160, -70 + wav * 24], [110, -78 - wav * 12], [160, -70 - wav * 24]],
    wave: [[-70, -20], [-74, 26], [98, -110], [110 + wav * 22, -170]],
    cheer: [[-86, -130], [-64, -196], [86, -130], [64, -196]],
  };
  const [eL, hL, eR, hR] = ARMS[pose];
  const limb = (a: [number, number], b: [number, number], c: [number, number], key: string) => (
    <g key={key}>
      <polyline points={poly([a, b, c])} fill="none" stroke={PAL.ink} strokeWidth={26} strokeLinejoin="miter" strokeLinecap="round" />
      <polyline points={poly([a, b, c])} fill="none" stroke="#1c9a96" strokeWidth={17} strokeLinejoin="miter" strokeLinecap="round" />
      <polyline points={poly([a, b])} fill="none" stroke="#37c0b8" strokeWidth={6} strokeLinecap="round" />
      <polygon points={poly([[c[0] - 13, c[1] - 6], [c[0] + 13, c[1] - 8], [c[0] + 2, c[1] + 20]])} fill={PAL.mustard} stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
  const squashY = 1 - 0.86 * flat, squashX = 1 + 0.55 * flat;
  return (
    <svg width={size * (320 / 510)} height={size} viewBox="-160 -340 320 510" style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      <defs>
        <filter id={`${id}boil`} x="-15%" y="-15%" width="130%" height="130%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="1" seed={bs + 7} />
          <feDisplacementMap in="SourceGraphic" scale={2} />
        </filter>
      </defs>
      <ellipse cx={0} cy={156} rx={82 * squashX} ry={12} fill="#0005" />
      <g filter={`url(#${id}boil)`} transform={`translate(${shake} 150) scale(${squashX} ${squashY}) translate(0 -150)`}>
        {/* legs + feet */}
        <polygon points="-38,36 -10,36 -16,128 -36,128" fill="#178683" stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
        <polygon points="10,36 38,36 36,128 16,128" fill="#1c9a96" stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
        <polygon points="-40,124 -12,124 -62,152" fill={PAL.mustard} stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
        <polygon points="12,124 40,124 62,152" fill={PAL.mustard} stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
        {/* left arm behind body */}
        {limb(shL, eL, hL, "aL")}
        {/* torso facets */}
        {([[[-48, -86], [0, -86], [0, -20]], [[0, -86], [48, -86], [0, -20]], [[-48, -86], [0, -20], [-56, 42]], [[48, -86], [56, 42], [0, -20]], [[-56, 42], [0, -20], [56, 42]]] as [number, number][][]).map((t, i) => (
          <polygon key={i} points={poly(t)} fill={facet(0, -20, t, 90, "#0f6a6a", "#3cc3bb")} stroke={PAL.ink} strokeWidth={3.5} strokeLinejoin="round" />
        ))}
        {/* collar */}
        <polygon points="-54,-92 54,-92 0,-36" fill={PAL.mustard} stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
        <polygon points="-54,-92 0,-36 -30,-50" fill="#b9851a" stroke={PAL.ink} strokeWidth={3} strokeLinejoin="round" />
        {/* right arm + pointer stick */}
        {(pose === "point" || pose === "idle") && <g><line x1={hR[0]} y1={hR[1]} x2={hR[0] + (pose === "point" ? 62 : 70)} y2={hR[1] - (pose === "point" ? 92 : 40)} stroke="#8a5a2b" strokeWidth={8} strokeLinecap="round" /><circle cx={hR[0] + (pose === "point" ? 62 : 70)} cy={hR[1] - (pose === "point" ? 92 : 40)} r={8} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} /></g>}
        {limb(shR, eR, hR, "aR")}
        {/* head */}
        <g>
          {tris.map((t, i) => <polygon key={i} points={poly(t)} fill={facet(H.x, H.y, t, 92, "#0e6464", "#46cdc4")} stroke={PAL.ink} strokeWidth={3} strokeLinejoin="round" />)}
          <polygon points={poly(O)} fill="none" stroke={PAL.ink} strokeWidth={5} strokeLinejoin="round" />
          {eye(-1, "eL")}{eye(1, "eR")}
          {/* folded brows */}
          <polygon points={poly([[ex(-1) - 24, ey - eyeR - 12 + bl], [ex(-1) + 18, ey - eyeR - 10 - bl * 0.4], [ex(-1) + 16, ey - eyeR - 2 - bl * 0.4]])} fill={PAL.ink} />
          <polygon points={poly([[ex(1) + 24, ey - eyeR - 12 + brr], [ex(1) - 18, ey - eyeR - 10 - brr * 0.4], [ex(1) - 16, ey - eyeR - 2 - brr * 0.4]])} fill={PAL.ink} />
          {/* mouth */}
          {mo > 0.1 || mood === "shocked" ? (
            <g>
              <path d={`M${mx0 - mw / 2} ${my0 - 4} Q${mx0} ${my0 - 8} ${mx0 + mw / 2} ${my0 - 4} Q${mx0 + mw / 2 - 4} ${my0 + 6 + (mood === "shocked" ? 0.8 : mo) * 26} ${mx0} ${my0 + 8 + (mood === "shocked" ? 0.8 : mo) * 28} Q${mx0 - mw / 2 + 4} ${my0 + 6 + (mood === "shocked" ? 0.8 : mo) * 26} ${mx0 - mw / 2} ${my0 - 4} Z`} fill="#3a1410" stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
              <ellipse cx={mx0} cy={my0 + 4 + mo * 20} rx={mw * 0.25} ry={5 + mo * 4} fill="#e2675a" />
              {panic && <rect x={mx0 - mw / 2 + 5} y={my0 - 4} width={mw - 10} height={6} fill="#fff" />}
            </g>
          ) : (
            <path d={mood === "sad" ? `M${mx0 - 16} ${my0 + 6} Q${mx0} ${my0 - 6} ${mx0 + 16} ${my0 + 6}` : mood === "determined" ? `M${mx0 - 14} ${my0} L${mx0 + 16} ${my0 - 3}` : `M${mx0 - 20} ${my0 - 4} Q${mx0} ${my0 + 14} ${mx0 + 20} ${my0 - 4}`} stroke={PAL.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          )}
          {/* folded cap */}
          {(() => {
            const cy = H.y - 50, L: [number, number] = [H.x - 98, cy + 2], R: [number, number] = [H.x + 98, cy + 2], A: [number, number] = [H.x + yx * 0.4, cy - 86], M: [number, number] = [H.x + yx * 0.8, cy - 16];
            const l2: [number, number] = [H.x - 46 + yx * 0.4, cy - 70], r2: [number, number] = [H.x + 46 + yx * 0.4, cy - 70];
            const cap: [[number, number][], string][] = [[[L, l2, M], "#c9971b"], [[l2, A, M], "#f2cb4c"], [[A, r2, M], "#e5b52a"], [[r2, R, M], "#b9851a"]];
            return (
              <g>
                {cap.map(([t, c], i) => <polygon key={i} points={poly(t)} fill={c} stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />)}
                <polygon points={poly([[H.x + 30 + yx, cy - 4], [H.x + 150 + yx, cy + 10], [H.x + 52 + yx, cy + 18]])} fill="#f2cb4c" stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
              </g>
            );
          })()}
          {/* panic sweat */}
          {panic && [0, 1].map((i) => { const k = ((f + i * 11) % 22) / 22; return <path key={i} d={`M${H.x + (i ? 96 : -100)} ${H.y - 40 + k * 60} q8 14 0 20 q-8 -6 0 -20 Z`} fill="#bfe9ff" stroke={PAL.ink} strokeWidth={2.5} opacity={1 - k} />; })}
        </g>
      </g>
    </svg>
  );
};

export const KIP_HEAD = { x: 0, y: -0.63 };
