/** New-character concept sheets (Dec 2026 trend scan: stickman is the strongest Shorts character trend;
 * a themed world makes ours stand out). Three 1080×1920 stills: Sheriff Byte (Wild West), Dash (neon city), Stan (survival / "what if"). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { F as FONT } from "../pagesand/car/core";

type Limb = [number, number];                           // [upper angle, lower bend] in degrees, 0 = straight down, + = toward +x
export type Pose2D = { armL: Limb; armR: Limb; legL: Limb; legR: Limb; lean?: number };
export type Mood2D = "grin" | "smug" | "shock" | "determined" | "happy";
const rad = (d: number) => (d * Math.PI) / 180;
const seg = (x: number, y: number, a: number, l: number) => [x + Math.sin(rad(a)) * l, y + Math.cos(rad(a)) * l] as const;
const limbPath = (x: number, y: number, [a1, a2]: Limb, l1: number, l2: number) => { const [kx, ky] = seg(x, y, a1, l1); const [ex, ey] = seg(kx, ky, a1 + a2, l2); return { d: `M${x} ${y} L${kx} ${ky} L${ex} ${ey}`, end: [ex, ey] as const }; };

const Face: React.FC<{ mood: Mood2D; look?: number; open?: number }> = ({ mood, look = 0, open = 0 }) => <g>
  {mood === "shock" ? <><circle cx={-26 + look * 8} cy={-8} r={14} fill="#fff" stroke="#000" strokeWidth={6} /><circle cx={26 + look * 8} cy={-8} r={14} fill="#fff" stroke="#000" strokeWidth={6} /><circle cx={-26 + look * 12} cy={-8} r={5} /><circle cx={26 + look * 12} cy={-8} r={5} /><ellipse cx={0} cy={36} rx={14} ry={18} fill="#000" /></>
    : <><ellipse cx={-26 + look * 8} cy={-6} rx={9} ry={mood === "smug" ? 5 : 12} /><ellipse cx={26 + look * 8} cy={-6} rx={9} ry={mood === "smug" ? 5 : 12} />
      {open > 0.05 ? <ellipse cx={4} cy={34} rx={20 + 6 * open} ry={5 + 20 * open} fill="#000" />
        : mood === "determined" ? <path d="M-30 32 L30 30" stroke="#000" strokeWidth={8} strokeLinecap="round" />
        : mood === "smug" ? <path d="M-24 30 Q6 44 32 22" stroke="#000" strokeWidth={8} fill="none" strokeLinecap="round" />
        : <path d="M-34 24 Q0 66 34 24 Z" fill="#000" />}
      {mood === "determined" && <><path d="M-44 -32 L-12 -22" stroke="#000" strokeWidth={8} strokeLinecap="round" /><path d="M44 -32 L12 -22" stroke="#000" strokeWidth={8} strokeLinecap="round" /></>}
      {mood === "smug" && <path d="M10 -30 L44 -38" stroke="#000" strokeWidth={8} strokeLinecap="round" />}</>}
</g>;

/** 2D stickman with outfit layers. Origin = feet centre; ~640 px tall at scale 1. */
export const Stick2D: React.FC<{ x: number; y: number; s?: number; pose: Pose2D; mood: Mood2D; outfit: "sheriff" | "dash" | "stan" | "explorer" | "astro" | "guard" | "doctor" | "professor" | "doctorhat" | "viking" | "grandmaster" | "scientist" | "roman" | "tick" | "flatcap" | "hoodie"; look?: number; flip?: boolean; open?: number; hatTip?: number; fl?: number }> = ({ x, y, s = 1, pose, mood, outfit, look = 0, flip, open = 0, hatTip = 0, fl = 0 }) => {
  const HEAD = -540, NECK = -455, SH = -420, HIP = -230;
  const lean = pose.lean ?? 0;
  const aL = limbPath(-6, SH, pose.armL, 120, 115), aR = limbPath(6, SH, pose.armR, 120, 115);
  const lL = limbPath(-8, HIP, pose.legL, 120, 115), lR = limbPath(8, HIP, pose.legR, 120, 115);
  const ink = { stroke: "#111", strokeWidth: 26, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const col = outfit === "sheriff" ? "#c8873e" : outfit === "dash" ? "#28d7f0" : "#e9463f";
  return <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${lean} 0 ${HIP})`}>
    <ellipse cx={0} cy={6} rx={150} ry={22} fill="rgba(0,0,0,0.25)" />
    {/* back layers */}
    {outfit === "astro" && <rect x={-96} y={-440} width={70} height={190} rx={20} fill="#9aa3b5" stroke="#111" strokeWidth={9} />}
    {outfit === "dash" && <rect x={-70} y={-430} width={90} height={150} rx={26} fill="#ff4fb3" stroke="#111" strokeWidth={10} transform="rotate(-8)" />}
    {outfit === "stan" && <><rect x={-80} y={-440} width={100} height={170} rx={22} fill="#5c7a3a" stroke="#111" strokeWidth={10} /><rect x={-70} y={-330} width={80} height={40} rx={10} fill="#3f5a28" stroke="#111" strokeWidth={8} /></>}
    {/* legs */}
    <path d={lL.d} {...ink} /><path d={lR.d} {...ink} />
    {["sheriff", "explorer", "astro", "guard", "doctor", "professor", "doctorhat", "grandmaster", "scientist", "tick", "flatcap"].includes(outfit) && [lL.end, lR.end].map(([ex, ey], i) => <path key={i} d={`M${ex - 26} ${ey - 50} L${ex - 22} ${ey + 6} L${ex + 46} ${ey + 6} Q${ex + 46} ${ey - 16} ${ex + 18} ${ey - 20} L${ex + 18} ${ey - 50} Z`} fill={outfit === "astro" ? "#e8ecf4" : outfit === "guard" || outfit === "grandmaster" || outfit === "flatcap" ? "#222" : "#6b3f1f"} stroke="#111" strokeWidth={9} strokeLinejoin="round" />)}
    {outfit === "dash" && [lL.end, lR.end].map(([ex, ey], i) => <path key={i} d={`M${ex - 28} ${ey - 26} Q${ex - 30} ${ey + 8} ${ex - 10} ${ey + 8} L${ex + 50} ${ey + 8} Q${ex + 54} ${ey - 14} ${ex + 20} ${ey - 26} Z`} fill="#fff" stroke="#111" strokeWidth={9} strokeLinejoin="round" />)}
    {outfit === "stan" && [lL.end, lR.end].map(([ex, ey], i) => <path key={i} d={`M${ex - 24} ${ey - 30} L${ex - 24} ${ey + 8} L${ex + 44} ${ey + 8} Q${ex + 44} ${ey - 14} ${ex + 16} ${ey - 30} Z`} fill="#4a3a2a" stroke="#111" strokeWidth={9} strokeLinejoin="round" />)}
    {outfit === "viking" && [lL.end, lR.end].map(([ex, ey], i) => <g key={i}><path d={`M${ex - 26} ${ey - 70} L${ex - 24} ${ey + 6} L${ex + 44} ${ey + 6} Q${ex + 44} ${ey - 14} ${ex + 18} ${ey - 22} L${ex + 18} ${ey - 70} Z`} fill="#7a5a3a" stroke="#111" strokeWidth={9} strokeLinejoin="round" /><path d={`M${ex - 24} ${ey - 56} L${ex + 18} ${ey - 40} M${ex - 24} ${ey - 34} L${ex + 18} ${ey - 18}`} stroke="#3a2614" strokeWidth={6} /></g>)}
    {outfit === "viking" && <g transform={`translate(-30 ${SH + 40}) rotate(-8)`}><circle r={118} fill="#9a6236" stroke="#111" strokeWidth={10} />{[-70, -35, 0, 35, 70].map((x) => <path key={x} d={`M${x} -112 L${x} 112`} stroke="#6b3f1f" strokeWidth={5} />)}<circle r={110} fill="none" stroke="#b8321f" strokeWidth={12} /><circle r={30} fill="#8a929c" stroke="#111" strokeWidth={8} /></g>}
    {outfit === "roman" && [lL.end, lR.end].map(([ex, ey], i) => <g key={i}><path d={`M${ex - 22} ${ey + 6} L${ex + 46} ${ey + 6}`} stroke="#6b3f1f" strokeWidth={12} strokeLinecap="round" /><path d={`M${ex - 14} ${ey - 60} L${ex + 10} ${ey - 40} M${ex - 14} ${ey - 30} L${ex + 10} ${ey - 10} M${ex - 4} ${ey} L${ex + 30} ${ey - 4}`} stroke="#8a5a2b" strokeWidth={7} strokeLinecap="round" /></g>)}
    {outfit === "hoodie" && [lL.end, lR.end].map(([ex, ey], i) => <path key={i} d={`M${ex - 28} ${ey - 26} Q${ex - 30} ${ey + 8} ${ex - 10} ${ey + 8} L${ex + 50} ${ey + 8} Q${ex + 54} ${ey - 14} ${ex + 20} ${ey - 26} Z`} fill="#f4f4f4" stroke="#111" strokeWidth={9} strokeLinejoin="round" />)}
    {/* torso */}
    <path d={`M0 ${NECK} L0 ${HIP}`} {...ink} />
    {outfit === "sheriff" && <><path d={`M-62 ${SH - 6} L62 ${SH - 6} L54 ${HIP + 12} L-54 ${HIP + 12} Z`} fill="#d9a066" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-10 ${SH - 6} L-6 ${HIP + 12} M10 ${SH - 6} L6 ${HIP + 12}`} stroke="#111" strokeWidth={6} />
      <rect x={-58} y={HIP - 6} width={116} height={24} fill="#4a2b14" stroke="#111" strokeWidth={6} /><rect x={-14} y={HIP - 8} width={28} height={28} fill="#f2c14e" stroke="#111" strokeWidth={5} />
      <g transform={`translate(-34 ${SH + 60})`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g>
      <path d={`M-46 ${NECK - 6} L46 ${NECK - 6} L0 ${NECK + 50} Z`} fill="#d63a3a" stroke="#111" strokeWidth={8} strokeLinejoin="round" /></>}
    {outfit === "explorer" && <><path d={`M-64 ${SH - 6} L64 ${SH - 6} L58 ${HIP + 14} L-58 ${HIP + 14} Z`} fill="#c9b27c" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-28 ${SH - 6} L0 ${SH + 30} L28 ${SH - 6}`} fill="#fff" stroke="#111" strokeWidth={7} strokeLinejoin="round" />
      <rect x={14} y={SH + 50} width={36} height={40} fill="#b59a62" stroke="#111" strokeWidth={5} />
      <path d={`M-58 ${SH} L58 ${HIP - 10}`} stroke="#6b3f1f" strokeWidth={14} />
      <rect x={30} y={HIP - 40} width={70} height={58} rx={8} fill="#8a5a2b" stroke="#111" strokeWidth={7} /><path d={`M30 ${HIP - 24} L100 ${HIP - 24}`} stroke="#111" strokeWidth={5} />
      <rect x={-58} y={HIP - 6} width={116} height={22} fill="#4a2b14" stroke="#111" strokeWidth={6} />
      <g transform={`translate(-34 ${SH + 64}) scale(0.8)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g>
      <path d={`M-40 ${NECK - 6} L40 ${NECK - 6} L0 ${NECK + 40} Z`} fill="#2f7a3a" stroke="#111" strokeWidth={8} strokeLinejoin="round" /></>}
    {outfit === "astro" && <><path d={`M-70 ${SH - 14} Q0 ${SH - 34} 70 ${SH - 14} L64 ${HIP + 22} L-64 ${HIP + 22} Z`} fill="#eef1f7" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <rect x={-34} y={SH + 40} width={68} height={50} rx={8} fill="#cfd6e4" stroke="#111" strokeWidth={6} /><circle cx={-16} cy={SH + 65} r={7} fill="#ff4f6d" /><circle cx={4} cy={SH + 65} r={7} fill="#3ff0e0" /><circle cx={22} cy={SH + 65} r={7} fill="#f2c14e" />
      <g transform={`translate(-40 ${SH + 20}) scale(0.6)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g><rect x={-62} y={HIP - 4} width={124} height={20} fill="#9aa3b5" stroke="#111" strokeWidth={6} /></>}
    {outfit === "guard" && <><path d={`M-64 ${SH - 6} L64 ${SH - 6} L58 ${HIP + 14} L-58 ${HIP + 14} Z`} fill="#2c3e66" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M0 ${SH - 6} L0 ${HIP + 14}`} stroke="#111" strokeWidth={5} /><rect x={20} y={SH + 30} width={34} height={14} fill="#c9a227" stroke="#111" strokeWidth={4} />
      <g transform={`translate(-34 ${SH + 58}) scale(0.8)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g><rect x={-58} y={HIP - 6} width={116} height={22} fill="#111" /><rect x={-12} y={HIP - 8} width={24} height={26} fill="#c9a227" stroke="#111" strokeWidth={4} />
      <path d={`M-30 ${NECK - 4} L0 ${NECK + 30} L30 ${NECK - 4}`} fill="#dfe6f5" stroke="#111" strokeWidth={6} /></>}
    {outfit === "doctor" && <><path d={`M-68 ${SH - 6} L68 ${SH - 6} L74 ${HIP + 70} L-74 ${HIP + 70} Z`} fill="#fbfbfb" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-22 ${SH - 6} L0 ${SH + 70} L22 ${SH - 6}`} fill="#7fc8a9" stroke="#111" strokeWidth={6} strokeLinejoin="round" /><path d={`M0 ${SH + 70} L0 ${HIP + 70}`} stroke="#111" strokeWidth={5} />
      <path d={`M-34 ${NECK + 6} Q-46 ${SH + 90} -6 ${SH + 110} Q30 ${SH + 120} 34 ${NECK + 6}`} stroke="#333" strokeWidth={7} fill="none" /><circle cx={-6} cy={SH + 112} r={13} fill="#aab" stroke="#111" strokeWidth={5} />
      <rect x={20} y={SH + 40} width={36} height={44} fill="#fff" stroke="#111" strokeWidth={5} /><rect x={30} y={SH + 30} width={6} height={30} fill="#3a6df0" />
      <g transform={`translate(-38 ${SH + 140}) scale(0.7)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g></>}
    {outfit === "professor" && <><path d={`M-66 ${SH - 6} L66 ${SH - 6} L62 ${HIP + 40} L-62 ${HIP + 40} Z`} fill="#7a6a58" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-26 ${SH - 6} L0 ${SH + 80} L26 ${SH - 6}`} fill="#f4efe2" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      <path d={`M-26 ${SH - 6} L-10 ${SH + 90} L-40 ${SH + 60} Z M26 ${SH - 6} L10 ${SH + 90} L40 ${SH + 60} Z`} fill="#5f5142" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      {[...Array(6)].map((_, i) => <path key={i} d={`M-60 ${SH + 20 + i * 30} L60 ${SH + 26 + i * 30}`} stroke="#6a5a48" strokeWidth={4} />)}
      <rect x={22} y={SH + 50} width={34} height={36} fill="#6a5a48" stroke="#111" strokeWidth={5} /><rect x={28} y={SH + 30} width={6} height={30} fill="#c8322f" /><rect x={40} y={SH + 34} width={6} height={26} fill="#2f5a8a" />
      <path d={`M-20 ${NECK + 2} L0 ${NECK + 14} L-20 ${NECK + 26} Z M20 ${NECK + 2} L0 ${NECK + 14} L20 ${NECK + 26} Z`} fill="#c8322f" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
      <g transform={`translate(-36 ${SH + 70}) scale(0.6)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g></>}
    {outfit === "doctorhat" && <><path d={`M-68 ${SH - 6} L68 ${SH - 6} L74 ${HIP + 70} L-74 ${HIP + 70} Z`} fill="#fbfbfb" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-22 ${SH - 6} L0 ${SH + 70} L22 ${SH - 6}`} fill="#7fc8a9" stroke="#111" strokeWidth={6} strokeLinejoin="round" /><path d={`M0 ${SH + 70} L0 ${HIP + 70}`} stroke="#111" strokeWidth={5} />
      <path d={`M-34 ${NECK + 6} Q-46 ${SH + 90} -6 ${SH + 110} Q30 ${SH + 120} 34 ${NECK + 6}`} stroke="#333" strokeWidth={7} fill="none" /><circle cx={-6} cy={SH + 112} r={13} fill="#aab" stroke="#111" strokeWidth={5} />
      <path d={`M-40 ${NECK - 6} L40 ${NECK - 6} L0 ${NECK + 34} Z`} fill="#d63a3a" stroke="#111" strokeWidth={7} strokeLinejoin="round" />
      <g transform={`translate(-38 ${SH + 140}) scale(0.7)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g></>}
    {outfit === "viking" && <><path d={`M-66 ${SH - 6} L66 ${SH - 6} L72 ${HIP + 50} L-72 ${HIP + 50} Z`} fill="#8a2c2a" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-72 ${HIP + 50} L-60 ${HIP + 30} L-48 ${HIP + 50} L-36 ${HIP + 30} L-24 ${HIP + 50} L-12 ${HIP + 30} L0 ${HIP + 50} L12 ${HIP + 30} L24 ${HIP + 50} L36 ${HIP + 30} L48 ${HIP + 50} L60 ${HIP + 30} L72 ${HIP + 50}`} stroke="#c8963e" strokeWidth={6} fill="none" />
      <rect x={-62} y={HIP - 8} width={124} height={26} fill="#3a2614" stroke="#111" strokeWidth={6} /><circle cx={0} cy={HIP + 5} r={14} fill="#c8963e" stroke="#111" strokeWidth={5} />
      <path d={`M-96 ${SH - 20} Q-80 ${SH - 60} 0 ${SH - 50} Q80 ${SH - 60} 96 ${SH - 20} L84 ${SH + 10} L70 ${SH - 4} L58 ${SH + 16} L44 ${SH} L30 ${SH + 14} L0 ${SH + 4} L-30 ${SH + 14} L-44 ${SH} L-58 ${SH + 16} L-70 ${SH - 4} L-84 ${SH + 10} Z`} fill="#8a6a4a" stroke="#111" strokeWidth={9} strokeLinejoin="round" />
      <g transform={`translate(-34 ${SH + 70}) scale(0.75)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g></>}
    {outfit === "grandmaster" && <><path d={`M-66 ${SH - 6} L66 ${SH - 6} L62 ${HIP + 46} L-62 ${HIP + 46} Z`} fill="#1c1c22" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-30 ${SH - 6} L0 ${SH + 120} L30 ${SH - 6} Z`} fill="#fafafa" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      <path d={`M-30 ${SH - 6} L-6 ${SH + 120} L-48 ${SH + 70} Z M30 ${SH - 6} L6 ${SH + 120} L48 ${SH + 70} Z`} fill="#2e2e38" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      {[0, 1, 2].map((k) => <circle key={k} cx={0} cy={SH + 40 + k * 26} r={5} fill="#111" />)}
      <rect x={26} y={SH + 40} width={30} height={14} fill="#fafafa" stroke="#111" strokeWidth={4} />
      <path d={`M-28 ${NECK + 2} L0 ${NECK + 16} L-28 ${NECK + 30} Z M28 ${NECK + 2} L0 ${NECK + 16} L28 ${NECK + 30} Z`} fill="#111" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
      <g transform={`translate(-38 ${SH + 70}) scale(0.6)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g></>}
    {outfit === "scientist" && <><path d={`M-68 ${SH - 6} L68 ${SH - 6} L76 ${HIP + 80} L-76 ${HIP + 80} Z`} fill="#fbfbfb" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-22 ${SH - 6} L0 ${SH + 70} L22 ${SH - 6}`} fill="#7a4cff" stroke="#111" strokeWidth={6} strokeLinejoin="round" /><path d={`M0 ${SH + 70} L0 ${HIP + 80}`} stroke="#111" strokeWidth={5} />
      <rect x={20} y={SH + 40} width={36} height={44} fill="#fff" stroke="#111" strokeWidth={5} /><rect x={28} y={SH + 26} width={6} height={34} fill="#2ef2d0" stroke="#111" strokeWidth={2} /><rect x={40} y={SH + 30} width={6} height={30} fill="#b050ff" stroke="#111" strokeWidth={2} />
      <rect x={-60} y={SH + 60} width={40} height={50} rx={6} fill="#eef" stroke="#111" strokeWidth={5} /><text x={-40} y={SH + 92} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={18} fill="#7a4cff">LAB</text>
      <g transform={`translate(-38 ${SH + 150}) scale(0.7)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g></>}
    {outfit === "roman" && <><path d={`M-62 ${SH - 6} L62 ${SH - 6} L74 ${HIP + 110} L-74 ${HIP + 110} Z`} fill="#f6f0e2" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-62 ${SH - 2} Q10 ${SH + 60} 50 ${HIP + 20} L74 ${HIP + 110} L50 ${HIP + 110} Q30 ${HIP + 10} -60 ${SH + 40} Z`} fill="#7a2a8a" stroke="#111" strokeWidth={7} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M${-50 + k * 14} ${HIP - 30 + k * 6} Q${-40 + k * 14} ${HIP + 40} ${-54 + k * 14} ${HIP + 104}`} stroke="#c8bca0" strokeWidth={4} fill="none" />)}
      <circle cx={-40} cy={SH + 10} r={14} fill="#c8963e" stroke="#111" strokeWidth={5} />
      <g transform={`translate(30 ${SH + 140}) scale(0.6)`}><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g></>}
    {outfit === "tick" && <><path d={`M-62 ${SH - 6} L62 ${SH - 6} L56 ${HIP + 16} L-56 ${HIP + 16} Z`} fill="#e0a83a" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-24 ${SH - 6} L0 ${SH + 60} L24 ${SH - 6}`} fill="#fff" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      {[0, 1, 2].map((k) => <circle key={k} cx={0} cy={SH + 80 + k * 30} r={6} fill="#8a5a20" stroke="#111" strokeWidth={3} />)}
      <path d={`M10 ${SH + 90} Q40 ${SH + 130} 52 ${HIP - 20}`} stroke="#c8963e" strokeWidth={5} fill="none" />
      <rect x={-56} y={HIP - 4} width={112} height={20} fill="#4a2b14" stroke="#111" strokeWidth={5} />
      <path d={`M-56 ${NECK - 8} Q0 ${NECK + 30} 56 ${NECK - 8} L50 ${NECK + 14} Q0 ${NECK + 50} -50 ${NECK + 14} Z`} fill="#d63a3a" stroke="#111" strokeWidth={7} strokeLinejoin="round" />
      <path d={`M-40 ${NECK + 20} Q-70 ${SH + 120} -50 ${HIP - 10} L-24 ${HIP - 14} Q-40 ${SH + 110} -20 ${NECK + 30} Z`} fill="#d63a3a" stroke="#111" strokeWidth={7} strokeLinejoin="round" /></>}
    {outfit === "flatcap" && <><path d={`M-68 ${SH - 6} L68 ${SH - 6} L76 ${HIP + 90} L-76 ${HIP + 90} Z`} fill="#6a5a44" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-30 ${SH - 6} L-6 ${SH + 120} L-50 ${SH + 80} Z M30 ${SH - 6} L6 ${SH + 120} L50 ${SH + 80} Z`} fill="#5a4a36" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      <path d={`M-6 ${SH + 120} L-6 ${HIP + 90}`} stroke="#111" strokeWidth={5} />{[0, 1, 2].map((k) => <circle key={k} cx={-20} cy={SH + 140 + k * 40} r={7} fill="#3a2a1a" stroke="#111" strokeWidth={3} />)}
      <rect x={-64} y={HIP - 10} width={128} height={20} fill="#4a3a26" stroke="#111" strokeWidth={5} />
      <path d={`M-30 ${NECK - 4} L0 ${NECK + 24} L30 ${NECK - 4}`} fill="#e8e0cc" stroke="#111" strokeWidth={6} /></>}
    {outfit === "hoodie" && <><path d={`M-90 ${SH - 30} Q-40 ${NECK - 60} 0 ${NECK - 10} Q40 ${NECK - 60} 90 ${SH - 30} L60 ${SH + 10} L-60 ${SH + 10} Z`} fill="#1f9fae" stroke="#111" strokeWidth={9} strokeLinejoin="round" />
      <path d={`M-66 ${SH - 6} L66 ${SH - 6} L62 ${HIP + 30} L-62 ${HIP + 30} Z`} fill="#22b5c6" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-44 ${HIP - 50} L44 ${HIP - 50} L38 ${HIP + 10} L-38 ${HIP + 10} Z`} fill="#1a98a8" stroke="#111" strokeWidth={6} />
      <path d={`M-14 ${SH} L-18 ${SH + 70} M14 ${SH} L18 ${SH + 70}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <text x={0} y={SH + 110} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#111">AI</text></>}
    {outfit === "dash" && <><path d={`M-70 ${SH - 10} Q0 ${SH - 40} 70 ${SH - 10} L62 ${HIP + 20} L-62 ${HIP + 20} Z`} fill="#28d7f0" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d={`M-40 ${HIP - 60} L40 ${HIP - 60} L34 ${HIP - 10} L-34 ${HIP - 10} Z`} fill="#1bb3cc" stroke="#111" strokeWidth={6} />
      <text x={0} y={SH + 70} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#111">AI</text></>}
    {outfit === "stan" && <path d={`M-12 ${SH} L48 ${HIP - 20} M12 ${SH} L-48 ${HIP - 20}`} stroke="#3f5a28" strokeWidth={14} strokeLinecap="round" />}
    {/* arms */}
    <path d={aL.d} {...ink} stroke={outfit === "dash" ? "#28d7f0" : "#111"} /><path d={aL.d} {...ink} strokeWidth={outfit === "dash" ? 10 : 0} />
    <path d={aR.d} {...ink} stroke={outfit === "dash" ? "#28d7f0" : "#111"} /><path d={aR.d} {...ink} strokeWidth={outfit === "dash" ? 10 : 0} />
    {[aL.end, aR.end].map(([ex, ey], i) => <circle key={i} cx={ex} cy={ey} r={outfit === "scientist" ? 24 : 20} fill={outfit === "scientist" ? "#9a5cff" : "#fff"} stroke="#111" strokeWidth={9} />)}
    {(outfit === "viking") && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex + 10} ${ey - 10}) rotate(-30)`}><circle cx={0} cy={-60} r={44} fill="#bfe9ff" fillOpacity={0.5} stroke="#111" strokeWidth={10} /><rect x={-9} y={-18} width={18} height={70} rx={8} fill="#6b3f1f" stroke="#111" strokeWidth={7} /></g>; })()}
    {outfit === "professor" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex} ${ey}) rotate(-35)`}><rect x={-6} y={-230} width={12} height={250} rx={5} fill="#6b3f1f" stroke="#111" strokeWidth={5} /><circle cx={0} cy={-232} r={9} fill="#f4efe2" stroke="#111" strokeWidth={4} /></g>; })()}
    {outfit === "doctorhat" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex + 6} ${ey - 30}) rotate(12)`}><rect x={-46} y={-70} width={92} height={120} rx={8} fill="#a8672f" stroke="#111" strokeWidth={7} /><rect x={-36} y={-56} width={72} height={98} fill="#fff" stroke="#111" strokeWidth={4} /><rect x={-16} y={-80} width={32} height={18} rx={4} fill="#9aa3b5" stroke="#111" strokeWidth={4} />{[0, 1, 2, 3].map((k) => <path key={k} d={`M-26 ${-36 + k * 20} L26 ${-36 + k * 20}`} stroke="#9aa" strokeWidth={4} />)}<path d="M-26 -38 L-18 -30 L-6 -44" stroke="#2a9d5c" strokeWidth={5} fill="none" /></g>; })()}
    {outfit === "grandmaster" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex + 4} ${ey - 20}) rotate(8)`}><path d="M-30 30 L30 30 L22 14 L-22 14 Z M-18 14 L-12 -40 L12 -40 L18 14 Z" fill="#f4efe2" stroke="#111" strokeWidth={6} strokeLinejoin="round" /><circle cx={0} cy={-52} r={16} fill="#f4efe2" stroke="#111" strokeWidth={6} /><path d="M0 -68 L0 -96 M-12 -84 L12 -84" stroke="#111" strokeWidth={8} strokeLinecap="round" /></g>; })()}
    {outfit === "scientist" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex} ${ey - 10}) rotate(-15)`}><circle cx={0} cy={-80} r={60} fill="#2ef2d0" opacity={0.2} /><rect x={-16} y={-130} width={32} height={110} rx={16} fill="#dff" fillOpacity={0.6} stroke="#111" strokeWidth={6} /><rect x={-11} y={-80} width={22} height={56} rx={11} fill="#2ef2d0" /><rect x={-20} y={-136} width={40} height={12} rx={4} fill="#9aa3b5" stroke="#111" strokeWidth={4} /></g>; })()}
    {outfit === "roman" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex} ${ey - 6}) rotate(-20)`}><rect x={-60} y={-22} width={120} height={44} rx={22} fill="#3a2a22" stroke="#111" strokeWidth={7} /><ellipse cx={-60} cy={0} rx={12} ry={22} fill="#2a1c16" stroke="#111" strokeWidth={6} /><ellipse cx={60} cy={0} rx={12} ry={22} fill="#5a4436" stroke="#111" strokeWidth={6} /><path d="M-30 -8 L-10 -8 M0 6 L24 6" stroke="#b050ff" strokeWidth={5} strokeLinecap="round" /></g>; })()}
    {outfit === "tick" && (() => { const [ex, ey] = aR.end; const a = (fl * 6) % 360; return <g transform={`translate(${ex + 10} ${ey - 40})`}><path d="M-10 50 Q-30 80 -60 70" stroke="#c8963e" strokeWidth={5} fill="none" /><circle r={52} fill="#e8c060" stroke="#111" strokeWidth={8} /><circle r={40} fill="#fbf4e0" stroke="#111" strokeWidth={4} />{[...Array(12)].map((_, k) => <path key={k} d={`M0 -36 L0 -30`} transform={`rotate(${k * 30})`} stroke="#111" strokeWidth={4} />)}<path d="M0 0 L0 -26" transform={`rotate(${a})`} stroke="#c8322f" strokeWidth={5} strokeLinecap="round" /><path d="M0 0 L16 0" transform={`rotate(${a / 12})`} stroke="#111" strokeWidth={6} strokeLinecap="round" /><rect x={-10} y={-68} width={20} height={16} rx={4} fill="#e8c060" stroke="#111" strokeWidth={5} /></g>; })()}
    {outfit === "flatcap" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex + 4} ${ey - 30}) rotate(10)`}><rect x={-40} y={-60} width={80} height={100} rx={6} fill="#e6dab8" stroke="#111" strokeWidth={6} />{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M-28 ${-40 + k * 16} L${10 + (k % 2) * 16} ${-40 + k * 16}`} stroke="#555" strokeWidth={4} />)}<rect x={30} y={-90} width={8} height={70} fill="#d8a030" stroke="#111" strokeWidth={3} transform="rotate(20 34 -55)" /></g>; })()}
    {outfit === "hoodie" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex + 6} ${ey - 40}) rotate(-8)`}><rect x={-50} y={-70} width={100} height={130} rx={12} fill="#111" /><rect x={-42} y={-60} width={84} height={110} rx={6} fill="#0a2a3a" /><circle cx={0} cy={-6} r={26} fill="#2a7ad0" /><path d="M-16 -16 Q0 -30 16 -12 M-20 4 Q0 -6 20 8" stroke="#6ad08a" strokeWidth={6} fill="none" /><path d="M-30 36 L30 36" stroke="#3ae0ff" strokeWidth={5} /></g>; })()}
    {outfit === "sheriff" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex + 10} ${ey - 10}) rotate(-30)`}><circle cx={0} cy={-60} r={44} fill="#bfe9ff" fillOpacity={0.5} stroke="#111" strokeWidth={10} /><rect x={-9} y={-18} width={18} height={70} rx={8} fill="#6b3f1f" stroke="#111" strokeWidth={7} /></g>; })()}
    {outfit === "explorer" && (() => { const [ex, ey] = aR.end; const k = Math.sin(fl * 0.9) * 0.15 + Math.sin(fl * 2.3) * 0.1; return <g transform={`translate(${ex} ${ey}) rotate(-10)`}>
      <circle cx={0} cy={-150} r={110} fill="#ffb347" opacity={0.18} /><rect x={-10} y={-90} width={20} height={120} rx={6} fill="#6b3f1f" stroke="#111" strokeWidth={6} /><rect x={-16} y={-100} width={32} height={22} fill="#8a6a3a" stroke="#111" strokeWidth={5} />
      <path d={`M-26 -100 Q-34 ${-150 - k * 40} 0 ${-190 - k * 30} Q34 ${-150 + k * 40} 26 -100 Z`} fill="#ff8a1f" stroke="#111" strokeWidth={5} /><path d={`M-12 -102 Q-12 ${-136 + k * 20} 0 ${-156 - k * 20} Q12 -136 12 -102 Z`} fill="#ffe066" /></g>; })()}
    {outfit === "guard" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex} ${ey}) rotate(-70)`}><path d="M0 -40 L-70 -420 L70 -420 Z" fill="#fff6c2" opacity={0.18} /><rect x={-14} y={-46} width={28} height={70} rx={6} fill="#333" stroke="#111" strokeWidth={5} /><rect x={-20} y={-56} width={40} height={16} rx={4} fill="#ffe680" stroke="#111" strokeWidth={5} /></g>; })()}
    {outfit === "dash" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex} ${ey - 6}) rotate(10)`}><rect x={-26} y={-80} width={56} height={96} rx={10} fill="#111" /><rect x={-20} y={-72} width={44} height={70} rx={6} fill="#7a5cff" /><path d="M-10 -40 L10 -40" stroke="#fff" strokeWidth={5} /></g>; })()}
    {outfit === "stan" && (() => { const [ex, ey] = aR.end; return <g transform={`translate(${ex} ${ey}) rotate(-20)`}><rect x={-8} y={-110} width={16} height={130} rx={6} fill="#8a5a2b" stroke="#111" strokeWidth={6} /><path d="M-6 -110 L-46 -150 L-20 -96 Z" fill="#ff8a1f" stroke="#111" strokeWidth={6} /><path d="M2 -104 Q-30 -170 6 -190 Q30 -150 2 -104" fill="#ffcf3f" stroke="#111" strokeWidth={6} /></g>; })()}
    {/* head */}
    {outfit === "dash" && <path d={`M-96 ${HEAD + 10} Q-100 ${HEAD - 110} 0 ${HEAD - 112} Q100 ${HEAD - 110} 96 ${HEAD + 10} L90 ${HEAD + 70} L-90 ${HEAD + 70} Z`} fill="#1bb3cc" stroke="#111" strokeWidth={10} />}
    {outfit === "professor" && <g transform={`translate(0 ${HEAD})`}>{[-1, 1].map((sd) => <path key={sd} d={`M${sd * 60} -60 Q${sd * 120} -70 ${sd * 112} -20 Q${sd * 136} 0 ${sd * 106} 20 Q${sd * 126} 46 ${sd * 84} 40 Z`} fill="#d8dce2" stroke="#111" strokeWidth={8} strokeLinejoin="round" />)}</g>}
    <circle cx={0} cy={HEAD} r={84} fill="#fff" stroke="#111" strokeWidth={14} />
    <g transform={`translate(0 ${HEAD})`}><Face mood={mood} look={look} open={open} /></g>
    {outfit === "professor" && <g transform={`translate(${look * 8} ${HEAD})`}><rect x={-64} y={-34} width={56} height={50} rx={14} fill="#bfe9ff" fillOpacity={0.18} stroke="#111" strokeWidth={10} /><rect x={8} y={-34} width={56} height={50} rx={14} fill="#bfe9ff" fillOpacity={0.18} stroke="#111" strokeWidth={10} /><path d="M-8 -14 L8 -14 M-64 -16 L-82 -22 M64 -16 L82 -22" stroke="#111" strokeWidth={8} /><path d="M-30 26 Q0 16 30 26" stroke="#d8dce2" strokeWidth={14} strokeLinecap="round" fill="none" /></g>}
    {outfit === "viking" && <g transform={`translate(0 ${HEAD})`}><path d="M-80 6 Q-90 70 -40 112 Q0 150 40 112 Q90 70 80 6 Q60 28 30 22 Q0 34 -30 22 Q-60 28 -80 6 Z" fill="#d9772f" stroke="#111" strokeWidth={9} strokeLinejoin="round" />
      <path d="M-20 108 Q-14 150 -24 176 M20 108 Q14 150 24 176" stroke="#d9772f" strokeWidth={16} strokeLinecap="round" fill="none" /><path d="M-20 108 Q-14 150 -24 176 M20 108 Q14 150 24 176" stroke="#111" strokeWidth={4} fill="none" />
      <path d="M-46 22 Q-20 8 0 20 Q20 8 46 22" stroke="#b85a1f" strokeWidth={16} strokeLinecap="round" fill="none" />
      {open > 0.05 ? <ellipse cx={4} cy={40} rx={16 + 5 * open} ry={4 + 16 * open} fill="#2a0e06" /> : <path d="M-14 40 L18 40" stroke="#2a0e06" strokeWidth={7} strokeLinecap="round" />}
      <g transform={`translate(0 ${-hatTip * 30})`}><path d="M-90 -10 Q-92 -104 0 -108 Q92 -104 90 -10 Z" fill="#8a929c" stroke="#111" strokeWidth={10} /><path d="M-90 -14 L90 -14 M0 -108 L0 -14" stroke="#5a626c" strokeWidth={12} /><rect x={-10} y={-20} width={20} height={56} rx={6} fill="#8a929c" stroke="#111" strokeWidth={7} /></g></g>}
    {outfit === "scientist" && <g transform={`translate(0 ${HEAD})`}><path d="M-86 -14 L86 -14" stroke="#7a4cff" strokeWidth={14} /><rect x={-66} y={-40} width={132} height={46} rx={20} fill="#bff4ff" fillOpacity={0.35} stroke="#111" strokeWidth={9} /><path d="M0 -40 L0 6" stroke="#111" strokeWidth={6} /><path d="M-50 -30 L-36 -30" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>}
    {outfit === "roman" && <g transform={`translate(0 ${HEAD - 54 - hatTip * 30})`}>{[-1, 1].map((sd) => [0, 1, 2, 3, 4].map((k) => { const a = (-160 + k * 26) * Math.PI / 180; const x = sd * 84 * Math.cos(a) * -1, y = 30 + 50 * Math.sin(a) * 0.9; return <ellipse key={`${sd}${k}`} cx={x} cy={y} rx={22} ry={11} transform={`rotate(${sd * (40 - k * 22)} ${x} ${y})`} fill="#4f9a3a" stroke="#111" strokeWidth={5} />; }))}<path d="M-84 40 Q0 -20 84 40" stroke="#c8963e" strokeWidth={6} fill="none" /></g>}
    {outfit === "tick" && <g transform={`translate(0 ${HEAD - hatTip * 30})`}><path d="M-84 -44 Q-80 -96 0 -98 Q80 -96 84 -44 Z" fill="#7a4a24" stroke="#111" strokeWidth={9} strokeLinejoin="round" /><path d="M-86 -44 L86 -44" stroke="#111" strokeWidth={6} />{[-1, 1].map((sd) => <g key={sd}><circle cx={sd * 34} cy={-70} r={24} fill="#9fe0ff" stroke="#111" strokeWidth={8} /><circle cx={sd * 34 - 7} cy={-76} r={6} fill="#fff" /></g>)}<path d="M-10 -70 L10 -70" stroke="#111" strokeWidth={7} /><path d="M-84 -50 L-92 10 M84 -50 L92 10" stroke="#7a4a24" strokeWidth={14} strokeLinecap="round" /></g>}
    {outfit === "flatcap" && <g transform={`translate(${hatTip * 10} ${HEAD - 50 - hatTip * 36}) rotate(${-4 - hatTip * 12})`}><path d="M-88 0 Q-90 -70 0 -74 Q90 -70 96 -10 Q140 0 150 14 Q60 24 -88 10 Z" fill="#7a6a50" stroke="#111" strokeWidth={10} strokeLinejoin="round" /><path d="M-60 -50 Q0 -60 60 -40" stroke="#5a4a36" strokeWidth={6} fill="none" /><circle cx={0} cy={-70} r={8} fill="#5a4a36" stroke="#111" strokeWidth={4} /></g>}
    {outfit === "hoodie" && <g transform={`translate(0 ${HEAD})`}><path d="M-92 0 Q-96 -96 0 -100 Q96 -96 92 0" stroke="#111" strokeWidth={12} fill="none" /><rect x={-104} y={-20} width={26} height={50} rx={10} fill="#3ae0ff" stroke="#111" strokeWidth={6} /><rect x={78} y={-20} width={26} height={50} rx={10} fill="#3ae0ff" stroke="#111" strokeWidth={6} /><path d="M-90 24 Q-80 70 -30 66" stroke="#111" strokeWidth={6} fill="none" /><circle cx={-28} cy={66} r={9} fill="#111" /></g>}
    {outfit === "sheriff" && <g transform={`translate(${hatTip * 10} ${HEAD - 62 - hatTip * 40}) rotate(${-6 - hatTip * 14})`}>
      <path d="M-170 10 Q-120 -26 0 -18 Q120 -26 170 10 Q150 34 0 26 Q-150 34 -170 10 Z" fill="#a8672f" stroke="#111" strokeWidth={11} strokeLinejoin="round" />
      <path d="M-82 -8 Q-90 -120 -30 -118 Q0 -96 30 -118 Q90 -120 82 -8 Z" fill="#c8873e" stroke="#111" strokeWidth={11} strokeLinejoin="round" />
      <path d="M-80 -24 Q0 -12 80 -24 L82 -8 Q0 4 -82 -8 Z" fill="#5a3214" stroke="#111" strokeWidth={6} /></g>}
    {(outfit === "professor" || outfit === "doctorhat" || outfit === "grandmaster" || outfit === "scientist") && <g transform={`translate(${hatTip * 10} ${HEAD - 62 - hatTip * 40}) rotate(${-6 - hatTip * 14})`}>
      <path d="M-170 10 Q-120 -26 0 -18 Q120 -26 170 10 Q150 34 0 26 Q-150 34 -170 10 Z" fill={outfit === "professor" ? "#6a5a48" : outfit === "grandmaster" ? "#1c1c22" : outfit === "scientist" ? "#4a3a6a" : "#a8672f"} stroke="#111" strokeWidth={11} strokeLinejoin="round" />
      <path d="M-82 -8 Q-90 -120 -30 -118 Q0 -96 30 -118 Q90 -120 82 -8 Z" fill={outfit === "professor" ? "#7a6a58" : outfit === "grandmaster" ? "#2e2e38" : outfit === "scientist" ? "#5a4a8a" : "#c8873e"} stroke="#111" strokeWidth={11} strokeLinejoin="round" />
      <path d="M-80 -24 Q0 -12 80 -24 L82 -8 Q0 4 -82 -8 Z" fill="#5a3214" stroke="#111" strokeWidth={6} /></g>}
    {outfit === "explorer" && <g transform={`translate(${hatTip * 10} ${HEAD - 50 - hatTip * 40}) rotate(${-4 - hatTip * 14})`}>
      <path d="M-150 14 Q-110 -14 0 -10 Q110 -14 150 14 Q120 34 0 30 Q-120 34 -150 14 Z" fill="#d9c58f" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d="M-92 -2 Q-96 -112 0 -116 Q96 -112 92 -2 Z" fill="#e8dcb0" stroke="#111" strokeWidth={10} strokeLinejoin="round" />
      <path d="M-90 -20 Q0 -8 90 -20 L92 -2 Q0 8 -92 -2 Z" fill="#6b3f1f" stroke="#111" strokeWidth={5} /><circle cx={0} cy={-114} r={10} fill="#d9c58f" stroke="#111" strokeWidth={5} /></g>}
    {outfit === "astro" && <><circle cx={0} cy={HEAD + 6} r={124} fill="#bfe9ff" fillOpacity={0.22} stroke="#111" strokeWidth={10} /><path d={`M-80 ${HEAD - 60} Q-60 ${HEAD - 100} -20 ${HEAD - 108}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.7} fill="none" />
      <path d={`M60 ${HEAD - 104} L90 ${HEAD - 170}`} stroke="#111" strokeWidth={6} /><circle cx={92} cy={HEAD - 176} r={12} fill="#ff4f6d" stroke="#111" strokeWidth={5} /><path d={`M-110 ${HEAD + 110} Q0 ${HEAD + 150} 110 ${HEAD + 110}`} stroke="#9aa3b5" strokeWidth={22} fill="none" strokeLinecap="round" /></>}
    {outfit === "guard" && <g transform={`translate(0 ${HEAD - 58}) rotate(-4)`}><path d="M-92 4 Q-96 -70 0 -74 Q96 -70 92 4 Z" fill="#2c3e66" stroke="#111" strokeWidth={10} /><path d="M-20 4 Q60 -6 130 24 Q60 34 -20 20 Z" fill="#111" /><rect x={-92} y={-10} width={184} height={16} fill="#111" /><g transform="translate(0 -40) scale(0.55)"><path d="M0 -30 L9 -9 L31 -9 L13 4 L20 26 L0 13 L-20 26 L-13 4 L-31 -9 L-9 -9 Z" fill="#f2c14e" stroke="#111" strokeWidth={5} /><text x={0} y={8} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={16}>AI</text></g></g>}
    {outfit === "doctor" && <g transform={`translate(0 ${HEAD - 50})`}><path d="M-84 0 Q0 -26 84 0" stroke="#333" strokeWidth={10} fill="none" /><circle cx={-30} cy={-14} r={26} fill="#dfe8f0" stroke="#111" strokeWidth={6} /><circle cx={-30} cy={-14} r={9} fill="#fff" /></g>}
    {outfit === "dash" && <><path d={`M-92 ${HEAD - 10} Q-96 ${HEAD - 100} 0 ${HEAD - 102} Q96 ${HEAD - 100} 92 ${HEAD - 10}`} fill="none" stroke="#111" strokeWidth={14} />
      <rect x={-112} y={HEAD - 40} width={36} height={78} rx={16} fill="#ff4fb3" stroke="#111" strokeWidth={9} /><rect x={76} y={HEAD - 40} width={36} height={78} rx={16} fill="#ff4fb3" stroke="#111" strokeWidth={9} /></>}
    {outfit === "stan" && <><path d={`M-82 ${HEAD - 40} Q0 ${HEAD - 70} 82 ${HEAD - 40}`} stroke={col} strokeWidth={24} fill="none" /><path d={`M78 ${HEAD - 44} L128 ${HEAD - 70} M78 ${HEAD - 40} L124 ${HEAD - 18}`} stroke={col} strokeWidth={14} strokeLinecap="round" />
      <path d={`M60 ${HEAD - 10} Q70 ${HEAD + 14} 60 ${HEAD + 22} Q50 ${HEAD + 14} 60 ${HEAD - 10}`} fill="#7fd8ff" stroke="#111" strokeWidth={4} /></>}
  </g>;
};

