/**
 * Pagesand cast – simple, expressive cartoon people drawn in SVG (round heads, dot eyes, thick ink).
 * <Person look={BERTHA} expr="smirk" arms="tiller" f={frame} /> – feet at (0,0) of a 360×620 box (centre-bottom).
 */
import React from "react";
import { C } from "./kit";

export type Expr = "neutral" | "happy" | "smirk" | "shock" | "angry" | "sad" | "tired" | "sleep" | "laugh" | "determined" | "worried";
export type Arms = "down" | "wave" | "point" | "push" | "up" | "hips" | "tiller" | "cross" | "shrug" | "hold" | "hammer" | "nose" | "eyes" | "think";
export type Look = {
  skin?: string; hair?: "bun" | "short" | "cap" | "bald" | "wig" | "curly" | "long"; hairC?: string;
  beard?: boolean; stache?: boolean; glasses?: boolean; hat?: "bowler" | "cap" | "tricorn" | "flower" | "top" | "none";
  top: string; bottom: string; dress?: boolean; scale?: number; kid?: boolean; apron?: string; tie?: string;
};
export const BERTHA: Look = { hair: "bun", hairC: "#3b2618", hat: "flower", top: C.teal, bottom: C.teal, dress: true, tie: C.red };
export const KARL: Look = { hair: "short", hairC: "#4a3424", beard: true, stache: true, top: "#3d3a46", bottom: "#2c2a33", tie: C.red };
export const EUGEN: Look = { hair: "cap", hairC: "#5a3b22", top: C.red, bottom: "#4b5563", kid: true, scale: 0.8 };
export const RICHARD: Look = { hair: "short", hairC: "#7a4b26", top: C.sun, bottom: "#4b5563", kid: true, scale: 0.72 };
export const CUGNOT: Look = { hair: "wig", hairC: "#f2efe6", hat: "tricorn", top: "#2f4c7a", bottom: "#e9e2cf", tie: C.cream };
export const FLAGMAN: Look = { hair: "short", hairC: "#6b4a2b", hat: "cap", top: "#6d7b4a", bottom: "#3b3b3b", stache: true };
export const PHARMA: Look = { hair: "bald", hairC: "#bbb", glasses: true, stache: true, top: C.white, bottom: "#3b3b3b", apron: C.white };
export const COBBLER: Look = { hair: "curly", hairC: "#555", beard: true, top: "#7a5a3a", bottom: "#3b3b3b", apron: "#5b3d22" };
export const FORD: Look = { hair: "short", hairC: "#9a9a9a", top: "#3a3f4a", bottom: "#2b2f37", tie: C.teal, hat: "none" };
export const DAIMLER: Look = { hair: "short", hairC: "#cfcfcf", beard: true, top: "#3a4a3a", bottom: "#2b2f2b", tie: C.sun };
export const MAYBACH: Look = { hair: "short", hairC: "#3a2a1a", stache: true, top: "#4a3a5a", bottom: "#2b2b37", tie: C.cream };
export const TOWN = (i: number): Look => {
  const tops = [C.red, C.teal, C.sun, "#6d7b4a", "#7a5a8a", C.brown2];
  const hairs: Look["hair"][] = ["short", "bun", "cap", "curly", "bald", "long"];
  const hats: Look["hat"][] = ["bowler", "none", "top", "none", "cap", "flower"];
  return { hair: hairs[i % 6], hairC: ["#3b2618", "#6b4a2b", "#222", "#a0522d"][i % 4], hat: hats[(i * 5) % 6], top: tops[(i * 7) % 6], bottom: ["#3b3b3b", "#4b5563", "#5b3d22"][i % 3], dress: i % 3 === 1, stache: i % 4 === 0 };
};

const INK = C.ink, SW = 6;

