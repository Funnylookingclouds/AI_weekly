/**
 * MARGIN – cynical noir ink-blot investigator (Studio v4, @pagesand).
 * Code-drawn SVG rig: trench coat + fedora in cross-hatched fountain-pen ink on cream, stark white eyes,
 * spiral notepad. Lip-sync (open/round/stress), irregular blinks, eye saccades, line boil on twos,
 * and the "bristle" gag: when sceptical/stern his ink silhouette bristles with jittering spikes.
 * Origin = between the feet; `size` = rendered height in px.
 */
import React from "react";
import { random } from "remotion";
import { PAL, blinkAt, boilSeed, saccade } from "../life";

export type MarginMood = "neutral" | "sceptical" | "stern" | "shocked" | "smug" | "grim";
export type MarginPose = "hip" | "point" | "stamp" | "write";

type Props = {
  f: number; size: number; mood?: MarginMood; pose?: MarginPose;
  open?: number; round?: number; stress?: number; look?: { x: number; y: number };
  flip?: boolean; id?: string; bristle?: number;
};

const INK = PAL.ink, COAT = "#4a423b", COAT_D = "#36302b", TAN = "#cdbb93", SKIN = "#ebe3cf";
// brow offsets per mood: [left inner, left outer, right inner, right outer] (− = up)
const BROWS: Record<MarginMood, [number, number, number, number]> = {
  neutral: [0, 0, 0, 0], sceptical: [-9, -14, 7, 2], stern: [9, -3, 9, -3], shocked: [-13, -10, -13, -10], smug: [-3, -6, 2, 0], grim: [6, 2, 6, 2],
};
const LIDS: Record<MarginMood, [number, number]> = { neutral: [0.18, 0.18], sceptical: [0.05, 0.5], stern: [0.42, 0.42], shocked: [0, 0], smug: [0.45, 0.45], grim: [0.35, 0.35] };

/** coat silhouette (used for fill, outline and bristle spikes) */
const COAT_PTS: [number, number][] = [[-100, -288], [-124, -255], [-130, -200], [-140, -60], [-152, 196], [-90, 210], [-20, 204], [60, 200], [138, 190], [126, -60], [120, -210], [112, -262], [92, -288]];
const HAT_PTS: [number, number][] = [[-118, -444], [-72, -456], [-76, -520], [-48, -542], [0, -553], [50, -541], [76, -520], [74, -458], [124, -450], [112, -432], [0, -452], [-108, -428]];

const arm = (pose: MarginPose, f: number): { pts: [number, number][]; hand: [number, number] } => {
  const sh: [number, number] = [-96, -262];
  if (pose === "point") return { pts: [sh, [-168, -225], [-222, -292]], hand: [-226, -298] };
  if (pose === "stamp") { const w = Math.sin(f / 5) * 4; return { pts: [sh, [-165, -330], [-150 + w, -432]], hand: [-150 + w, -440] }; }
  if (pose === "write") { const w = Math.sin(f / 2.2) * 5; return { pts: [sh, [-92, -120], [8 + w, -178]], hand: [10 + w, -180] }; }
  return { pts: [sh, [-158, -128], [-114, -58]], hand: [-112, -56] };
};

