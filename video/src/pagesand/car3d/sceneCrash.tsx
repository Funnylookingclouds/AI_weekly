/** Scene A – Cugnot's wagon in an ink-wash 3D diorama: start mid-action, freeze + REPLAY, rewind, drive, crash. */
import React from "react";
import * as THREE from "three";
import { Ink, Paper, Wheel, useCanvasTex, rnd, twos, lerp, Cam, Key, camAt, CamRig, shake, INK, FPS } from "./kit3d";
import { wf, sf, seE } from "./data";

export const CONTACT = -2.6;          // wagon centre x when the boiler touches the wall
export const A = () => {
  const f0 = 0, freezeAt = Math.round(seE("crash_01") * FPS) + 4;
  const rew = wf("crash_02", "rewind"), drive = wf("crash_02", "cugnot") - 14, crash = wf("crash_02", "wall") + 2;
  return { f0, freezeAt, rew, rewEnd: rew + 30, drive, crash, top: wf("crash_02", "top"), steer: wf("crash_02", "steering"), barely: wf("crash_02", "barely"), and: wf("crash_02", "and"), end: sf("engine_01") - 20 };
};

/** wagon x position over time */
export const wagonX = (f: number) => {
  const a = A();
  if (f < a.freezeAt) return lerp(f, 0, a.freezeAt, -9.5, -3.35, (t) => t);
  if (f < a.rew) return -3.35;
  if (f < a.drive) return lerp(f, a.rew, a.rewEnd, -3.35, -30);
  if (f < a.crash) return lerp(f, a.drive, a.crash, -30, CONTACT, (t) => Math.pow(t, 1.25));
  const k = f - a.crash; return CONTACT - 0.55 * Math.sin(Math.min(k, 14) / 14 * Math.PI / 2);
};

const Mountains: React.FC = () => {
  const tex = (seed: number, tone: number) => useCanvasTex(2048, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(${tone},${tone - 4},${tone - 8},1)`); g.addColorStop(1, `rgba(${tone},${tone - 4},${tone - 8},0)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, h);
    let y = h * 0.6;
    for (let x = 0; x <= w; x += 16) { y += (rnd(seed + x) - 0.5) * 60 + (x % 512 < 256 ? -6 : 6); y = Math.max(h * 0.12, Math.min(h * 0.85, y)); c.lineTo(x, y); }
    c.lineTo(w, h); c.closePath(); c.fill();
    // dry-brush texture
    c.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${rnd(seed * 7 + i) * 0.25})`; c.fillRect(rnd(i + seed) * w, rnd(i * 3 + seed) * h, 40 * rnd(i * 5), 2); }
  }, [seed]);
  const layers = [{ z: -22, s: 60, t: tex(1, 90), y: -2 }, { z: -40, s: 95, t: tex(2, 120), y: -4 }, { z: -65, s: 150, t: tex(3, 150), y: -8 }];
  return <>{layers.map((l, i) => <mesh key={i} position={[-8, l.y + l.s * 0.125, l.z]}><planeGeometry args={[l.s, l.s / 4]} /><meshBasicMaterial map={l.t} transparent depthWrite={false} fog /></mesh>)}</>;
};

const Ground: React.FC = () => {
  const t = useCanvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = "#cfc0a2"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(60,50,40,${0.05 + rnd(i) * 0.08})`; c.lineWidth = 2 + rnd(i * 2) * 5; c.beginPath(); const x = rnd(i * 3) * w, y = rnd(i * 5) * h; c.moveTo(x, y); c.lineTo(x + 60 + rnd(i * 7) * 120, y + (rnd(i * 9) - 0.5) * 10); c.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[-20, 0, 0]}><planeGeometry args={[200, 200]} /><meshToonMaterial map={t} /></mesh>;
};

/** brick wall; bricks near the impact fly after the crash */
const Wall: React.FC<{ f: number; crash: number }> = ({ f, crash }) => {
  const bricks: React.ReactElement[] = [];
  for (let row = 0; row < 7; row++) for (let col = 0; col < 7; col++) {
    const z = -2.1 + col * 0.62 + (row % 2) * 0.31, y = 0.17 + row * 0.33, id = row * 10 + col;
    let p: [number, number, number] = [0.25, y, z], r: [number, number, number] = [0, 0, 0];
    const hit = Math.abs(z) < 1.1 && y < 2.4 && rnd(id) > 0.25;
    if (hit && f > crash) {
      const t = (f - crash) / FPS, vx = 2 + rnd(id * 3) * 4, vy = 2 + rnd(id * 5) * 4, vz = (rnd(id * 7) - 0.5) * 5;
      p = [0.25 + vx * t, Math.max(0.17, y + vy * t - 4.9 * t * t), z + vz * t];
      const sp = p[1] > 0.18 ? t * 8 : 0; r = [sp * rnd(id), sp, sp * 0.5];
    }
    bricks.push(<Ink key={id} geo={<boxGeometry args={[0.5, 0.3, 0.6]} />} color={(rnd(id * 11) > 0.5 ? "#8f857a" : "#a79c8e")} pos={p} rot={r} line={1.04} />);
  }
  return <group>{bricks}</group>;
};