const Eyes: React.FC<{ e: Expr; lx: number; ly: number; blink: boolean }> = ({ e, lx, ly, blink }) => {
  const ex = [-24, 24];
  if (e === "sleep" || blink) return <>{ex.map((x) => <path key={x} d={`M${x - 11} -6 q 11 8 22 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />)}</>;
  if (e === "laugh" || e === "happy") return <>{ex.map((x) => <path key={x} d={`M${x - 11} 0 q 11 -14 22 0`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />)}</>;
  const r = e === "shock" ? 14 : 10;
  return (
    <>
      {ex.map((x) => (
        <g key={x}>
          {e === "shock" && <circle cx={x} cy={-4} r={r + 6} fill={C.white} stroke={INK} strokeWidth={4} />}
          <circle cx={x + lx * 4} cy={-4 + ly * 3} r={e === "shock" ? 8 : r} fill={INK} />
          <circle cx={x + lx * 4 + 3} cy={-8 + ly * 3} r={3} fill={C.white} />
        </g>
      ))}
    </>
  );
};
const Brows: React.FC<{ e: Expr }> = ({ e }) => {
  const m: Partial<Record<Expr, [number, number]>> = { angry: [14, -14], determined: [10, -10], worried: [-12, 12], sad: [-12, 12], shock: [0, 0], smirk: [-8, 4], tired: [6, -6] };
  const a = m[e]; if (!a) return null;
  const y = e === "shock" ? -40 : -30;
  return <>{[-24, 24].map((x, i) => <path key={x} d={`M${x - 14} ${y + (i ? a[1] : a[0]) * 0.5} L ${x + 14} ${y - (i ? a[1] : a[0]) * 0.5}`} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={i ? "" : ""} />)}</>;
};
const Mouth: React.FC<{ e: Expr; open: number }> = ({ e, open }) => {
  const y = 28;
  if (open > 0.05 || e === "shock" || e === "laugh") {
    const h = e === "shock" ? 22 : e === "laugh" ? 20 : 6 + open * 16;
    return <ellipse cx={0} cy={y + 2} rx={e === "laugh" ? 22 : 13} ry={h} fill="#5a1e1e" stroke={INK} strokeWidth={5} />;
  }
  const d: Partial<Record<Expr, string>> = {
    happy: `M-22 ${y - 4} Q 0 ${y + 18} 22 ${y - 4}`, smirk: `M-16 ${y + 2} Q 4 ${y + 8} 22 ${y - 8}`, sad: `M-18 ${y + 8} Q 0 ${y - 6} 18 ${y + 8}`,
    angry: `M-16 ${y + 6} Q 0 ${y - 2} 16 ${y + 6}`, tired: `M-14 ${y + 4} L 14 ${y + 2}`, sleep: `M-8 ${y + 2} q 8 6 16 0`, determined: `M-18 ${y + 2} L 18 ${y - 2}`,
    worried: `M-16 ${y + 4} q 8 -6 16 0 q 8 6 16 0`, neutral: `M-14 ${y + 2} Q 0 ${y + 8} 14 ${y + 2}`,
  };
  return <path d={d[e] ?? d.neutral!} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
};

const Head: React.FC<{ L: Look; e: Expr; open: number; lx: number; ly: number; blink: boolean }> = ({ L, e, open, lx, ly, blink }) => {
  const sk = L.skin ?? C.skin; const hc = L.hairC ?? "#3b2618";
  return (
    <g>
      {/* back hair */}
      {L.hair === "bun" && <circle cx={0} cy={-70} r={34} fill={hc} stroke={INK} strokeWidth={SW} />}
      {L.hair === "long" && <path d="M-80 -20 Q -90 70 -60 90 L 60 90 Q 90 70 80 -20 Z" fill={hc} stroke={INK} strokeWidth={SW} />}
      {L.hair === "wig" && <>{[-1, 1].map((s) => <circle key={s} cx={s * 72} cy={10} r={24} fill={hc} stroke={INK} strokeWidth={5} />)}</>}
      {/* ears */}
      {[-1, 1].map((s) => <circle key={s} cx={s * 76} cy={4} r={16} fill={sk} stroke={INK} strokeWidth={5} />)}
      <circle cx={0} cy={0} r={78} fill={sk} stroke={INK} strokeWidth={SW} />
      {/* cheeks */}
      <circle cx={-44} cy={20} r={12} fill={C.red} opacity={0.22} /><circle cx={44} cy={20} r={12} fill={C.red} opacity={0.22} />
      {/* front hair */}
      {L.hair === "bun" && <path d="M-74 -18 Q -60 -78 0 -80 Q 60 -78 74 -18 Q 40 -50 0 -46 Q -40 -50 -74 -18 Z" fill={hc} stroke={INK} strokeWidth={5} />}
      {L.hair === "short" && <path d="M-76 -10 Q -74 -84 0 -82 Q 74 -84 76 -10 Q 60 -40 30 -44 Q 20 -30 -10 -46 Q -50 -40 -76 -10 Z" fill={hc} stroke={INK} strokeWidth={5} />}
      {L.hair === "curly" && <>{[-60, -30, 0, 30, 60].map((x, i) => <circle key={x} cx={x} cy={-64 + Math.abs(x) * 0.3} r={24} fill={hc} stroke={INK} strokeWidth={4} />)}</>}
      {L.hair === "long" && <path d="M-76 -6 Q -70 -84 0 -82 Q 70 -84 76 -6 Q 40 -54 0 -40 Q -40 -54 -76 -6 Z" fill={hc} stroke={INK} strokeWidth={5} />}
      {L.hair === "wig" && <path d="M-74 -14 Q -70 -80 0 -82 Q 70 -80 74 -14 Q 30 -50 -74 -14 Z" fill={hc} stroke={INK} strokeWidth={5} />}
      {L.hair === "bald" && <path d="M-77 0 q -6 -30 10 -40 M77 0 q 6 -30 -10 -40" stroke={hc} strokeWidth={14} fill="none" strokeLinecap="round" />}
      <Brows e={e} />
      <Eyes e={e} lx={lx} ly={ly} blink={blink} />
      {L.glasses && <g fill="none" stroke={INK} strokeWidth={4}><circle cx={-24} cy={-4} r={20} /><circle cx={24} cy={-4} r={20} /><path d="M-4 -4 h8" /></g>}
      {/* nose */}
      <path d="M0 4 q 9 10 0 14" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      {L.beard && <path d="M-70 14 Q -64 96 0 104 Q 64 96 70 14 Q 50 52 0 54 Q -50 52 -70 14 Z" fill={L.hairC} stroke={INK} strokeWidth={5} />}
      {L.stache && <path d="M-34 24 Q -16 8 0 20 Q 16 8 34 24 Q 16 30 0 24 Q -16 30 -34 24 Z" fill={L.hairC} stroke={INK} strokeWidth={4} />}
      {!(L.beard) && <Mouth e={e} open={open} />}
      {L.beard && (open > 0.05 || e === "shock" || e === "laugh" ? <ellipse cx={0} cy={38} rx={12} ry={6 + open * 10} fill="#5a1e1e" stroke={INK} strokeWidth={4} /> : <path d="M-12 40 q 12 6 24 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      {/* hats */}
      {L.hat === "bowler" && <g><ellipse cx={0} cy={-58} rx={92} ry={16} fill="#2b2622" stroke={INK} strokeWidth={5} /><path d="M-56 -60 Q -56 -126 0 -126 Q 56 -126 56 -60 Z" fill="#2b2622" stroke={INK} strokeWidth={5} /></g>}
      {L.hat === "top" && <g><ellipse cx={0} cy={-62} rx={90} ry={14} fill="#222" stroke={INK} strokeWidth={5} /><rect x={-52} y={-170} width={104} height={110} rx={6} fill="#222" stroke={INK} strokeWidth={5} /><rect x={-52} y={-84} width={104} height={14} fill={C.red} /></g>}
      {L.hat === "cap" && <g><path d="M-74 -40 Q -70 -96 0 -96 Q 70 -96 74 -40 Z" fill={L.top === C.red ? "#3a3a3a" : "#556"} stroke={INK} strokeWidth={5} /><path d="M10 -44 Q 80 -50 110 -34 Q 70 -28 10 -36 Z" fill="#333" stroke={INK} strokeWidth={5} /></g>}
      {L.hat === "tricorn" && <path d="M-110 -40 Q -60 -60 0 -120 Q 60 -60 110 -40 Q 50 -66 0 -60 Q -50 -66 -110 -40 Z" fill="#1f2a44" stroke={INK} strokeWidth={5} />}
      {L.hat === "flower" && <g><ellipse cx={0} cy={-62} rx={96} ry={18} fill={C.sun} stroke={INK} strokeWidth={5} /><path d="M-50 -64 Q -50 -116 0 -118 Q 50 -116 50 -64 Z" fill={C.sun} stroke={INK} strokeWidth={5} /><circle cx={-30} cy={-86} r={14} fill={C.red} stroke={INK} strokeWidth={4} /><circle cx={-8} cy={-96} r={10} fill={C.cream} stroke={INK} strokeWidth={4} /><path d="M30 -120 L 70 -150" stroke={INK} strokeWidth={4} /><circle cx={72} cy={-152} r={7} fill={C.red} stroke={INK} strokeWidth={3} /></g>}
    </g>
  );
};

/** arm as two-segment thick stroke from shoulder; angles in degrees (0 = straight down) */
const Arm: React.FC<{ x: number; y: number; a1: number; a2: number; col: string; sk: string; len?: number }> = ({ x, y, a1, a2, col, sk, len = 78 }) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const ex = x + Math.sin(r(a1)) * len, ey = y + Math.cos(r(a1)) * len;
  const hx = ex + Math.sin(r(a1 + a2)) * len * 0.9, hy = ey + Math.cos(r(a1 + a2)) * len * 0.9;
  return (
    <g>
      <path d={`M${x} ${y} L ${ex} ${ey} L ${hx} ${hy}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${x} ${y} L ${ex} ${ey} L ${hx} ${hy}`} stroke={col} strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={hx} cy={hy} r={15} fill={sk} stroke={INK} strokeWidth={5} />
    </g>
  );
};

const POSES: Record<Arms, [number, number, number, number]> = {
  // [leftShoulderAngle, leftElbow, rightShoulderAngle, rightElbow] (left = viewer's left, +angle swings outward-left for left arm)
  down: [14, -6, -14, 6], wave: [14, -6, -150, -30], point: [14, -6, -95, 0], push: [-70, -20, 70, 20] as unknown as [number, number, number, number],
  up: [160, 10, -160, -10], hips: [40, -110, -40, 110], tiller: [-60, -40, 60, 40], cross: [-30, -100, 30, 100], shrug: [60, 90, -60, -90],
  hold: [-40, -60, 40, 60], hammer: [14, -6, -160, -60], nose: [14, -6, -40, 150], eyes: [-120, -60, 120, 60], think: [14, -6, -30, 160],
};

export const Person: React.FC<{ L: Look; e?: Expr; arms?: Arms; f?: number; open?: number; look?: [number, number]; walk?: number; flip?: boolean; bob?: number; sitting?: boolean; prop?: React.ReactNode }> = ({ L, e = "neutral", arms = "down", f = 0, open = 0, look = [0, 0], walk = 0, flip, bob = 1, sitting }) => {
  const sk = L.skin ?? C.skin;
  const sc = L.scale ?? 1;
  const ph = walk ? f * 0.35 * walk : 0;
  const by = -Math.abs(Math.sin(f / 6)) * 4 * bob - (walk ? Math.abs(Math.sin(ph)) * 10 : 0);
  const blink = f % 97 < 3;
  let [la, le, ra, re] = POSES[arms];
  if (arms === "wave") { ra += Math.sin(f / 3) * 22; }
  if (arms === "hammer") { ra += Math.sin(f / 2.2) * 40; }
  if (walk) { la += Math.sin(ph) * 28; ra += Math.sin(ph) * 28; }
  if (arms === "push") { la = 70; le = 20; ra = 70; re = 20; }
  const legL = walk ? Math.sin(ph) * 26 : 0;
  const bodyH = L.kid ? 150 : 190;
  const hip = -130;
  return (
    <svg width={400} height={700} viewBox="-200 -640 400 700" style={{ overflow: "visible", transform: `scale(${flip ? -sc : sc}, ${sc})`, transformOrigin: "50% 92%" }}>
      <ellipse cx={0} cy={4} rx={80} ry={14} fill={INK} opacity={0.18} />
      <g transform={`translate(0 ${by})`}>
        {/* legs */}
        {sitting && [-1, 1].map((s) => <g key={s}><path d={`M${s * 30} ${hip + 10} L ${s * 34} ${hip + 70}`} stroke={INK} strokeWidth={32} strokeLinecap="round" /><path d={`M${s * 30} ${hip + 10} L ${s * 34} ${hip + 70}`} stroke={L.bottom} strokeWidth={20} strokeLinecap="round" /><ellipse cx={s * 40} cy={hip + 76} rx={24} ry={12} fill={INK} /></g>)}
        {!sitting && [-1, 1].map((s) => {
          const a = s * legL;
          return (
            <g key={s} transform={`rotate(${a} ${s * 26} ${hip})`}>
              <path d={`M${s * 26} ${hip} L ${s * 26} -10`} stroke={INK} strokeWidth={34} strokeLinecap="round" />
              <path d={`M${s * 26} ${hip} L ${s * 26} -10`} stroke={L.bottom} strokeWidth={22} strokeLinecap="round" />
              <ellipse cx={s * 26 + s * 10} cy={-6} rx={28} ry={14} fill={INK} />
            </g>
          );
        })}
        {/* body */}
        {L.dress && sitting
          ? <path d={`M-62 ${hip - bodyH + 40} Q -72 ${hip} -90 ${hip + 40} L 90 ${hip + 40} Q 72 ${hip} 62 ${hip - bodyH + 40} Q 0 ${hip - bodyH + 10} -62 ${hip - bodyH + 40} Z`} fill={L.top} stroke={INK} strokeWidth={SW} />
          : L.dress
          ? <path d={`M-62 ${hip - bodyH + 40} Q -70 ${hip - 40} -100 -14 L 100 -14 Q 70 ${hip - 40} 62 ${hip - bodyH + 40} Q 0 ${hip - bodyH + 10} -62 ${hip - bodyH + 40} Z`} fill={L.top} stroke={INK} strokeWidth={SW} />
          : <path d={`M-64 ${hip - bodyH + 40} Q -72 ${hip + 10} -56 ${hip + 18} L 56 ${hip + 18} Q 72 ${hip + 10} 64 ${hip - bodyH + 40} Q 0 ${hip - bodyH + 8} -64 ${hip - bodyH + 40} Z`} fill={L.top} stroke={INK} strokeWidth={SW} />}
        {L.apron && <path d={`M-40 ${hip - bodyH + 70} L 40 ${hip - bodyH + 70} L 48 ${L.dress ? -30 : hip + 14} L -48 ${L.dress ? -30 : hip + 14} Z`} fill={L.apron} stroke={INK} strokeWidth={5} />}
        {L.tie && !L.dress && <path d={`M0 ${hip - bodyH + 44} l 12 16 l -12 60 l -12 -60 z`} fill={L.tie} stroke={INK} strokeWidth={4} />}
        {L.tie && L.dress && <path d={`M-22 ${hip - bodyH + 42} l 22 14 l 22 -14 l -6 24 l -16 -6 l -16 6 z`} fill={L.tie} stroke={INK} strokeWidth={4} />}
        {/* arms */}
        <Arm x={-58} y={hip - bodyH + 58} a1={-la} a2={-le} col={L.top} sk={sk} len={L.kid ? 64 : 78} />
        <Arm x={58} y={hip - bodyH + 58} a1={-ra} a2={-re} col={L.top} sk={sk} len={L.kid ? 64 : 78} />
        {/* head */}
        <g transform={`translate(0 ${hip - bodyH - 52}) rotate(${Math.sin(f / 40) * 3 + (e === "laugh" ? Math.sin(f / 2) * 5 : 0)})`}>
          <Head L={L} e={e} open={open} lx={look[0]} ly={look[1]} blink={blink} />
        </g>
      </g>
    </svg>
  );
};

/** place a person in a scene: feet at (x, y) */
export const At: React.FC<{ x: number; y: number; s?: number; children: React.ReactNode; z?: number }> = ({ x, y, s = 1, children }) => (
  <div style={{ position: "absolute", left: x - 200 * s, top: y - 640 * s, width: 400 * s, height: 700 * s }}>
    <div style={{ transform: `scale(${s})`, transformOrigin: "0 0", width: 400, height: 700 }}>{children}</div>
  </div>
);

/** Bertha + boys seated on the Motorwagen – pass as children of <Motorwagen> */
export const Riders: React.FC<{ f: number; e?: Expr; boys?: Expr; noBoys?: boolean }> = ({ f, e = "determined", boys = "happy", noBoys }) => (
  <foreignObject x={150} y={-300} width={420} height={620}>
    <div style={{ position: "relative", width: 420, height: 620 }}>
      {!noBoys && <At x={90} y={555} s={0.5}><Person L={RICHARD} e={boys} f={f + 5} sitting /></At>}
      {!noBoys && <At x={160} y={555} s={0.52}><Person L={EUGEN} e={boys} f={f + 11} sitting /></At>}
      <At x={250} y={560} s={0.56}><Person L={BERTHA} e={e} arms="tiller" f={f} sitting /></At>
    </div>
  </foreignObject>
);
