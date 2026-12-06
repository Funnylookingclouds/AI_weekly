/** ERA 2 – silent film (1896–1914): engraved line + silver wash in a 4:3 print between velvet curtains, flicker, weave,
 * scratches, iris shots, ornate intertitles, undercranked motion on threes. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { F, W, H, clamp, lerp, wf, sf, eraStart, rnd, shake, Easing, Grain } from "./core";

export const SIL = { light: "#ece4cf", paper: "#d9d0ba", mid: "#8d8372", dark: "#26211b", ink: "#14110e" };
const PW = 1440, PX = (W - PW) / 2; // picture area
const LW = 5; // engraved line width

export const SilentDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="9" stroke={SIL.ink} strokeWidth="2.2" /></pattern>
      <pattern id="hatchX" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="10" stroke={SIL.ink} strokeWidth="2" /><line x1="0" y1="5" x2="10" y2="5" stroke={SIL.ink} strokeWidth="1.4" /></pattern>
      <filter id="engr" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="8" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" /></filter>
    </defs>
  </svg>
);

const st = { stroke: SIL.ink, strokeWidth: LW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** step motion on threes (undercranked look) */
const s3 = (f: number) => Math.floor(f / 3) * 3;

const Wheel: React.FC<{ cx: number; cy: number; r: number; rot: number; spokes?: number }> = ({ cx, cy, r, rot, spokes = 10 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="none" {...st} strokeWidth={LW + 3} />
    <circle cx={cx} cy={cy} r={r - 8} fill="none" {...st} strokeWidth={2} />
    {[...Array(spokes)].map((_, i) => { const a = rot + (i / spokes) * Math.PI * 2; return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * (r - 6)} y2={cy + Math.sin(a) * (r - 6)} {...st} strokeWidth={2.5} />; })}
    <circle cx={cx} cy={cy} r={r * 0.14} fill={SIL.ink} />
  </g>
);
/** 1896 horseless carriage with driver (cap + goggles). origin = ground mid */
const Carriage: React.FC<{ rot: number; bob?: number }> = ({ rot, bob = 0 }) => (
  <g transform={`translate(0 ${bob})`}>
    <Wheel cx={-150} cy={-95} r={95} rot={rot} /><Wheel cx={190} cy={-70} r={70} rot={rot * 1.3} />
    <path d="M-250 -150 L230 -150 L250 -120 L-240 -110 Z" fill={SIL.paper} {...st} />
    <path d="M-240 -150 L-230 -250 L-60 -250 L-50 -150 Z" fill="url(#hatch)" {...st} />
    <path d="M-60 -150 L-40 -215 L160 -215 L200 -150 Z" fill={SIL.light} {...st} />
    <path d="M150 -215 L200 -300 L230 -296" fill="none" {...st} />
    {/* driver */}
    <path d="M-170 -250 Q-175 -330 -140 -360 L-80 -360 Q-50 -330 -60 -250 Z" fill={SIL.mid} {...st} />
    <circle cx={-110} cy={-395} r={34} fill={SIL.light} {...st} />
    <path d="M-150 -410 Q-110 -445 -70 -410 L-60 -404 Z" fill={SIL.ink} />
    <circle cx={-96} cy={-396} r={10} fill={SIL.light} {...st} strokeWidth={3} /><circle cx={-74} cy={-396} r={10} fill={SIL.light} {...st} strokeWidth={3} />
    <path d="M-110 -365 Q-108 -352 -96 -356" fill="none" {...st} strokeWidth={3} />
    <path d="M-80 -330 L60 -300 L180 -296" fill="none" {...st} strokeWidth={LW + 2} />
  </g>
);
const TimberHouse: React.FC<{ x: number; w: number; h: number; seed: number }> = ({ x, w, h, seed }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={0} y={-h} width={w} height={h} fill={SIL.light} {...st} />
    <path d={`M-20 ${-h} L${w / 2} ${-h - w * 0.45} L${w + 20} ${-h} Z`} fill="url(#hatchX)" {...st} />
    {[0.33, 0.66].map((k) => <line key={k} x1={w * k} y1={-h} x2={w * k} y2={0} {...st} strokeWidth={6} />)}
    <line x1={0} y1={-h * 0.55} x2={w} y2={-h * 0.55} {...st} strokeWidth={6} />
    <line x1={0} y1={-h} x2={w * 0.33} y2={-h * 0.55} {...st} strokeWidth={4} /><line x1={w} y1={-h} x2={w * 0.66} y2={-h * 0.55} {...st} strokeWidth={4} />
    <rect x={w * 0.4} y={-h * 0.4} width={w * 0.2} height={h * 0.4} fill={SIL.dark} {...st} />
    <rect x={w * 0.08} y={-h * 0.85} width={w * 0.18} height={h * 0.2} fill={rnd(seed) > 0.5 ? SIL.dark : SIL.mid} {...st} strokeWidth={3} />
    <rect x={w * 0.74} y={-h * 0.85} width={w * 0.18} height={h * 0.2} fill={SIL.mid} {...st} strokeWidth={3} />
  </g>
);
const Villager: React.FC<{ x: number; jump: number; hat: number; flip?: boolean }> = ({ x, jump, hat, flip }) => (
  <g transform={`translate(${x} ${-jump}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-26 0 L-20 -90 Q0 -110 20 -90 L26 0 Z" fill={SIL.mid} {...st} />
    <circle cx={0} cy={-128} r={24} fill={SIL.light} {...st} />
    <ellipse cx={-6} cy={-130} rx={5} ry={7} fill={SIL.ink} /><ellipse cx={8} cy={-130} rx={5} ry={7} fill={SIL.ink} />
    <ellipse cx={1} cy={-112} rx={6} ry={8} fill={SIL.ink} />
    <path d="M-18 -80 L-50 -150 M18 -80 L50 -150" {...st} />
    <g transform={`translate(${hat * 0.4} ${-hat})  rotate(${hat * 2})`}><path d="M-26 -150 L26 -150 L18 -152 L16 -180 L-16 -180 L-18 -152 Z" fill={SIL.ink} /></g>
  </g>
);
const Bobby: React.FC<{ f: number }> = ({ f }) => {
  const ph = s3(f) * 0.5;
  return (
    <g>
      <Wheel cx={-110} cy={-80} r={80} rot={ph} spokes={14} /><Wheel cx={110} cy={-80} r={80} rot={ph} spokes={14} />
      <path d="M-110 -80 L-20 -80 L60 -200 L110 -80 M-20 -80 L-50 -210 M60 -200 L80 -240 L110 -236" fill="none" {...st} />
      {/* rider */}
      <path d={`M-50 -215 L${-30 + Math.cos(ph) * 30} ${-130 + Math.sin(ph) * 30} L${-20 + Math.cos(ph) * 40} ${-80 + Math.sin(ph) * 40}`} fill="none" {...st} strokeWidth={LW + 6} />
      <path d="M-70 -230 Q-60 -330 0 -350 Q30 -320 20 -230 Z" fill={SIL.dark} {...st} />
      <path d="M0 -320 L90 -250" {...st} strokeWidth={LW + 4} />
      <circle cx={10} cy={-385} r={32} fill={SIL.light} {...st} />
      <path d="M-22 -400 Q-22 -470 10 -478 Q42 -470 42 -400 Z" fill={SIL.ink} />
      <circle cx={10} cy={-482} r={7} fill={SIL.ink} />
      <path d="M24 -378 L44 -376" {...st} strokeWidth={3} /><path d="M0 -360 Q16 -350 32 -362" fill="none" {...st} strokeWidth={3} />
      {/* whistle lines */}
      {Math.floor(f / 6) % 2 === 0 && <path d="M60 -380 L90 -392 M62 -366 L96 -366 M60 -352 L90 -340" {...st} strokeWidth={3} />}
    </g>
  );
};
/** car front (radiator + crank) for the cranking gag. origin = ground */
const CarFront: React.FC<{ shakeK?: number }> = ({ shakeK = 0 }) => (
  <g transform={`translate(${Math.sin(shakeK * 9) * shakeK * 6} 0)`}>
    <Wheel cx={-260} cy={-110} r={110} rot={0} spokes={12} />
    <path d="M-420 -200 Q-420 -330 -300 -340 L120 -340 L140 -200 Z" fill={SIL.paper} {...st} />
    <rect x={120} y={-420} width={120} height={230} rx={14} fill={SIL.mid} {...st} />
    {[...Array(9)].map((_, i) => <line key={i} x1={134} y1={-400 + i * 24} x2={226} y2={-400 + i * 24} {...st} strokeWidth={2} />)}
    <path d="M120 -200 L250 -200 L250 -170 L90 -160 Z" fill={SIL.dark} {...st} />
    <path d="M-420 -340 L-420 -480 L-200 -480 L-160 -340" fill="url(#hatch)" {...st} />
    <circle cx={260} cy={-300} r={36} fill={SIL.light} {...st} />
  </g>
);
const Cranker: React.FC<{ f: number; ang: number; flyK: number; sling: boolean }> = ({ f, ang, flyK, sling }) => {
  const hx = 300 + Math.cos(ang) * 60, hy = -190 + Math.sin(ang) * 60;
  return (
    <g>
      <path d={`M250 -190 L${hx} ${hy}`} {...st} strokeWidth={LW + 3} />
      <g transform={`translate(${430 + flyK * 360} ${-flyK * 260 + flyK * flyK * 260}) rotate(${flyK * 200} 0 -150)`}>
        <path d="M-30 0 L-20 -60 L-60 -150 L30 -170 L40 -60 L30 0" fill={SIL.mid} {...st} />
        <circle cx={-10} cy={-215} r={38} fill={SIL.light} {...st} />
        <path d="M-50 -232 Q-10 -268 30 -232 L40 -226 Z" fill={SIL.ink} />
        <ellipse cx={-22} cy={-218} rx={5} ry={sling ? 2 : 7} fill={SIL.ink} /><ellipse cx={4} cy={-218} rx={5} ry={sling ? 2 : 7} fill={SIL.ink} />
        <path d={sling ? "M-26 -196 Q-10 -206 6 -196" : "M-24 -190 Q-10 -180 4 -190"} fill="none" {...st} strokeWidth={3} />
        {sling ? <><path d="M10 -150 Q60 -120 20 -90 L-40 -100" fill={SIL.light} {...st} /><path d="M-40 -160 L30 -95" {...st} strokeWidth={3} /></>
          : <path d={`M-40 -150 L${hx - 430 - flyK * 360} ${hy + flyK * 100}`} {...st} strokeWidth={LW + 4} />}
      </g>
      {sling && [0, 1, 2].map((i) => { const a = s3(f) * 0.15 + i * 2.1; return <path key={i} d={`M${560 + Math.cos(a) * 70} ${-430 + Math.sin(a) * 18} l8 18 l18 2 l-14 12 l4 18 l-16 -10 l-16 10 l4 -18 l-14 -12 l18 -2 Z`} fill={SIL.ink} />; })}
    </g>
  );
};
const ModelT: React.FC<{ rot: number }> = ({ rot }) => (
  <g>
    <Wheel cx={-120} cy={-62} r={62} rot={rot} spokes={12} /><Wheel cx={130} cy={-62} r={62} rot={rot} spokes={12} />
    <path d="M-200 -110 L210 -110 L220 -80 L-190 -76 Z" fill={SIL.dark} {...st} />
    <path d="M-190 -110 L-180 -220 L20 -220 L40 -110 Z" fill="url(#hatch)" {...st} />
    <path d="M-195 -220 L40 -222 L30 -236 L-185 -236 Z" fill={SIL.ink} />
    <path d="M40 -110 L60 -170 L190 -170 L210 -110 Z" fill={SIL.mid} {...st} />
    <rect x={190} y={-190} width={30} height={84} fill={SIL.ink} />
  </g>
);
const Worker: React.FC<{ x: number; f: number; k: number }> = ({ x, f, k }) => {
  const b = Math.sin(s3(f) * 0.5 + k) * 10;
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-24 0 L-18 -90 Q0 -104 18 -90 L24 0 Z" fill={SIL.mid} {...st} />
      <circle cx={0} cy={-124} r={22} fill={SIL.light} {...st} />
      <path d="M-24 -136 Q0 -158 24 -136 Z" fill={SIL.ink} />
      <path d={`M-14 -84 L-40 ${-40 + b} M14 -84 L44 ${-50 - b}`} {...st} />
    </g>
  );
};
const Clock: React.FC<{ minutes: number }> = ({ minutes }) => {
  const ha = (minutes / 720) * Math.PI * 2 - Math.PI / 2, ma = ((minutes % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  return (
    <g>
      <circle r={120} fill={SIL.light} {...st} strokeWidth={10} />
      {[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 92} y1={Math.sin(a) * 92} x2={Math.cos(a) * 108} y2={Math.sin(a) * 108} {...st} />; })}
      <line x1={0} y1={0} x2={Math.cos(ha) * 60} y2={Math.sin(ha) * 60} {...st} strokeWidth={10} />
      <line x1={0} y1={0} x2={Math.cos(ma) * 92} y2={Math.sin(ma) * 92} {...st} strokeWidth={6} />
      <circle r={9} fill={SIL.ink} />
    </g>
  );
};

/** ornate intertitle card (inside the picture) */
const Intertitle: React.FC<{ lines: string[]; small?: string; f: number; a: number }> = ({ lines, small, f, a }) => (
  <AbsoluteFill style={{ background: "#0f0d0b", alignItems: "center", justifyContent: "center", opacity: interpolate(f - a, [0, 3], [0, 1], clamp) }}>
    <div style={{ position: "absolute", inset: 60, border: `4px solid ${SIL.light}`, outline: `2px solid ${SIL.light}`, outlineOffset: -18, borderRadius: 6 }} />
    {[[90, 90], [PW - 90, 90], [90, H - 90], [PW - 90, H - 90]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x - 22, top: y - 22, width: 44, height: 44, border: `4px solid ${SIL.light}`, borderRadius: "50%" }} />)}
    <div style={{ textAlign: "center", color: SIL.light, fontFamily: F.fell }}>
      {lines.map((l, i) => <div key={i} style={{ fontSize: lines.length > 1 ? 92 : 120, lineHeight: 1.12, letterSpacing: 3 }}>{l}</div>)}
      {small && <div style={{ fontSize: 44, fontStyle: "italic", marginTop: 26, opacity: 0.85 }}>{small}</div>}
      <div style={{ margin: "34px auto 0", width: 360, height: 4, background: SIL.light, opacity: 0.8 }} />
    </div>
  </AbsoluteFill>
);

/** the picture-house frame: curtains + flicker + weave + scratches + dust + vignette */
export const ProjectorFX: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Grain id="silgrain" o={0.5} seedEvery={1} tint={[0.15, 0.12, 0.1]} freq={1.1} />
    {[...Array(3)].map((_, i) => { const on = rnd(`sc${Math.floor(f / 4)}${i}`) > 0.55; const x = rnd(`sx${Math.floor(f / 4)}${i}`) * PW; return on ? <div key={i} style={{ position: "absolute", left: x, top: 0, width: 2, height: H, background: i % 2 ? "rgba(255,250,235,0.5)" : "rgba(10,8,6,0.55)" }} /> : null; })}
    {[...Array(6)].map((_, i) => { const on = rnd(`d${f}${i}`) > 0.6; return on ? <div key={i} style={{ position: "absolute", left: rnd(`dx${f}${i}`) * PW, top: rnd(`dy${f}${i}`) * H, width: 3 + rnd(`dw${f}${i}`) * 9, height: 3 + rnd(`dh${f}${i}`) * 6, borderRadius: "50%", background: "rgba(12,10,8,0.7)" }} /> : null; })}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 68% 72% at 50% 50%, transparent 45%, rgba(8,6,4,0.75) 100%)" }} />
    <AbsoluteFill style={{ background: "#fff8e6", opacity: 0.04 + rnd(`fl${f}`) * 0.07, mixBlendMode: "overlay" }} />
    <AbsoluteFill style={{ background: "#000", opacity: rnd(`fd${f}`) * 0.1 }} />
  </>
);
export const Curtains: React.FC<{ f: number; open?: number }> = ({ f, open = 1 }) => (
  <>
    {[0, 1].map((side) => (
      <div key={side} style={{ position: "absolute", top: 0, [side ? "right" : "left"]: 0, width: PX + 40 + (1 - open) * 700, height: H,
        background: `repeating-linear-gradient(90deg, #3d0a0a 0px, #6e1414 38px, #8f1d1a 56px, #5a0f0f 80px, #2c0606 110px)`, boxShadow: `inset ${side ? 30 : -30}px 0 60px rgba(0,0,0,0.8)`,
        borderRadius: side ? "0 0 0 40px" : "0 0 40px 0" }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70, background: "repeating-linear-gradient(90deg, #5a0f0f 0px, #8f1d1a 30px, #3d0a0a 60px)", boxShadow: "0 12px 30px rgba(0,0,0,0.7)", borderBottom: "6px solid #b8892e" }} />
  </>
);

