/** Scene C – terrain flyover: glowing route Mannheim → Pforzheim draws on, pins pop, then fly back to the Wiesloch pharmacy. */
import React from "react";
import * as THREE from "three";
import { Ink, lerp, Cam, Key, rnd } from "./kit3d";
import { wf, sf } from "./data";
import { spring } from "remotion";

export const C = () => ({
  start: sf("route_01") - 20, km: wf("route_01", "hundred"), man: wf("route_01", "mannheim"), pfo: wf("route_01", "pforzheim"),
  fuel: wf("route_01", "fuel"), pharm: wf("route_01", "pharmacy"),
});
const sp = (f: number, a: number) => (f < a ? 0 : spring({ frame: f - a, fps: 30, config: { damping: 11, stiffness: 160 } }));

const height = (x: number, z: number) => {
  const rhine = Math.max(0, 1 - Math.abs(x + 12 + Math.sin(z * 0.15) * 2) / 4);       // flat Rhine valley in the west
  const hills = 1.1 * Math.sin(x * 0.35 + 1) * Math.cos(z * 0.3) + 0.6 * Math.sin(x * 0.9 + z * 0.7) + 0.35 * Math.cos(x * 1.7 - z * 1.3);
  const black = Math.max(0, (z - 4) * 0.25) * Math.max(0, (x + 2) * 0.12) * 3;          // Black Forest rises in the south-east
  return Math.max(0, (hills + 1.2) * 0.55 + black) * (1 - rhine * 0.9);
};

/** town points (map space), real order N → S */
export const TOWNS = { mannheim: [-7, -13], heidelberg: [-3, -9], wiesloch: [-4.5, -3.5], bruchsal: [-2, 2.5], pforzheim: [6, 10] } as const;
const ROUTE = new THREE.CatmullRomCurve3([TOWNS.mannheim, TOWNS.heidelberg, TOWNS.wiesloch, TOWNS.bruchsal, [2, 6], TOWNS.pforzheim].map(([x, z]) => new THREE.Vector3(x, height(x, z) + 0.18, z)));
export const routeAt = (t: number) => { const p = ROUTE.getPointAt(Math.min(Math.max(t, 0), 1)); return [p.x, height(p.x, p.z) + 0.2, p.z] as [number, number, number]; };
export const progress = (f: number) => { const c = C(); return lerp(f, c.km - 6, c.pfo + 12, 0, 1, (t) => t * t * (3 - 2 * t)); };
const townT = (town: keyof typeof TOWNS) => { let best = 0, bd = 1e9; for (let i = 0; i <= 200; i++) { const p = ROUTE.getPointAt(i / 200); const d = Math.hypot(p.x - TOWNS[town][0], p.z - TOWNS[town][1]); if (d < bd) { bd = d; best = i / 200; } } return best; };
export const TT = { mannheim: 0, wiesloch: townT("wiesloch"), pforzheim: 1 };

const Terrain: React.FC = () => {
  const geo = React.useMemo(() => {
    const g = new THREE.PlaneGeometry(60, 60, 150, 150); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute; const col = new Float32Array(p.count * 3); const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = height(x, z); p.setY(i, y);
      const k = y + (rnd(i) - 0.5) * 0.15;
      c.set(k < 0.25 ? "#e3d3a8" : k < 0.9 ? "#b9c98a" : k < 1.6 ? "#7fa26a" : "#3f6f55"); col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, []);
  const river = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(12)].map((_, i) => { const z = -30 + i * 5.5; const x = -12 - Math.sin(z * 0.15) * 2; return new THREE.Vector3(x, 0.05, z); })), 120, 0.45, 6), []);
  return <>
    <mesh geometry={geo} receiveShadow><meshToonMaterial vertexColors /></mesh>
    <mesh geometry={river}><meshToonMaterial color="#4d9ab0" /></mesh>
  </>;
};

const Route: React.FC<{ t: number }> = ({ t }) => {
  const { core, glow } = React.useMemo(() => {
    const pts = ROUTE.getSpacedPoints(400).map((p) => new THREE.Vector3(p.x, height(p.x, p.z) + 0.2, p.z));
    const cv = new THREE.CatmullRomCurve3(pts);
    return { core: new THREE.TubeGeometry(cv, 400, 0.12, 8), glow: new THREE.TubeGeometry(cv, 400, 0.32, 8) };
  }, []);
  const n = Math.floor(400 * t) * 8 * 6;
  core.setDrawRange(0, n); glow.setDrawRange(0, n);
  return <>
    <mesh geometry={glow}><meshBasicMaterial color="#ffcf4a" transparent opacity={0.35} depthWrite={false} /></mesh>
    <mesh geometry={core}><meshBasicMaterial color="#d9483b" /></mesh>
  </>;
};

