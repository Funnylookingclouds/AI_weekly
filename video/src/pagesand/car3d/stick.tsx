/** Code-drawn stickman cast (round white heads, bold ink outlines, period costumes) as live billboards in 3D.
 * Each character redraws its own canvas every frame (pose, walk cycle, face) → texture on a sprite, feet at origin. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";

export const INK = "#1f1b16";
export type Costume = "bertha" | "boy1" | "boy2";
export type Mood = "neutral" | "sneaky" | "happy" | "strain" | "shock";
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
};

const CW = 600, CH = 900, K = 1.5;    // logical canvas, drawn at 1.5× for close-ups

const limb = (c: CanvasRenderingContext2D, x: number, y: number, a1: number, l1: number, a2: number, l2: number, w = 15) => {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
  const ex = kx + Math.sin(a1 + a2) * l2, ey = ky + Math.cos(a1 + a2) * l2;
  c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(ex, ey); c.stroke();
  return [ex, ey] as const;
};

export const drawStick = (c: CanvasRenderingContext2D, costume: Costume, p: Pose) => {
  c.clearRect(0, 0, CW * K, CH * K);
  c.save(); c.scale(K, K);
  const face = p.face ?? 1;
  if (face < 0) { c.translate(CW, 0); c.scale(-1, 1); }
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK; c.fillStyle = INK;
  const mood = p.mood ?? "neutral";
  const lean = p.push ? 0.38 : p.tip ? 0.1 : 0;
  const ph = p.walk ?? 0, walking = p.walk !== undefined;
  const bob = walking ? Math.abs(Math.sin(ph)) * (p.tip ? 26 : 12) : 0;
  const isB = costume === "bertha";
  const hipY = 560 - bob, cx = 300;
  // body axis (leaning)
  const neckX = cx + Math.sin(lean) * 280, neckY = hipY - Math.cos(lean) * 280;
  const headX = neckX + Math.sin(lean) * 105, headY = neckY - Math.cos(lean) * 105 - 6;

  // ---- legs
  const legA = walking ? Math.sin(ph) * (p.tip ? 0.65 : 0.5) : 0;
  const kneeB = (s: number) => (p.tip ? 0.9 + 0.4 * Math.max(0, s) : walking ? 0.15 + 0.5 * Math.max(0, s) : 0.05);
  if (p.sit) {
    limb(c, cx - 8, hipY, -1.45, 150, 1.45, 160); limb(c, cx + 8, hipY, -1.35, 150, 1.4, 160);
  } else {
    limb(c, cx - 6, hipY, legA - (p.push ? 0.5 : 0), 160, -kneeB(Math.sin(ph)), 165);
    limb(c, cx + 6, hipY, -legA - (p.push ? 0.2 : 0), 160, -kneeB(-Math.sin(ph)), 165);
  }

  // ---- costume torso
  c.lineWidth = 9;
  if (isB) {
    // long dress: A-line from shoulders to hem
    const hem = p.sit ? hipY + 60 : hipY + 230;
    c.fillStyle = "#2e3f63";
    c.beginPath(); c.moveTo(neckX - 42, neckY + 18); c.lineTo(neckX + 42, neckY + 18);
    c.lineTo(cx + 150 + (walking ? Math.sin(ph) * 20 : 0), hem); c.lineTo(cx - 150 + (walking ? Math.sin(ph) * 20 : 0), hem); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#e9dcc0"; c.lineWidth = 6; c.beginPath(); c.moveTo(cx - 70, hipY - 30); c.lineTo(cx + 75, hipY - 30); c.stroke(); c.strokeStyle = INK;
  } else {
    const col = costume === "boy1" ? "#7a5a3a" : "#6b7a5a";
    c.fillStyle = col;
    c.beginPath(); c.moveTo(neckX - 40, neckY + 14); c.lineTo(neckX + 40, neckY + 14); c.lineTo(cx + 52, hipY + 20); c.lineTo(cx - 52, hipY + 20); c.closePath(); c.fill(); c.stroke();
    // knickerbockers
    c.fillStyle = "#3d3a36"; c.beginPath(); c.ellipse(cx, hipY + 40, 56, 40, 0, 0, Math.PI * 2); c.fill(); c.stroke();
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
  else if (p.sit) { back = [1.0, 115, 0.6, 110]; fwd = [1.2, 115, 0.5, 110]; }
  else { back = [-0.25 - armSw, 120, -0.2, 115]; fwd = [0.25 + armSw, 120, 0.2, 115]; }
  const sh = p.shush ?? 0;
  if (sh > 0.01) fwd = [fwd[0] + (2.75 - fwd[0]) * sh, 120, fwd[2] + (2.5 - fwd[2]) * sh, 115 * (1 - 0.15 * sh)];
  limb(c, shX, shY, back[0], back[1], back[2], back[3], 14);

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
  if (t > 0.08) { c.fillStyle = "#7a2a22"; c.beginPath(); c.ellipse(mx, my, 18 + t * 6, 6 + t * 18, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
  else if (mood === "sneaky") { c.beginPath(); c.moveTo(mx - 26, my + 4); c.quadraticCurveTo(mx + 4, my + 16, mx + 30, my - 10); c.stroke(); }
  else if (mood === "strain") { c.beginPath(); c.moveTo(mx - 26, my); c.lineTo(mx + 26, my); c.stroke(); c.fillStyle = "#7ec8e3"; [[headX - 88, headY - 50], [headX + 92, headY - 30]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 22); c.quadraticCurveTo(x + 14, y + 6, x, y + 10); c.quadraticCurveTo(x - 14, y + 6, x, y - 22); c.fill(); c.lineWidth = 4; c.stroke(); }); }
  else if (mood === "shock") { c.fillStyle = INK; c.beginPath(); c.ellipse(mx, my + 4, 12, 16, 0, 0, Math.PI * 2); c.fill(); }
  else { c.beginPath(); c.arc(mx, my - 14, 26, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); }

  // ---- hats / hair
  c.fillStyle = INK; c.lineWidth = 9;
  if (isB) {
    c.fillStyle = "#5a3a28"; c.beginPath(); c.arc(headX - 70, headY - 30, 34, 0, Math.PI * 2); c.fill(); c.stroke();            // bun
    c.fillStyle = "#2e3f63"; c.beginPath(); c.ellipse(headX, headY - 82, 140, 24, -0.05, 0, Math.PI * 2); c.fill(); c.stroke();  // brim
    c.beginPath(); c.moveTo(headX - 62, headY - 88); c.quadraticCurveTo(headX - 50, headY - 165, headX + 10, headY - 160); c.quadraticCurveTo(headX + 66, headY - 150, headX + 62, headY - 90); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#d9483b"; c.fillRect(headX - 58, headY - 118, 120, 18); c.strokeRect(headX - 58, headY - 118, 120, 18);
    c.beginPath(); c.ellipse(headX + 74, headY - 130, 18, 28, 0.6, 0, Math.PI * 2); c.fill(); c.stroke();                      // flower
  } else {
    c.fillStyle = costume === "boy1" ? "#3a3a44" : "#5a3a28";
    c.beginPath(); c.arc(headX, headY - 50, 84, Math.PI * 1.05, Math.PI * 1.95); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(headX + 70, headY - 62, 52, 13, 0.1, 0, Math.PI * 2); c.fill(); c.stroke();                      // peak
  }

  // ---- front arm last (over body)
  c.strokeStyle = INK;
  const [hx, hy] = limb(c, shX, shY, fwd[0], fwd[1], fwd[2], fwd[3], 14);
  if (sh > 0.6) { c.lineWidth = 12; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 4, hy - 40); c.stroke(); }
  c.restore();
};

/** live stick character sprite */
export const Stick: React.FC<{ costume: Costume; pose: Pose; pos: [number, number, number]; h?: number; f: number }> = ({ costume, pose, pos, h = 1.7, f }) => {
  const { cv, tex } = useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = CW * K; cv.height = CH * K;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return { cv, tex };
  }, []);
  useLayoutEffect(() => { drawStick(cv.getContext("2d")!, costume, pose); tex.needsUpdate = true; });
  void f;
  const shadow = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!; const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(20,15,10,0.55)"); gr.addColorStop(1, "rgba(20,15,10,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }, []);
  return (
    <group position={pos}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><planeGeometry args={[h * 0.55, h * 0.3]} /><meshBasicMaterial map={shadow} transparent depthWrite={false} /></mesh>
      <sprite scale={[h * (CW / CH), h, 1]} center={new THREE.Vector2(0.5, 0.02)}>
        <spriteMaterial map={tex} transparent depthWrite={false} alphaTest={0.02} />
      </sprite>
    </group>
  );
};
