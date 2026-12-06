/** ERA 4b – the 1970s: psychedelic flower power. Rotating sunburst + melting rainbow rings, stacked-shadow groovy type,
 * a rainbow-painted camper van, lava lamps, warm faded-photo grade. Story: the 1973 oil crisis (mishap #5). */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, W, H, lerp, wf, sf, rnd, roll, pop, Easing, Grain, Vignette } from "./core";

export const P70 = { brown: "#5a3216", rust: "#b5481c", orange: "#e8731c", mustard: "#f2b632", avocado: "#8a9a2b", pink: "#e2447a", cream: "#fbe9c8", teal: "#1f8a87", ink: "#2a160a" };
const RB = [P70.pink, P70.orange, P70.mustard, P70.avocado, P70.teal];

/** groovy text: wavy letters, stacked offset shadows */
export const Groovy: React.FC<{ text: string; x: number; y: number; size: number; k?: number; f: number; c?: string; center?: boolean; rot?: number }> = ({ text, x, y, size, k = 1, f, c = P70.cream, center, rot = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(${center ? "-50%" : "0"}, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: "50% 50%", whiteSpace: "nowrap", display: "flex", opacity: k > 0.01 ? 1 : 0 }}>
    {text.split("").map((ch, i) => (
      <span key={i} style={{ fontFamily: F.groovy, fontSize: size, color: c, display: "inline-block", transform: `translateY(${Math.sin(f / 6 + i * 0.8) * size * 0.05}px) rotate(${Math.sin(f / 9 + i) * 3}deg)`,
        textShadow: `${size * 0.03}px ${size * 0.03}px 0 ${P70.orange}, ${size * 0.06}px ${size * 0.06}px 0 ${P70.pink}, ${size * 0.09}px ${size * 0.09}px 0 ${P70.brown}` }}>{ch === " " ? " " : ch}</span>
    ))}
  </div>
);

const Swirl: React.FC<{ f: number; pal: string[]; speed?: number; cx?: number; cy?: number }> = ({ f, pal, speed = 0.25, cx = 960, cy = 540 }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    <g transform={`translate(${cx} ${cy}) rotate(${f * speed})`}>
      {[...Array(24)].map((_, i) => { const a = (i / 24) * Math.PI * 2, b = ((i + 1) / 24) * Math.PI * 2; return <path key={i} d={`M0 0 L${Math.cos(a) * 2400} ${Math.sin(a) * 2400} L${Math.cos(b) * 2400} ${Math.sin(b) * 2400} Z`} fill={pal[i % pal.length]} />; })}
    </g>
    {[...Array(9)].map((_, r) => {
      const R = ((r * 140 + f * 3) % 1260) + 40;
      const d = [...Array(73)].map((__, j) => { const a = (j / 72) * Math.PI * 2; const rr = R + Math.sin(a * 6 + f / 8 + r) * (10 + R * 0.04); return `${j ? "L" : "M"}${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr}`; }).join(" ") + "Z";
      return <path key={r} d={d} fill="none" stroke={pal[(r + 2) % pal.length]} strokeWidth={26} opacity={0.55} />;
    })}
  </svg>
);

