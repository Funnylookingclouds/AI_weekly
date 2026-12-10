/** Code-drawn stickman cast (round white heads, bold ink outlines, period costumes) as live billboards in 3D.
 * Each character redraws its own canvas every frame (pose, walk cycle, face) → texture on a sprite, feet at origin. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

export const INK = "#1f1b16";
export type Costume = "bertha" | "boy1" | "boy2" | "sticky" | "caveman" | "dutch" | "dutchw" | "red75" | "blue75" | "ref" | "worker" | "driver" | "goalie59" | "blue59" | "red59" | "plain" | "shadow";
type Sty = { torso: string; pants: string; hat: "cap" | "brim" | "bonnet" | "toque" | "bowler" | "none" | "bare"; hatCol: string; stripe?: string; collar?: boolean; skirt?: string; apron?: string; boot?: string };
const STY: Record<string, Sty> = {
  boy1: { torso: "#7a5a3a", pants: "#3d3a36", hat: "cap", hatCol: "#3a3a44" }, boy2: { torso: "#6b7a5a", pants: "#3d3a36", hat: "cap", hatCol: "#5a3a28" },
  dutch: { torso: "#3a3530", pants: "#6a5640", hat: "brim", hatCol: "#2a2522", collar: true, boot: "#3b2a1c" },
  dutchw: { torso: "#9a3f2c", pants: "#3d3a36", hat: "bonnet", hatCol: "#f4efe4", skirt: "#2e4a63", boot: "#3b2a1c" },
  red75: { torso: "#f4efe4", pants: "#e6dcc4", hat: "toque", hatCol: "#c43a2e", stripe: "#c43a2e", boot: "#4a3020" },
  blue75: { torso: "#f4efe4", pants: "#2b2f3a", hat: "toque", hatCol: "#2f5d9a", stripe: "#2f5d9a", boot: "#4a3020" },
  ref: { torso: "#2c2c32", pants: "#2c2c32", hat: "bowler", hatCol: "#1f1b16", collar: true, boot: "#1f1b16" },
  worker: { torso: "#7d8f9e", pants: "#3d3a36", hat: "cap", hatCol: "#4a4a4a", apron: "#a8824f" },
  driver: { torso: "#6f8f6a", pants: "#3e5a4a", hat: "cap", hatCol: "#c43a2e" },
  goalie59: { torso: "#c43a2e", pants: "#c43a2e", hat: "none", hatCol: "#3b2618", stripe: "#2f5d9a", boot: "#1f1b16" },
  red59: { torso: "#c43a2e", pants: "#c43a2e", hat: "none", hatCol: "#3b2618", stripe: "#fbf4e2", boot: "#1f1b16" },
  plain: { torso: "", pants: "", hat: "bare", hatCol: "" }, shadow: { torso: "", pants: "", hat: "bare", hatCol: "" },
  blue59: { torso: "#2f5d9a", pants: "#2f5d9a", hat: "none", hatCol: "#5a3a28", stripe: "#fbf4e2", boot: "#1f1b16" },
};
const BLADES = new Set(["dutch", "dutchw", "red75", "blue75", "ref", "goalie59", "blue59", "red59"]);
export type Mood = "neutral" | "sneaky" | "happy" | "strain" | "shock" | "flat";
export type Pose = {
  walk?: number;        // walk phase in radians (undefined = standing)
  tip?: boolean;        // tiptoe sneak (high knees, arms up)
  push?: boolean;       // lean forward, both arms forward
  shush?: number;       // 0..1 finger to lips
  crank?: number;       // crank phase (arm circles)
  sit?: boolean;        // seated (legs forward)
  wave?: number;        // waving phase
  face?: 1 | -1;        // facing right / left (side-ish view)
  front?: boolean;      // eyes centred, facing camera
  look?: number;        // pupil offset -1..1
  mood?: Mood;
  talk?: number;        // mouth 0..1
  blink?: boolean;
  hockey?: number;      // holding a hockey stick: hand angle (0.6 = rest, -2.3 = wind-up, 2.0 = follow-through)
  skate?: number;       // gliding phase (skating stride, no bob)
  cup?: number;         // 0..1 hands cupped at mouth (shouting)
  carry?: number;       // 0..1 both arms raised forward (holding something up)
  chomp?: number;       // 0..1 huge open mouth
  arms?: number;        // 0..1 both arms thrown up
  knife?: number;       // slicing phase: knife in the front hand
  mask?: number;        // 0..1 goalie face mask (1959 fibreglass)
  bandage?: boolean;    // stitches + plaster on the face
};

const CH = 900, K = 1.5;
const cwOf = (c: Costume) => (["sticky", "caveman", "dutch", "dutchw", "red75", "blue75", "ref", "goalie59", "blue59", "red59", "plain", "shadow"].includes(c) ? 1000 : 600);    // logical canvas, drawn at 1.5× for close-ups

const limb = (c: CanvasRenderingContext2D, x: number, y: number, a1: number, l1: number, a2: number, l2: number, w = 15) => {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
  const ex = kx + Math.sin(a1 + a2) * l2, ey = ky + Math.cos(a1 + a2) * l2;
  c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(ex, ey); c.stroke();
  return [ex, ey] as const;
};

export const drawStick = (c: CanvasRenderingContext2D, costume: Costume, p: Pose) => {
  const CW = cwOf(costume);
  c.clearRect(0, 0, CW * K, CH * K);
  c.save(); c.scale(K, K);
  const face = p.face ?? 1;
  if (face < 0) { c.translate(CW, 0); c.scale(-1, 1); }
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK; c.fillStyle = INK;
  const mood = p.mood ?? "neutral";
  const sk = p.skate !== undefined;
  const lean = p.push ? 0.38 : p.tip ? 0.1 : sk ? 0.2 : p.hockey !== undefined ? 0.08 : 0;
  const ph = p.walk ?? 0, walking = p.walk !== undefined;
  const bob = walking ? Math.abs(Math.sin(ph)) * (p.tip ? 26 : 12) : 0;
  const isB = costume === "bertha";
  const hipY = (CW > 600 ? 530 : 560) - bob, cx = CW / 2;
  // body axis (leaning)
  const neckX = cx + Math.sin(lean) * 280, neckY = hipY - Math.cos(lean) * 280;
  const headX = neckX + Math.sin(lean) * 105, headY = neckY - Math.cos(lean) * 105 - 6;

  // ---- legs
  const feet: (readonly [number, number])[] = [];
  const legA = walking ? Math.sin(ph) * (p.tip ? 0.65 : 0.5) : 0;
  const kneeB = (s: number) => (p.tip ? 0.9 + 0.4 * Math.max(0, s) : walking ? 0.15 + 0.5 * Math.max(0, s) : 0.05);
  if (p.sit) {
    limb(c, cx - 8, hipY, -1.45, 150, 1.45, 160); limb(c, cx + 8, hipY, -1.35, 150, 1.4, 160);
  } else if (sk) {
    const s1 = Math.sin(p.skate!);
    feet.push(limb(c, cx - 6, hipY, -0.15 - Math.max(0, s1) * 0.55, 160, 0.35, 165), limb(c, cx + 6, hipY, 0.12 - Math.max(0, -s1) * 0.55, 160, -0.4 + 0.35, 165));
  } else {
    feet.push(limb(c, cx - 6, hipY, legA - (p.push ? 0.5 : 0), 160, -kneeB(Math.sin(ph)), 165));
    feet.push(limb(c, cx + 6, hipY, -legA - (p.push ? 0.2 : 0), 160, -kneeB(-Math.sin(ph)), 165));
  }
  // skates
  if (costume === "sticky" || costume === "caveman") feet.forEach(([fx, fy]) => {
    if (costume === "sticky") { c.fillStyle = "#1f1b16"; c.beginPath(); c.roundRect(fx - 18, fy - 26, 62, 30, 10); c.fill(); c.strokeStyle = "#d8dde3"; c.lineWidth = 6; c.beginPath(); c.moveTo(fx - 24, fy + 12); c.lineTo(fx + 52, fy + 12); c.stroke(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(fx - 4, fy + 4); c.lineTo(fx - 4, fy + 12); c.moveTo(fx + 30, fy + 4); c.lineTo(fx + 30, fy + 12); c.stroke(); }
    else { c.fillStyle = "#f1ead8"; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(fx + 10, fy + 10, 48, 11, 0, 0, Math.PI * 2); c.fill(); c.stroke(); [-38, 58].forEach((dx) => { c.beginPath(); c.arc(fx + dx, fy + 10, 12, 0, Math.PI * 2); c.fill(); c.stroke(); }); c.strokeStyle = "#7a5230"; c.lineWidth = 6; c.beginPath(); c.moveTo(fx - 6, fy - 8); c.lineTo(fx + 4, fy + 12); c.moveTo(fx + 20, fy - 8); c.lineTo(fx + 26, fy + 12); c.stroke(); }
    c.strokeStyle = INK;
  });
  if (BLADES.has(costume)) feet.forEach(([fx, fy]) => { c.fillStyle = STY[costume].boot ?? INK; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(fx - 16, fy - 24, 56, 28, 9); c.fill(); c.stroke(); c.strokeStyle = "#cfd5db"; c.lineWidth = 6; c.beginPath(); c.moveTo(fx - 20, fy + 12); c.quadraticCurveTo(fx + 20, fy + 14, fx + 56, fy + 4); c.stroke(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(fx, fy + 4); c.lineTo(fx, fy + 12); c.moveTo(fx + 28, fy + 4); c.lineTo(fx + 28, fy + 12); c.stroke(); });

  if (costume === "goalie59") feet.forEach(([fx, fy], i) => { const hx0 = cx + (i ? 6 : -6); c.save(); c.translate((hx0 + fx) / 2 + 6, (hipY + 40 + fy) / 2 - 10); c.rotate(Math.atan2(fx - hx0, fy - hipY) * -1); c.fillStyle = "#c9a26a"; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(-38, -(fy - hipY) / 2 + 20, 76, fy - hipY - 30, 22); c.fill(); c.stroke(); c.strokeStyle = "#8a6a3a"; c.lineWidth = 4; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 18, -(fy - hipY) / 2 + 36); c.lineTo(k * 18, (fy - hipY) / 2 - 24); c.stroke(); } c.restore(); c.strokeStyle = INK; });
  // ---- costume torso
  c.lineWidth = 9;
  if (isB) {
    // long dress: A-line from shoulders to hem
    const hem = p.sit ? hipY + 60 : hipY + 230;
    c.fillStyle = "#2e3f63";
    c.beginPath(); c.moveTo(neckX - 42, neckY + 18); c.lineTo(neckX + 42, neckY + 18);
    c.lineTo(cx + 150 + (walking ? Math.sin(ph) * 20 : 0), hem); c.lineTo(cx - 150 + (walking ? Math.sin(ph) * 20 : 0), hem); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#e9dcc0"; c.lineWidth = 6; c.beginPath(); c.moveTo(cx - 70, hipY - 30); c.lineTo(cx + 75, hipY - 30); c.stroke(); c.strokeStyle = INK;
  } else if (costume === "sticky") {
    c.fillStyle = "#d9483b";   // hockey jersey
    c.beginPath(); c.moveTo(neckX - 50, neckY + 14); c.lineTo(neckX + 50, neckY + 14); c.lineTo(cx + 64 + Math.sin(lean) * 40, hipY + 24); c.lineTo(cx - 64 + Math.sin(lean) * 40, hipY + 24); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#fbf4e2"; c.lineWidth = 12; c.beginPath(); c.moveTo(cx - 60 + Math.sin(lean) * 34, hipY - 18); c.lineTo(cx + 60 + Math.sin(lean) * 34, hipY - 18); c.stroke(); c.strokeStyle = INK; c.lineWidth = 9;
    c.fillStyle = "#fbf4e2"; c.font = "bold 70px sans-serif"; c.textAlign = "center"; c.fillText("7", (neckX + cx) / 2 + 4, (neckY + hipY) / 2 + 20);
    c.fillStyle = "#24365c"; c.beginPath(); c.ellipse(cx, hipY + 38, 62, 40, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  } else if (costume === "caveman") {
    c.fillStyle = "#9a6b3e";   // fur tunic, one shoulder, jagged hem
    c.beginPath(); c.moveTo(neckX - 46, neckY + 30); c.lineTo(neckX + 30, neckY + 10); c.lineTo(cx + 70, hipY + 40);
    for (let i = 0; i <= 8; i++) c.lineTo(cx + 70 - i * 17.5, hipY + (i % 2 ? 70 : 40)); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#6e4826"; [[-20, 0], [20, 40], [-30, 80], [25, 120]].forEach(([dx, dy]) => { c.beginPath(); c.ellipse((neckX + cx) / 2 + dx, neckY + 80 + dy, 12, 6, 0.5, 0, Math.PI * 2); c.fill(); });
  } else if (costume === "plain" || costume === "shadow") {
    c.lineWidth = 16; c.beginPath(); c.moveTo(neckX, neckY); c.lineTo(cx + Math.sin(lean) * 10, hipY); c.stroke(); c.lineWidth = 9;
  } else {
    const st = STY[costume]; const lx = Math.sin(lean) * 40;
    if (st.skirt) { c.fillStyle = st.skirt; c.beginPath(); c.moveTo(cx - 50 + lx * 0.5, hipY - 10); c.lineTo(cx + 50 + lx * 0.5, hipY - 10); c.lineTo(cx + 110 + lx, hipY + 150); c.lineTo(cx - 110 + lx, hipY + 150); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = st.torso;
    c.beginPath(); c.moveTo(neckX - 44, neckY + 14); c.lineTo(neckX + 44, neckY + 14); c.lineTo(cx + 56 + lx, hipY + 20); c.lineTo(cx - 56 + lx, hipY + 20); c.closePath(); c.fill(); c.stroke();
    if (st.stripe) { c.save(); c.beginPath(); c.moveTo(neckX - 44, neckY + 14); c.lineTo(neckX + 44, neckY + 14); c.lineTo(cx + 56 + lx, hipY + 20); c.lineTo(cx - 56 + lx, hipY + 20); c.closePath(); c.clip(); c.strokeStyle = st.stripe; c.lineWidth = 22; for (let k = 0; k < 5; k++) { const y = neckY + 50 + k * 58; c.beginPath(); c.moveTo(cx - 140, y); c.lineTo(cx + 140, y); c.stroke(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(neckX - 44, neckY + 14); c.lineTo(neckX + 44, neckY + 14); c.lineTo(cx + 56 + lx, hipY + 20); c.lineTo(cx - 56 + lx, hipY + 20); c.closePath(); c.stroke(); }
    if (st.apron) { c.fillStyle = st.apron; c.beginPath(); c.moveTo(neckX - 30 + lx * 0.3, neckY + 60); c.lineTo(neckX + 30 + lx * 0.3, neckY + 60); c.lineTo(cx + 62 + lx, hipY + 110); c.lineTo(cx - 62 + lx, hipY + 110); c.closePath(); c.fill(); c.stroke(); }
    if (st.collar) { c.fillStyle = "#fbfaf5"; c.beginPath(); c.ellipse(neckX, neckY + 18, 58, 18, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
    if (!st.skirt && !st.apron) { c.fillStyle = st.pants; c.beginPath(); c.ellipse(cx, hipY + 40, 58, 40, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
  }
  c.fillStyle = INK;

  // ---- arms
  const shX = neckX + Math.sin(lean) * -20, shY = neckY + 30;
  const armSw = walking ? Math.sin(ph) * 0.6 : 0;
  let back: [number, number, number, number], fwd: [number, number, number, number];
  if (p.push) { back = [2.0, 120, 0.25, 120]; fwd = [1.85, 120, 0.3, 120]; }
  else if (p.tip) { back = [2.3 + armSw * 0.4, 110, 1.1, 100]; fwd = [2.0 - armSw * 0.4, 110, 1.3, 100]; }
  else if (p.crank !== undefined) { back = [0.3, 120, 0.2, 120]; fwd = [1.4 + Math.sin(p.crank) * 0.5, 120, 0.6 + Math.cos(p.crank) * 0.5, 120]; }
  else if (p.wave !== undefined) { back = [0.25, 120, 0.15, 115]; fwd = [2.6, 120, 0.5 + Math.sin(p.wave) * 0.5, 110]; }
  else if (p.arms !== undefined && p.arms > 0.01) { back = [-2.4 * p.arms - 0.25 * (1 - p.arms), 120, -0.3, 115]; fwd = [2.4 * p.arms + 0.25 * (1 - p.arms), 120, 0.3, 115]; }
  else if (p.knife !== undefined) { back = [0.9, 120, 0.9, 110]; fwd = [1.5 + Math.sin(p.knife) * 0.25, 120, 0.5 - Math.sin(p.knife) * 0.3, 110]; }
  else if (p.carry !== undefined && p.carry > 0.01) { const k = p.carry; back = [0.3 + 1.9 * k, 120, 0.7 * k, 110]; fwd = [0.3 + 2.0 * k, 120, 0.6 * k, 110]; }
  else if (p.cup !== undefined && p.cup > 0.01) { back = [2.2, 110, 2.0, 95]; fwd = [2.4, 110, 2.1, 95]; }
  else if (sk) { const s1 = Math.sin(p.skate!); back = [-0.9 - s1 * 0.5, 120, -0.3, 115]; fwd = [0.9 - s1 * 0.5, 120, 0.3, 115]; }
  else if (p.sit) { back = [1.0, 115, 0.6, 110]; fwd = [1.2, 115, 0.5, 110]; }
  else { back = [-0.25 - armSw, 120, -0.2, 115]; fwd = [0.25 + armSw, 120, 0.2, 115]; }
  const sh = p.shush ?? 0;
  if (sh > 0.01) fwd = [fwd[0] + (2.75 - fwd[0]) * sh, 120, fwd[2] + (2.5 - fwd[2]) * sh, 115 * (1 - 0.15 * sh)];
  const hk = p.hockey;
  if (hk === undefined) limb(c, shX, shY, back[0], back[1], back[2], back[3], 14);

  // ---- head
  c.fillStyle = "#fbfaf5"; c.lineWidth = 11;
  c.beginPath(); c.arc(headX, headY, 96, 0, Math.PI * 2); c.fill(); c.stroke();
  // face
  const lk = p.front ? 0 : 22, px = (p.look ?? (p.front ? 0 : 0.6)) * 8;
  const ex1 = headX + lk - 30, ex2 = headX + lk + 30, ey = headY - 8;
  c.fillStyle = INK;
  if (p.blink || mood === "happy") {
    c.lineWidth = 8; [ex1, ex2].forEach((x) => { c.beginPath(); c.arc(x, ey + 6, 13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
  } else if (mood === "strain") {
    c.lineWidth = 8; [[ex1, 1], [ex2, -1]].forEach(([x, d]) => { c.beginPath(); c.moveTo(x - 14 * d, ey - 10); c.lineTo(x + 8 * d, ey); c.lineTo(x - 14 * d, ey + 10); c.stroke(); });
  } else {
    const r = mood === "shock" ? 16 : 12;
    [ex1, ex2].forEach((x) => { c.beginPath(); c.arc(x + px, ey, r, 0, Math.PI * 2); c.fill(); });
    if (mood === "sneaky") { c.lineWidth = 9; c.beginPath(); c.moveTo(ex1 - 22, ey - 30); c.lineTo(ex1 + 18, ey - 18); c.moveTo(ex2 - 18, ey - 18); c.lineTo(ex2 + 22, ey - 30); c.stroke(); }
    if (mood === "shock") { c.lineWidth = 8; c.beginPath(); c.moveTo(ex1 - 18, ey - 38); c.lineTo(ex1 + 14, ey - 44); c.moveTo(ex2 - 14, ey - 44); c.lineTo(ex2 + 18, ey - 38); c.stroke(); }
  }
  // mouth
  const mx = headX + lk, my = headY + 42, t = p.talk ?? 0;
  c.lineWidth = 8;
  if ((p.chomp ?? 0) > 0.05) { const k = p.chomp!; c.fillStyle = "#5a1a14"; c.beginPath(); c.ellipse(mx, my + 10, 40 + 20 * k, 10 + 46 * k, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = "#fff"; [-22, 0, 22].forEach((dx) => { c.fillRect(mx + dx - 7, my + 10 - (10 + 46 * k) + 2, 14, 16); }); }
  else if (t > 0.08) { c.fillStyle = "#7a2a22"; c.beginPath(); c.ellipse(mx, my, 18 + t * 6, 6 + t * 18, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
  else if (mood === "sneaky") { c.beginPath(); c.moveTo(mx - 26, my + 4); c.quadraticCurveTo(mx + 4, my + 16, mx + 30, my - 10); c.stroke(); }
  else if (mood === "strain") { c.beginPath(); c.moveTo(mx - 26, my); c.lineTo(mx + 26, my); c.stroke(); c.fillStyle = "#7ec8e3"; [[headX - 88, headY - 50], [headX + 92, headY - 30]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 22); c.quadraticCurveTo(x + 14, y + 6, x, y + 10); c.quadraticCurveTo(x - 14, y + 6, x, y - 22); c.fill(); c.lineWidth = 4; c.stroke(); }); }
  else if (mood === "shock") { c.fillStyle = INK; c.beginPath(); c.ellipse(mx, my + 4, 12, 16, 0, 0, Math.PI * 2); c.fill(); }
  else if (mood === "flat") { c.beginPath(); c.moveTo(mx - 22, my + 2); c.lineTo(mx + 22, my + 2); c.stroke(); }
  else { c.beginPath(); c.arc(mx, my - 14, 26, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }
  if (mood === "flat") { c.lineWidth = 7; [ex1, ex2].forEach((x) => { c.beginPath(); c.moveTo(x - 18, ey - 6); c.lineTo(x + 18, ey - 6); c.stroke(); }); }

  if (p.bandage) { c.save(); c.translate(headX + lk + 46, headY + 14); c.rotate(0.5); c.fillStyle = "#f2d6b0"; c.strokeStyle = INK; c.lineWidth = 5; c.fillRect(-30, -10, 60, 20); c.strokeRect(-30, -10, 60, 20); c.rotate(-1.0); c.fillRect(-30, -10, 60, 20); c.strokeRect(-30, -10, 60, 20); c.restore(); c.strokeStyle = "#c43a2e"; c.lineWidth = 4; c.beginPath(); c.moveTo(headX + lk - 50, headY + 14); c.lineTo(headX + lk - 20, headY + 30); c.stroke(); [0, 1, 2].forEach((k) => { c.beginPath(); c.moveTo(headX + lk - 46 + k * 11, headY + 8 + k * 5); c.lineTo(headX + lk - 40 + k * 11, headY + 28 + k * 5); c.stroke(); }); c.strokeStyle = INK; }
  if ((p.mask ?? 0) > 0.01) { c.save(); c.globalAlpha = Math.min(1, p.mask!); const mx0 = headX + lk * 0.7, my0 = headY + 6; c.fillStyle = "#f1ead8"; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.ellipse(mx0, my0, 80, 98, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = "#cdbf9e"; c.lineWidth = 4; c.beginPath(); c.moveTo(mx0, my0 - 96); c.lineTo(mx0, my0 + 96); c.stroke(); c.strokeStyle = INK;
    c.fillStyle = INK; [ex1, ex2].forEach((x) => { c.beginPath(); c.ellipse(x - lk * 0.3, ey, 20, 14, 0, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = "#fbfaf5"; [ex1, ex2].forEach((x) => { c.beginPath(); c.arc(x - lk * 0.3 + px * 0.6, ey, 6, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = INK; for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(mx0 + k * 18 + (r % 2) * 9, my0 + 40 + r * 16, 4, 0, Math.PI * 2); c.fill(); }
    c.restore(); }
  // ---- hats / hair
  c.fillStyle = INK; c.lineWidth = 9;
  if (isB) {
    c.fillStyle = "#5a3a28"; c.beginPath(); c.arc(headX - 70, headY - 30, 34, 0, Math.PI * 2); c.fill(); c.stroke();            // bun
    c.fillStyle = "#2e3f63"; c.beginPath(); c.ellipse(headX, headY - 82, 140, 24, -0.05, 0, Math.PI * 2); c.fill(); c.stroke();  // brim
    c.beginPath(); c.moveTo(headX - 62, headY - 88); c.quadraticCurveTo(headX - 50, headY - 165, headX + 10, headY - 160); c.quadraticCurveTo(headX + 66, headY - 150, headX + 62, headY - 90); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#d9483b"; c.fillRect(headX - 58, headY - 118, 120, 18); c.strokeRect(headX - 58, headY - 118, 120, 18);
    c.beginPath(); c.ellipse(headX + 74, headY - 130, 18, 28, 0.6, 0, Math.PI * 2); c.fill(); c.stroke();                      // flower
  } else if (costume === "sticky") {
    c.fillStyle = "#d9483b"; c.beginPath(); c.arc(headX, headY - 34, 92, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#fbf4e2"; c.fillRect(headX - 94, headY - 48, 188, 26); c.strokeRect(headX - 94, headY - 48, 188, 26);
    c.beginPath(); c.arc(headX, headY - 134, 26, 0, Math.PI * 2); c.fill(); c.stroke();
  } else if (costume === "caveman") {
    c.fillStyle = "#3b2618";   // wild hair + beard
    c.beginPath(); for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.0 + i / 10); const r = i % 2 ? 108 : 92; c.lineTo(headX + Math.cos(a) * r, headY - 20 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
    if ((p.chomp ?? 0) < 0.05 && (p.talk ?? 0) < 0.08) { c.beginPath(); c.moveTo(headX - 70 + lk, headY + 30); c.quadraticCurveTo(headX + lk, headY + 150, headX + 70 + lk, headY + 30); c.quadraticCurveTo(headX + lk, headY + 70, headX - 70 + lk, headY + 30); c.fill(); c.stroke(); }
    else { c.beginPath(); c.moveTo(headX - 74 + lk, headY + 40); c.quadraticCurveTo(headX + lk, headY + 170, headX + 74 + lk, headY + 40); c.lineTo(headX + 50 + lk, headY + 60); c.quadraticCurveTo(headX + lk, headY + 130, headX - 50 + lk, headY + 60); c.closePath(); c.fill(); c.stroke(); }
  } else {
    const st = STY[costume]; c.fillStyle = st.hatCol;
    if (st.hat === "none") { c.beginPath(); c.arc(headX - 4, headY - 30, 90, Math.PI * 1.0, Math.PI * 1.93); c.quadraticCurveTo(headX + 20, headY - 70, headX - 40, headY - 60); c.closePath(); c.fill(); c.stroke(); }
    else if (st.hat === "cap") { c.beginPath(); c.arc(headX, headY - 50, 84, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(headX + 70, headY - 62, 52, 13, 0.1, 0, Math.PI * 2); c.fill(); c.stroke(); }
    else if (st.hat === "brim") { c.beginPath(); c.ellipse(headX, headY - 78, 150, 26, -0.04, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(headX - 60, headY - 84); c.lineTo(headX - 50, headY - 170); c.lineTo(headX + 52, headY - 170); c.lineTo(headX + 62, headY - 84); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#c9a43a"; c.fillRect(headX - 56, headY - 112, 114, 16); }
    else if (st.hat === "bonnet") { c.beginPath(); c.arc(headX - 6, headY - 10, 106, Math.PI * 0.85, Math.PI * 2.1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#fbfaf5"; c.beginPath(); c.arc(headX + 10, headY + 4, 82, 0, Math.PI * 2); c.fill(); }
    else if (st.hat === "toque") { c.beginPath(); c.arc(headX, headY - 36, 90, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(headX + 40, headY - 110); c.quadraticCurveTo(headX + 120, headY - 150, headX + 150, headY - 80); c.lineTo(headX + 70, headY - 70); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#fbf4e2"; c.beginPath(); c.arc(headX + 150, headY - 78, 20, 0, Math.PI * 2); c.fill(); c.stroke(); }
    else if (st.hat === "bowler") { c.beginPath(); c.ellipse(headX, headY - 74, 120, 20, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.arc(headX, headY - 80, 70, Math.PI, Math.PI * 2); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#3b2618"; c.beginPath(); c.moveTo(headX + lk - 50, headY + 26); c.quadraticCurveTo(headX + lk - 20, headY + 10, headX + lk, headY + 22); c.quadraticCurveTo(headX + lk + 20, headY + 10, headX + lk + 50, headY + 26); c.quadraticCurveTo(headX + lk, headY + 40, headX + lk - 50, headY + 26); c.fill(); }
  }

  // ---- front arm last (over body)
  c.strokeStyle = INK;
  if (hk !== undefined) {
    const hx2 = shX + Math.sin(hk) * 175, hy2 = shY + Math.cos(hk) * 175;
    [-14, 14].forEach((o) => { const mx2 = (shX + hx2) / 2 + Math.cos(hk) * o * 2, my2 = (shY + hy2) / 2 - Math.sin(hk) * o * 2; c.lineWidth = 14; c.beginPath(); c.moveTo(shX, shY); c.lineTo(mx2, my2); c.lineTo(hx2, hy2); c.stroke(); });
    const d = Math.abs(hk) > 0.95 ? hk * 0.95 : hk * 0.75, L = 420, sx0 = hx2 - Math.sin(d) * 70, sy0 = hy2 - Math.cos(d) * 70, sx1 = hx2 + Math.sin(d) * L, sy1 = hy2 + Math.cos(d) * L;
    c.strokeStyle = INK; c.lineWidth = 22; c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(sx1, sy1); c.stroke();
    c.strokeStyle = "#c98f4f"; c.lineWidth = 12; c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(sx1, sy1); c.stroke();
    const bx = sx1 + Math.cos(d) * 90, by = sy1 - Math.sin(d) * 90 * 0.2 + 6;
    c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.moveTo(sx1, sy1); c.lineTo(bx, by); c.stroke(); c.strokeStyle = "#1f1b16"; c.lineWidth = 18; c.stroke();
    c.strokeStyle = INK; c.fillStyle = INK; c.beginPath(); c.arc(hx2, hy2, 12, 0, Math.PI * 2); c.fill();
    c.restore(); return;
  }
  const [hx, hy] = limb(c, shX, shY, fwd[0], fwd[1], fwd[2], fwd[3], 14);
  if ((p.cup ?? 0) > 0.01) { c.lineWidth = 7; [[0, 1], [12, 0.6]].forEach(([o, a]) => { c.globalAlpha = a; c.beginPath(); c.arc(headX + lk + 80 + o * 4, headY + 30, 30 + o * 3, -0.7, 0.7); c.stroke(); }); c.globalAlpha = 1; }
  if (sh > 0.6) { c.lineWidth = 12; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 4, hy - 40); c.stroke(); }
  if (p.knife !== undefined) { c.strokeStyle = "#5a3a22"; c.lineWidth = 16; c.beginPath(); c.moveTo(hx - 20, hy + 6); c.lineTo(hx + 20, hy - 6); c.stroke(); c.fillStyle = "#d8dde3"; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(hx + 18, hy - 14); c.lineTo(hx + 130, hy - 30); c.quadraticCurveTo(hx + 120, hy, hx + 18, hy + 4); c.closePath(); c.fill(); c.stroke(); }
  if (costume === "shadow") { c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(150,95,255,0.88)"; c.fillRect(-3000, -3000, 6000, 6000); c.globalCompositeOperation = "source-over"; }
  c.restore();
};

/** live stick character sprite */
export const Stick: React.FC<{ costume: Costume; pose: Pose; pos: [number, number, number]; h?: number; f: number }> = ({ costume, pose, pos, h = 1.7, f }) => {
  const { cv, tex } = useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = cwOf(costume) * K; cv.height = CH * K;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return { cv, tex };
  }, []);
  useLayoutEffect(() => { drawStick(cv.getContext("2d")!, costume, pose); tex.needsUpdate = true; });
  void f;
  const shadow = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(20,15,10,0.55)"); gr.addColorStop(1, "rgba(20,15,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }, []);
  return (
    <group position={pos}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><planeGeometry args={[h * 0.55, h * 0.3]} /><meshBasicMaterial map={shadow} transparent depthWrite={false} /></mesh>
      <sprite position={[0, cwOf(costume) > 600 ? 0.06 : 0, 0]} scale={[h * (cwOf(costume) / CH), h, 1]} center={new THREE.Vector2(0.5, cwOf(costume) > 600 ? 0.05 : 0.02)}>
        <spriteMaterial map={tex} transparent depthWrite={false} alphaTest={0.02} />
      </sprite>
    </group>
  );
};
