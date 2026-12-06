/** Thumbnails for "The Car: 250 Years of Mishaps" (1280×720). A: hero Sandy + style-ladder landscape + THE CAR / years.
 * B: "10 CAR DISASTERS" with a crash burst. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { F } from "./core";
import { Sandy } from "./sandy";
import { Hypercar } from "./today";

const BANDS = ["#f2ecde", "#d8c9a6", "#3bb3a8", "#e8731c", "#3b0f6b", "#3d006e", "#1f6fd8", "#0a0a0a"];
const LABELS = ["1769", "1896", "1959", "1973", "1981", "1997", "2008", "2026"];

const Ladder: React.FC = () => (
  <svg width={1280} height={720} style={{ position: "absolute" }}>
    {BANDS.map((c, i) => <path key={i} d={`M${i * 175 - 60} 720 L${i * 175 + 120} 0 L${(i + 1) * 175 + 120} 0 L${(i + 1) * 175 - 60} 720 Z`} fill={c} />)}
    {LABELS.map((l, i) => <text key={l} x={i * 175 + 70} y={690} fontFamily={F.slab} fontSize={30} fill={i < 3 ? "#1f1b16" : "#fff"} opacity={0.75}>{l}</text>)}
    {/* evolution: tiny wagon → big hypercar */}
    <g transform="translate(470 560) scale(0.2)" fill="none" stroke="#13110f" strokeWidth={14}><circle cx={0} cy={-90} r={90} /><circle cx={600} cy={-78} r={78} /><path d="M-70 -150 L540 -180 M500 -175 C470 -270 492 -380 600 -392 C708 -398 724 -270 694 -178" /></g>
    <g transform="translate(1010 640) scale(0.48)"><Hypercar c="#c8ff2e" glow={1} /></g>
  </svg>
);

export const ThumbCarA: React.FC = () => (
  <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <Ladder />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 100%)" }} />
    <svg width={1280} height={720} style={{ position: "absolute" }}><g transform="translate(230 690)"><Sandy era="brand" f={10} s={1.45} open={0.9} mood="shock" /></g></svg>
    <div style={{ position: "absolute", right: 50, top: 50, textAlign: "right" }}>
      <div style={{ fontFamily: F.slab, fontSize: 180, lineHeight: 0.9, color: "#fbf4e2", textShadow: "10px 10px 0 #d9483b, 0 0 30px rgba(0,0,0,0.6)" }}>THE CAR</div>
      <div style={{ fontFamily: F.slab, fontSize: 54, color: "#f2b632", letterSpacing: 6, marginTop: 10, textShadow: "4px 4px 0 #000" }}>1769 – 2026</div>
    </div>
    <div style={{ position: "absolute", right: 70, top: 360, transform: "rotate(-7deg)", background: "#d9483b", color: "#fbf4e2", fontFamily: F.slab, fontSize: 64, padding: "8px 30px", border: "7px solid #fbf4e2", boxShadow: "8px 8px 0 #1f1b16" }}>10 DISASTERS</div>
  </AbsoluteFill>
);

export const ThumbCarB: React.FC = () => (
  <AbsoluteFill style={{ background: "#efe2c4", overflow: "hidden" }}>
    <Ladder />
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
    <svg width={1280} height={720} style={{ position: "absolute" }}>
      <g transform="translate(900 380)">{[...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 150} ${Math.sin(a) * 110} L${Math.cos(a + 0.13) * 330} ${Math.sin(a + 0.13) * 260} L${Math.cos(a + 0.26) * 150} ${Math.sin(a + 0.26) * 110}`} fill="#f2b632" stroke="#1f1b16" strokeWidth={6} />; })}<ellipse rx={260} ry={190} fill="#f2b632" stroke="#1f1b16" strokeWidth={8} /></g>
      <g transform="translate(220 690)"><Sandy era="brand" f={10} s={1.45} open={0.9} mood="shock" /></g>
    </svg>
    <div style={{ position: "absolute", left: 900, top: 380, transform: "translate(-50%,-50%) rotate(-6deg)", textAlign: "center" }}>
      <div style={{ fontFamily: F.slab, fontSize: 150, lineHeight: 0.85, color: "#d9483b", textShadow: "6px 6px 0 #1f1b16" }}>10</div>
      <div style={{ fontFamily: F.slab, fontSize: 64, lineHeight: 0.95, color: "#1f1b16" }}>CAR<br />DISASTERS</div>
    </div>
    <div style={{ position: "absolute", left: 900, bottom: 22, transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: F.slab, fontSize: 36, color: "#fbf4e2", letterSpacing: 4, textShadow: "3px 3px 0 #000" }}>THAT MADE CARS BETTER</div>
  </AbsoluteFill>
);
