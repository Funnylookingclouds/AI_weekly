/** ERA 3 – 1950s limited-animation "follow along" film: flat colour planes printed a few px off a broken ink line,
 * geometric people that hold still while one part moves, atomic starbursts, classroom-film title cards. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { F, W, H, clamp, lerp, pop, wf, sf, eraStart, rnd, roll, fmt, Easing, Grain } from "./core";

export const MC = { cream: "#f4ead5", teal: "#3bb3a8", salmon: "#ee7a5d", mustard: "#f0bf4c", ink: "#2a2624", pink: "#f2a6a0", sky: "#8fc9d9", olive: "#9db36b", navy: "#3a4f7a" };
const OFF = { x: 7, y: 5 }; // colour printed off the line

/** shape with offset flat fill + broken ink line */
const P: React.FC<{ d: string; fill?: string; line?: boolean; lw?: number }> = ({ d, fill, line = true, lw = 5 }) => (
  <g>
    {fill && <path d={d} fill={fill} transform={`translate(${OFF.x} ${OFF.y})`} />}
    {line && <path d={d} fill="none" stroke={MC.ink} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="160 9 60 7" />}
  </g>
);
const Star: React.FC<{ x: number; y: number; r: number; c?: string; n?: number; rot?: number }> = ({ x, y, r, c = MC.mustard, n = 8, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><P d={"M" + [...Array(n * 2)].map((_, i) => { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.28 : r; return `${Math.cos(a) * rr} ${Math.sin(a) * rr}`; }).join(" L") + " Z"} fill={c} lw={3} /></g>
);
const Boomerang: React.FC<{ x: number; y: number; s?: number; c: string; rot?: number }> = ({ x, y, s = 1, c, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}><path d="M-80 20 Q0 -60 80 20 Q60 -10 0 -20 Q-60 -10 -80 20 Z" fill={c} /></g>
);
/** snap pop: holds, then snaps in on twos */
const snap = (f: number, a: number) => (f < a ? 0 : interpolate(Math.floor((f - a) / 2) * 2, [0, 2, 4, 6], [0.2, 1.15, 0.95, 1], clamp));

/** 1950s finned car, side view. origin = ground mid */
const FinCar: React.FC<{ f: number; bounce?: number; chrome?: number }> = ({ f, bounce = 0, chrome = 0 }) => (
  <g transform={`translate(0 ${bounce})`}>
    <P d="M-460 -70 L-470 -140 Q-460 -175 -380 -180 L-250 -185 Q-170 -290 20 -290 Q150 -290 220 -190 L380 -175 L470 -235 L480 -160 Q485 -95 450 -70 Z" fill={MC.salmon} lw={6} />
    <P d="M-230 -190 Q-160 -270 0 -272 L0 -190 Z" fill={MC.sky} lw={4} />
    <P d="M20 -272 Q140 -270 200 -192 L20 -190 Z" fill={MC.sky} lw={4} />
    <P d="M-470 -118 L480 -118 L478 -100 L-466 -100 Z" fill={MC.cream} lw={3} />
    <P d="M-480 -80 L-440 -80 L-440 -60 L-484 -60 Z" fill={MC.cream} lw={3} />
    <P d="M470 -235 L520 -250 L480 -160 Z" fill={MC.salmon} lw={5} />
    <circle cx={500} cy={-150} r={14} fill={MC.salmon} stroke={MC.ink} strokeWidth={4} />
    {[-290, 290].map((x) => <g key={x}><circle cx={x} cy={-55} r={70} fill={MC.ink} /><circle cx={x} cy={-55} r={34} fill={MC.cream} stroke={MC.ink} strokeWidth={4} /></g>)}
    {chrome > 0 && [[-380, -150], [120, -230], [430, -110], [-100, -110]].map(([x, y], i) => <Star key={i} x={x} y={y} r={26 * chrome * (0.8 + 0.4 * Math.sin(f / 3 + i))} c="#ffffff" n={4} rot={f * 3} />)}
  </g>
);
/** geometric person (UPA): head circle, trapezoid body, stick limbs. origin = seat/feet */
const GPerson: React.FC<{ c: string; hat?: boolean; glasses?: boolean; s?: number; bob?: number; mouth?: "o" | "smile" | "flat"; armUp?: boolean }> = ({ c, hat, glasses, s = 1, bob = 0, mouth = "smile", armUp }) => (
  <g transform={`translate(0 ${bob}) scale(${s})`}>
    <P d="M-50 0 L-36 -150 L36 -150 L50 0 Z" fill={c} lw={5} />
    <path d={armUp ? "M30 -130 L90 -210" : "M30 -130 L80 -60"} stroke={MC.ink} strokeWidth={6} strokeLinecap="round" />
    <circle cx={OFF.x} cy={-200 + OFF.y} r={46} fill={MC.pink} /><circle cx={0} cy={-200} r={46} fill="none" stroke={MC.ink} strokeWidth={5} strokeDasharray="120 8" />
    <circle cx={-14} cy={-206} r={5} fill={MC.ink} /><circle cx={14} cy={-206} r={5} fill={MC.ink} />
    {glasses && <g fill="none" stroke={MC.ink} strokeWidth={4}><circle cx={-14} cy={-206} r={13} /><circle cx={14} cy={-206} r={13} /><path d="M-1 -206 L1 -206" /></g>}
    {mouth === "o" ? <ellipse cx={0} cy={-180} rx={8} ry={11} fill={MC.ink} /> : mouth === "smile" ? <path d="M-14 -184 Q0 -172 14 -184" fill="none" stroke={MC.ink} strokeWidth={4} /> : <path d="M-12 -180 L12 -180" stroke={MC.ink} strokeWidth={4} />}
    {hat && <><rect x={-48} y={-252} width={96} height={12} fill={MC.ink} /><rect x={-30} y={-290} width={60} height={42} fill={MC.ink} /></>}
  </g>
);
const Factory: React.FC<{ x: number; y: number; s?: number; c: string }> = ({ x, y, s = 1, c }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <P d="M-90 0 L-90 -80 L-50 -120 L-50 -80 L-10 -120 L-10 -80 L30 -120 L30 -80 L90 -80 L90 0 Z" fill={c} lw={4} />
    <P d="M50 -80 L50 -170 L74 -170 L74 -80" fill={MC.ink} lw={3} />
  </g>
);

export const FiftiesEra: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = eraStart("fifties");
  const A = {
    by: sf("fifties_01"), cars: wf("fifties_01", "cars"), fins: wf("fifties_01", "fins"), chrome: wf("fifties_01", "chrome"), engines: wf("fifties_01", "enormous"),
    what: wf("fifties_01", "what"), belt: wf("fifties_01", "seatbelt"),
    in: sf("fifties_02"), volvo: wf("fifties_02", "volvo"), nils: wf("fifties_02", "nils"), three: wf("fifties_02", "three"), and: wf("fifties_02", "and"),
    every: wf("fifties_02", "every"), free: wf("fifties_02", "free"), est: wf("fifties_02", "estimates"), million: wf("fifties_02", "million"),
    nader: sf("fifties_nader"), y65: wf("fifties_nader", "1965"), ralph: wf("fifties_nader", "ralph"), book: wf("fifties_nader", "book"), best: wf("fifties_nader", "bestseller"), within: wf("fifties_nader", "within"), law: wf("fifties_nader", "law", 1),
  };
  const sc = f < A.what ? 0 : f < A.in ? 1 : f < A.and ? 2 : f < A.est ? 3 : f < A.nader ? 4 : 5;
  // limited-animation camera: holds, snaps between framings
  const bg = [MC.teal, MC.mustard, MC.sky, MC.cream, MC.navy, MC.pink][sc];
  const swipe = (a: number) => lerp(f, a - 2, a + 6, 0, 1, Easing.out(Easing.cubic)); // colour-plane wipe at scene starts
  const starts = [t0, A.what, A.in, A.and, A.est, A.nader];
  const wipe = swipe(starts[sc]);
  return (
    <AbsoluteFill style={{ background: MC.cream, overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {/* colour-plane room */}
        <rect width={W} height={H} fill={MC.cream} />
        <rect x={0} y={0} width={W * wipe} height={H * 0.72} fill={bg} />
        <rect x={W * 0.62} y={0} width={W * 0.38 * wipe} height={H * 0.72} fill={sc === 4 ? MC.ink : MC.salmon} opacity={0.9} />
        <rect x={0} y={H * 0.72} width={W} height={H * 0.28} fill={sc === 4 ? "#2f3d5e" : MC.cream} />
        <path d={`M0 ${H * 0.72} L${W} ${H * 0.72}`} stroke={MC.ink} strokeWidth={5} strokeDasharray="200 12" />
        {[...Array(18)].map((_, i) => <circle key={i} cx={80 + (i % 9) * 60} cy={90 + Math.floor(i / 9) * 60} r={9} fill={MC.cream} opacity={0.5} />)}
        <Boomerang x={1560} y={160} s={1.4} c={MC.cream} rot={-12} />
        <Boomerang x={1700} y={300} s={0.9} c={MC.mustard} rot={20} />

        {/* --- S0: the 1950s car */}
        {sc === 0 && (
          <g>
            <Star x={330} y={250} r={150 * snap(f, A.by)} c={MC.mustard} rot={Math.floor(f / 6) * 6} />
            <g transform={`translate(${lerp(f, A.cars - 10, A.cars + 4, 2400, 960, Easing.out(Easing.back(1.4)))} 770)`}><FinCar f={f} bounce={f > A.cars + 4 ? Math.abs(Math.sin(Math.floor(f / 4))) * -4 : 0} chrome={f >= A.chrome ? 1 : 0} /></g>
            {f >= A.fins && <g transform={`translate(1500 360) scale(${snap(f, A.fins)})`}><rect x={-120} y={-44} width={240} height={88} rx={44} fill={MC.cream} stroke={MC.ink} strokeWidth={5} /><text x={0} y={16} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={44} fill={MC.ink}>tail fins</text><path d="M0 44 L-20 150" stroke={MC.ink} strokeWidth={5} markerEnd="" /></g>}
            {f >= A.chrome && <g transform={`translate(560 360) scale(${snap(f, A.chrome)})`}><rect x={-110} y={-44} width={220} height={88} rx={44} fill={MC.cream} stroke={MC.ink} strokeWidth={5} /><text x={0} y={16} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={44} fill={MC.ink}>chrome</text></g>}
            {f >= A.engines && <g transform={`translate(960 220) scale(${snap(f, A.engines)}) rotate(-4)`}>
              <P d="M-210 -70 L210 -70 L230 70 L-230 70 Z" fill={MC.mustard} lw={6} />
              <text x={0} y={26} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={76} fill={MC.ink}>BIG V8!</text>
            </g>}
          </g>
        )}
        {/* --- S1: no seatbelts – family bouncing on a bench seat */}
        {sc === 1 && (
          <g>
            <P d="M300 780 L300 520 Q300 470 360 470 L1560 470 Q1620 470 1620 520 L1620 780 Z" fill={MC.salmon} lw={6} />
            <P d="M240 780 L1680 780 L1660 860 L260 860 Z" fill={MC.cream} lw={5} />
            <circle cx={480} cy={420} r={150} fill="none" stroke={MC.ink} strokeWidth={22} />
            <path d="M480 270 L480 570 M330 420 L630 420" stroke={MC.ink} strokeWidth={12} />
            {[[620, MC.navy, true, false], [960, MC.teal, false, false], [1280, MC.olive, false, true]].map(([x, c, hat, gl], i) => (
              <g key={i} transform={`translate(${x} 780)`}><GPerson c={c as string} hat={hat as boolean} glasses={gl as boolean} s={1.25} bob={-Math.abs(Math.sin(Math.floor(f / 3) * 0.9 + i)) * 40} mouth="o" armUp={i === 2} /></g>
            ))}
            {f >= A.belt && <g transform={`translate(1460 260) scale(${snap(f, A.belt)}) rotate(6)`}>
              <circle r={130} fill={MC.cream} stroke={MC.ink} strokeWidth={8} />
              <text x={0} y={-10} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={50} fill={MC.ink}>SEATBELT?</text>
              <path d="M-80 -80 L80 80 M80 -80 L-80 80" stroke="#d6342c" strokeWidth={22} strokeLinecap="round" opacity={0.9} />
            </g>}
          </g>
        )}
        {/* --- S2: 1959, Nils Bohlin and the three-point belt */}
        {sc === 2 && (
          <g>
            <g transform="translate(330 790)"><GPerson c={MC.navy} glasses s={1.6} mouth="smile" armUp={f > A.three} /></g>
            {f >= A.nils && <text x={330} y={330} textAnchor="middle" fontFamily={F.paci} fontSize={56} fill={MC.ink}>Nils Bohlin</text>}
            {/* blueprint */}
            <g transform={`translate(1080 470) scale(${snap(f, A.volvo - 4)})`}>
              <rect x={-420} y={-330} width={840} height={600} fill={MC.navy} stroke={MC.ink} strokeWidth={8} />
              {[...Array(11)].map((_, i) => <line key={i} x1={-420 + i * 84} y1={-330} x2={-420 + i * 84} y2={270} stroke={MC.cream} strokeOpacity={0.15} strokeWidth={2} />)}
              {[...Array(8)].map((_, i) => <line key={i} x1={-420} y1={-330 + i * 84} x2={420} y2={-330 + i * 84} stroke={MC.cream} strokeOpacity={0.15} strokeWidth={2} />)}
              {/* seated figure outline */}
              <g fill="none" stroke={MC.cream} strokeWidth={6} strokeLinecap="round">
                <circle cx={-40} cy={-200} r={50} />
                <path d="M-90 -140 L-110 90 L120 90 L140 230 M-60 -140 Q40 -150 60 -40" />
                <path d="M-160 -170 L-160 120 L180 120" strokeDasharray="14 10" />
              </g>
              {/* the belt draws on: shoulder → hip (diagonal), hip → hip (lap) */}
              {(() => {
                const p = lerp(f, A.three - 6, A.three + 18, 0, 1);
                const d1 = "M-120 -150 L80 80", d2 = "M-110 80 L80 80";
                return <g stroke={MC.mustard} strokeWidth={22} strokeLinecap="round" fill="none">
                  <path d={d1} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, p * 1.6)} />
                  <path d={d2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, p * 1.6 - 0.6)} />
                </g>;
              })()}
              {[[-120, -150], [-110, 80], [80, 80]].map(([x, y], i) => f >= A.three + i * 4 ? <g key={i} transform={`translate(${x} ${y}) scale(${snap(f, A.three + i * 4)})`}><circle r={34} fill={MC.salmon} stroke={MC.cream} strokeWidth={5} /><text y={14} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={40} fill={MC.cream}>{i + 1}</text></g> : null)}
              <text x={0} y={-270} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={40} fill={MC.cream} letterSpacing={4}>THREE-POINT BELT · 1959</text>
            </g>
          </g>
        )}
        {/* --- S3: free for every carmaker */}
        {sc === 3 && (
          <g>
            <g transform="translate(960 470)"><rect x={-170} y={-120} width={340} height={240} fill={MC.navy} stroke={MC.ink} strokeWidth={6} /><path d="M-80 -60 L60 50 M-70 50 L60 50" stroke={MC.mustard} strokeWidth={14} strokeLinecap="round" /></g>
            {[...Array(6)].map((_, i) => {
              const ang = (i / 6) * Math.PI * 2 - Math.PI / 2, k = lerp(f, A.every + i * 3, A.every + i * 3 + 14, 0, 1, Easing.out(Easing.cubic));
              const fx = 960 + Math.cos(ang) * 620, fy = 470 + Math.sin(ang) * 300;
              return <g key={i}>
                <Factory x={fx} y={fy + 70} s={1.2} c={[MC.salmon, MC.teal, MC.mustard, MC.olive, MC.pink, MC.sky][i]} />
                {k > 0 && k < 1 && <rect x={960 + (fx - 960) * k - 50} y={470 + (fy - 470) * k - 36} width={100} height={72} fill={MC.navy} stroke={MC.cream} strokeWidth={4} />}
              </g>;
            })}
            {f >= A.free && <g transform={`translate(960 480) rotate(-6) scale(${snap(f, A.free) * 1.3})`}>
              <P d="M-220 -70 L170 -70 L240 0 L170 70 L-220 70 Z" fill={MC.mustard} lw={7} />
              <circle cx={-170} cy={0} r={16} fill={MC.cream} stroke={MC.ink} strokeWidth={5} />
              <text x={20} y={30} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={88} fill={MC.ink}>FREE</text>
            </g>}
          </g>
        )}
        {/* --- S4: a million lives */}
        {sc === 4 && (
          <g>
            {[...Array(120)].map((_, i) => {
              const col = i % 20, row = Math.floor(i / 20), a = A.est + 6 + (col + row * 3) * 0.5;
              if (f < a) return null;
              const x = 120 + col * 88, y = 470 + row * 88, c = [MC.salmon, MC.teal, MC.mustard, MC.pink, MC.sky][i % 5];
              return <g key={i} transform={`translate(${x} ${y}) scale(${snap(f, a) * 0.38})`}><circle cx={0} cy={-150} r={40} fill={c} /><path d="M-40 0 L-30 -100 L30 -100 L40 0 Z" fill={c} /></g>;
            })}
            <text x={960} y={250} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={190} fill={MC.cream} stroke={MC.ink} strokeWidth={6} paintOrder="stroke">{fmt(roll(f, A.est, A.million + 6, 0, 1000000))}+</text>
            <text x={960} y={340} textAnchor="middle" fontFamily={F.fred} fontWeight={500} fontSize={44} fill={MC.mustard} letterSpacing={6}>LIVES SAVED · VOLVO'S ESTIMATE</text>
          </g>
        )}
        {sc === 5 && (
          <g>
            {f < A.book - 4 && <g transform={`translate(560 560) scale(${snap(f, A.nader)})`}><text x={0} y={0} textAnchor="middle" fontFamily={F.paci} fontSize={200} fill={MC.ink}>1965</text><text x={0} y={110} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={56} fill={MC.navy}>{f >= A.ralph ? "RALPH NADER" : "A YOUNG LAWYER"}</text></g>}
            {/* the book */}
            <g transform={`translate(560 600) rotate(-6) scale(${snap(f, A.book - 4)})`}>
              <rect x={-230} y={-320} width={460} height={620} fill={MC.navy} stroke={MC.ink} strokeWidth={7} />
              <rect x={-230} y={-320} width={50} height={620} fill={MC.ink} opacity={0.35} />
              <text x={20} y={-170} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={66} fill={MC.cream}>UNSAFE</text>
              <text x={20} y={-100} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={50} fill={MC.mustard}>AT ANY</text>
              <text x={20} y={-30} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={66} fill={MC.cream}>SPEED</text>
              <g transform="translate(20 140) scale(0.5)"><FinCar f={0} bounce={0} chrome={0} /></g>
              <text x={20} y={260} textAnchor="middle" fontFamily={F.fred} fontWeight={500} fontSize={30} fill={MC.cream}>Ralph Nader · 1965</text>
            </g>
            {f >= A.best && <g transform={`translate(860 300) scale(${snap(f, A.best)})`}><Star x={0} y={0} r={120} c={MC.mustard} n={12} /><text x={0} y={14} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={34} fill={MC.ink}>BEST-</text><text x={0} y={50} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={34} fill={MC.ink}>SELLER!</text></g>}
            {/* the Capitol + the law */}
            {f >= A.within - 4 && <g transform={`translate(1420 820) scale(${snap(f, A.within - 4)})`}>
              <P d="M-300 0 L-300 -160 L300 -160 L300 0 Z" fill={MC.cream} />
              {[...Array(7)].map((_, i) => <P key={i} d={`M${-260 + i * 86} 0 L${-260 + i * 86} -150 L${-236 + i * 86} -150 L${-236 + i * 86} 0 Z`} fill={MC.cream} lw={4} />)}
              <P d="M-180 -160 Q0 -420 180 -160 Z" fill={MC.cream} />
              <P d="M-12 -330 L-12 -400 L12 -400 L12 -330 Z" fill={MC.cream} lw={4} />
            </g>}
            {f >= A.law && <g transform={`translate(1420 360) rotate(5) scale(${snap(f, A.law)})`}>
              <rect x={-250} y={-90} width={500} height={150} rx={20} fill={MC.teal} stroke={MC.ink} strokeWidth={6} />
              <text x={0} y={-22} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={50} fill={MC.cream}>1966</text>
              <text x={0} y={34} textAnchor="middle" fontFamily={F.fred} fontWeight={700} fontSize={40} fill={MC.cream}>CAR-SAFETY LAW</text>
            </g>}
          </g>
        )}
      </svg>
      {/* classroom-film title cards (full screen, held) */}
      {f >= t0 && f < A.cars - 10 && (
        <AbsoluteFill style={{ background: MC.teal, alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: F.fred, fontWeight: 700, fontSize: 46, letterSpacing: 10, color: MC.cream }}>LESSON 3</div>
          <div style={{ fontFamily: F.paci, fontSize: 170, color: MC.cream, textShadow: `8px 6px 0 ${MC.salmon}`, lineHeight: 1.2 }}>The 1950s</div>
        </AbsoluteFill>
      )}
      {f >= A.in && f < A.volvo - 4 && (
        <AbsoluteFill style={{ background: MC.mustard, alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: F.paci, fontSize: 180, color: MC.ink, textShadow: `8px 6px 0 ${MC.cream}` }}>1959</div>
          <div style={{ fontFamily: F.fred, fontWeight: 700, fontSize: 52, letterSpacing: 12, color: MC.ink }}>SWEDEN</div>
        </AbsoluteFill>
      )}
      <Grain id="mcgrain" o={0.22} seedEvery={2} tint={[0.35, 0.28, 0.2]} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 80% at 50% 45%, transparent 60%, rgba(60,40,20,0.25) 100%)" }} />
    </AbsoluteFill>
  );
};
