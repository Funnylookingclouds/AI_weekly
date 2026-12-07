/** Scene B – "look inside": Benz Patent-Motorwagen on a dark workbench, x-ray scan, exploded engine with callouts. */
import React from "react";
import * as THREE from "three";
import { Ink, Wheel, useCanvasTex, rnd, lerp, Cam, Key, shake } from "./kit3d";
import { wf, sf } from "./data";
import { spring } from "remotion";

export const B = () => ({
  start: sf("engine_01") - 20, inside: wf("engine_01", "inside"), cyl: wf("engine_01", "cylinder"), fly: wf("engine_01", "flywheel"),
  flat: wf("engine_01", "flat"), hp: wf("engine_01", "horsepower"), end: sf("route_01") - 20,
});
const sp = (f: number, a: number, d = 14) => (f < a ? 0 : spring({ frame: f - a, fps: 30, config: { damping: d, stiffness: 120 } }));

/** engine part positions: assembled → exploded (engine sits at the rear of the car, origin = engine centre) */
export const PARTS = {
  cylinder: { a: [-0.55, 0.55, 0] as const, e: [-1.9, 1.0, 0] as const },
  piston: { a: [-0.45, 0.55, 0] as const, e: [-0.6, 1.9, 0.9] as const },
  rod: { a: [0.05, 0.55, 0] as const, e: [0.3, 1.5, 0.6] as const },
  flywheel: { a: [0.55, 0.15, 0] as const, e: [1.5, -0.1, 0.4] as const },
  tank: { a: [-0.2, 1.05, -0.45] as const, e: [-0.6, 1.8, -1.4] as const },
  coil: { a: [0.5, 0.9, 0.45] as const, e: [1.5, 1.5, 1.4] as const },
};
export type PartId = keyof typeof PARTS;
export const ENGINE_AT: [number, number, number] = [-0.9, 1.0, 0];   // engine centre inside the car
export const partPos = (id: PartId, f: number): [number, number, number] => {
  const b = B(); const p = PARTS[id]; const order = Object.keys(PARTS).indexOf(id);
  const t = sp(f, b.inside + 18 + order * 4, 13);
  const lift = lerp(f, b.inside, b.inside + 30, 0, 1);
  return [ENGINE_AT[0] + p.a[0] + (p.e[0] - p.a[0]) * t, ENGINE_AT[1] + p.a[1] + (p.e[1] - p.a[1]) * t + lift * 0.3, ENGINE_AT[2] + p.a[2] + (p.e[2] - p.a[2]) * t];
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => <group scale={1 + on * 0.06}>{children}</group>;

export const SceneEngine: React.FC<{ f: number }> = ({ f }) => {
  const b = B();
  const scanX = lerp(f, b.inside - 6, b.inside + 22, 3.5, -3.5);       // glowing scan plane sweeps over the car
  const shell = lerp(f, b.inside + 8, b.inside + 26, 1, 0);           // shell fades to x-ray ghost
  const flySpin = f / 30 * 4.2;
  const hiC = lerp(f, b.cyl, b.cyl + 8, 0, 1) * lerp(f, b.fly - 4, b.fly + 4, 1, 0);
  const hiF = lerp(f, b.fly, b.fly + 8, 0, 1) * lerp(f, b.hp - 4, b.hp + 4, 1, 0.3);
  const dust = React.useMemo(() => { const g = new THREE.BufferGeometry(); const n = 400; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (rnd(i) - 0.5) * 12; a[i * 3 + 1] = rnd(i * 3) * 7; a[i * 3 + 2] = (rnd(i * 7) - 0.5) * 10; } g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g; }, []);
  const wood = useCanvasTex(1024, 512, (c, w, h) => { c.fillStyle = "#3b2a1d"; c.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { c.strokeStyle = `rgba(20,12,6,${0.2 + rnd(i) * 0.3})`; c.lineWidth = 1 + rnd(i * 3) * 3; c.beginPath(); const y = rnd(i * 5) * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + 10, w * 0.6, y - 10, w, y + (rnd(i * 9) - 0.5) * 20); c.stroke(); } });
  const sc = shell;  // opacity of car parts
  const ghost = 1 - shell;
  return (
    <>
      <color attach="background" args={["#120f0c"]} />
      <fog attach="fog" args={["#120f0c", 9, 22]} />
      <ambientLight intensity={0.8} />
      <spotLight position={[0.5, 9, 3]} angle={0.5} penumbra={0.6} intensity={320} castShadow color="#ffe7c2" shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-6, 3, -6]} intensity={2.2} color="#6fb6ff" />
      <pointLight position={[3, 2, 4]} intensity={6} color="#f2b632" distance={12} />
      {/* workbench */}
      <mesh position={[0, -0.3, 0]} receiveShadow><boxGeometry args={[14, 0.6, 8]} /><meshToonMaterial map={wood} /></mesh>
      {/* --- car shell (tricycle) --- */}
      <group>
        <Wheel r={0.75} pos={[-0.9, 0.75, 0.95]} spin={0} color="#3a3530" />
        <Wheel r={0.75} pos={[-0.9, 0.75, -0.95]} spin={0} color="#3a3530" />
        <Wheel r={0.45} pos={[1.9, 0.45, 0]} spin={0} color="#3a3530" />
        <Ink geo={<boxGeometry args={[3.2, 0.12, 0.12]} />} color="#2c2824" pos={[0.4, 0.8, 0.55]} opacity={sc} fade />
        <Ink geo={<boxGeometry args={[3.2, 0.12, 0.12]} />} color="#2c2824" pos={[0.4, 0.8, -0.55]} opacity={sc} fade />
        <Ink geo={<boxGeometry args={[1.0, 0.45, 1.1]} />} color="#7a1f1a" pos={[0.25, 1.35, 0]} opacity={sc} fade />
        <Ink geo={<boxGeometry args={[0.15, 0.7, 1.1]} />} color="#7a1f1a" pos={[-0.2, 1.75, 0]} opacity={sc} fade />
        <Ink geo={<cylinderGeometry args={[0.03, 0.03, 1.2, 6]} />} color="#2c2824" pos={[1.5, 1.4, 0]} rot={[0, 0, -0.5]} opacity={sc} fade />
        {/* ghost (x-ray) outline of the shell */}
        {ghost > 0.02 && <group>
          <mesh position={[0.25, 1.35, 0]}><boxGeometry args={[1.0, 0.45, 1.1]} /><meshBasicMaterial color="#5fd4ff" wireframe transparent opacity={ghost * 0.5} /></mesh>
          <mesh position={[0.4, 0.8, 0]}><boxGeometry args={[3.2, 0.12, 1.2]} /><meshBasicMaterial color="#5fd4ff" wireframe transparent opacity={ghost * 0.35} /></mesh>
        </group>}
      </group>
      {/* --- engine parts --- */}
      <Hl on={hiC}><group position={partPos("cylinder", f)}>
        <Ink geo={<cylinderGeometry args={[0.33, 0.33, 1.1, 20]} />} color={hiC > 0.5 ? "#f2b632" : "#8a8580"} rot={[0, 0, Math.PI / 2]} emissive={hiC > 0.5 ? "#3a2500" : undefined} />
        {[-0.35, -0.1, 0.15, 0.4].map((x) => <Ink key={x} geo={<torusGeometry args={[0.36, 0.04, 6, 24]} />} color="#5a5550" pos={[x, 0, 0]} rot={[0, Math.PI / 2, 0]} line={1.1} />)}
      </group></Hl>
      <group position={partPos("piston", f)}><Ink geo={<cylinderGeometry args={[0.27, 0.27, 0.4, 18]} />} color="#c9c2b8" rot={[0, 0, Math.PI / 2]} /></group>
      <group position={partPos("rod", f)}><Ink geo={<boxGeometry args={[0.85, 0.09, 0.09]} />} color="#9a948c" line={1.2} /></group>
      <Hl on={hiF}><group position={partPos("flywheel", f)} rotation={[0, flySpin, 0]}>
        <Ink geo={<torusGeometry args={[0.85, 0.09, 10, 40]} />} color={hiF > 0.5 ? "#f2b632" : "#6d6862"} rot={[Math.PI / 2, 0, 0]} line={1.08} emissive={hiF > 0.5 ? "#3a2500" : undefined} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Ink key={i} geo={<boxGeometry args={[1.7, 0.05, 0.07]} />} color="#5a5550" rot={[0, (i * Math.PI) / 6, 0]} line={1.15} />)}
        <Ink geo={<cylinderGeometry args={[0.14, 0.14, 0.25, 14]} />} color="#3a3632" />
      </group></Hl>
      <group position={partPos("tank", f)}><Ink geo={<boxGeometry args={[0.6, 0.35, 0.4]} />} color="#9c5b2e" /></group>
      <group position={partPos("coil", f)}><Ink geo={<cylinderGeometry args={[0.12, 0.12, 0.45, 12]} />} color="#2d4f6b" /></group>
      {/* scan plane */}
      {f > b.inside - 6 && f < b.inside + 24 && <mesh position={[scanX, 1.3, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.2, 3.2]} /><meshBasicMaterial color="#5fd4ff" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} /></mesh>}
      <points geometry={dust}><pointsMaterial color="#ffe9c8" size={0.03} transparent opacity={0.55} /></points>
    </>
  );
};

export const engineKeys = (): Key[] => {
  const b = B();
  const orbit = (a0: number, a1: number, f0: number, f1: number, r: number, y: number, look: [number, number, number], fov: number) => (f: number): Cam => {
    const a = lerp(f, f0, f1, a0, a1, (t) => t); return { pos: [look[0] + Math.sin(a) * r, y, look[2] + Math.cos(a) * r], look, fov };
  };
  return [
    { f: b.start, c: orbit(0.2, 0.55, b.start, b.inside + 10, 7.2, 2.6, [0.3, 1.0, 0], 34) },
    { f: b.inside + 26, c: orbit(0.55, 0.95, b.inside + 26, b.fly, 7.4, 3.4, [-1.0, 1.6, 0.2], 38) },
    { f: b.fly, c: orbit(0.95, 1.25, b.fly, b.hp, 6.2, 4.0, [-0.3, 1.2, 0.3], 38) },
    { f: b.hp, c: orbit(1.25, 1.5, b.hp, b.end + 20, 7.6, 3.6, [-0.9, 1.4, 0.2], 40) },
  ];
};
export const engineShake = (f: number) => shake(f, B().hp + 6, 0.08, 10);