const Flower: React.FC<{ x: number; y: number; s: number; c: string; f: number }> = ({ x, y, s, c, f }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 1.5}) scale(${s})`}>
    {[...Array(6)].map((_, i) => <ellipse key={i} cx={0} cy={-46} rx={26} ry={44} fill={c} stroke={P70.ink} strokeWidth={5} transform={`rotate(${i * 60})`} />)}
    <circle r={28} fill={P70.mustard} stroke={P70.ink} strokeWidth={5} />
  </g>
);
const Peace: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={P70.cream} strokeWidth={22} strokeLinecap="round">
    <circle r={120} /><line x1={0} y1={-120} x2={0} y2={120} /><line x1={0} y1={0} x2={-85} y2={85} /><line x1={0} y1={0} x2={85} y2={85} />
  </g>
);

/** rainbow camper van, side view. origin = ground mid */
const Van: React.FC<{ f: number; bob?: number }> = ({ f, bob = 0 }) => (
  <g transform={`translate(0 ${Math.sin(f / 3) * 3 * bob})`}>
    <ellipse cx={0} cy={6} rx={360} ry={22} fill="#000" opacity={0.25} />
    <path d="M-340 -60 L-340 -300 Q-340 -340 -300 -340 L250 -340 Q330 -340 345 -260 L360 -60 Z" fill={P70.cream} stroke={P70.ink} strokeWidth={8} strokeLinejoin="round" />
    <clipPath id="vanLow"><path d="M-340 -60 L-340 -200 L352 -200 L360 -60 Z" /></clipPath>
    <g clipPath="url(#vanLow)">{RB.map((c, i) => <rect key={i} x={-360} y={-200 + i * 28} width={740} height={28} fill={c} />)}</g>
    <path d="M-340 -200 L352 -200" stroke={P70.ink} strokeWidth={6} />
    {/* V front */}
    <path d="M260 -200 L345 -120 L352 -200" fill={P70.cream} stroke={P70.ink} strokeWidth={6} />
    {/* windows */}
    {[-300, -170, -40, 90].map((x) => <rect key={x} x={x} y={-310} width={110} height={80} rx={18} fill="#9fd3d0" stroke={P70.ink} strokeWidth={6} />)}
    <path d="M220 -310 L300 -310 Q330 -305 335 -240 L220 -240 Z" fill="#9fd3d0" stroke={P70.ink} strokeWidth={6} />
    {/* decals */}
    <Flower x={-180} y={-125} s={0.55} c={P70.cream} f={0} /><Flower x={60} y={-140} s={0.42} c={P70.pink} f={0} />
    <g transform="translate(-60 -270) scale(0.18)"><Peace x={0} y={0} s={1} /></g>
    {/* wheels */}
    {[-210, 230].map((x) => <g key={x} transform={`translate(${x} -50)`}><circle r={58} fill={P70.ink} /><circle r={28} fill={P70.cream} /><g transform={`rotate(${-f * 14})`}><rect x={-4} y={-28} width={8} height={56} fill={P70.ink} /></g></g>)}
  </g>
);

const Barrel: React.FC<{ drip: number }> = ({ drip }) => (
  <g>
    <ellipse cx={0} cy={0} rx={150} ry={40} fill="#000" opacity={0.25} />
    <path d="M-140 -20 L-140 -360 Q0 -400 140 -360 L140 -20 Q0 20 -140 -20 Z" fill={P70.rust} stroke={P70.ink} strokeWidth={8} />
    <ellipse cx={0} cy={-360} rx={140} ry={36} fill={P70.brown} stroke={P70.ink} strokeWidth={8} />
    {[-110, -250].map((y) => <path key={y} d={`M-140 ${y} Q0 ${y + 38} 140 ${y}`} fill="none" stroke={P70.ink} strokeWidth={8} />)}
    <text x={0} y={-160} textAnchor="middle" fontFamily={F.groovy} fontSize={64} fill={P70.cream}>OIL</text>
    <path d={`M60 -372 Q66 ${-372 + drip * 220} 60 ${-352 + drip * 240}`} stroke="#1a0d05" strokeWidth={18} strokeLinecap="round" fill="none" />
  </g>
);

const LittleCar: React.FC<{ c: string; f: number; long?: number }> = ({ c, f, long = 1 }) => (
  <g>
    <path d={`M${-120 * long} -30 L${-120 * long} -80 L${-60 * long} -86 L${-30 * long} -130 L${50 * long} -130 L${80 * long} -86 L${125 * long} -80 L${125 * long} -30 Z`} fill={c} stroke={P70.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M${-22 * long} -122 L${44 * long} -122 L${66 * long} -88 L${-48 * long} -88 Z`} fill="#9fd3d0" stroke={P70.ink} strokeWidth={4} />
    {[-75 * long, 80 * long].map((x) => <circle key={x} cx={x} cy={-28} r={26} fill={P70.ink} stroke={P70.cream} strokeWidth={6} />)}
  </g>
);

