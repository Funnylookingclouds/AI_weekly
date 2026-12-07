/** Pagesand 3D test clip: (A) mid-action crash diorama, (B) x-ray exploded engine, (C) terrain route flyover. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT, Grain, Vignette } from "../car/core";
import { Sandy } from "../car/sandy";
import { camAt, CamRig, project, lerp, clamp, FPS, INK } from "./kit3d";
import { WORDS, TOTAL, wf, sf } from "./data";
import { SceneCrash, crashKeys, crashShake, A, wagonX } from "./sceneCrash";
import { SceneEngine, engineKeys, engineShake, B, partPos } from "./sceneEngine";
import { SceneRoute, routeKeys, C, progress, TOWNS, routeAt } from "./sceneRoute";

export const DURATION_3D = Math.round((TOTAL + 2.2) * FPS);
const pop = (f: number, a: number, d = 11, s = 170) => (f < a ? 0 : spring({ frame: f - a, fps: FPS, config: { damping: d, stiffness: s } }));
const cut = () => ({ ab: sf("engine_01") - 20, bc: sf("route_01") - 20 });

// ---------------------------------------------------------------- captions (Pagesand spec: lower third, white + outline, keywords yellow)
const GROUPS = (() => {
  const out: { s: number; e: number; words: typeof WORDS }[] = []; let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => { cur.push(w); const n = WORDS[i + 1]; if (cur.length >= 3 || /[.,!?;:…]$/.test(w.display) || !n || n.segment !== w.segment) { out.push({ s: cur[0].start, e: cur[cur.length - 1].end, words: cur }); cur = []; } });
  return out;
})();
const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS; const g = GROUPS.find((x) => t >= x.s - 0.05 && t <= x.e + 0.2); if (!g) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", gap: 20 }}>
    {g.words.map((w, i) => { const act = t >= w.start && t <= w.end + 0.08; return <span key={i} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 66, color: w.keyword ? "#f2b632" : "#fff", WebkitTextStroke: "10px #1f1b16", paintOrder: "stroke", opacity: t >= w.start - 0.03 ? 1 : 0.45, borderBottom: act ? "7px solid #f2b632" : "7px solid transparent" }}>{w.display}</span>; })}
  </div>;
};

// ---------------------------------------------------------------- HTML overlays per scene
const Tag: React.FC<{ x: number; y: number; s: number; children: React.ReactNode; rot?: number; bg?: string; color?: string; size?: number }> = ({ x, y, s, children, rot = -3, bg = "#fbf4e2", color = INK, size = 44 }) =>
  s <= 0.01 ? null : <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: bg, color, fontFamily: FONT.slab, fontSize: size, padding: "6px 22px", border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>{children}</div>;

export const OverlayA: React.FC<{ f: number; cam: ReturnType<typeof camAt> }> = ({ f, cam }) => {
  const a = A();
  const frozen = f >= a.freezeAt && f < a.rew;
  const rewinding = f >= a.rew && f < a.rewEnd;
  return <>
    {/* speed lines while approaching (mid-action open) */}
    {f < a.freezeAt && <svg width={1920} height={1080} style={{ position: "absolute" }}>{[...Array(9)].map((_, i) => { const y = 300 + i * 55, x = ((f * 38 + i * 260) % 2400) - 400; return <line key={i} x1={x} y1={y} x2={x + 260} y2={y} stroke={INK} strokeWidth={4} opacity={0.18} strokeLinecap="round" />; })}</svg>}
    {f < 70 && <Tag x={330} y={150} s={pop(f, 4)} rot={-4} size={52}>PARIS · 1769</Tag>}
    {/* freeze: desaturate + REPLAY tape */}
    {frozen && <AbsoluteFill style={{ background: "rgba(40,30,20,0.18)", backdropFilter: "grayscale(0.7)" }} />}
    {frozen && <div style={{ position: "absolute", left: -40, right: -40, top: 75, height: 92, background: "#f2b632", transform: `rotate(-4deg) translateX(${(1 - pop(f, a.freezeAt)) * -1900}px)`, borderTop: `6px solid ${INK}`, borderBottom: `6px solid ${INK}`, display: "flex", alignItems: "center", gap: 60, overflow: "hidden" }}>{[...Array(8)].map((_, i) => <span key={i} style={{ fontFamily: FONT.slab, fontSize: 56, lineHeight: 1, color: INK, flexShrink: 0, paddingTop: 4 }}>REPLAY ◀◀</span>)}</div>}
    {frozen && (() => { const q = project(cam, [wagonX(f) + 2.05, 1.4, 0]); return <svg width={1920} height={1080} style={{ position: "absolute" }}><circle cx={q.x} cy={q.y} r={150 + Math.sin(f / 4) * 6} fill="none" stroke="#d9483b" strokeWidth={10} strokeDasharray="30 18" /><text x={q.x} y={q.y + 210} textAnchor="middle" fontFamily={FONT.slab} fontSize={46} fill="#d9483b" stroke="#fbf4e2" strokeWidth={2}>0.5 SECONDS LEFT</text></svg>; })()}
    {/* rewind */}
    {rewinding && <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0 3px, transparent 3px 9px)" }}><div style={{ position: "absolute", left: 80, top: 70, fontFamily: FONT.vt, fontSize: 90, color: "#fff", textShadow: "4px 4px 0 #000" }}>◀◀ REWIND</div></AbsoluteFill>}
    {/* labels while driving */}
    <Tag x={460} y={170} s={pop(f, a.drive + 18) * (f < a.top ? 1 : 0)} rot={-3}>CUGNOT&apos;S STEAM WAGON</Tag>
    <Tag x={1400} y={190} s={pop(f, a.top + 6) * (f < a.steer ? 1 : 0)} rot={3}>TOP SPEED ≈ 4 km/h</Tag>
    {f > a.top + 12 && f < a.steer && <Tag x={1400} y={300} s={pop(f, a.top + 20)} rot={-2} size={32} bg="#f2b632">= THAT GUY, WALKING</Tag>}
    <Tag x={1350} y={190} s={pop(f, a.steer + 4) * (f < a.and ? 1 : 0)} rot={-4} bg="#d9483b" color="#fbf4e2">STEERING: BARELY</Tag>
    {/* crash */}
    {f >= a.crash && f < a.crash + 36 && <svg width={1920} height={1080} style={{ position: "absolute" }}><g transform={`translate(1450 300) scale(${pop(f, a.crash, 8, 240) * 0.8}) rotate(-8)`}>
      {[...Array(14)].map((_, i) => { const ang = (i / 14) * Math.PI * 2; return <path key={i} d={`M${Math.cos(ang) * 120} ${Math.sin(ang) * 80} L${Math.cos(ang + 0.15) * 300} ${Math.sin(ang + 0.15) * 210} L${Math.cos(ang + 0.3) * 120} ${Math.sin(ang + 0.3) * 80}`} fill="#f2b632" stroke={INK} strokeWidth={7} />; })}
      <ellipse rx={220} ry={150} fill="#f2b632" stroke={INK} strokeWidth={9} /><text textAnchor="middle" y={30} fontFamily={FONT.slab} fontSize={110} fill="#d9483b" stroke={INK} strokeWidth={4}>CRASH!</text></g></svg>}
    {f >= a.crash + 10 && <Tag x={330} y={140} s={pop(f, a.crash + 10)} rot={-5} bg="#d9483b" color="#fbf4e2" size={36}>LEGEND SAYS…</Tag>}
  </>;
};