const Smoke: React.FC<{ f: number; x: number; puff: THREE.Texture; frozen: boolean }> = ({ f, x, puff, frozen }) => {
  const ff = frozen ? A().freezeAt : twos(f);
  return <>{[...Array(10)].map((_, i) => {
    const age = ((ff + i * 9) % 90) / 90;
    return <sprite key={i} position={[x + 2.05 - age * 2.5, 2.6 + age * 3, (rnd(i) - 0.5) * 0.6]} scale={[0.6 + age * 2.2, 0.6 + age * 2.2, 1]}><spriteMaterial map={puff} transparent opacity={(1 - age) * 0.75} depthWrite={false} /></sprite>;
  })}</>;
};

/** Cugnot's fardier, facing +x, origin under the centre */
const Fardier: React.FC<{ f: number; x: number; tilt: number; yaw: number; front: number; cugnot: THREE.Texture }> = ({ f, x, tilt, yaw, front, cugnot }) => {
  const spin = x / 0.7;
  return (
    <group position={[x, 0, 0]} rotation={[0, yaw, tilt]}>
      <Ink geo={<boxGeometry args={[3.4, 0.22, 0.9]} />} color="#7a5a3a" pos={[0, 1.15, 0]} />
      <Ink geo={<boxGeometry args={[0.15, 0.9, 1.7]} />} color="#6b4a2b" pos={[-1.2, 0.9, 0]} />
      <Ink geo={<boxGeometry args={[1.1, 0.5, 1.4]} />} color="#8c6a45" pos={[-0.7, 1.5, 0]} />
      <Wheel r={0.7} pos={[-1.2, 0.7, 0.85]} spin={spin} />
      <Wheel r={0.7} pos={[-1.2, 0.7, -0.85]} spin={spin} />
      <Wheel r={0.62} pos={[1.3, 0.62, 0]} spin={x / 0.62} yaw={front} />
      {/* boiler + firebox hanging in front */}
      <Ink geo={<sphereGeometry args={[0.55, 20, 16]} />} color="#b0743c" pos={[2.05, 1.45, 0]} scale={[1, 1.15, 1]} />
      <Ink geo={<cylinderGeometry args={[0.45, 0.5, 0.5, 18]} />} color="#5a514a" pos={[2.05, 0.8, 0]} />
      <Ink geo={<cylinderGeometry args={[0.09, 0.11, 0.8, 10]} />} color="#2a2522" pos={[2.05, 2.3, 0]} />
      {/* twin cylinders */}
      {[-0.25, 0.25].map((z) => <Ink key={z} geo={<cylinderGeometry args={[0.16, 0.16, 0.9, 12]} />} color="#6d655c" pos={[1.35, 1.55, z]} />)}
      <Paper tex={cugnot} pos={[-0.6, 1.72, 0.1]} h={1.5} aspect={0.75} />
    </group>
  );
};