export const SeventiesEra: React.FC = () => {
  const f = useCurrentFrame();
  const S = "seventies_01";
  const A = {
    t0: sf(S), flower: wf(S, "flower"), peace: wf(S, "peace"), vans: wf(S, "vans"), rainbows: wf(S, "rainbows"), y73: wf(S, "1973"), oil: wf(S, "oil"), well: wf(S, "well"),
    prices: wf(S, "prices"), quad: wf(S, "quadrupled"), drivers: wf(S, "drivers"), hours: wf(S, "hours"), fuel: wf(S, "fuel"), mishap: wf(S, "mishap"),
    sudden: wf(S, "suddenly"), thirsty: wf(S, "thirsty"), silly: wf(S, "silly"), small: wf(S, "small"), eff: wf(S, "efficient"), roads: wf(S, "roads"),
  };
  const sc = f < A.y73 ? 0 : f < A.drivers ? 1 : f < A.sudden ? 2 : 3;
  const pal0 = [P70.orange, P70.mustard, P70.pink, P70.avocado, P70.rust, P70.teal];
  const palB = [P70.rust, P70.orange, P70.brown, P70.mustard];
  return (
    <AbsoluteFill style={{ background: P70.cream, overflow: "hidden" }}>
      {sc === 0 && (
        <>
          <Swirl f={f} pal={pal0} speed={0.35} cy={480} />
          <Groovy text="the 70s" x={960} y={90} size={190} f={f} k={pop(f, A.t0 + 4, 9, 160)} center />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            {[[220, 300, P70.pink], [1700, 330, P70.cream], [380, 640, P70.cream], [1560, 640, P70.teal], [140, 900, P70.mustard], [1800, 900, P70.pink]].map(([x, y, c], i) =>
              <Flower key={i} x={x as number} y={y as number} s={pop(f, A.flower + i * 3, 9, 200) * 1.1} c={c as string} f={f} />)}
            {f >= A.peace && <Peace x={960} y={470} s={pop(f, A.peace, 8, 200) * 1.15} />}
            {f >= A.vans - 6 && (() => {
              const vx = lerp(f, A.vans - 6, A.vans + 12, 2400, 1080, Easing.out(Easing.back(1.2)));
              return <g>
                {f >= A.rainbows - 4 && RB.map((c, i) => { const len = lerp(f, A.rainbows - 4, A.rainbows + 14, 0, 1200); return <path key={i} d={`M${vx - 340} ${930 - i * 30} Q${vx - 340 - len / 2} ${720 - i * 30 - len * 0.2} ${vx - 340 - len} ${930 - i * 30}`} fill="none" stroke={c} strokeWidth={30} strokeLinecap="round" />; })}
                <g transform={`translate(${vx} 990)`}><Van f={f} bob={1} /></g>
              </g>;
            })()}
          </svg>
        </>
      )}
      {sc === 1 && (
        <>
          <Swirl f={f} pal={palB} speed={0.12} cx={1400} cy={700} />
          <Groovy text="1973" x={130} y={70} size={210} f={f} k={pop(f, A.y73, 9, 170)} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <g transform={`translate(560 ${930 + Math.sin(f / 5) * 4})`}><Barrel drip={lerp(f, A.oil, A.well, 0, 1)} /></g>
            {/* "ran out": empty gauge */}
            {f >= A.oil + 6 && <g transform={`translate(1380 420) scale(${pop(f, A.oil + 6, 10, 170)})`}>
              <path d="M-170 0 A170 170 0 0 1 170 0" fill={P70.cream} stroke={P70.ink} strokeWidth={10} />
              <text x={-140} y={-16} fontFamily={F.groovy} fontSize={44} fill={P70.rust}>E</text><text x={110} y={-16} fontFamily={F.groovy} fontSize={44} fill={P70.avocado}>F</text>
              <line x1={0} y1={0} x2={0} y2={-150} stroke={P70.rust} strokeWidth={12} strokeLinecap="round" transform={`rotate(${lerp(f, A.oil + 6, A.well, 60, -80, Easing.out(Easing.back(2)))})`} />
              <circle r={18} fill={P70.ink} />
            </g>}
          </svg>
          {f >= A.prices && <div style={{ position: "absolute", left: 1030, top: 560, padding: "14px 44px 24px", background: P70.cream, border: `8px solid ${P70.ink}`, borderRadius: 40, boxShadow: `14px 14px 0 ${P70.brown}`, transform: `rotate(-4deg) scale(${pop(f, A.prices, 9, 180)})` }}>
            <div style={{ fontFamily: F.groovy, fontSize: 40, color: P70.brown }}>price of a barrel</div>
            <div style={{ fontFamily: F.groovy, fontSize: 170, lineHeight: 1, color: P70.rust }}>${roll(f, A.quad, A.quad + 22, 3, 12)}</div>
          </div>}
          {f >= A.quad + 14 && <Groovy text="×4!" x={1560} y={760} size={150} f={f} k={pop(f, A.quad + 14, 8, 200)} rot={10} c={P70.mustard} />}
        </>
      )}
      {sc === 2 && (
        <>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P70.orange} 0%, ${P70.mustard} 55%, ${P70.cream} 56%)` }} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <circle cx={1500} cy={300} r={150} fill={P70.cream} opacity={0.6} />
            {/* the queue */}
            {[...Array(9)].map((_, i) => <g key={i} transform={`translate(${1500 - i * 270 + lerp(f, A.drivers, A.sudden, 0, 90)} ${900 + (i % 2) * 6})`}><LittleCar c={[P70.avocado, P70.rust, P70.teal, P70.pink, P70.mustard, P70.brown][i % 6]} f={f} long={1 + (i % 3) * 0.15} /></g>)}
            {/* pump + sign */}
            <g transform="translate(1760 900)">
              <rect x={-60} y={-300} width={120} height={300} rx={18} fill={P70.rust} stroke={P70.ink} strokeWidth={8} />
              <rect x={-40} y={-270} width={80} height={70} fill={P70.cream} stroke={P70.ink} strokeWidth={5} />
              <path d="M60 -200 Q110 -190 100 -100" stroke={P70.ink} strokeWidth={10} fill="none" />
            </g>
            {/* spinning clock */}
            {f >= A.hours - 4 && <g transform={`translate(280 300) scale(${pop(f, A.hours - 4, 9, 180)})`}>
              <circle r={130} fill={P70.cream} stroke={P70.ink} strokeWidth={10} />
              {[...Array(12)].map((_, i) => <line key={i} x1={0} y1={-110} x2={0} y2={-94} stroke={P70.ink} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
              <line x1={0} y1={0} x2={0} y2={-90} stroke={P70.ink} strokeWidth={10} strokeLinecap="round" transform={`rotate(${(f - A.hours) * 24})`} />
              <line x1={0} y1={0} x2={0} y2={-60} stroke={P70.rust} strokeWidth={12} strokeLinecap="round" transform={`rotate(${(f - A.hours) * 2})`} />
            </g>}
          </svg>
          <div style={{ position: "absolute", left: 1180, top: 120, padding: "20px 40px 30px", background: P70.cream, border: `8px solid ${P70.ink}`, borderRadius: 30, transform: `rotate(3deg) scale(${pop(f, A.drivers + 4, 9, 170)})`, textAlign: "center" }}>
            <div style={{ fontFamily: F.groovy, fontSize: 84, color: P70.rust, lineHeight: 1 }}>sorry</div>
            <div style={{ fontFamily: F.groovy, fontSize: 60, color: P70.brown }}>no gas today</div>
          </div>
        </>
      )}
      {sc === 3 && (
        <>
          <Swirl f={f} pal={[P70.mustard, P70.cream, P70.mustard, "#f6d58a"]} speed={0.2} cy={560} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            {/* lava lamps */}
            {[90, 1830].map((x, j) => <g key={x} transform={`translate(${x} 0)`}>
              <path d="M-50 260 L-80 760 L80 760 L50 260 Z" fill={j ? P70.pink : P70.teal} opacity={0.35} stroke={P70.ink} strokeWidth={6} />
              {[0, 1, 2].map((i) => <ellipse key={i} cx={Math.sin(f / 20 + i * 2) * 20} cy={300 + ((f * (0.8 + i * 0.3) + i * 160) % 440)} rx={30 - i * 4} ry={36} fill={j ? P70.mustard : P70.orange} />)}
              <path d="M-90 760 L90 760 L70 860 L-70 860 Z" fill={P70.brown} /><path d="M-40 180 L40 180 L50 260 L-50 260 Z" fill={P70.brown} />
            </g>)}
            {/* the boat: big and thirsty */}
            {(() => {
              const silly = f >= A.silly ? Math.sin((f - A.silly) / 2.5) * Math.max(0, 1 - (f - A.silly) / 30) : 0;
              const shrink = lerp(f, A.small - 4, A.small + 10, 1, 0.75);
              return <g transform={`translate(${lerp(f, A.small - 4, A.small + 10, 820, 560)} 900) rotate(${silly * 6}) scale(${shrink * (1 + silly * 0.08)} ${shrink * (1 - silly * 0.08)})`}>
                <LittleCar c={P70.brown} f={f} long={3.2} />
                <rect x={-180} y={-140} width={260} height={18} fill={P70.ink} opacity={0.6} />
                {/* fuel gauge on the car */}
                <g transform="translate(0 -230)"><path d="M-70 0 A70 70 0 0 1 70 0" fill={P70.cream} stroke={P70.ink} strokeWidth={6} />
                  <line x1={0} y1={0} x2={0} y2={-60} stroke={P70.rust} strokeWidth={8} strokeLinecap="round" transform={`rotate(${lerp(f, A.sudden, A.thirsty + 20, 70, -78)})`} /></g>
              </g>;
            })()}
            {f >= A.small && <g transform={`translate(1400 900) scale(${pop(f, A.small, 8, 220) * 1.25})`}><LittleCar c={P70.avocado} f={f} long={0.85} /></g>}
            {f >= A.roads && [...Array(6)].map((_, i) => <g key={i} transform={`translate(${-300 + ((f - A.roads) * 14 + i * 380) % 2500} 1050) scale(0.6)`}><LittleCar c={RB[i % 5]} f={f} long={0.85} /></g>)}
          </svg>
          <Groovy text="big & thirsty" x={180} y={110} size={92} f={f} k={pop(f, A.thirsty - 4, 9, 170)} />
          {f >= A.silly && <div style={{ position: "absolute", left: 160, top: 170, width: lerp(f, A.silly, A.silly + 6, 0, 720), height: 16, background: P70.rust, transform: "rotate(-4deg)", borderRadius: 8 }} />}
          {f >= A.small && <Groovy text="small & thrifty" x={960} y={300} size={84} f={f} k={pop(f, A.eff - 4, 9, 170)} c={P70.cream} />}
        </>
      )}
      {/* faded-photo grade */}
      <AbsoluteFill style={{ background: "#f6c27a", mixBlendMode: "multiply", opacity: 0.18, pointerEvents: "none" }} />
      <Grain id="g70" o={0.35} tint={[0.35, 0.22, 0.1]} />
      <Vignette a={0.45} c="60,25,5" />
    </AbsoluteFill>
  );
};