const Pin: React.FC<{ at: readonly [number, number]; s: number; color?: string }> = ({ at, s, color = "#d9483b" }) => {
  const y = height(at[0], at[1]);
  if (s <= 0.01) return null;
  return <group position={[at[0], y, at[1]]} scale={s}>
    <Ink geo={<coneGeometry args={[0.28, 1.0, 16]} />} color={color} pos={[0, 0.5, 0]} rot={[Math.PI, 0, 0]} />
    <Ink geo={<sphereGeometry args={[0.42, 18, 14]} />} color={color} pos={[0, 1.2, 0]} />
    <Ink geo={<sphereGeometry args={[0.16, 12, 10]} />} color="#fbf4e2" pos={[0, 1.25, 0.32]} line={1} />
  </group>;
};

/** tiny Motorwagen marker */
const Marker: React.FC<{ t: number }> = ({ t }) => {
  const p = routeAt(t), q = routeAt(Math.min(t + 0.01, 1));
  const yaw = Math.atan2(-(q[2] - p[2]), q[0] - p[0]);
  return <group position={p} rotation={[0, yaw, 0]} scale={0.55}>
    <Ink geo={<boxGeometry args={[1.0, 0.35, 0.7]} />} color="#7a1f1a" pos={[0, 0.65, 0]} />
    {[[-0.35, 0.4], [-0.35, -0.4]].map(([x, z], i) => <Ink key={i} geo={<torusGeometry args={[0.32, 0.07, 6, 18]} />} color="#2c2824" pos={[x, 0.32, z]} />)}
    <Ink geo={<torusGeometry args={[0.2, 0.06, 6, 16]} />} color="#2c2824" pos={[0.55, 0.2, 0]} />
  </group>;
};

const Pharmacy: React.FC<{ s: number }> = ({ s }) => {
  if (s <= 0.01) return null;
  const [x, z] = TOWNS.wiesloch; const y = height(x, z);
  return <group position={[x + 1.2, y, z + 0.6]} scale={s}>
    <Ink geo={<boxGeometry args={[1.2, 0.9, 0.9]} />} color="#f4ecdc" pos={[0, 0.45, 0]} />
    <Ink geo={<coneGeometry args={[0.95, 0.6, 4]} />} color="#b5481c" pos={[0, 1.2, 0]} rot={[0, Math.PI / 4, 0]} />
    <Ink geo={<boxGeometry args={[0.5, 0.14, 0.05]} />} color="#2f8f4e" pos={[0, 0.6, 0.47]} line={1} />
    <Ink geo={<boxGeometry args={[0.14, 0.5, 0.05]} />} color="#2f8f4e" pos={[0, 0.6, 0.47]} line={1} />
    <Ink geo={<cylinderGeometry args={[0.16, 0.16, 0.4, 12]} />} color="#d9483b" pos={[0.85, 0.2, 0.3]} />
  </group>;
};

export const SceneRoute: React.FC<{ f: number }> = ({ f }) => {
  const c = C(); const t = progress(f);
  return (
    <>
      <color attach="background" args={["#f4ead2"]} />
      <fog attach="fog" args={["#f4ead2", 22, 60]} />
      <ambientLight intensity={1.0} />
      <directionalLight position={[-10, 14, -6]} intensity={1.8} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} />
      <Terrain />
      <Route t={t} />
      <Pin at={TOWNS.mannheim} s={sp(f, c.km - 10)} />
      <Pin at={TOWNS.wiesloch} s={t >= TT.wiesloch ? sp(f, c.man) : 0} color="#2f8f4e" />
      <Pin at={TOWNS.pforzheim} s={t > 0.97 ? sp(f, c.pfo + 6) : 0} />
      <Marker t={t} />
      <Pharmacy s={sp(f, c.pharm - 4)} />
    </>
  );
};

export const routeKeys = (): Key[] => {
  const c = C();
  const chase = (f: number): Cam => { const t = progress(f); const p = routeAt(t), q = routeAt(Math.max(t - 0.12, 0)); const cx = q[0] - 4, cz = q[2] - 8; return { pos: [cx, Math.max(p[1], height(cx, cz)) + 9, cz], look: [p[0], p[1], p[2] + 1.5], fov: 42 }; };
  const w = TOWNS.wiesloch; const wy = height(w[0], w[1]);
  return [
    { f: c.start, c: (f) => ({ pos: [-16, lerp(f, c.start, c.km, 26, 18), -26], look: [-4, 0, -6], fov: 40 }) },
    { f: c.km + 4, c: chase },
    { f: c.pfo + 14, c: { pos: [-14, 22, -20], look: [-1, 0, 0], fov: 42 } },
    { f: c.fuel + 6, c: (f) => ({ pos: [w[0] + 5, wy + lerp(f, c.fuel, c.pharm + 40, 4.5, 3.2), w[1] + 6], look: [w[0] + 0.6, wy + 0.6, w[1] + 0.3], fov: 36 }) },
  ];
};