export const SilentEra: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = eraStart("silent");
  const A = {
    england: sf("silent_01"), walter: wf("silent_01", "walter"), eight: wf("silent_01", "eight"), police: wf("silent_01", "policeman"), the: wf("silent_01", "world"),
    starting: sf("silent_02"), crank: wf("silent_02", "crank"), kicked: wf("silent_02", "kicked"), brk: wf("silent_02", "break"), arm: wf("silent_02", "arm"), so: wf("silent_02", "so"), y1912: wf("silent_02", "1912"), electric: wf("silent_02", "electric"),
    mean: sf("silent_03"), henry: wf("silent_03", "henry"), building: wf("silent_03", "building"), twelve: wf("silent_03", "twelve"), ninety: wf("silent_03", "ninety"), end: sf("silent_rehook") + 400,
    dris0: sf("silent_driscoll"), pedestrian: wf("silent_driscoll", "pedestrian"), bridget: wf("silent_driscoll", "bridget"), toy: wf("silent_driscoll", "cars"),
    price: wf("silent_03", "price"), p260: wf("silent_03", "two"), fifteen: wf("silent_03", "fifteen"), sandy: sf("silent_sandy"), black: wf("silent_sandy", "black"),
    rehook: sf("silent_rehook"), problem: wf("silent_rehook", "problem"), what: wf("silent_rehook", "what"), stop: wf("silent_rehook", "stop"), sudden: wf("silent_rehook", "suddenly"),
  };
  const g = s3(f);
  const weave = { x: (rnd(`wx${g}`) - 0.5) * 4, y: (rnd(`wy${g}`) - 0.5) * 5 };
  const sh = shake(f, A.kicked + 6, 20, 14);
  // iris: closes at scene ends, opens at starts
  const scenes = [t0 + 2, A.walter, A.police, A.the, A.dris0, A.pedestrian, A.bridget, A.toy, A.starting, A.y1912 - 6, A.electric - 6, A.henry - 4, A.price - 4, A.rehook, A.what];
  let iris = 1;
  scenes.forEach((s, i) => { const next = scenes[i + 1] ?? A.end + 200; if (f >= s && f < next) iris = Math.min(lerp(f, s, s + 8, 0.05, 1), lerp(f, next - 7, next, 1, 0.05)); });
  const card = (a: number, b: number) => f >= a && f < b;
  const kick = f >= A.kicked + 4;
  const flyK = lerp(f, A.kicked + 4, A.kicked + 18, 0, 1, Easing.out(Easing.quad));
  const mins = f < A.twelve ? 750 : f < A.ninety ? 750 : lerp(f, A.ninety, A.ninety + 24, 750, 93, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "#050403", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: PX, top: 0, width: PW, height: H, overflow: "hidden", background: SIL.paper, transform: `translate(${weave.x + sh.x}px, ${weave.y + sh.y}px)`, filter: `sepia(0.35) contrast(1.08) brightness(${0.92 + rnd(`b${f}`) * 0.12})` }}>
        <svg width={PW} height={H} style={{ position: "absolute" }} filter="url(#engr)">
          {/* ---- village chase */}
          {f >= A.walter && f < A.the && (() => {
            const scroll = (g - A.walter) * 34;
            const policeIn = f >= A.police;
            return (
              <g>
                <rect width={PW} height={H} fill={SIL.light} />
                <g transform={`translate(${-(scroll % 2400)} 760)`}>
                  {[...Array(10)].map((_, i) => <TimberHouse key={i} x={i * 300 + (i % 2) * 20} w={260} h={300 + (i % 3) * 60} seed={i} />)}
                  {[...Array(10)].map((_, i) => <TimberHouse key={"b" + i} x={2400 + i * 300 + (i % 2) * 20} w={260} h={300 + (i % 3) * 60} seed={i} />)}
                </g>
                <rect y={760} width={PW} height={320} fill={SIL.paper} {...st} />
                {[...Array(14)].map((_, i) => <line key={i} x1={((i * 160 - scroll * 1.4) % 2240 + 2240) % 2240 - 200} y1={900 + (i % 3) * 50} x2={((i * 160 - scroll * 1.4) % 2240 + 2240) % 2240 - 120} y2={900 + (i % 3) * 50} {...st} strokeWidth={3} />)}
                {/* limit sign passing */}
                <g transform={`translate(${1500 - ((g - A.walter) * 34) % 2600} 760)`}><line x1={0} y1={0} x2={0} y2={-300} {...st} strokeWidth={8} /><rect x={-90} y={-420} width={180} height={130} fill={SIL.light} {...st} /><text x={0} y={-370} textAnchor="middle" fontFamily={F.fell} fontSize={34} fill={SIL.ink}>LIMIT</text><text x={0} y={-320} textAnchor="middle" fontFamily={F.fell} fontSize={44} fill={SIL.ink}>2 M.P.H.</text></g>
                {/* villagers leaping */}
                {[0, 1, 2].map((i) => { const x = ((300 + i * 520 - scroll * 0.8) % 1900 + 1900) % 1900 - 200; const near = Math.abs(x - 620) < 260; return <g key={i} transform={`translate(${x} 1000)`}><Villager x={0} jump={near ? 60 : 0} hat={near ? 50 : 0} flip={i % 2 === 1} /></g>; })}
                <g transform={`translate(${policeIn ? 920 : 720} 980)`}><Carriage rot={g * 0.4} bob={Math.sin(g) * 4} /></g>
                {[0, 1, 2, 3].map((i) => <line key={i} x1={policeIn ? 560 : 360} y1={760 + i * 50} x2={(policeIn ? 560 : 360) - 160 - i * 30} y2={760 + i * 50} {...st} strokeWidth={4} />)}
                {[0, 1, 2].map((i) => <circle key={i} cx={(policeIn ? 520 : 320) - i * 70 - (g % 9) * 6} cy={940 - i * 20} r={40 + i * 18} fill={SIL.mid} opacity={0.45} />)}
                {policeIn && <g transform={`translate(${240 + Math.sin(g * 0.3) * 20} 1000)`}><Bobby f={f} /></g>}
                {f >= A.eight && f < A.police && <g transform={`translate(720 250) rotate(-4) scale(${interpolate(f - A.eight, [0, 4, 8], [0.3, 1.15, 1], clamp)})`}>
                  {[...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 170} y1={Math.sin(a) * 110} x2={Math.cos(a) * 260} y2={Math.sin(a) * 170} {...st} strokeWidth={6} />; })}
                  <rect x={-280} y={-80} width={560} height={150} fill={SIL.light} {...st} strokeWidth={7} /><text x={0} y={30} textAnchor="middle" fontFamily={F.lime} fontSize={110} fill={SIL.ink}>8 M.P.H.!</text>
                </g>}
              </g>
            );
          })()}
          {/* ---- cranking */}
          {f >= A.starting && f < A.y1912 - 6 && (() => {
            const ang = kick ? -g * 0.9 : g * 0.35;
            return (
              <g>
                <rect width={PW} height={H} fill={SIL.light} />
                <path d="M0 520 L1440 520" {...st} strokeWidth={3} />
                {[...Array(12)].map((_, i) => <line key={i} x1={i * 130} y1={520} x2={i * 130 - 60} y2={1080} {...st} strokeWidth={2} />)}
                <rect y={880} width={PW} height={200} fill={SIL.paper} {...st} />
                <g transform="translate(520 900)"><CarFront shakeK={kick ? Math.max(0, 1 - (f - A.kicked) / 20) : 0} /><Cranker f={f} ang={ang} flyK={kick && f < A.arm ? flyK : 0} sling={f >= A.arm} /></g>
                {f >= A.kicked + 4 && f < A.arm && <g transform={`translate(1060 330) scale(${interpolate(f - A.kicked - 4, [0, 4, 8], [0.3, 1.2, 1], clamp)}) rotate(8)`}>
                  {[...Array(14)].map((_, i) => { const a = (i / 14) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 120} ${Math.sin(a) * 90} L${Math.cos(a + 0.12) * 230} ${Math.sin(a + 0.12) * 170} L${Math.cos(a + 0.24) * 120} ${Math.sin(a + 0.24) * 90}`} fill={SIL.ink} />; })}
                  <text x={0} y={34} textAnchor="middle" fontFamily={F.lime} fontSize={110} fill={SIL.light} stroke={SIL.ink} strokeWidth={4}>CRACK!</text>
                </g>}
              </g>
            );
          })()}
          {/* ---- electric starter: big button */}
          {f >= A.electric - 6 && f < A.mean && (() => {
            const press = lerp(f, A.electric + 2, A.electric + 8, 0, 1) - lerp(f, A.electric + 14, A.electric + 20, 0, 1);
            const run = f >= A.electric + 8;
            return (
              <g transform={`translate(${run ? Math.sin(g * 3) * 4 : 0} 0)`}>
                <rect width={PW} height={H} fill={SIL.light} />
                <circle cx={720} cy={560} r={300} fill="url(#hatch)" {...st} strokeWidth={10} />
                <circle cx={720} cy={560} r={210} fill={SIL.paper} {...st} strokeWidth={8} />
                <circle cx={720} cy={560 + press * 20} r={140} fill={SIL.light} {...st} strokeWidth={8} />
                <text x={720} y={590 + press * 20} textAnchor="middle" fontFamily={F.lime} fontSize={86} fill={SIL.ink}>PUSH</text>
                <g transform={`translate(${720 + 330 - press * 120} ${300 + press * 120}) rotate(-35) scale(1.7)`}><path d="M0 0 L120 -20 Q170 -24 172 10 Q170 44 120 40 L0 60 Z" fill={SIL.mid} {...st} /><path d="M120 -20 L320 -50 L330 70 L120 40" fill={SIL.dark} {...st} /></g>
                {run && [0, 1, 2, 3].map((i) => { const k = ((g - A.electric + i * 6) % 24) / 24; return <circle key={i} cx={280 - k * 160} cy={860 - k * 120} r={30 + k * 70} fill={SIL.mid} opacity={0.5 * (1 - k)} />; })}
                {run && <text x={330} y={240} textAnchor="middle" fontFamily={F.lime} fontSize={90} fill={SIL.ink} transform="rotate(-8 330 240)">VROOM!</text>}
              </g>
            );
          })()}
          {/* ---- Ford's moving line */}
          {f >= A.henry - 4 && f < A.price - 4 && (() => {
            const belt = (g - A.henry) * 22;
            return (
              <g>
                <rect width={PW} height={H} fill={SIL.paper} />
                {[...Array(8)].map((_, i) => <g key={i}><rect x={i * 200 - 20} y={60} width={150} height={260} fill={SIL.light} {...st} />{[1, 2, 3].map((k) => <line key={k} x1={i * 200 - 20} y1={60 + k * 65} x2={i * 200 + 130} y2={60 + k * 65} {...st} strokeWidth={3} />)}</g>)}
                <path d="M0 360 L1440 360" {...st} strokeWidth={8} />
                {[...Array(6)].map((_, i) => <line key={i} x1={100 + i * 260} y1={360} x2={100 + i * 260} y2={760} {...st} strokeWidth={10} />)}
                <rect x={0} y={860} width={PW} height={46} fill={SIL.dark} {...st} />
                {[...Array(30)].map((_, i) => <circle key={i} cx={((i * 52 + belt) % 1560) - 60} cy={883} r={14} fill={SIL.mid} {...st} strokeWidth={3} />)}
                {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${((i * 420 + belt) % 2100) - 300} 860)`}><ModelT rot={0} /></g>)}
                {[0, 1, 2, 3, 4, 5].map((i) => <Worker key={i} x={140 + i * 240} f={f} k={i} />).map((w, i) => <g key={i} transform="translate(0 1060)">{w}</g>)}
                {/* Henry Ford, left, pointing */}
                <g transform="translate(150 840)">
                  <path d="M-50 0 L-40 -200 Q0 -230 40 -200 L50 0 Z" fill={SIL.dark} {...st} />
                  <path d="M30 -180 L150 -230" {...st} strokeWidth={LW + 6} />
                  <circle cx={0} cy={-255} r={42} fill={SIL.light} {...st} />
                  <path d="M-52 -275 L52 -275 L40 -282 L36 -320 L-36 -320 L-40 -282 Z" fill={SIL.ink} />
                  <path d="M-12 -238 Q2 -228 16 -238" fill="none" {...st} strokeWidth={3} />
                </g>
                {f >= A.building - 4 && <g><rect x={700} y={40} width={700} height={300} fill={SIL.light} {...st} strokeWidth={7} /><g transform="translate(1270 190) scale(0.95)"><Clock minutes={mins} /></g></g>}
                {f >= A.twelve && <text x={1130} y={150} textAnchor="end" fontFamily={F.lime} fontSize={64} fill={SIL.ink} textDecoration={f >= A.ninety ? "line-through" : undefined}>12½ HOURS</text>}
                {f >= A.ninety && <g transform={`translate(930 255) rotate(-5) scale(${interpolate(f - A.ninety, [0, 4, 8], [0.3, 1.15, 1], clamp)})`}><rect x={-210} y={-60} width={420} height={96} fill={SIL.paper} {...st} strokeWidth={6} /><text x={0} y={14} textAnchor="middle" fontFamily={F.lime} fontSize={66} fill={SIL.ink}>93 MINUTES</text></g>}
                {f >= A.henry && <text x={90} y={520} textAnchor="start" fontFamily={F.fell} fontSize={50} fontStyle="italic" fill={SIL.ink}>Henry Ford</text>}
              </g>
            );
          })()}
          {/* ---- demonstration ride, Crystal Palace (respectful, no gags) */}
          {f >= A.pedestrian && f < A.bridget && (
            <g>
              <rect width={PW} height={H} fill={SIL.light} />
              <path d="M0 640 Q720 600 1440 640" {...st} strokeWidth={3} />
              {[...Array(9)].map((_, i) => <path key={i} d={`M${i * 180} 640 L${i * 180 + 90} 420 L${i * 180 + 180} 640`} fill="none" {...st} strokeWidth={2} opacity={0.5} />)}
              <rect y={880} width={PW} height={200} fill={SIL.paper} {...st} />
              <g transform="translate(720 300)"><rect x={-430} y={-70} width={860} height={120} fill={SIL.paper} {...st} strokeWidth={6} /><text x={0} y={14} textAnchor="middle" fontFamily={F.lime} fontSize={62} fill={SIL.ink}>DEMONSTRATION RIDES</text></g>
              <g transform="translate(760 980)"><Carriage rot={0} bob={0} /></g>
              {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${150 + i * 90 + (i > 1 ? 900 : 0)} 1000)`}><Villager x={0} jump={0} hat={0} flip={i > 1} /></g>)}
            </g>
          )}
          {/* ---- Model T price poster + 15 million */}
          {f >= A.price - 4 && f < A.rehook && (() => {
            const price = f < A.p260 ? 850 : Math.round(lerp(f, A.p260, A.p260 + 20, 850, 260, Easing.out(Easing.cubic)));
            const black = f >= A.black - 4;
            return (
              <g>
                <rect width={PW} height={H} fill={SIL.paper} />
                <rect x={90} y={90} width={PW - 180} height={H - 180} fill={SIL.light} {...st} strokeWidth={10} />
                <rect x={115} y={115} width={PW - 230} height={H - 230} fill="none" {...st} strokeWidth={3} />
                <text x={720} y={230} textAnchor="middle" fontFamily={F.lime} fontSize={70} fill={SIL.ink}>THE FORD MODEL T</text>
                <g transform="translate(460 640) scale(1.5)"><ModelT rot={0} /></g>
                <text x={1060} y={470} textAnchor="middle" fontFamily={F.fell} fontSize={44} fontStyle="italic" fill={SIL.ink}>now only</text>
                <text x={1060} y={600} textAnchor="middle" fontFamily={F.lime} fontSize={150} fill={SIL.ink}>${price}</text>
                {f >= A.p260 + 20 && <line x1={900} y1={560} x2={1220} y2={520} stroke={SIL.ink} strokeWidth={0} />}
                {f >= A.fifteen && <g transform={`translate(720 820) scale(${interpolate(f - A.fifteen, [0, 4, 8], [0.3, 1.15, 1], clamp)})`}><rect x={-420} y={-70} width={840} height={110} fill={SIL.paper} {...st} strokeWidth={6} /><text x={0} y={12} textAnchor="middle" fontFamily={F.lime} fontSize={68} fill={SIL.ink}>15,000,000 BUILT</text></g>}
                {black && <g transform={`translate(1060 360) rotate(6) scale(${interpolate(f - A.black + 4, [0, 4, 8], [0.3, 1.15, 1], clamp)})`}><rect x={-240} y={-50} width={480} height={80} fill={SIL.ink} /><text x={0} y={10} textAnchor="middle" fontFamily={F.lime} fontSize={44} fill={SIL.light}>ANY COLOUR: BLACK</text></g>}
              </g>
            );
          })()}
          {/* ---- re-hook: a fast car… and a sudden stop */}
          {f >= A.what && (() => {
            const stopped = f >= A.stop;
            const x = stopped ? 980 : lerp(f, A.what, A.stop, -300, 980, Easing.in(Easing.quad));
            return (
              <g transform={stopped ? `translate(${Math.sin((f - A.stop) * 2.4) * 10 * Math.max(0, 1 - (f - A.stop) / 14)} 0)` : undefined}>
                <rect width={PW} height={H} fill={SIL.light} />
                <rect y={880} width={PW} height={200} fill={SIL.paper} {...st} />
                {!stopped && [...Array(6)].map((_, i) => <line key={i} x1={x - 200 - i * 40} y1={720 + i * 30} x2={x - 420 - i * 40} y2={720 + i * 30} {...st} strokeWidth={5} />)}
                {stopped && [...Array(5)].map((_, i) => <line key={i} x1={x - 330} y1={884 + i * 6} x2={x - 330 - 380} y2={884 + i * 6} {...st} strokeWidth={4} />)}
                <g transform={`translate(${x} 860) rotate(${stopped ? Math.max(0, 8 - (f - A.stop)) : 0})`}><ModelT rot={stopped ? 0 : g * 0.6} /></g>
                <rect x={1240} y={500} width={140} height={380} fill="url(#hatch)" {...st} strokeWidth={6} />
                {f >= A.sudden && <text x={720} y={330} textAnchor="middle" fontFamily={F.lime} fontSize={150} fill={SIL.ink} transform={`rotate(-5 720 330)`}>SUDDENLY?!</text>}
              </g>
            );
          })()}
        </svg>
        {/* intertitles */}
        {card(t0, A.walter) && <Intertitle lines={["England, 1896."]} small="a quiet village in Kent" f={f} a={t0} />}
        {card(A.dris0, A.pedestrian) && <Intertitle lines={["London, 1896."]} small="a demonstration at Crystal Palace" f={f} a={A.dris0} />}
        {card(A.bridget, A.toy) && <Intertitle lines={["Bridget Driscoll"]} small="Britain's first road death · 17 August 1896" f={f} a={A.bridget} />}
        {card(A.toy, A.starting) && <Intertitle lines={["No Longer", "a Toy."]} f={f} a={A.toy} />}
        {card(A.rehook, A.what) && <Intertitle lines={["But…"]} small="faster cars, new problems" f={f} a={A.rehook} />}
        {card(A.the, A.dris0) && <Intertitle lines={["The World's First", "Speeding Ticket."]} small="8 m.p.h. in a 2 m.p.h. zone" f={f} a={A.the} />}
        {card(A.y1912 - 6, A.electric - 6) && <Intertitle lines={["1912."]} small="Cadillac fits an electric starter" f={f} a={A.y1912 - 6} />}
        {card(A.mean, A.henry - 4) && <Intertitle lines={["Meanwhile, in Detroit…"]} f={f} a={A.mean} />}
        {/* iris */}
        {iris < 0.99 && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, transparent ${iris * 110}%, #050403 ${iris * 110 + 0.5}%)` }} />}
        <ProjectorFX f={f} />
      </div>
      <Curtains f={f} open={lerp(f, t0, t0 + 18, 0, 1)} />
    </AbsoluteFill>
  );
};
