/** Shared paper props for the "Crazy Idea or Life Changer?" series. */
import React from "react";
import { interpolate, random } from "remotion";
import { P, HAND, clamp, useTwos } from "../presenter/kit";

export const FPS = 60;

/** Huge hook headline with a mustard highlighter swipe. */
export const BigText: React.FC<{ children: React.ReactNode; size?: number; at?: number; color?: string }> = ({ children, size = 96, at = 0, color = P.ink }) => {
  const f = useTwos() - at;
  const s = f < 0 ? 0 : interpolate(f, [0, 5, 10], [1.6, 0.94, 1], clamp);
  return (
    <div style={{ fontSize: size, fontWeight: 900, lineHeight: 1.0, letterSpacing: -2, color, textTransform: "uppercase", transform: `scale(${s}) rotate(-1.5deg)`, transformOrigin: "50% 50%", textAlign: "center" }}>{children}</div>
  );
};

/** Highlighter mark behind a word. */
export const Mark: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = P.mustard }) => (
  <span style={{ background: `linear-gradient(transparent 18%, ${c}cc 18%, ${c}cc 88%, transparent 88%)`, padding: "0 10px" }}>{children}</span>
);

/** Thick red ink arrow that draws itself (path in a w×h box). */
export const Arrow: React.FC<{ d: string; w: number; h: number; at?: number; dur?: number; color?: string; head: [number, number, number] }> = ({ d, w, h, at = 0, dur = 12, color = P.red, head }) => {
  const f = useTwos() - at;
  const p = interpolate(f, [0, dur], [0, 1], clamp);
  const [hx, hy, ha] = head;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <path d={d} stroke={P.ink} strokeWidth={22} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.25} transform="translate(4 6)" />
      <path d={d} stroke={color} strokeWidth={16} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.95 && <path d="M0 0 L-46 -28 L-38 0 L-46 28 Z" fill={color} stroke={P.ink} strokeWidth={4} strokeLinejoin="round" transform={`translate(${hx} ${hy}) rotate(${ha})`} />}
    </svg>
  );
};

/** A smooth grey beach stone (optionally with googly eyes). */
export const Rock: React.FC<{ s?: number; eyes?: boolean; squash?: number }> = ({ s = 220, eyes = true, squash = 0 }) => (
  <svg width={s} height={s * 0.72} viewBox="0 0 200 144" style={{ overflow: "visible", transform: `scale(${1 + squash * 0.12}, ${1 - squash * 0.12})`, transformOrigin: "50% 100%" }}>
    <ellipse cx={100} cy={136} rx={84} ry={8} fill="#0003" />
    <path d="M18 104 C8 70 34 30 82 22 C130 14 186 40 190 84 C194 120 160 136 100 136 C50 136 26 128 18 104Z" fill="#9b958c" stroke={P.ink} strokeWidth={5} />
    <path d="M44 52 C60 36 90 30 112 34" stroke="#d8d2c6" strokeWidth={8} fill="none" strokeLinecap="round" />
    <circle cx={62} cy={98} r={4} fill="#7d776e" /><circle cx={140} cy={110} r={5} fill="#7d776e" /><circle cx={160} cy={76} r={3} fill="#7d776e" />
    {eyes && (<g>
      <circle cx={82} cy={74} r={16} fill="#fff" stroke={P.ink} strokeWidth={4} /><circle cx={86} cy={78} r={7} fill={P.ink} />
      <circle cx={122} cy={72} r={16} fill="#fff" stroke={P.ink} strokeWidth={4} /><circle cx={126} cy={76} r={7} fill={P.ink} />
      <path d="M90 104 Q104 114 118 104" stroke={P.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>)}
  </svg>
);

/** Cardboard pet-carrier box with breathing holes. */
export const PetBox: React.FC<{ s?: number; holes?: number; label?: string; open?: number }> = ({ s = 320, holes = 6, label = "PET ROCK", open = 0 }) => (
  <svg width={s} height={s * 0.9} viewBox="0 0 320 288" style={{ overflow: "visible" }}>
    <path d={`M30 110 L30 270 L290 270 L290 110 Z`} fill="#d9b27a" stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M30 110 L160 80 L290 110" fill="#c79a5c" stroke={P.ink} strokeWidth={6} strokeLinejoin="round" transform={`rotate(${-open * 40} 30 110)`} />
    {/* roof-style carrier top */}
    <path d={`M30 110 L120 ${40 - open * 30} L200 ${40 - open * 30} L290 110`} fill="#e6c48f" stroke={P.ink} strokeWidth={6} strokeLinejoin="round" />
    <rect x={130} y={36 - open * 30} width={60} height={22} rx={8} fill="none" stroke={P.ink} strokeWidth={6} />
    {[...Array(holes)].map((_, i) => (
      <circle key={i} cx={70 + (i % 3) * 90} cy={150 + Math.floor(i / 3) * 34} r={9} fill={P.ink} />
    ))}
    <rect x={70} y={210} width={180} height={44} rx={6} fill={P.paper2} stroke={P.ink} strokeWidth={4} />
    <text x={160} y={242} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={28} fill={P.red}>{label}</text>
  </svg>
);

/** Petri dish: bacteria dots + a mould blob; `clear` 0..1 grows the empty zone. */
export const Dish: React.FC<{ s?: number; mould?: number; clear?: number; dots?: number; seed?: string }> = ({ s = 300, mould = 1, clear = 0, dots = 60, seed = "d" }) => {
  const R = 130;
  const mr = 34 * mould, cz = mr + 70 * clear;
  return (
    <svg width={s} height={s} viewBox="-150 -150 300 300" style={{ overflow: "visible" }}>
      <circle r={R + 12} fill="#e9f1ef" stroke={P.ink} strokeWidth={6} />
      <circle r={R} fill="#f6e9b8" stroke="#9fb8b3" strokeWidth={3} />
      {[...Array(dots)].map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2, d = Math.sqrt(random(`${seed}r${i}`)) * (R - 12);
        const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
        const gone = Math.hypot(dx - 30, dy - 20) < cz;
        return gone ? null : <circle key={i} cx={dx} cy={dy} r={5 + random(`${seed}s${i}`) * 4} fill="#d98a3a" stroke="#8a4f17" strokeWidth={1.5} />;
      })}
      {mould > 0 && (<g transform="translate(30 20)">
        {clear > 0 && <circle r={cz} fill="none" stroke={P.teal} strokeWidth={4} strokeDasharray="10 8" />}
        {[...Array(9)].map((_, i) => { const a = (i / 9) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * mr * 0.55} cy={Math.sin(a) * mr * 0.55} r={mr * 0.55} fill="#7fae5a" stroke="#3f6b2a" strokeWidth={2} />; })}
        <circle r={mr * 0.7} fill="#a8cf7c" />
        <circle r={mr * 0.3} fill="#e8f3d0" />
      </g>)}
      <ellipse cx={-60} cy={-80} rx={40} ry={14} fill="#fff8" transform="rotate(-30 -60 -80)" />
    </svg>
  );
};