const drawMan = (c: CanvasRenderingContext2D, w: number, h: number, step: number, hat: "tricorn" | "cap") => {
  c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK; c.fillStyle = "#f4ecdc"; c.lineWidth = 12;
  const cx = w / 2;
  // legs
  c.beginPath(); c.moveTo(cx, h * 0.62); c.lineTo(cx - 30 * step, h * 0.97); c.moveTo(cx, h * 0.62); c.lineTo(cx + 30 * step, h * 0.97); c.stroke();
  // coat
  c.fillStyle = hat === "tricorn" ? "#3d4a5a" : "#6b5a48"; c.beginPath(); c.moveTo(cx - 75, h * 0.68); c.lineTo(cx - 55, h * 0.33); c.lineTo(cx + 55, h * 0.33); c.lineTo(cx + 75, h * 0.68); c.closePath(); c.fill(); c.stroke();
  // arms
  c.beginPath(); c.moveTo(cx - 32, h * 0.37); c.lineTo(cx - 40 + 25 * step, h * 0.56); c.moveTo(cx + 32, h * 0.37); c.lineTo(cx + 40 - 25 * step, h * 0.56); c.stroke();
  // head
  c.fillStyle = "#fbf4e2"; c.beginPath(); c.arc(cx, h * 0.22, 52, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(cx + 14, h * 0.21, 6, 0, 7); c.fill(); c.beginPath(); c.arc(cx - 10, h * 0.21, 6, 0, 7); c.fill();
  if (hat === "tricorn") { c.beginPath(); c.moveTo(cx - 62, h * 0.15); c.quadraticCurveTo(cx, h * 0.02, cx + 62, h * 0.15); c.quadraticCurveTo(cx, h * 0.11, cx - 62, h * 0.15); c.fill(); }
  else { c.beginPath(); c.ellipse(cx, h * 0.12, 44, 18, 0, Math.PI, 0); c.fill(); }
};

export const SceneCrash: React.FC<{ f: number }> = ({ f }) => {
  const a = A();
  const x = wagonX(f);
  const frozen = f >= a.freezeAt && f < a.rew;
  const tilt = f > a.crash ? Math.sin(Math.min((f - a.crash) / 10, 1) * Math.PI / 2) * 0.22 * (1 - Math.min(Math.max(f - a.crash - 25, 0) / 30, 0.55)) : 0;
  const front = f > a.steer && f < a.and ? Math.sin(twos(f) / 4) * 0.45 : 0;
  const yaw = f > a.steer && f < a.and ? Math.sin(twos(f) / 7) * 0.12 : 0;
  const puff = useCanvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 60); g.addColorStop(0, "rgba(90,85,80,0.9)"); g.addColorStop(1, "rgba(90,85,80,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const cug = useCanvasTex(300, 400, (c, w, h) => drawMan(c, w, h, 0, "tricorn"));
  const walk0 = useCanvasTex(300, 400, (c, w, h) => drawMan(c, w, h, 1, "cap"));
  const walk1 = useCanvasTex(300, 400, (c, w, h) => drawMan(c, w, h, -1, "cap"));
  const showWalker = f > a.top - 6 && f < a.barely + 10;
  const walkerS = showWalker ? Math.min(1, (f - a.top + 6) / 6) * Math.min(1, (a.barely + 10 - f) / 6) : 0;
  const trees = [...Array(14)].map((_, i) => ({ x: -44 + i * 3.6 + rnd(i) * 2, z: -6 - rnd(i * 3) * 8, h: 2.5 + rnd(i * 5) * 2.5 }));
  const tree = useCanvasTex(256, 512, (c, w, h) => { c.fillStyle = "#4a443e"; for (let i = 0; i < 5; i++) { const y = h * (0.15 + i * 0.16); c.beginPath(); c.moveTo(w / 2, y - 70); c.lineTo(w / 2 - 40 - i * 18, y + 40); c.lineTo(w / 2 + 40 + i * 18, y + 40); c.closePath(); c.fill(); } c.fillRect(w / 2 - 8, h * 0.8, 16, h * 0.2); });
  return (
    <>
      <color attach="background" args={["#efe6d2"]} />
      <fog attach="fog" args={["#efe6d2", 14, 70]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[-6, 12, 8]} intensity={1.35} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-6} />
      <Mountains />
      <Ground />
      {trees.map((t, i) => <Paper key={i} tex={tree} pos={[t.x, 0, t.z]} h={t.h} aspect={0.5} />)}
      <Wall f={f} crash={a.crash} />
      <Fardier f={f} x={x} tilt={tilt} yaw={yaw} front={front} cugnot={cug} />
      <Smoke f={f} x={x} puff={puff} frozen={frozen} />
      {showWalker && <Paper tex={Math.floor(f / 6) % 2 ? walk0 : walk1} pos={[x + 0.6, 0, 2.3]} h={1.7 * walkerS} aspect={0.75} />}
    </>
  );
};

export const crashKeys = (): Key[] => {
  const a = A();
  const track = (dx: number, y: number, z: number, fov = 36): ((f: number) => Cam) => (f) => { const x = wagonX(f); return { pos: [x + dx, y, z], look: [x + 0.4, 1.3, 0], fov }; };
  return [
    { f: 0, c: (f) => ({ pos: [-1.3, 1.3, 8.6], look: [-2.3, 1.3, 0], fov: lerp(f, 0, a.freezeAt, 41, 34) }) },
    { f: a.rew + 4, c: { pos: [-14, 7.5, 21], look: [-14, 1.0, 0], fov: 40 } },
    { f: a.drive + 10, c: track(4.2, 2.0, 5.8, 34) },
    { f: a.top, c: track(1.2, 2.6, 9.5, 38) },
    { f: a.steer + 4, c: track(6.5, 3.6, 3.2, 34) },
    { f: a.and, c: { pos: [2.6, 1.3, 4.6], look: [-3.0, 1.3, 0], fov: 38 } },
    { f: a.crash + 30, c: { pos: [3.6, 1.8, 6.4], look: [-1.8, 1.2, 0], fov: 42 } },
  ];
};
export const crashShake = (f: number) => shake(f, A().crash, 0.3, 18);
