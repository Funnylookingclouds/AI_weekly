/** Pagesand 3D kit (test): toon materials with ink outlines, canvas textures, paper sprites, camera rig + projector. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { interpolate, Easing, random } from "remotion";

export const FPS = 30;
export const INK = "#1f1b16";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ez = Easing.bezier(0.45, 0, 0.2, 1);
export const lerp = (f: number, a: number, b: number, x: number, y: number, e = ez) => interpolate(f, [a, b], [x, y], { ...clamp, easing: e });
export const rnd = (s: string | number) => random(String(s));
export const twos = (f: number) => Math.floor(f / 2) * 2;

/** 3-step cel ramp shared by all toon materials */
let RAMP: THREE.DataTexture | null = null;
export const ramp = () => {
  if (RAMP) return RAMP;
  const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  RAMP = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  RAMP.minFilter = RAMP.magFilter = THREE.NearestFilter; RAMP.needsUpdate = true;
  return RAMP;
};

/** a primitive with cel shading + inverted-hull ink outline */
export const Ink: React.FC<{
  geo: React.ReactElement; color: string; pos?: [number, number, number]; rot?: [number, number, number]; scale?: number | [number, number, number];
  line?: number; opacity?: number; emissive?: string; shadow?: boolean; lineColor?: string; fade?: boolean;
}> = ({ geo, color, pos, rot, scale, line = 1.06, opacity = 1, emissive, shadow = true, lineColor = INK, fade }) => {
  const tr = fade || opacity < 1;
  if (fade && opacity <= 0.01) return null;
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh castShadow={shadow} receiveShadow={shadow}>
        {geo}
        <meshToonMaterial color={color} gradientMap={ramp()} transparent={tr} opacity={opacity} emissive={emissive ?? "#000"} />
      </mesh>
      {line > 1 && opacity > 0.05 && (
        <mesh scale={line}>
          {geo}
          <meshBasicMaterial color={lineColor} side={THREE.BackSide} transparent={tr} opacity={opacity} />
        </mesh>
      )}
    </group>
  );
};

/** canvas texture from a 2D drawing function (deterministic) */
export const useCanvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[] = []) =>
  useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const c = cv.getContext("2d")!; draw(c, w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

/** paper sprite (always faces camera), feet at origin */
export const Paper: React.FC<{ tex: THREE.Texture; pos: [number, number, number]; h: number; aspect: number; opacity?: number; flip?: boolean }> = ({ tex, pos, h, aspect, opacity = 1, flip }) => (
  <sprite position={pos} scale={[h * aspect * (flip ? -1 : 1), h, 1]} center={new THREE.Vector2(0.5, 0)}>
    <spriteMaterial map={tex} transparent opacity={opacity} depthWrite={false} alphaTest={0.05} />
  </sprite>
);

export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number };
export type Key = { f: number; c: Cam | ((f: number) => Cam) };
const v = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i] - x) * t) as [number, number, number];
/** keyframed camera: eased blends between keys (each key can be a function of frame for tracking shots) */
export const camAt = (keys: Key[], f: number, blend = 24): Cam => {
  const get = (k: Key) => (typeof k.c === "function" ? k.c(f) : k.c);
  let i = 0; while (i < keys.length - 1 && f >= keys[i + 1].f) i++;
  const cur = get(keys[i]); const next = keys[i + 1];
  if (!next) return cur;
  const t = interpolate(f, [next.f - blend, next.f], [0, 1], { ...clamp, easing: ez });
  if (t <= 0) return cur;
  const n = get(next);
  return { pos: v(cur.pos, n.pos, t), look: v(cur.look, n.look, t), fov: cur.fov + (n.fov - cur.fov) * t };
};

export const CamRig: React.FC<{ c: Cam; shake?: { x: number; y: number } }> = ({ c, shake }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const p = camera as THREE.PerspectiveCamera;
    p.position.set(c.pos[0] + (shake?.x ?? 0), c.pos[1] + (shake?.y ?? 0), c.pos[2]);
    p.lookAt(c.look[0], c.look[1], c.look[2]);
    p.fov = c.fov; p.near = 0.1; p.far = 400; p.updateProjectionMatrix();
  });
  return null;
};

/** project world point → 1920×1080 screen px with the same camera */
const PC = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 400);
export const project = (c: Cam, p: [number, number, number]) => {
  PC.position.set(...c.pos); PC.fov = c.fov; PC.lookAt(...c.look); PC.updateProjectionMatrix(); PC.updateMatrixWorld();
  const q = new THREE.Vector3(...p).project(PC);
  return { x: (q.x + 1) / 2 * 1920, y: (1 - q.y) / 2 * 1080, vis: q.z < 1 };
};

export const shake = (f: number, at: number, amp = 0.25, len = 16) => {
  const k = f - at; if (k < 0 || k > len) return { x: 0, y: 0 };
  const a = amp * (1 - k / len); return { x: Math.sin(k * 2.7) * a, y: Math.cos(k * 3.3) * a * 0.7 };
};

/** spoked wheel (axis along z) */
export const Wheel: React.FC<{ r: number; pos: [number, number, number]; spin: number; color?: string; width?: number; yaw?: number }> = ({ r, pos, spin, color = "#6b4a2b", width = 0.12, yaw = 0 }) => (
  <group position={pos} rotation={[0, yaw, 0]}>
    <group rotation={[0, 0, -spin]}>
      <Ink geo={<torusGeometry args={[r, width * 0.6, 8, 32]} />} color={color} line={1.08} />
      {[...Array(8)].map((_, i) => <Ink key={i} geo={<boxGeometry args={[0.06, r * 2, 0.06]} />} color={color} rot={[0, 0, (i * Math.PI) / 8]} line={1.25} />)}
      <Ink geo={<cylinderGeometry args={[r * 0.16, r * 0.16, width * 1.6, 12]} />} color="#3a2a1c" rot={[Math.PI / 2, 0, 0]} />
    </group>
  </group>
);