export const OverlayB: React.FC<{ f: number; cam: ReturnType<typeof camAt> }> = ({ f, cam }) => {
  const b = B();
  const callout = (part: "cylinder" | "flywheel", at: number, text: string, sub: string, dx: number, dy: number) => {
    const s = pop(f, at); if (s <= 0.01) return null;
    const p = project(cam, partPos(part, f)); const lx = p.x + dx, ly = Math.max(130, Math.min(820, p.y + dy));
    return <g key={part} opacity={Math.min(1, s)}>
      <circle cx={p.x} cy={p.y} r={10} fill="#fff" />
      <path d={`M${p.x} ${p.y} L${p.x + dx * 0.5 * s} ${ly} L${p.x + dx * s} ${ly}`} stroke="#fff" strokeWidth={4} fill="none" />
      <text x={lx + (dx > 0 ? 14 : -14)} y={ly - 8} textAnchor={dx > 0 ? "start" : "end"} fontFamily={FONT.slab} fontSize={46} fill="#fff">{text}</text>
      <text x={lx + (dx > 0 ? 14 : -14)} y={ly + 36} textAnchor={dx > 0 ? "start" : "end"} fontFamily={FONT.grot} fontSize={30} fill="#f2b632">{sub}</text>
    </g>;
  };
  const hp = pop(f, b.hp + 4, 9, 200);
  return <>
    <Tag x={420} y={140} s={pop(f, b.start + 26) * (f < b.inside + 30 ? 1 : 0)} rot={-3} size={40}>BENZ PATENT-MOTORWAGEN · 1886</Tag>
    {f > b.inside - 4 && f < b.inside + 40 && <div style={{ position: "absolute", right: 80, top: 80, fontFamily: FONT.vt, fontSize: 64, color: "#5fd4ff", textShadow: "0 0 18px #5fd4ff" }}>● X-RAY SCAN</div>}
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {callout("cylinder", b.cyl, "1 CYLINDER", "954 cc · horizontal", -260, -140)}
      {callout("flywheel", b.fly, "FLYWHEEL", "lying flat · spins sideways", 260, 120)}
    </svg>
    {hp > 0.01 && <div style={{ position: "absolute", left: 1460, top: 300, transform: `translate(-50%,-50%) rotate(4deg) scale(${hp})`, background: "#f2b632", border: `7px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, padding: "10px 40px", textAlign: "center" }}>
      <div style={{ fontFamily: FONT.slab, fontSize: 150, lineHeight: 1, color: INK }}>{interpolate(f, [b.hp + 4, b.hp + 30], [0, 0.75], clamp).toFixed(2)}</div>
      <div style={{ fontFamily: FONT.slab, fontSize: 48, color: "#d9483b" }}>HORSEPOWER</div>
    </div>}
    {hp > 0.01 && <div style={{ position: "absolute", left: 1460, top: 470, transform: `translateX(-50%) scale(${pop(f, b.hp + 22)})`, fontFamily: FONT.grot, fontSize: 30, color: "#fbf4e2" }}>a modern hypercar: ~1,900</div>}
  </>;
};

export const OverlayC: React.FC<{ f: number; cam: ReturnType<typeof camAt> }> = ({ f, cam }) => {
  const c = C(); const t = progress(f);
  const km = Math.round(t * 106);
  const label = (name: string, at: readonly [number, number], s: number, color = INK) => {
    if (s <= 0.01) return null; const p = project(cam, [at[0], 2.2, at[1]]);
    if (!p.vis) return null;
    return <div key={name} style={{ position: "absolute", left: p.x, top: p.y - 50, transform: `translate(-50%,-100%) scale(${s})`, background: "#fbf4e2", border: `4px solid ${INK}`, padding: "2px 16px", fontFamily: FONT.slab, fontSize: 34, color, whiteSpace: "nowrap", boxShadow: `4px 4px 0 ${INK}` }}>{name}</div>;
  };
  return <>
    {f > c.km - 8 && <div style={{ position: "absolute", left: 70, top: 60, background: "#1f1b16", color: "#f2b632", fontFamily: FONT.slab, fontSize: 92, padding: "4px 30px", transform: `scale(${pop(f, c.km - 8)}) rotate(-2deg)`, transformOrigin: "left top", boxShadow: "8px 8px 0 #d9483b" }}>{km} <span style={{ fontSize: 50 }}>KM</span></div>}
    {f < c.km && <Tag x={1500} y={140} s={pop(f, c.start + 24)} rot={3} size={40}>AUGUST 1888</Tag>}
    {label("MANNHEIM", TOWNS.mannheim, pop(f, c.km - 4))}
    {label("PFORZHEIM", TOWNS.pforzheim, t > 0.97 ? pop(f, c.pfo + 8) : 0)}
    {label("WIESLOCH", TOWNS.wiesloch, f > c.man ? pop(f, c.man + 4) : 0, "#2f8f4e")}
    {f > c.pharm - 2 && <Tag x={1330} y={330} s={pop(f, c.pharm)} rot={-4} bg="#2f8f4e" color="#fbf4e2" size={40}>WORLD&apos;S FIRST FILLING STATION?</Tag>}
    {f > c.pharm + 14 && <Tag x={1330} y={420} s={pop(f, c.pharm + 14)} rot={2} size={28}>Stadt-Apotheke · ligroin solvent</Tag>}
  </>;
};

// ---------------------------------------------------------------- Sandy cameo (reacts to the crash)
const SandyCameo: React.FC<{ f: number }> = ({ f }) => {
  const a = A(); const s = pop(f, a.crash + 14) * (f < cut().ab - 4 ? 1 : 0);
  if (s <= 0.01) return null;
  return <svg width={1920} height={1080} style={{ position: "absolute" }}><g transform={`translate(1700 ${1080 - 30 + (1 - s) * 300})`}><Sandy era="ink" f={f} s={0.7} mood="shock" open={0.6} /></g></svg>;
};

export const Car3DTest: React.FC = () => {
  const f = useCurrentFrame();
  const { ab, bc } = cut();
  const scene = f < ab ? "A" : f < bc ? "B" : "C";
  const cam = scene === "A" ? camAt(crashKeys(), f) : scene === "B" ? camAt(engineKeys(), f) : camAt(routeKeys(), f);
  const sh = scene === "A" ? crashShake(f) : scene === "B" ? engineShake(f) : { x: 0, y: 0 };
  const flash = Math.max(interpolate(f, [ab, ab + 6], [1, 0], clamp) * (f >= ab ? 1 : 0), interpolate(f, [bc, bc + 6], [1, 0], clamp) * (f >= bc ? 1 : 0));
  const whip = Math.max(interpolate(f, [ab - 8, ab], [0, 1], clamp) * (f < ab ? 1 : 0), interpolate(f, [bc - 8, bc], [0, 1], clamp) * (f < bc ? 1 : 0));
  const endFade = interpolate(f, [DURATION_3D - 20, DURATION_3D - 2], [0, 1], clamp);
  const a = A(), b = B(), c = C();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: whip > 0 ? `blur(${whip * 14}px)` : undefined, transform: `translateX(${-whip * 260}px) scale(${1 + whip * 0.06})` }}>
        <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
          <CamRig c={cam} shake={sh} />
          {scene === "A" && <SceneCrash f={f} />}
          {scene === "B" && <SceneEngine f={f} />}
          {scene === "C" && <SceneRoute f={f} />}
        </ThreeCanvas>
      </AbsoluteFill>
      {scene === "A" && <OverlayA f={f} cam={cam} />}
      {scene === "B" && <OverlayB f={f} cam={cam} />}
      {scene === "C" && <OverlayC f={f} cam={cam} />}
      <SandyCameo f={f} />
      <Grain id="g3d" o={scene === "B" ? 0.18 : 0.3} />
      <Vignette a={scene === "B" ? 0.7 : 0.35} />
      <Captions f={f} />
      <div style={{ position: "absolute", right: 36, top: 26, fontFamily: FONT.slab, fontSize: 26, color: scene === "B" ? "#fbf4e2" : INK, opacity: 0.6 }}>PAGESAND · 3D TEST</div>
      <AbsoluteFill style={{ background: "#fbf4e2", opacity: flash * 0.85 }} />
      <AbsoluteFill style={{ background: "#000", opacity: endFade }} />
      {/* audio */}
      <Audio src={staticFile("pagesand/car3d/vo.mp3")} />
      <Audio src={staticFile("pagesand/car/music.mp3")} startFrom={26 * FPS} volume={(fr) => 0.85 * interpolate(fr, [DURATION_3D - 30, DURATION_3D], [1, 0], clamp)} />
      {[[a.freezeAt, "vhs_glitch", 0.7], [a.rew, "sweep", 0.6], [a.crash, "impact", 1], [a.crash + 1, "crunch", 0.9], [a.drive + 18, "tick", 0.5], [a.top + 6, "tick", 0.5], [a.steer + 4, "tick", 0.5],
        [ab - 8, "whoosh", 0.8], [b.inside - 6, "crt_on", 0.6], [b.cyl, "tick", 0.6], [b.fly, "tick", 0.6], [b.hp + 4, "stamp", 0.9],
        [bc - 8, "whoosh", 0.8], [c.km - 10, "bloop", 0.6], [c.man + 4, "ding", 0.5], [c.pfo + 8, "ding", 0.6], [c.pharm, "sparkle", 0.7], [a.crash + 14, "bloop", 0.5]]
        .map(([at, n, v], i) => <Sequence key={i} from={at as number} durationInFrames={90}><Audio src={staticFile(`pagesand/car/${n}.mp3`)} volume={v as number} /></Sequence>)}
    </AbsoluteFill>
  );
};
/** one 3D scene at scene-local frame t (for embedding in an episode) */
export const World3D: React.FC<{ scene: "A" | "B" | "C"; t: number }> = ({ scene, t }) => {
  const cam = scene === "A" ? camAt(crashKeys(), t) : scene === "B" ? camAt(engineKeys(), t) : camAt(routeKeys(), t);
  const sh = scene === "A" ? crashShake(t) : scene === "B" ? engineShake(t) : { x: 0, y: 0 };
  return <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} shadows linear={false} gl={{ antialias: true }}>
      <CamRig c={cam} shake={sh} />
      {scene === "A" && <SceneCrash f={t} />}
      {scene === "B" && <SceneEngine f={t} />}
      {scene === "C" && <SceneRoute f={t} />}
    </ThreeCanvas>
    {scene === "A" && <OverlayA f={t} cam={cam} />}
    {scene === "B" && <OverlayB f={t} cam={cam} />}
    {scene === "C" && <OverlayC f={t} cam={cam} />}
    <Grain id={"gw" + scene} o={scene === "B" ? 0.18 : 0.3} />
    <Vignette a={scene === "B" ? 0.7 : 0.35} />
  </AbsoluteFill>;
};
// keep imports used
void wagonX; void routeAt; void wf; void lerp;