export const Margin: React.FC<Props> = ({ f, size, mood = "neutral", pose = "hip", open = 0, round = 0, stress = 0, look, flip = false, id = "m", bristle }) => {
  const bs = boilSeed(f);
  const br = bristle ?? (mood === "sceptical" || mood === "stern" ? 1 : 0);
  const gaze = look ?? saccade(f, `${id}gz`, { x: 0.25, y: 0 }, 0.7);
  const blink = mood === "shocked" ? 0 : blinkAt(f, `${id}bl`);
  const [li, lo, ri, ro] = BROWS[mood];
  const [lidL, lidR] = LIDS[mood];
  const nod = stress * 3 + Math.sin(f / 37) * 1.2;
  const breathe = 1 + Math.sin(f / 46) * 0.008;
  const a = arm(pose, f);
  const scale = size / 1000;
  const mouthW = 30 * (1 - 0.38 * Math.max(0, round)) + (round < 0 ? 7 : 0);
  const mouthH = 3 + open * 17 + (mood === "shocked" ? 10 : 0);
  const spikes = br > 0 ? [...COAT_PTS, ...HAT_PTS].flatMap((p, i, arr) => {
    const q = arr[(i + 1) % arr.length];
    return [0.25, 0.5, 0.75].map((k, j) => {
      const x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k;
      const nx = -(q[1] - p[1]), ny = q[0] - p[0], nl = Math.hypot(nx, ny) || 1;
      const L = br * (8 + random(`${id}sp${i}-${j}-${bs}`) * 18);
      const ctr = i < COAT_PTS.length ? [-5, -40] : [0, -470];
      const sg = nx * (x - ctr[0]) + ny * (y - ctr[1]) < 0 ? -1 : 1;
      return { x, y, x2: x + (nx / nl) * L * sg, y2: y + (ny / nl) * L * sg };
    });
  }) : [];
  const eye = (cx: number, lid: number, key: string) => {
    const shut = Math.min(1, lid + blink);
    return (
      <g>
        <clipPath id={`${id}${key}c`}><ellipse cx={cx} cy={-398} rx={19} ry={mood === "shocked" ? 17 : 14} /></clipPath>
        <ellipse cx={cx} cy={-398} rx={19} ry={mood === "shocked" ? 17 : 14} fill="#fff" />
        <g clipPath={`url(#${id}${key}c)`}>
          <circle cx={cx + gaze.x * 9} cy={-397 + gaze.y * 6} r={mood === "shocked" ? 4 : 5.5} fill={INK} />
          <rect x={cx - 22} y={-416} width={44} height={32 * shut} fill={SKIN} />
          <line x1={cx - 22} x2={cx + 22} y1={-416 + 32 * shut} y2={-416 + 32 * shut} stroke={INK} strokeWidth={3.5} />
        </g>
        <ellipse cx={cx} cy={-398} rx={19} ry={mood === "shocked" ? 17 : 14} fill="none" stroke={INK} strokeWidth={3.5} />
      </g>
    );
  };
  const P = (pts: [number, number][]) => "M" + pts.map((p) => p.join(" ")).join(" L") + " Z";
  return (
    <svg width={size * 0.5} height={size} viewBox="-250 -560 500 1000" style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      <defs>
        <filter id={`${id}boil`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={bs + 1} />
          <feDisplacementMap in="SourceGraphic" scale={2.5 + br * 5} />
        </filter>
        <pattern id={`${id}hatch`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="9" stroke={INK} strokeWidth="2.2" /></pattern>
        <pattern id={`${id}hatch2`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><line x1="0" y1="0" x2="0" y2="12" stroke={INK} strokeWidth="1.6" /></pattern>
        <radialGradient id={`${id}wash`} cx="35%" cy="25%" r="85%"><stop offset="0" stopColor="#6b6157" /><stop offset="0.6" stopColor={COAT} /><stop offset="1" stopColor={COAT_D} /></radialGradient>
      </defs>
      <g filter={`url(#${id}boil)`} transform={`scale(1 ${breathe})`} style={{ transformOrigin: "0 420px" }}>
        {/* contact shadow */}
        <ellipse cx={-10} cy={428} rx={150} ry={18} fill="#0005" />
        {/* legs + shoes */}
        <path d="M-72 170 L-30 170 L-36 404 L-68 404 Z" fill="#2f2925" stroke={INK} strokeWidth={5} />
        <path d="M6 170 L48 170 L52 404 L18 404 Z" fill="#2f2925" stroke={INK} strokeWidth={5} />
        <path d="M-66 400 L-36 400 Q-30 428 -40 430 L-118 430 Q-122 412 -66 400 Z" fill="#1b1714" stroke={INK} strokeWidth={4} />
        <path d="M20 400 L52 400 Q100 410 110 430 L22 430 Q14 416 20 400 Z" fill="#1b1714" stroke={INK} strokeWidth={4} />
        {/* bristle spikes behind the silhouette */}
        {spikes.map((s, i) => <line key={i} x1={s.x} y1={s.y} x2={s.x2} y2={s.y2} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
        {/* coat */}
        <path d={P(COAT_PTS)} fill={`url(#${id}wash)`} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={P(COAT_PTS)} fill={`url(#${id}hatch)`} opacity={0.28} />
        <path d="M-130 -10 L-145 190 L-60 205 Z" fill={`url(#${id}hatch2)`} opacity={0.35} />
        <path d="M-12 -40 L-38 204 L28 202 Z" fill="#2b2622" opacity={0.85} />
        <path d="M-6 -40 L-30 200" stroke={TAN} strokeWidth={3} opacity={0.6} />
        {/* belt */}
        <path d="M-136 -78 L124 -74 L124 -52 L-138 -56 Z" fill="#3a332d" stroke={INK} strokeWidth={4} />
        <rect x={-22} y={-80} width={30} height={30} fill="none" stroke={TAN} strokeWidth={5} />
        {/* buttons */}
        {[[40, -160], [40, -110], [-40, -160], [-40, -110], [36, 20], [36, 90]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill="#1b1714" stroke={TAN} strokeWidth={2} />)}
        {/* shirt, tie, lapels */}
        <path d="M-40 -292 L0 -168 L37 -292 Z" fill="#f1ece0" stroke={INK} strokeWidth={4} />
        <path d="M-9 -282 L9 -282 L15 -184 L0 -160 L-15 -184 Z" fill="#1d1916" />
        <path d="M-62 -292 L-14 -150 L-60 -178 L-100 -280 Z" fill={TAN} stroke={INK} strokeWidth={5} />
        <path d="M58 -292 L12 -150 L54 -178 L92 -280 Z" fill={TAN} stroke={INK} strokeWidth={5} />
        <path d="M-60 -178 L-100 -280" stroke={INK} strokeWidth={2} strokeDasharray="6 6" />
        {/* right arm (screen right) holding the spiral notepad */}
        <polyline points="96,-262 132,-118 60,-168" fill="none" stroke={INK} strokeWidth={56} strokeLinejoin="round" strokeLinecap="round" />
        <polyline points="96,-262 132,-118 60,-168" fill="none" stroke={COAT} strokeWidth={44} strokeLinejoin="round" strokeLinecap="round" />
        <g transform="translate(46 -190) rotate(-14)">
          <rect x={-40} y={-62} width={84} height={112} rx={4} fill="#efe6cf" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-26} x2={30} y1={-28 + i * 16} y2={-28 + i * 16} stroke="#2b262255" strokeWidth={3} />)}
          <circle cx={10} cy={12} r={9} fill="#2b262233" />
          {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={-30 + i * 13} cy={-64} rx={4} ry={8} fill="none" stroke={INK} strokeWidth={3} />)}
        </g>
        <ellipse cx={66} cy={-158} rx={17} ry={13} fill={SKIN} stroke={INK} strokeWidth={4} />
        {/* left arm (pose) */}
        <polyline points={a.pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={INK} strokeWidth={56} strokeLinejoin="round" strokeLinecap="round" />
        <polyline points={a.pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={COAT} strokeWidth={44} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={a.hand[0]} cy={a.hand[1]} r={16} fill={SKIN} stroke={INK} strokeWidth={4} />
        {pose === "point" && <path d={`M${a.hand[0] - 6} ${a.hand[1] - 6} L${a.hand[0] - 40} ${a.hand[1] - 22}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />}
        {pose === "point" && <path d={`M${a.hand[0] - 6} ${a.hand[1] - 6} L${a.hand[0] - 40} ${a.hand[1] - 22}`} stroke={SKIN} strokeWidth={7} strokeLinecap="round" />}
        {pose === "stamp" && <g transform={`translate(${a.hand[0]} ${a.hand[1]})`}><rect x={-10} y={-56} width={20} height={44} rx={8} fill="#8a5a2b" stroke={INK} strokeWidth={4} /><rect x={-34} y={10} width={68} height={22} fill={PAL.wax} stroke={INK} strokeWidth={4} /><rect x={-22} y={-14} width={44} height={26} fill="#6b4220" stroke={INK} strokeWidth={4} /></g>}
        {pose === "write" && <line x1={a.hand[0]} y1={a.hand[1]} x2={a.hand[0] + 26} y2={a.hand[1] + 30} stroke="#b08a3a" strokeWidth={8} strokeLinecap="round" />}
        {/* neck + head */}
        <g transform={`rotate(${nod} 0 -310)`}>
          <rect x={-22} y={-322} width={44} height={40} fill="#d8cfb9" stroke={INK} strokeWidth={4} />
          <ellipse cx={-62} cy={-385} rx={9} ry={18} fill={SKIN} stroke={INK} strokeWidth={4} />
          <ellipse cx={64} cy={-385} rx={9} ry={18} fill={SKIN} stroke={INK} strokeWidth={4} />
          <path d="M-55 -452 L58 -452 Q67 -400 60 -360 Q52 -318 18 -298 Q0 -292 -18 -300 Q-50 -318 -58 -365 Q-64 -410 -55 -452 Z" fill={SKIN} stroke={INK} strokeWidth={5} />
          <path d="M30 -452 L58 -452 Q67 -400 60 -360 Q52 -318 18 -298 Q40 -340 38 -380 Z" fill={`url(#${id}hatch)`} opacity={0.35} />
          <path d="M-40 -350 Q-30 -320 -8 -312 M44 -350 Q36 -322 14 -312" stroke={INK} strokeWidth={2} fill="none" opacity={0.5} />
          {/* hat shadow on forehead */}
          <path d="M-58 -452 L60 -452 Q40 -428 0 -428 Q-40 -428 -58 -452 Z" fill="#00000040" />
          {eye(-24, lidL, "L")}{eye(26, lidR, "R")}
          {/* brows */}
          <path d={`M-46 ${-420 + lo} L-6 ${-418 + li}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d={`M8 ${-418 + ri} L48 ${-420 + ro}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          {/* nose */}
          <path d="M4 -392 L-7 -352 L9 -348" stroke={INK} strokeWidth={4} fill="none" strokeLinejoin="round" />
          {/* mouth */}
          {mouthH > 5 ? (
            <g><ellipse cx={3} cy={-327 + mouthH / 3} rx={mouthW / 2} ry={mouthH / 2} fill="#2b1a14" stroke={INK} strokeWidth={4} />
              {mood === "stern" && <rect x={3 - mouthW / 2 + 4} y={-327 + mouthH / 3 - mouthH / 2 + 2} width={mouthW - 8} height={4} fill="#fff" />}</g>
          ) : (
            <path d={mood === "smug" || mood === "sceptical" ? "M-16 -326 Q2 -324 22 -334" : mood === "grim" || mood === "stern" ? "M-15 -326 L20 -327" : "M-15 -327 Q3 -322 20 -328"} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          )}
          {/* stubble */}
          {[...Array(12)].map((_, i) => <circle key={i} cx={-30 + random(`${id}st${i}`) * 62} cy={-322 + random(`${id}sy${i}`) * 18} r={1.6} fill={INK} opacity={0.5} />)}
          {/* fedora */}
          <path d="M-72 -452 Q-78 -520 -50 -540 Q0 -555 50 -540 Q78 -520 74 -455 Z" fill="#4a433d" stroke={INK} strokeWidth={5} />
          <path d="M-72 -452 Q-78 -520 -50 -540 Q0 -555 50 -540 Q78 -520 74 -455 Z" fill={`url(#${id}hatch2)`} opacity={0.3} />
          <path d="M-30 -538 Q0 -522 30 -538" stroke={INK} strokeWidth={4} fill="none" />
          <path d="M-74 -472 Q0 -486 76 -474 L75 -456 Q0 -468 -73 -454 Z" fill="#1d1916" />
          <path d="M-118 -444 Q-10 -478 124 -450 Q136 -440 112 -432 Q0 -454 -108 -428 Q-130 -432 -118 -444 Z" fill="#3b3530" stroke={INK} strokeWidth={5} />
          {/* ink blots on the hat */}
          <circle cx={-34} cy={-506} r={7} fill={INK} opacity={0.6} /><circle cx={40} cy={-498} r={4} fill={INK} opacity={0.5} />
        </g>
      </g>
    </svg>
  );
};

/** head centre relative to the feet, as a fraction of `size` (for portrait framing) */
export const MARGIN_HEAD = { x: 0, y: -0.81 };