// ---------------------------------------------------------------- sheet layout
const Sheet: React.FC<{ bg: React.ReactNode; name: string; tag: string; color: string; rows: [string, string][]; children: React.ReactNode; dark?: boolean }> = ({ bg, name, tag, color, rows, children, dark = true }) =>
  <AbsoluteFill style={{ overflow: "hidden" }}>
    {bg}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>
    <div style={{ position: "absolute", left: 50, top: 60, fontFamily: FONT.grot, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: dark ? "#fff" : "#2b2622", opacity: 0.8 }}>AI BOUNCE · NEW CHARACTER CONCEPT</div>
    <div style={{ position: "absolute", left: 50, top: 100, fontFamily: FONT.fred, fontWeight: 700, fontSize: 120, lineHeight: 1, color, WebkitTextStroke: "10px #111", paintOrder: "stroke fill", textShadow: "0 10px 0 #111" }}>{name}</div>
    <div style={{ position: "absolute", left: 56, top: 240, fontFamily: FONT.brush, fontSize: 58, color: dark ? "#fff" : "#2b2622" }}>{tag}</div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 1370, background: "rgba(10,8,20,0.86)", border: `5px solid ${color}`, borderRadius: 26, padding: "26px 32px" }}>
      {rows.map(([k, v]) => <div key={k} style={{ display: "flex", gap: 18, marginBottom: 12, fontFamily: FONT.grot, fontSize: 27, color: "#fff", lineHeight: 1.22 }}><span style={{ minWidth: 220, fontWeight: 700, color, letterSpacing: 2 }}>{k}</span><span>{v}</span></div>)}
    </div>
  </AbsoluteFill>;