/** Speech bubble on paper. */
export const Bubble: React.FC<{ children: React.ReactNode; show?: boolean; tail?: "left" | "right"; size?: number }> = ({ children, show = true, tail = "left", size = 38 }) => (
  <div style={{ position: "relative", display: "inline-block", padding: "16px 26px", background: "#fff", border: `5px solid ${P.ink}`, borderRadius: 30, fontWeight: 800, fontSize: size, transform: `scale(${show ? 1 : 0})`, transformOrigin: tail === "left" ? "0% 100%" : "100% 100%" }}>
    {children}
    <div style={{ position: "absolute", bottom: -26, [tail]: 40, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `28px solid ${P.ink}` }} />
  </div>
);

/** Checklist row that ticks at `at` (local frames). */
export const Tick: React.FC<{ children: React.ReactNode; at: number; size?: number }> = ({ children, at, size = 64 }) => {
  const f = useTwos() - at;
  const on = f >= 0;
  const s = on ? interpolate(f, [0, 5, 10], [1.8, 0.9, 1], clamp) : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: on ? 1 : 0.25, fontSize: size, fontWeight: 900 }}>
      <div style={{ width: size * 1.1, height: size * 1.1, border: `6px solid ${P.ink}`, borderRadius: 10, position: "relative", background: P.paper2 }}>
        <svg width={size * 1.4} height={size * 1.4} style={{ position: "absolute", left: -4, top: -size * 0.4, transform: `scale(${s})` }} viewBox="0 0 100 100"><path d="M14 52 L40 78 L90 12" stroke={P.green} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <span>{children}</span>
    </div>
  );
};

/** Paper dollar bills fluttering down from `at`. */
export const MoneyRain: React.FC<{ at: number; n?: number; w?: number; h?: number }> = ({ at, n = 22, w = 892, h = 692 }) => {
  const f = useTwos() - at;
  if (f < 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {[...Array(n)].map((_, i) => {
        const x = random(`mx${i}`) * w, d = random(`md${i}`) * 40;
        const y = -80 + (f - d) * (6 + random(`mv${i}`) * 4);
        if (f < d) return null;
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.sin((f + i * 9) / 8) * 30, top: y % (h + 120), width: 90, height: 46, background: "#9fc98a", border: `3px solid ${P.ink}`, borderRadius: 4, transform: `rotate(${Math.sin((f + i * 13) / 6) * 40}deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 28, color: P.green }}>$</div>
        );
      })}
    </div>
  );
};

/** VHS-style rewind banner. */
export const Rewind: React.FC<{ label: string }> = ({ label }) => {
  const f = useTwos();
  const blink = Math.floor(f / 15) % 2 === 0;
  return (
    <div style={{ position: "relative", height: 692, background: "repeating-linear-gradient(0deg, #2b262211 0 6px, transparent 6px 14px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
      <div style={{ fontSize: 150, fontWeight: 900, color: P.red, opacity: blink ? 1 : 0.35, letterSpacing: -10 }}>◀◀</div>
      <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: 6 }}>REWIND</div>
      <div style={{ fontFamily: HAND, fontSize: 90, color: P.teal, transform: "rotate(-3deg)" }}>{label}</div>
    </div>
  );
};
