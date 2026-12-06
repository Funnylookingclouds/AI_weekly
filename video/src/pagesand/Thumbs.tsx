/** Pagesand #1 thumbnails (1280×720) – A: Bertha + evolution landscape, B: "SHE STOLE IT" hill push */
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, TITLE, HANDF, BoilDefs, SandBg } from "./kit";
import { Person, At, Riders, BERTHA, EUGEN, RICHARD } from "./chars";
import { Motorwagen, ModelT, Hills, Sun, Cloud } from "./props";

const Modern: React.FC = () => (
  <svg width={520} height={220} viewBox="0 0 520 220" style={{ overflow: "visible" }}>
    <path d="M20 170 L 30 120 Q 60 100 150 96 L 220 50 Q 260 36 340 40 L 420 90 Q 500 100 505 140 L 500 170 Z" fill={C.teal} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M235 60 L 330 56 L 390 92 L 210 96 Z" fill="#a9cfd0" stroke={C.ink} strokeWidth={5} />
    {[120, 410].map((x) => <g key={x}><circle cx={x} cy={172} r={38} fill="#2b2622" stroke={C.ink} strokeWidth={6} /><circle cx={x} cy={172} r={16} fill="#bbb" stroke={C.ink} strokeWidth={4} /></g>)}
    <path d="M500 125 l 14 -4" stroke={C.sun} strokeWidth={8} />
  </svg>
);

const Title: React.FC<{ big: string; years?: string; color?: string }> = ({ big, years, color = C.ink }) => (
  <div style={{ position: "absolute", right: 40, top: 26, textAlign: "right" }}>
    <div style={{ fontFamily: TITLE, fontSize: 118, lineHeight: 0.95, color, WebkitTextStroke: `3px ${C.ink}`, textShadow: `6px 6px 0 ${C.cream}` }}>{big}</div>
    {years && <div style={{ fontFamily: TITLE, fontSize: 56, color: C.red, WebkitTextStroke: `2px ${C.ink}`, marginTop: 4 }}>{years}</div>}
  </div>
);

export const ThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: C.sky, overflow: "hidden" }}>
    <BoilDefs />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.sky}, ${C.sky2})` }} />
    <div style={{ position: "absolute", left: 1080, top: 250 }}><Sun r={46} /></div>
    <div style={{ position: "absolute", left: 640, top: 210, transform: "scale(0.6)" }}><Cloud /></div>
    <div style={{ transform: "scale(0.62)", transformOrigin: "0 0", position: "absolute", left: 0, top: 160 }}><Hills y={160} seed="th" /></div>
    {/* winding road through time */}
    <svg width={1280} height={720} style={{ position: "absolute" }}><path d="M380 720 C 520 600 300 520 620 470 S 1100 420 1300 380" stroke={C.ink} strokeWidth={110} fill="none" /><path d="M380 720 C 520 600 300 520 620 470 S 1100 420 1300 380" stroke="#c9a874" strokeWidth={96} fill="none" /><path d="M380 720 C 520 600 300 520 620 470 S 1100 420 1300 380" stroke={C.cream} strokeWidth={5} fill="none" strokeDasharray="22 22" /></svg>
    <div style={{ position: "absolute", left: 1020, top: 330, transform: "scale(0.24)", transformOrigin: "0 0" }}><Modern /></div>
    <div style={{ position: "absolute", left: 760, top: 370, transform: "scale(0.36)", transformOrigin: "0 0" }}><ModelT /></div>
    <div style={{ position: "absolute", left: 520, top: 450, transform: "scale(0.62)", transformOrigin: "0 0" }}><Motorwagen a={10} /></div>
    <div style={{ position: "absolute", left: -40, top: 60 }}><At x={260} y={700} s={1.12}><Person L={BERTHA} e="smirk" arms="hips" f={10} /></At></div>
    <Title big="THE FIRST CAR" years="1886 – 2026" />
    <div style={{ position: "absolute", left: 640, top: 600, background: C.red, color: C.cream, fontFamily: TITLE, fontSize: 46, padding: "4px 20px", border: `5px solid ${C.ink}`, transform: "rotate(-4deg)", boxShadow: `5px 5px 0 ${C.ink}` }}>SHE STOLE IT</div>
  </AbsoluteFill>
);

export const ThumbB: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <BoilDefs />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #f08a5d, #f7d38a)" }} />
    <div style={{ position: "absolute", left: 1050, top: 210 }}><Sun r={50} c="#f6894a" /></div>
    <svg width={1280} height={720} style={{ position: "absolute" }}><path d="M-50 720 L 1330 260 L 1330 760 L -50 760 Z" fill="#c9a874" stroke={C.ink} strokeWidth={6} /></svg>
    <div style={{ position: "absolute", left: 470, top: 250, transform: "rotate(-18deg) scale(0.95)", transformOrigin: "50% 100%" }}>
      <Motorwagen a={30}><Riders f={4} e="determined" noBoys /></Motorwagen>
      <div style={{ position: "absolute", left: -170, top: -150 }}><At x={150} y={440} s={0.62}><Person L={EUGEN} e="tired" arms="push" f={3} flip /></At></div>
      <div style={{ position: "absolute", left: -80, top: -130 }}><At x={150} y={440} s={0.56}><Person L={RICHARD} e="shock" arms="push" f={9} flip /></At></div>
    </div>
    <div style={{ position: "absolute", left: 30, top: 200, fontFamily: TITLE, fontSize: 96, color: C.cream, WebkitTextStroke: `4px ${C.ink}`, transform: "rotate(-6deg)", textShadow: `7px 7px 0 ${C.ink}` }}>SHE STOLE IT</div>
    <Title big="THE FIRST CAR" years="1888" />
  </AbsoluteFill>
);