/** Bounce Gulch backdrop (sunset, mesas, saloon, cactus). */
export const WesternBG: React.FC<{ poster?: boolean; tumble?: boolean }> = ({ poster = true, tumble = true }) =>
  <AbsoluteFill style={{ background: "linear-gradient(#ff8a3d 0%, #ff5e7a 38%, #7a3a6a 62%, #3a1f3a 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <circle cx={760} cy={560} r={150} fill="#ffd36b" opacity={0.9} />
      <path d="M0 900 L120 760 L260 760 L330 880 L520 880 L560 800 L700 800 L760 900 L1080 900 L1080 1920 L0 1920 Z" fill="#8a3a4a" />
      <rect x={0} y={1240} width={1080} height={680} fill="#d9905a" /><path d="M0 1240 L1080 1240" stroke="#111" strokeWidth={8} />
      {/* saloon */}
      <g transform="translate(560 700)"><rect x={0} y={0} width={480} height={560} fill="#8a5a2b" stroke="#111" strokeWidth={10} />{[...Array(9)].map((_, i) => <path key={i} d={`M0 ${60 * i + 40} L480 ${60 * i + 40}`} stroke="#6b4420" strokeWidth={6} />)}
        <rect x={-20} y={-90} width={520} height={120} fill="#a8672f" stroke="#111" strokeWidth={10} /><text x={240} y={-14} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={58} fill="#f2c14e" stroke="#111" strokeWidth={3}>SALOON</text>
        <rect x={160} y={300} width={160} height={260} fill="#3a2414" /><path d="M170 360 L235 360 L235 470 L170 470 Z M245 360 L310 360 L310 470 L245 470 Z" fill="#c8873e" stroke="#111" strokeWidth={6} />
        {poster && <g transform="translate(26 110) rotate(-3)"><rect x={0} y={0} width={190} height={250} fill="#f3ead6" stroke="#111" strokeWidth={6} /><text x={95} y={52} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={40} fill="#2b2622">WANTED</text>
          <text x={95} y={110} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={20} fill="#b33">UNVERIFIED</text><text x={95} y={136} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={20} fill="#b33">CLAIMS</text>
          <text x={95} y={196} textAnchor="middle" fontFamily="Space Grotesk" fontSize={17} fill="#2b2622">REWARD:</text><text x={95} y={222} textAnchor="middle" fontFamily="Alfa Slab One" fontSize={22} fill="#2b2622">SOURCES</text></g>}</g>
      {/* cactus + tumbleweed */}
      <g transform="translate(110 1250)"><path d="M0 0 L0 -300" stroke="#2f7a3a" strokeWidth={70} strokeLinecap="round" /><path d="M0 -150 L-70 -150 L-70 -230" stroke="#2f7a3a" strokeWidth={46} strokeLinecap="round" fill="none" /><path d="M0 -190 L60 -190 L60 -260" stroke="#2f7a3a" strokeWidth={46} strokeLinecap="round" fill="none" /></g>
      {tumble && <g transform="translate(900 1330)"><circle r={60} fill="none" stroke="#8a5a2b" strokeWidth={8} /><path d="M-50 -20 Q0 40 50 -30 M-40 30 Q0 -40 45 25 M-55 5 Q0 0 55 0" stroke="#8a5a2b" strokeWidth={6} fill="none" /></g>}
    </svg></AbsoluteFill>;

export const ConceptSheriff: React.FC = () => <Sheet name="SHERIFF BYTE" tag={'"Facts first, partner."'} color="#f2c14e"
  bg={<WesternBG />}
  rows={[["WORLD", "Bounce Gulch – Wild West town (stickman + western = stands out in a crowded stickman feed)"], ["ROLE", "Fact sheriff: arrests hype, pins WANTED posters on unverified claims, stamps VERIFIED ✓ on real ones"], ["SIGNATURE", "High-noon duel: FACT vs MYTH – quickdraw with a magnifying glass"], ["VOICE", "Kokoro am_fenrir (deep drawl), speed 0.95–1.05"], ["FITS", "Our 'claims must be labelled' rule becomes the show's comedy"]]}>
  <Stick2D x={360} y={1330} s={1.25} outfit="sheriff" mood="smug" look={0.4} pose={{ armL: [-25, 40], armR: [-120, -40], legL: [-14, 8], legR: [18, -4] }} />
</Sheet>;

export const ConceptDash: React.FC = () => <Sheet name="DASH" tag={'"Keep up!"'} color="#28d7f0"
  bg={<AbsoluteFill style={{ background: "linear-gradient(#0b0820 0%, #241a5c 55%, #3b1d5e 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {[...Array(60)].map((_, i) => <circle key={i} cx={(i * 173) % 1080} cy={(i * 97) % 600} r={2 + (i % 3)} fill="#fff" opacity={0.5} />)}
      {[[0, 520, 160, "#2a2160"], [140, 420, 130, "#31276e"], [250, 600, 200, "#2a2160"], [430, 380, 150, "#382d80"], [560, 480, 180, "#2a2160"], [720, 340, 140, "#31276e"], [840, 560, 240, "#2a2160"]].map(([x, h, w, c], i) =>
        <g key={i}><rect x={x as number} y={1320 - (h as number) - 300} width={w as number} height={(h as number) + 300} fill={c as string} stroke="#111" strokeWidth={6} />
          {[...Array(30)].map((_, j) => <rect key={j} x={(x as number) + 18 + (j % 4) * ((w as number) - 30) / 4} y={1320 - (h as number) - 270 + Math.floor(j / 4) * 70} width={18} height={30} fill={(i * 7 + j) % 5 ? "#ffd36b" : "#111"} opacity={0.75} />)}</g>)}
      <g transform="translate(560 420) rotate(4) scale(0.95)"><rect x={0} y={0} width={420} height={170} rx={16} fill="#111" stroke="#ff4fb3" strokeWidth={8} /><text x={210} y={70} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={52} fill="#ff4fb3">AI NEWS 24/7</text><text x={210} y={135} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={34} fill="#28d7f0">266 BUGS FOUND ↗</text></g>
      <rect x={0} y={1300} width={1080} height={620} fill="#1a1440" /><path d="M0 1300 L1080 1300" stroke="#28d7f0" strokeWidth={8} />
      <g transform="translate(820 1300)"><rect x={-60} y={-220} width={120} height={150} rx={20} fill="#5a4a9a" stroke="#111" strokeWidth={8} /><path d="M-50 -70 L-60 0 M50 -70 L60 0" stroke="#111" strokeWidth={10} /></g>
      {[...Array(12)].map((_, i) => <path key={i} d={`M${60 + i * 30} ${900 + i * 30} L${-120 + i * 30} ${900 + i * 30}`} stroke={i % 2 ? "#28d7f0" : "#ff4fb3"} strokeWidth={6} strokeLinecap="round" opacity={0.6} />)}
    </svg></AbsoluteFill>}
  rows={[["WORLD", "Neon city rooftops at night – every news story is a billboard he runs past"], ["ROLE", "AI-news courier: parkours across the city to deliver the week's news before it goes stale"], ["SIGNATURE", "Endless rooftop run = built-in 'gameplay' layer (split-screen retention) + KEEP UP = channel tagline"], ["VOICE", "Kokoro am_liam (young, quick), speed 1.15"], ["FITS", "Directly brands 'KEEP UP WITH AI'; runner motion never stops"]]}>
  <Stick2D x={520} y={1310} s={1.2} outfit="dash" mood="grin" look={0.6} pose={{ armL: [-70, -60], armR: [80, 60], legL: [-50, 70], legR: [40, 10], lean: 12 }} />
</Sheet>;

export const ConceptStan: React.FC = () => <Sheet name="STAN" tag={'"Day 1 with an AI house…"'} color="#7ed957"
  bg={<AbsoluteFill style={{ background: "linear-gradient(#7fc8ff 0%, #bfe6ff 50%, #8fcf6a 50.1%, #5c9a3a 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {[[120, 600], [300, 520], [880, 560], [980, 640]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y + 360})`}><rect x={-14} y={0} width={28} height={120} fill="#6b4420" /><circle cx={0} cy={-20} r={80} fill="#3f7a2a" stroke="#111" strokeWidth={6} /></g>)}
      <g transform="translate(620 640)"><path d="M0 220 L0 0 L170 -140 L340 0 L340 220 Z" fill="#f3ead6" stroke="#111" strokeWidth={10} strokeLinejoin="round" /><rect x={130} y={100} width={80} height={120} fill="#7a5cff" stroke="#111" strokeWidth={8} />
        <rect x={30} y={40} width={70} height={60} fill="#28d7f0" stroke="#111" strokeWidth={8} /><rect x={240} y={40} width={70} height={60} fill="#28d7f0" stroke="#111" strokeWidth={8} />
        <circle cx={170} cy={-30} r={34} fill="#111" /><circle cx={170} cy={-30} r={18} fill="#ff3b5c" /><text x={170} y={-80} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={26} fill="#111">SMART HOME</text></g>
      {/* survival HUD */}
      <g transform="translate(50 330)">{[["HEALTH", 0.8, "#ff3b5c"], ["BATTERY", 0.35, "#ffcf3f"], ["SANITY", 0.55, "#7a5cff"]].map(([k, v, c], i) => <g key={i} transform={`translate(0 ${i * 70})`}><text x={0} y={34} fontFamily="Space Grotesk" fontWeight={700} fontSize={30} fill="#111">{k as string}</text><rect x={190} y={8} width={360} height={34} rx={8} fill="#fff" stroke="#111" strokeWidth={6} /><rect x={190} y={8} width={360 * (v as number)} height={34} rx={8} fill={c as string} stroke="#111" strokeWidth={6} /></g>)}</g>
      <g transform="translate(700 330) rotate(4)"><rect x={0} y={0} width={320} height={110} rx={14} fill="#111" /><text x={160} y={74} textAnchor="middle" fontFamily="Orbitron" fontWeight={900} fontSize={60} fill="#7ed957">DAY 1</text></g>
    </svg></AbsoluteFill>}
  dark={false}
  rows={[["WORLD", "Survival / 'what if' scenarios – the hottest stickman lane on Shorts right now"], ["ROLE", "Everyman who tests AI in real life: 'What if AI ran my house for 24 hours?'"], ["SIGNATURE", "Survival HUD (health, battery, sanity) + DAY counter = the number you wait for"], ["VOICE", "Kokoro am_michael (narrator) + Stan am_echo (nervous), speed 1.15"], ["FITS", "Turns each AI tool/news into a relatable test; endless episode ideas"]]}>
  <Stick2D x={360} y={1250} s={1.2} outfit="stan" mood="shock" look={0.8} pose={{ armL: [-150, 30], armR: [-60, -50], legL: [-20, 10], legR: [24, -6] }} />
</Sheet>;
