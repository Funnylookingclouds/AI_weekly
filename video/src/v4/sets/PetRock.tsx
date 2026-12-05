/**
 * Sets & props for "Dumb Idea, Big Money #1 – The Pet Rock" (Studio v4 pilot).
 * 1975 bar diorama, packing-table "factory", the Pet Rock box with breathing holes (lid opens, the rock
 * sits on command), split-flap money meter ($0 → $3.95 → 1,500,000 SOLD), Gary (paper cut-out), money rain.
 */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, Easing } from "remotion";
import { FONT } from "../../theme";
import { tornPath } from "../../presenter/kit";
import { IsoBox, IsoFloor } from "../ParallaxWorld25D";
import { PAL, HAND4, FPS4, W4, H4, clamp4, boilSeed } from "../life";

// ------------------------------------------------------------------ the rock
export const Rock: React.FC<{ w: number; eyes?: number; squash?: number; id?: string }> = ({ w, eyes = 0, squash = 0, id = "r" }) => {
  const f = useCurrentFrame();
  const lx = Math.sin(f / 13) * 3;
  return (
    <svg width={w} height={w * 0.72} viewBox="-100 -72 200 144" style={{ overflow: "visible", transform: `scale(${1 + squash * 0.12}, ${1 - squash * 0.14})`, transformOrigin: "50% 100%" }}>
      <defs>
        <radialGradient id={`${id}g`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#c9c3b6" /><stop offset="0.6" stopColor="#9a9285" /><stop offset="1" stopColor="#6b645a" /></radialGradient>
        <filter id={`${id}b`}><feTurbulence type="fractalNoise" baseFrequency="0.05" seed={boilSeed(f) + 3} /><feDisplacementMap in="SourceGraphic" scale="2.5" /></filter>
      </defs>
      <g filter={`url(#${id}b)`}>
        <ellipse cx={0} cy={66} rx={84} ry={8} fill="#0004" />
        <path d="M-88 20 Q-92 -40 -30 -62 Q30 -78 76 -40 Q100 -10 88 30 Q70 66 0 66 Q-80 66 -88 20 Z" fill={`url(#${id}g)`} stroke={PAL.ink} strokeWidth={5} />
        {[[-40, 10, 4], [20, -30, 3], [50, 20, 5], [-10, 40, 3], [-60, -20, 3]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#5a5349" opacity={0.6} />)}
        <path d="M-50 -40 Q-30 -55 -5 -56" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.6} fill="none" />
        {eyes > 0 && (
          <g transform={`translate(0 ${-8}) scale(${eyes})`}>
            {[-24, 24].map((x) => <g key={x}><circle cx={x} cy={0} r={15} fill="#fff" stroke={PAL.ink} strokeWidth={3} /><circle cx={x + lx} cy={3} r={7} fill={PAL.ink} /></g>)}
            <path d="M-12 26 Q0 34 12 26" stroke={PAL.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
};

// ------------------------------------------------------------------ the Pet Rock box
/** carry-box with breathing holes; `open` 0..1 flips the lid flaps, the rock rises when open */
export const PetRockBox: React.FC<{ w: number; open?: number; rockUp?: number; eyes?: number; squash?: number; id?: string; label?: boolean }> = ({ w, open = 0, rockUp = 0, eyes = 0, squash = 0, id = "bx", label = true }) => {
  const h = w * 0.62;
  return (
    <div style={{ position: "relative", width: w, height: h + w * 0.5, isolation: "isolate" }}>
      {/* rock rising out of the box */}
      <div style={{ position: "absolute", left: w * 0.2, top: w * 0.5 + h * 0.25 - rockUp * w * 0.6, width: w * 0.6, zIndex: 1 }}><Rock w={w * 0.6} eyes={eyes} squash={squash} id={`${id}r`} /></div>
      <svg width={w} height={h + w * 0.5} viewBox={`0 0 200 ${200 * (h + w * 0.5) / w}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", zIndex: 2 }}>
        {(() => {
          const top = 100, bh = 124, a = open * 150;
          return (
            <g>
              {/* straw */}
              {open > 0.2 && [...Array(14)].map((_, i) => <line key={i} x1={20 + i * 12} y1={top + 4} x2={26 + i * 12 + Math.sin(i) * 10} y2={top - 10 - (i % 3) * 5} stroke="#d9b45a" strokeWidth={4} strokeLinecap="round" />)}
              <rect x={6} y={top} width={188} height={bh} rx={6} fill="#e8d3a6" stroke={PAL.ink} strokeWidth={5} />
              {/* handle cut-out + breathing holes */}
              {[[40, top + 28], [70, top + 22], [130, top + 22], [160, top + 28]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill="#2b1d10" />)}
              {label && <>
                <text x={100} y={top + 78} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={PAL.red}>PET ROCK</text>
                <text x={100} y={top + 104} textAnchor="middle" fontFamily={HAND4} fontSize={20} fill={PAL.ink}>the perfect pet · $3.95</text>
              </>}
              {/* lid flaps */}
              <g transform={`rotate(${-a} 6 ${top})`}><rect x={6} y={top - 6} width={94} height={12} fill="#d9bf8a" stroke={PAL.ink} strokeWidth={4} /></g>
              <g transform={`rotate(${a} 194 ${top})`}><rect x={100} y={top - 6} width={94} height={12} fill="#d9bf8a" stroke={PAL.ink} strokeWidth={4} /></g>
            </g>
          );
        })()}
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ split-flap money meter (screen space)
export const MoneyMeter: React.FC<{ at: number; price: number; sold: number; until?: number; x?: number; y?: number }> = ({ at, price, sold, until, x = W4 / 2, y = 150 }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f > until + 10)) return null;
  const k = spring({ frame: f - at, fps: FPS4, config: { damping: 12, stiffness: 140 } });
  const out = until !== undefined ? interpolate(f, [until, until + 10], [0, 1], clamp4) : 0;
  const soldMode = f >= sold;
  let txt: string;
  if (!soldMode) {
    const v = interpolate(f, [price - 30, price + 6], [0, 3.95], { ...clamp4, easing: Easing.out(Easing.cubic) });
    txt = "$" + v.toFixed(2);
  } else {
    const n = Math.round(interpolate(f, [sold, sold + 60], [0, 1500000], { ...clamp4, easing: Easing.out(Easing.cubic) }));
    txt = n.toLocaleString("en-US");
  }
  const flip = (f % 4) < 2 && (soldMode ? f < sold + 60 : f > price - 30 && f < price + 6);
  return (
    <div style={{ position: "absolute", left: x, top: y - out * 400, transform: `translate(-50%, 0) scale(${k}) rotate(-2deg)`, transformOrigin: "50% 0" }}>
      <svg width={620} height={210} style={{ position: "absolute", left: -310 + 310, top: 0 }}><path d={tornPath(620, 210, "mm", 18, 7)} fill={PAL.paper2} stroke={PAL.ink} strokeWidth={4} /></svg>
      <div style={{ position: "relative", width: 620, height: 210, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, letterSpacing: 4, color: PAL.ink }}>{soldMode ? "PET ROCKS SOLD" : "PRICE PER ROCK"}</div>
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          {[...txt].map((d, i) => <div key={i} style={{ width: d === "," || d === "." ? 22 : soldMode ? 50 : 58, height: 92, background: d === "," || d === "." ? "transparent" : "#1b1714", color: d === "," || d === "." ? PAL.ink : "#f3ead6", fontFamily: FONT, fontWeight: 900, fontSize: soldMode ? 62 : 70, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, boxShadow: d === "," || d === "." ? undefined : "inset 0 -46px 0 #0004, 0 4px 0 #0005", transform: flip && d !== "," && d !== "." ? `scaleY(${0.6 + random(`fl${i}${f}`) * 0.4})` : undefined }}>{d}</div>)}
          {soldMode && <div style={{ alignSelf: "center", marginLeft: 8, fontFamily: FONT, fontWeight: 900, fontSize: 44, color: PAL.red }}>SOLD</div>}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ Gary (paper cut-out, 1975)
export type GaryPose = "talk" | "rock" | "rich";
export const Gary: React.FC<{ x: number; y: number; size: number; pose?: GaryPose; label?: boolean }> = ({ x, y, size, pose = "talk", label = true }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 9) * 4;
  const wave = Math.sin(f / 5) * 8;
  const armR = pose === "rock" ? "M60 -250 L120 -330 L130 -400" : pose === "rich" ? `M60 -250 L120 -320 L${140 + wave} -390` : "M60 -250 L90 -150 L80 -60";
  const armL = pose === "rich" ? `M-60 -250 L-120 -320 L${-140 - wave} -390` : "M-60 -250 L-95 -150 L-70 -70";
  return (
    <div style={{ position: "absolute", left: x - size * 0.3, top: y - size + bob }}>
      <svg width={size * 0.6} height={size} viewBox="-180 -560 360 600" style={{ overflow: "visible" }}>
        <ellipse cx={0} cy={30} rx={110} ry={14} fill="#0005" />
        {/* flared trousers + platform shoes */}
        <path d="M-50 -60 L-10 -60 L-20 10 L-78 10 Z" fill="#6b4220" stroke={PAL.ink} strokeWidth={5} />
        <path d="M10 -60 L50 -60 L78 10 L20 10 Z" fill="#6b4220" stroke={PAL.ink} strokeWidth={5} />
        <rect x={-84} y={8} width={64} height={22} rx={6} fill="#2b1d10" /><rect x={20} y={8} width={64} height={22} rx={6} fill="#2b1d10" />
        {/* arms behind */}
        <path d={armL} stroke={PAL.ink} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={armL} stroke="#c98a1c" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* body: mustard leisure suit, wide collar */}
        <path d="M-70 -270 Q0 -290 70 -270 L80 -60 L-80 -60 Z" fill="#c98a1c" stroke={PAL.ink} strokeWidth={6} />
        <path d="M-30 -276 L0 -200 L30 -276 Z" fill="#f3ead6" stroke={PAL.ink} strokeWidth={4} />
        <path d="M-30 -276 L-60 -230 L-10 -220 Z M30 -276 L60 -230 L10 -220 Z" fill="#f3ead6" stroke={PAL.ink} strokeWidth={4} />
        <path d={armR} stroke={PAL.ink} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={armR} stroke="#c98a1c" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* head: curly hair, sideburns, mustache */}
        <rect x={-18} y={-300} width={36} height={30} fill="#e8c4a0" stroke={PAL.ink} strokeWidth={4} />
        <ellipse cx={0} cy={-360} rx={58} ry={70} fill="#e8c4a0" stroke={PAL.ink} strokeWidth={5} />
        {[...Array(11)].map((_, i) => { const a = Math.PI + (i / 10) * Math.PI; return <circle key={i} cx={Math.cos(a) * 62} cy={-372 + Math.sin(a) * 66} r={24} fill="#5a3a1f" stroke={PAL.ink} strokeWidth={3} />; })}
        <rect x={-60} y={-380} width={14} height={50} fill="#5a3a1f" /><rect x={46} y={-380} width={14} height={50} fill="#5a3a1f" />
        {[-22, 22].map((ex) => <g key={ex}><circle cx={ex} cy={-362} r={8} fill="#fff" stroke={PAL.ink} strokeWidth={3} /><circle cx={ex + 2} cy={-361} r={4} fill={PAL.ink} /></g>)}
        <path d="M-30 -330 Q0 -345 30 -330 Q20 -318 0 -324 Q-20 -318 -30 -330 Z" fill="#5a3a1f" />
        <path d={pose === "talk" ? `M-14 -312 Q0 ${-300 + Math.abs(Math.sin(f / 4)) * 8} 14 -312` : "M-18 -314 Q0 -298 18 -314"} stroke={PAL.ink} strokeWidth={4} fill={pose === "talk" ? "#3a1410" : "none"} />
        {pose === "rock" && <g transform="translate(130 -440)"><ellipse cx={0} cy={0} rx={44} ry={32} fill="#9a9285" stroke={PAL.ink} strokeWidth={5} /><path d="M-24 -14 Q-10 -24 6 -24" stroke="#fff" strokeWidth={4} opacity={0.6} fill="none" /></g>}
      </svg>
      {label && <div style={{ position: "absolute", left: size * 0.3 - 110, top: size + 6, width: 220, transform: "rotate(-3deg)" }}>
        <svg width={220} height={64} style={{ position: "absolute" }}><path d={tornPath(220, 64, "gd", 12, 5)} fill={PAL.paper2} /></svg>
        <div style={{ position: "relative", height: 64, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND4, fontWeight: 700, fontSize: 40, color: PAL.ink }}>Gary Dahl</div>
      </div>}
    </div>
  );
};

/** friend silhouette with a pet-trouble thought bubble */
export const Friend: React.FC<{ x: number; y: number; size: number; trouble: "dog" | "cat" | "vet"; at: number; tint: string }> = ({ x, y, size, trouble, at, tint }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: f - at, fps: FPS4, config: { damping: 10, stiffness: 150 } });
  const shake = Math.sin(f / 3 + x) * 2;
  return (
    <div style={{ position: "absolute", left: x - size * 0.3, top: y - size }}>
      <svg width={size * 0.6} height={size} viewBox="-120 -400 240 400" style={{ overflow: "visible" }}>
        <path d="M-80 0 L-70 -200 Q0 -230 70 -200 L80 0 Z" fill={tint} stroke={PAL.ink} strokeWidth={5} />
        <circle cx={0} cy={-270} r={60} fill={tint} stroke={PAL.ink} strokeWidth={5} />
        <path d={`M-20 -250 Q0 ${-262 + shake} 20 -250`} stroke={PAL.ink} strokeWidth={5} fill="none" />
        <path d="M-30 -290 L-12 -282 M30 -290 L12 -282" stroke={PAL.ink} strokeWidth={5} />
      </svg>
      {f >= at && (
        <div style={{ position: "absolute", left: size * 0.1, top: -size * 0.55, width: 230, height: 170, transform: `scale(${k})`, transformOrigin: "30% 100%" }}>
          <svg width={230} height={170} style={{ position: "absolute", overflow: "visible" }}>
            <ellipse cx={115} cy={70} rx={112} ry={68} fill="#fff" stroke={PAL.ink} strokeWidth={4} />
            <circle cx={40} cy={150} r={12} fill="#fff" stroke={PAL.ink} strokeWidth={3} /><circle cx={24} cy={172} r={7} fill="#fff" stroke={PAL.ink} strokeWidth={3} />
          </svg>
          <div style={{ position: "absolute", inset: "10px 10px 40px 10px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: HAND4, fontWeight: 700, fontSize: 34, color: PAL.ink, lineHeight: 1 }}>
            <div style={{ fontSize: 44 }}>{trouble === "dog" ? "my dog ate" : trouble === "cat" ? "my cat shredded" : "my vet bill"}</div>
            <div style={{ fontSize: 44, color: PAL.red }}>{trouble === "dog" ? "my shoes!" : trouble === "cat" ? "the sofa!" : "is HOW much?!"}</div>
          </div>
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ 1975 bar
export const BarBack: React.FC = () => {
  const f = useCurrentFrame();
  const flick = random(`nb${Math.floor(f / 5)}`) < 0.08 ? 0.35 : 1;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, #5a3418 0 70px, #4a2a12 70px 74px, #63391a 74px 140px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0008, transparent 30%, #0006)" }} />
      {/* shelves with bottles */}
      {[420, 620].map((y, r) => <React.Fragment key={y}>
        <div style={{ position: "absolute", left: 80, top: y, width: 920, height: 20, background: "#2b1a0b" }} />
        {[...Array(14)].map((_, i) => <div key={i} style={{ position: "absolute", left: 100 + i * 64, top: y - 110 + (i % 3) * 10, width: 36, height: 110 - (i % 3) * 10, borderRadius: "14px 14px 4px 4px", background: ["#2f6b3a", "#8a2a1a", "#c98a1c", "#3c4a6b"][(i + r) % 4], opacity: 0.85, boxShadow: "inset -8px 0 0 #0003" }} />)}
      </React.Fragment>)}
      {/* neon sign */}
      <div style={{ position: "absolute", left: 300, top: 150, padding: "10px 40px", border: "6px solid #ff5fa2", borderRadius: 20, fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 92, color: "#ffd1e6", textShadow: `0 0 ${24 * flick}px #ff2d8a, 0 0 ${60 * flick}px #ff2d8a`, opacity: flick, boxShadow: `0 0 ${40 * flick}px #ff2d8a` }}>COCKTAILS</div>
      {/* calendar */}
      <div style={{ position: "absolute", left: 860, top: 700, width: 150, height: 170, background: PAL.paper2, border: `4px solid ${PAL.ink}`, transform: "rotate(4deg)", textAlign: "center", fontFamily: FONT, fontWeight: 900 }}>
        <div style={{ background: PAL.red, color: "#fff", fontSize: 28 }}>APRIL</div><div style={{ fontSize: 70, color: PAL.ink }}>1975</div>
      </div>
    </AbsoluteFill>
  );
};
export const BarMid: React.FC = () => (
  <AbsoluteFill>
    <svg width={W4} height={H4} viewBox={`${-W4 / 2} -1000 ${W4} ${H4}`} style={{ position: "absolute" }}>
      <g transform="translate(0 -40)">
        <IsoFloor n={8} m={8} a="#c46a2b" b="#e0a050" s={120} />
        <IsoBox i={1} j={2.4} w={6} d={1} h={1} top="#7a4520" left="#5a3014" right="#3e200c" />
        {[1.6, 3, 4.4, 5.8].map((i) => <IsoBox key={i} i={i} j={3.8} w={0.45} d={0.45} h={0.6} top="#b4483b" left="#8a2a1a" right="#6b1d12" />)}
      </g>
    </svg>
  </AbsoluteFill>
);

/** tip jar holding one rock (comment magnet) */
export const TipJar: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 120, height: 150 }}>
    <svg width={120} height={150} style={{ position: "absolute" }}><path d="M14 20 L106 20 L100 146 L20 146 Z" fill="#cfe8f066" stroke={PAL.ink} strokeWidth={4} /><ellipse cx={60} cy={130} rx={26} ry={14} fill="#9a9285" stroke={PAL.ink} strokeWidth={3} /></svg>
    <div style={{ position: "absolute", top: 46, width: "100%", textAlign: "center", fontFamily: HAND4, fontWeight: 700, fontSize: 30, color: PAL.ink }}>TIPS</div>
  </div>
);

// ------------------------------------------------------------------ packing room
export const PackBack: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3a4651 0%, #2a333b 60%, #1e252b 100%)" }} />
    {[...Array(6)].map((_, i) => <div key={i} style={{ position: "absolute", left: 60 + i * 170, top: 200, width: 120, height: 220, background: "#cfe8f0", border: "8px solid #1b1714", opacity: 0.6 }} />)}
    <div style={{ position: "absolute", left: 120, top: 520, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#e8d3a6", opacity: 0.6, letterSpacing: 6 }}>PET ROCK SHIPPING · 1975</div>
  </AbsoluteFill>
);
export const PackMid: React.FC<{ stack: number }> = ({ stack }) => {
  const f = useCurrentFrame();
  const n = Math.floor(interpolate(f, [stack, stack + 70], [3, 28], clamp4));
  const spots: [number, number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7 - r; c++) spots.push([1.2 + c * 0.75 + r * 0.37, 5.6, r]);
  return (
    <AbsoluteFill>
      <svg width={W4} height={H4} viewBox={`${-W4 / 2} -1000 ${W4} ${H4}`} style={{ position: "absolute" }}>
        <g transform="translate(0 -40)">
          <IsoFloor n={8} m={8} a="#8a9aa6" b="#a3b1bb" s={120} />
          <IsoBox i={1.5} j={1.5} w={5} d={2.5} h={0.8} top="#a8743a" left="#7a5428" right="#5a3c1c" />
          {spots.slice(0, n).map(([i, j, r], k) => <IsoBox key={k} i={i} j={j} w={0.7} d={0.7} h={0.55 + r * 0.55} top="#e8d3a6" left="#cdb27e" right="#b39663" />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Manual: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = spring({ frame: f - at, fps: FPS4, config: { damping: 10, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 280, height: 360, transform: `rotate(${-8 + (1 - k) * 40}deg) scale(${k})`, background: PAL.paper2, border: `5px solid ${PAL.ink}`, boxShadow: "10px 14px 0 #0005", fontFamily: FONT, textAlign: "center" }}>
      <div style={{ background: PAL.teal, color: "#fff", fontWeight: 900, fontSize: 30, padding: "12px 6px", lineHeight: 1 }}>PET ROCK<br />TRAINING MANUAL</div>
      <div style={{ fontFamily: HAND4, fontSize: 32, color: PAL.ink, marginTop: 16, lineHeight: 1.15 }}>Lesson 1: SIT<br />Lesson 2: STAY<br />Lesson 3: ROLL OVER<br /><span style={{ fontSize: 24 }}>(needs a gentle push)</span></div>
    </div>
  );
};

export const MoneyRain: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <>
      {[...Array(18)].map((_, i) => {
        const k = ((f - at) / 80 + random(`mr${i}`)) % 1;
        return <div key={i} style={{ position: "absolute", left: random(`mx${i}`) * 1000, top: -100 + k * 1500, width: 110, height: 52, background: "#9cc28a", border: `4px solid ${PAL.ink}`, borderRadius: 4, transform: `rotate(${Math.sin(f / 7 + i) * 50}deg) scaleY(${Math.cos(f / 5 + i)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#2f5a26" }}>$</div>;
      })}
    </>
  );
};
