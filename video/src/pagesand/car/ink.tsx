/** ERA 1 – ink wash on rice paper (1769 & 1888). Built on the bristle brush engine of ink/InkProto.tsx:
 * five ink tones multiplied onto procedural paper, loaded strokes, masses that dissolve into mist, one vermilion seal.
 * Figures and props are painted on (stroke progress), the camera unrolls a long handscroll between scenes. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { Stroke as BS, Mass, blot, ridge, Pine, TONE, PAPER, INKC, VERM, Pt } from "../../ink/InkProto";
import { F, W, H, clamp, lerp, wf, sf, eraStart, rnd, shake, Easing } from "./core";

export const INK = { paper: PAPER, ink: INKC, seal: VERM };
const tone = (o: number) => `rgba(19,17,15,${o})`;

export const InkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="paperf" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.005" numOctaves="3" seed={4} result="m" />
        <feColorMatrix in="m" values="0 0 0 0 0.45  0 0 0 0 0.40  0 0 0 0 0.32  0 0 0 0.14 0" result="mott" />
        <feTurbulence type="fractalNoise" baseFrequency="0.9 0.02" numOctaves="1" seed={9} result="fib" />
        <feColorMatrix in="fib" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0" result="fibw" />
        <feMerge><feMergeNode in="mott" /><feMergeNode in="fibw" /></feMerge>
      </filter>
      <filter id="bleed" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed={2} /><feDisplacementMap in="SourceGraphic" scale="9" result="d" /><feGaussianBlur in="d" stdDeviation="4" /></filter>
      <filter id="edge" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed={5} /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
      <filter id="tooth"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed={7} result="n" /><feColorMatrix in="n" type="luminanceToAlpha" result="na" /><feComposite in="SourceGraphic" in2="na" operator="out" result="c" /><feGaussianBlur in="c" stdDeviation="0.3" /></filter>
      <filter id="bloom" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed={11} /><feDisplacementMap in="SourceGraphic" scale="60" result="d" /><feGaussianBlur in="d" stdDeviation="3" /></filter>
      <filter id="inkEdge" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" /></filter>
      <filter id="mist" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="30" /></filter>
    </defs>
  </svg>
);

/** painted-on helper: progress 0..1 between frames a and a+d */
const pg = (f: number, a: number, d = 12) => lerp(f, a, a + d, 0, 1, Easing.out(Easing.quad));
const circ = (cx: number, cy: number, r: number, n = 18, a0 = -Math.PI / 2, span = Math.PI * 2.05): Pt[] => [...Array(n)].map((_, i) => [cx + Math.cos(a0 + (i / (n - 1)) * span) * r, cy + Math.sin(a0 + (i / (n - 1)) * span) * r]);
const fade = (f: number, a: number, d = 16) => lerp(f, a, a + d, 0, 1);

/** vermilion seal (white text) */
export const Seal: React.FC<{ text: string; f: number; a: number; x: number; y: number; size?: number; rot?: number; vertical?: boolean }> = ({ text, f, a, x, y, size = 110, rot = -4, vertical }) => {
  if (f < a) return null;
  const s = interpolate(f - a, [0, 4, 8], [1.6, 0.94, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: VERM, color: PAPER, fontFamily: F.brush, fontSize: size * 0.42, lineHeight: 1.05,
      padding: vertical ? "16px 12px" : "8px 20px", borderRadius: 5, writingMode: vertical ? "vertical-rl" : undefined, letterSpacing: 3, mixBlendMode: "multiply", opacity: 0.93, boxShadow: `inset 0 0 0 5px ${PAPER}`, filter: "url(#inkEdge)", whiteSpace: "nowrap" }}>{text}</div>
  );
};
/** brush text written on (mask sweep) */
export const BrushText: React.FC<{ text: string; f: number; a: number; x: number; y: number; size?: number; o?: number; vertical?: boolean; align?: "left" | "center" | "right" }> = ({ text, f, a, x, y, size = 90, o = 0.9, vertical, align = "left" }) => {
  if (f < a) return null;
  const p = lerp(f, a, a + 14, 0, 110);
  const mask = `linear-gradient(${vertical ? 180 : 90}deg, #000 ${p - 10}%, transparent ${p}%)`;
  return <div style={{ position: "absolute", left: x, top: y, transform: align === "center" ? "translateX(-50%)" : align === "right" ? "translateX(-100%)" : undefined, fontFamily: F.brush, fontSize: size, color: tone(o), writingMode: vertical ? "vertical-rl" : undefined, WebkitMaskImage: mask, maskImage: mask, filter: "url(#inkEdge)", whiteSpace: "nowrap", lineHeight: 1, letterSpacing: vertical ? 8 : 1 }}>{text}</div>;
};

// ------------------------------------------------------------------ painted props
/** xieyi standing figure: pale robe mass + two loaded strokes + head + hat. origin = feet */
const XFig: React.FC<{ f: number; a: number; x: number; y: number; s?: number; hat?: "tricorn" | "bonnet" | "cap"; skirt?: boolean; walk?: boolean; flip?: boolean; id: string; arm?: "out" | "down" | "up" }> = ({ f, a, x, y, s = 1, hat = "cap", skirt, walk, flip, id, arm = "down" }) => {
  const f2 = Math.floor(f / 2) * 2, sw = walk ? Math.sin(f2 / 4) * 10 : 0, br = Math.sin(f2 / 9) * 1.2;
  const o = fade(f, a, 10);
  if (f < a) return null;
  const armEnd: Pt = arm === "out" ? [58, -92] : arm === "up" ? [40, -150] : [26, -50];
  return (
    <g transform={`translate(${x} ${y + br}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      <Mass id={`robe${id}`} d={skirt ? "M-46 0 Q-44 -60 -18 -110 Q0 -120 18 -110 Q44 -60 46 0 Z" : "M-24 -50 Q-28 -88 -14 -110 Q0 -118 14 -110 Q28 -88 24 -50 Z"} tone={TONE.dan} fade={[0.05, 1.15]} />
      <BS seed={`l${id}`} pts={[[-12, -108], [-26, -60], [skirt ? -42 : -26, skirt ? 0 : -48]]} w={8} tone={TONE.nong} dry={0.3} loaded={-1} bristles={6} wet={false} prog={pg(f, a, 8)} />
      <BS seed={`r${id}`} pts={[[10, -106], [22, -58], [skirt ? 40 : 24, skirt ? 0 : -48]]} w={7} tone={TONE.zhong} dry={0.35} loaded={1} bristles={6} wet={false} prog={pg(f, a + 2, 8)} />
      {!skirt && <><BS seed={`lg${id}`} pts={[[-8, -50], [-10 + sw, -24], [-14 + sw * 1.4, 0]]} w={7} tone={TONE.nong} dry={0.4} prof="tip" bristles={4} wet={false} prog={pg(f, a + 4, 6)} />
        <BS seed={`rg${id}`} pts={[[8, -50], [10 - sw, -24], [14 - sw * 1.4, 0]]} w={7} tone={TONE.nong} dry={0.4} prof="tip" bristles={4} wet={false} prog={pg(f, a + 5, 6)} /></>}
      <BS seed={`ar${id}`} pts={[[8, -100], [30, -80], armEnd]} w={4.5} tone={TONE.jiao} dry={0.25} prof="tip" bristles={3} wet={false} prog={pg(f, a + 6, 6)} />
      <path d={blot(0, -128, 13, `hd${id}`)} fill={INKC} fillOpacity={TONE.zhong} filter="url(#edge)" />
      {hat === "tricorn" && <><Mass id={`ht${id}`} d="M-30 -136 Q0 -170 30 -136 Q0 -144 -30 -136 Z" tone={TONE.nong} fade={[0, 1.3]} wet={false} /><BS seed={`hb${id}`} pts={[[-34, -136], [0, -142], [34, -136]]} w={4} tone={TONE.jiao} dry={0.1} prof="even" bristles={3} wet={false} /></>}
      {hat === "bonnet" && <><Mass id={`ht${id}`} d="M-20 -128 Q-24 -162 4 -160 Q26 -158 24 -126 Q4 -140 -20 -128 Z" tone={TONE.zhong} fade={[0, 1.2]} wet={false} /><BS seed={`hr${id}`} pts={[[16, -140], [34, -128], [36, -110]]} w={3} tone={TONE.nong} dry={0.3} prof="tip" bristles={3} wet={false} /></>}
      {hat === "cap" && <BS seed={`hc${id}`} pts={[[-16, -138], [0, -146], [16, -138], [26, -136]]} w={6} tone={TONE.jiao} dry={0.2} prof="even" bristles={4} wet={false} />}
    </g>
  );
};

/** Cugnot's fardier: boiler over the single front wheel, long beam, two rear wheels. origin = ground under the rear wheel */
const Fardier: React.FC<{ f: number; a: number; x: number; y: number; s?: number; steam?: number; roll?: number; id: string; cannon?: number }> = ({ f, a, x, y, s = 1, steam = 0, roll = 0, id, cannon }) => {
  if (f < a) return null;
  const wheel = (cx: number, r: number, k: number, key: string) => (
    <g>
      <BS seed={`w${key}${id}`} pts={circ(cx, -r, r, 22, roll)} w={10} tone={TONE.nong} dry={0.3} prof="even" bristles={7} wet={false} prog={pg(f, a + k, 12)} />
      {[0, 1, 2, 3].map((i) => { const an = (i * Math.PI) / 4 + roll; return <BS key={i} seed={`sp${key}${i}${id}`} pts={[[cx - Math.cos(an) * r * 0.92, -r - Math.sin(an) * r * 0.92], [cx + Math.cos(an) * r * 0.92, -r + Math.sin(an) * r * 0.92]]} w={4} tone={TONE.zhong} dry={0.45} prof="even" bristles={3} wet={false} prog={pg(f, a + k + 6, 6)} />; })}
      <path d={blot(cx, -r, r * 0.12, `hub${key}${id}`)} fill={INKC} fillOpacity={TONE.jiao} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {wheel(0, 92, 0, "r")}{wheel(600, 78, 3, "f")}
      <BS seed={`beam${id}`} pts={[[-70, -150], [250, -165], [540, -180]]} w={26} tone={TONE.nong} dry={0.35} loaded={1} prof="brush" bristles={12} prog={pg(f, a + 6, 12)} />
      <Mass id={`bed${id}`} d="M-60 -160 L-70 -232 L250 -240 L270 -168 Z" tone={TONE.dan * 0.8} fade={[0, 1]} />
      <BS seed={`bedl${id}`} pts={[[-66, -160], [-72, -232], [250, -242], [272, -170]]} w={6} tone={TONE.zhong} dry={0.4} prof="even" bristles={4} wet={false} prog={pg(f, a + 10, 10)} />
      {/* boiler */}
      <Mass id={`boil${id}`} d="M500 -175 C470 -270 492 -380 600 -392 C708 -398 724 -270 694 -178 Z" tone={TONE.zhong} fade={[0, 1.1]} />
      <BS seed={`boilL${id}`} pts={[[505, -180], [482, -280], [520, -370], [600, -392]]} w={14} tone={TONE.jiao} dry={0.25} loaded={-1} bristles={9} prog={pg(f, a + 12, 10)} />
      <BS seed={`boilR${id}`} pts={[[600, -392], [690, -370], [710, -270], [690, -182]]} w={10} tone={TONE.nong} dry={0.35} loaded={1} bristles={8} prog={pg(f, a + 15, 10)} />
      {[0, 1, 2].map((k) => <BS key={k} seed={`band${k}${id}`} pts={[[488 + k * 6, -230 - k * 50], [600, -238 - k * 52], [704 - k * 4, -228 - k * 50]]} w={4} tone={TONE.nong} dry={0.5} prof="even" bristles={3} wet={false} prog={pg(f, a + 18 + k * 2, 6)} />)}
      <BS seed={`chim${id}`} pts={[[590, -392], [588, -470]]} w={14} tone={TONE.jiao} dry={0.2} prof="even" bristles={5} wet={false} prog={pg(f, a + 20, 6)} />
      <BS seed={`tiller${id}`} pts={[[460, -180], [430, -300], [395, -315]]} w={6} tone={TONE.nong} dry={0.3} prof="tip" bristles={4} wet={false} prog={pg(f, a + 22, 6)} />
      {cannon !== undefined && f >= cannon && <g opacity={fade(f, cannon, 8)}>
        <BS seed={`can${id}`} pts={[[0, -262], [140, -272], [280, -284]]} w={44} tone={TONE.nong} dry={0.25} loaded={1} prof="nail" bristles={14} prog={pg(f, cannon, 10)} />
        <path d={blot(-6, -262, 30, `cm${id}`)} fill={INKC} fillOpacity={TONE.jiao} filter="url(#edge)" />
      </g>}
      {steam > 0 && [0, 1, 2, 3, 4, 5].map((i) => {
        const k = ((f / 1.5 + i * 8) % 48) / 48;
        return <circle key={i} cx={590 + Math.sin(i * 2 + f / 9) * 34 * k - k * 60} cy={-490 - k * 300} r={22 + k * 80} fill={INKC} fillOpacity={0.13 * (1 - k) * steam} filter="url(#bloom)" />;
      })}
    </g>
  );
};

/** Benz Motorwagen in ink: two big rear wheels, small front wheel, bench, tiller. origin = ground under the rear axle */
const Motorwagen: React.FC<{ f: number; a: number; x: number; y: number; s?: number; roll?: number; id: string; riders?: boolean }> = ({ f, a, x, y, s = 1, roll = 0, id, riders }) => {
  if (f < a) return null;
  const wheel = (cx: number, r: number, k: number, key: string) => (
    <g>
      <BS seed={`mw${key}${id}`} pts={circ(cx, -r, r, 22, roll)} w={8} tone={TONE.jiao} dry={0.25} prof="even" bristles={6} wet={false} prog={pg(f, a + k, 12)} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const an = (i * Math.PI) / 6 + roll; return <line key={i} x1={cx - Math.cos(an) * r} y1={-r - Math.sin(an) * r} x2={cx + Math.cos(an) * r} y2={-r + Math.sin(an) * r} stroke={INKC} strokeOpacity={TONE.dan * pg(f, a + k + 6, 6)} strokeWidth={3} />; })}
      <path d={blot(cx, -r, r * 0.13, `mh${key}${id}`)} fill={INKC} fillOpacity={TONE.jiao} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {wheel(0, 115, 0, "r")}{wheel(380, 58, 3, "f")}
      <BS seed={`mch${id}`} pts={[[-120, -130], [120, -140], [380, -112]]} w={14} tone={TONE.nong} dry={0.3} loaded={1} bristles={8} prog={pg(f, a + 6, 12)} />
      <Mass id={`mbody${id}`} d="M-110 -140 L80 -146 L70 -230 L-100 -232 Z" tone={TONE.dan} fade={[0, 1.05]} />
      <BS seed={`mbench${id}`} pts={[[-104, -232], [-20, -236], [70, -232]]} w={10} tone={TONE.jiao} dry={0.2} prof="even" bristles={5} wet={false} prog={pg(f, a + 10, 8)} />
      <BS seed={`mback${id}`} pts={[[-104, -232], [-112, -300]]} w={7} tone={TONE.nong} dry={0.3} prof="even" bristles={4} wet={false} prog={pg(f, a + 12, 6)} />
      <BS seed={`mtil${id}`} pts={[[100, -146], [200, -262], [236, -258]]} w={6} tone={TONE.jiao} dry={0.3} prof="tip" bristles={4} wet={false} prog={pg(f, a + 14, 6)} />
      <path d={blot(-160, -150, 26, `meng${id}`)} fill={INKC} fillOpacity={TONE.zhong} filter="url(#bleed)" />
      {riders && <XFig f={f} a={a + 14} x={-20} y={-236} s={1.05} hat="bonnet" skirt id={`rd${id}`} arm="out" />}
    </g>
  );
};

const House: React.FC<{ f: number; a: number; x: number; y: number; w?: number; h?: number; id: string; win?: boolean; light?: boolean }> = ({ f, a, x, y, w = 300, h = 260, id, win = true }) => {
  if (f < a) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={fade(f, a, 10)}>
      <Mass id={`hw${id}`} d={`M0 0 L0 ${-h} L${w} ${-h} L${w} 0 Z`} tone={TONE.qing * 1.2} fade={[0, 1]} />
      <BS seed={`hl${id}`} pts={[[0, 0], [2, -h * 0.5], [0, -h]]} w={7} tone={TONE.zhong} dry={0.45} prof="even" bristles={4} wet={false} prog={pg(f, a, 8)} />
      <BS seed={`hr${id}`} pts={[[w, -h], [w + 2, -h * 0.5], [w, 0]]} w={7} tone={TONE.zhong} dry={0.45} prof="even" bristles={4} wet={false} prog={pg(f, a + 3, 8)} />
      <Mass id={`hroof${id}`} d={`M${-34} ${-h + 6} L${w / 2} ${-h - 130} L${w + 34} ${-h + 6} Z`} tone={TONE.zhong} fade={[0, 1.3]} />
      <BS seed={`hrf${id}`} pts={[[-38, -h + 8], [w / 2, -h - 134], [w + 38, -h + 8]]} w={16} tone={TONE.jiao} dry={0.3} loaded={1} bristles={9} prog={pg(f, a + 4, 10)} />
      {win && <path d={`M${w * 0.36} ${-h * 0.64} h${w * 0.28} v${h * 0.3} h${-w * 0.28} Z`} fill={INKC} fillOpacity={TONE.dan} filter="url(#bleed)" />}
    </g>
  );
};

/** landscape band for one scene (local coords) */
const Land: React.FC<{ id: string; f: number; a: number; base?: number; peaks?: { x: number; h: number; w: number }[] }> = ({ id, f, a, base = 640, peaks }) => (
  <g opacity={fade(f, a, 24)}>
    <Mass id={`far${id}`} d={ridge(-100, 2100, base, peaks ?? [{ x: 300, h: 200 + rnd(id) * 80, w: 240 }, { x: 1100, h: 260, w: 300 }, { x: 1800, h: 180, w: 260 }], `far${id}`, 10)} tone={TONE.qing} fade={[0.2, 0.62]} />
    <Mass id={`mid${id}`} d={ridge(-100, 2100, base + 90, [{ x: 700 + rnd(id + "m") * 500, h: 160, w: 200 }, { x: 1600, h: 110, w: 180 }], `mid${id}`, 16)} tone={TONE.dan * 0.7} fade={[0.15, 0.55]} />
  </g>
);
const Ground: React.FC<{ id: string; f: number; a: number; y?: number }> = ({ id, f, a, y = 860 }) => (
  <g>
    <Mass id={`gr${id}`} d={`M-120 ${y} Q 600 ${y - 14} 1100 ${y + 4} T 2200 ${y - 6} L2200 1100 L-120 1100 Z`} tone={TONE.dan * 0.55} fade={[0, 0.9]} />
    <BS seed={`ge${id}`} pts={[[-100, y + 2], [500, y - 8], [1100, y + 4], [1700, y - 4], [2100, y + 2]]} w={9} tone={TONE.zhong} dry={0.55} prof="even" bristles={6} wet={false} prog={pg(f, a, 30)} />
  </g>
);

// ------------------------------------------------------------------ the era
export const InkEra: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = eraStart("ink");
  const A = {
    paris: wf("ink_01", "paris"), nic: wf("ink_01", "nicolas"), cannon: wf("ink_01", "cannons"), top: wf("ink_01", "top"), walking: wf("ink_01", "walking"),
    legend: wf("ink_01", "legend"), smashed: wf("ink_01", "smashed"), wall: wf("ink_01", "wall"), mishap: wf("ink_01", "mishap"),
    century: sf("ink_02"), y1888: wf("ink_02", "1888"), bertha: wf("ink_02", "bertha"), without: wf("ink_02", "without"), drives: wf("ink_02", "drives"),
    hundred: wf("ink_02", "hundred"), fuel: wf("ink_02", "fuel"), pharmacy: wf("ink_02", "pharmacy"),
    sons: wf("ink_02", "sons"), brakes: wf("ink_02", "brakes"), shoemaker: wf("ink_02", "shoemaker"), leather: wf("ink_02", "leather"), according: wf("ink_02", "according"),
    light0: sf("ink_light"), london: wf("ink_light", "london"), y1868: wf("ink_light", "1868"), light: wf("ink_light", "light"), parliament: wf("ink_light", "parliament"),
    gas: wf("ink_light", "gas"), weeks: wf("ink_light", "weeks"), explodes: wf("ink_light", "explodes"), injuring: wf("ink_light", "injuring"),
    pat0: sf("ink_patent"), y1886: wf("ink_patent", "1886"), karl: wf("ink_patent", "karl"), patents: wf("ink_patent", "patents"), born: wf("ink_patent", "born"), hardly: wf("ink_patent", "hardly"),
  };
  // scenes on the scroll, 2200 px apart; the camera unrolls between them
  const SC = 2200;
  const stops: number[] = [t0, A.nic - 6, A.top - 6, A.legend - 6, A.light0 - 4, A.pat0 - 4, A.century - 4, A.drives - 6, A.fuel - 6, A.brakes - 6];
  let idx = 0; stops.forEach((s, i) => { if (f >= s) idx = i; });
  const pan = idx === 0 ? 0 : lerp(f, stops[idx], stops[idx] + 20, (idx - 1) * SC, idx * SC, Easing.inOut(Easing.cubic));
  const local = f - stops[idx];
  const camX = pan + local * 0.5;           // slow drift inside a scene
  const camZ = 1 + Math.min(local, 200) * 0.0004;
  const sh0 = shake(f, A.wall, 24, 16), sh1 = shake(f, A.explodes, 30, 18); const sh = { x: sh0.x + sh1.x, y: sh0.y + sh1.y };
  const X = (i: number) => i * SC;           // scene origin on the scroll
  const wagX = X(3) + 80 + lerp(f, A.legend, A.wall, 0, 420, Easing.in(Easing.quad));
  const crashed = f >= A.wall;
  const rp = lerp(f, A.drives + 4, A.fuel - 10, 0, 1, Easing.inOut(Easing.sin));
  const routeX = (p: number) => X(7) + 160 + p * 1560, routeY = (p: number) => 700 - Math.sin(p * Math.PI * 2.1) * 80 - p * 70;
  const visible = (i: number) => Math.abs(i * SC - camX) < SC + 200;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <rect width={W} height={H} fill={PAPER} />
        <rect width={W} height={H} filter="url(#paperf)" />
        <g style={{ mixBlendMode: "multiply" }} transform={`translate(${sh.x + W / 2} ${sh.y + H * 0.6}) scale(${camZ}) translate(${-W / 2} ${-H * 0.6})`}>
          {/* far layer (parallax 0.45) */}
          <g transform={`translate(${-camX * 0.45} 0)`}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (Math.abs(i * SC * 0.45 - camX * 0.45) < SC ? <g key={i} transform={`translate(${i * SC * 0.45} 0)`}><Land id={`L${i}`} f={f} a={i === 0 ? t0 : stops[i] - 10} /></g> : null))}
          </g>
          {/* main layer */}
          <g transform={`translate(${-camX} 0)`}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (visible(i) ? <g key={i} transform={`translate(${X(i)} 0)`}><Ground id={`G${i}`} f={f} a={i === 0 ? t0 + 4 : stops[i]} /></g> : null))}
            {/* S0 Paris: roofs + two towers + pines */}
            {visible(0) && <g>
              {[0, 1, 2, 3, 4, 5].map((i) => <House key={i} id={`p${i}`} f={f} a={A.paris + 3 + i * 3} x={430 + i * 210} y={862} w={170 + (i % 2) * 40} h={150 + (i % 3) * 55} />)}
              <g opacity={fade(f, A.paris + 14, 14)}>
                {[0, 1].map((k) => <g key={k}><Mass id={`tw${k}`} d={`M${1530 + k * 150} 862 L${1530 + k * 150} 380 L${1630 + k * 150} 380 L${1630 + k * 150} 862 Z`} tone={TONE.zhong} fade={[0, 1.05]} />
                  <BS seed={`twe${k}`} pts={[[1530 + k * 150, 380], [1580 + k * 150, 372], [1630 + k * 150, 380]]} w={12} tone={TONE.jiao} dry={0.3} prof="even" bristles={6} wet={false} prog={pg(f, A.paris + 18, 8)} /></g>)}
                <Mass id="nave" d="M1630 862 L1630 560 L1680 560 L1680 862 Z" tone={TONE.dan} fade={[0, 1]} />
              </g>
              <Pine x={300} y={865} s={1.6} prog={pg(f, A.paris + 6, 24)} />
            </g>}
            {/* S1 Cugnot + fardier (mid shot) */}
            {visible(1) && <g>
              <Fardier id="c1" f={f} a={A.nic + 2} x={X(1) + 260} y={866} s={1.25} steam={f > A.cannon + 6 ? 1 : 0} cannon={A.cannon} />
              <XFig id="cug" f={f} a={A.nic} x={X(1) + 1600} y={868} s={2.7} hat="tricorn" flip arm="out" />
            </g>}
            {/* S2 walking pace: wagon crawls, a walker overtakes it, snail close-up */}
            {visible(2) && <g>
              <Fardier id="c2" f={f} a={A.top - 8} x={X(2) + 160 + Math.max(0, f - A.top) * 0.55} y={866} s={0.8} steam={1} roll={Math.max(0, f - A.top) * 0.012} />
              <XFig id="walker" f={f} a={A.walking - 6} x={X(2) + 700 + Math.max(0, f - A.walking) * 1.6} y={868} s={2.0} walk hat="cap" />
              <g transform={`translate(${X(2) + 1500 + Math.max(0, f - A.walking) * 0.2} 990) scale(2.4)`} opacity={fade(f, A.walking, 10)}>
                <BS seed="snail" pts={circ(0, -30, 26, 20, 0, Math.PI * 3.4).map(([x, y], i) => [x * (1 - i / 40), y * (1 - i / 40) - 0] as Pt)} w={6} tone={TONE.nong} dry={0.3} prof="even" bristles={4} wet={false} prog={pg(f, A.walking, 12)} />
                <BS seed="snailb" pts={[[-40, 0], [10, -2], [50, -4], [62, -24]]} w={9} tone={TONE.zhong} dry={0.3} loaded={1} bristles={5} wet={false} prog={pg(f, A.walking + 4, 10)} />
                <BS seed="snaila" pts={[[58, -22], [64, -46]]} w={2.5} tone={TONE.jiao} dry={0.2} prof="tip" bristles={2} wet={false} prog={pg(f, A.walking + 10, 6)} />
              </g>
            </g>}
            {/* S3 the wall */}
            {visible(3) && <g>
              <g opacity={fade(f, A.legend - 6, 10)}>
                <Mass id="wallm" d={`M${X(3) + 1300} 870 L${X(3) + 1300} 330 L${X(3) + 1720} 316 L${X(3) + 1730} 870 Z`} tone={TONE.dan} fade={[0, 1.1]} />
                {[...Array(10)].map((_, r) => [...Array(5)].map((__, c) => {
                  const bx = X(3) + 1306 + c * 84 + (r % 2 ? 42 : 0) - (r % 2 && c === 4 ? 42 : 0), by = 868 - (r + 1) * 52;
                  return f >= A.legend - 6 + r + c ? <path key={r + "-" + c} d={`M${bx} ${by + 4} L${bx + 78} ${by + 2} L${bx + 77} ${by + 48} L${bx + 1} ${by + 49} Z`} fill={INKC} fillOpacity={TONE.dan * (0.5 + rnd(`b${r}${c}`) * 0.6)} stroke={INKC} strokeOpacity={TONE.zhong} strokeWidth={3} filter="url(#edge)" /> : null;
                }))}
              </g>
              <g transform={`rotate(${crashed ? -5 : 0} ${wagX + 900} 866)`}>
                <Fardier id="c3" f={f} a={A.legend - 8} x={wagX} y={866} s={1.05} steam={1} roll={Math.max(0, f - A.legend) * 0.06} />
              </g>
              {crashed && <g>
                <circle cx={X(3) + 1310} cy={560} r={40 + Math.pow(Math.max(0, f - A.wall) / 30, 0.6) * 260} fill={INKC} fillOpacity={0.16 * Math.max(0, 1 - (f - A.wall) / 50)} filter="url(#bloom)" />
                {[...Array(22)].map((_, i) => { const an = rnd(`sa${i}`) * Math.PI * 2, d = (60 + rnd(`sd${i}`) * 300) * lerp(f, A.wall, A.wall + 6, 0, 1, Easing.out(Easing.cubic)); return <path key={i} d={blot(X(3) + 1300 + Math.cos(an) * d, 560 + Math.sin(an) * d * 0.8, 6 + rnd(`ss${i}`) * 20, `spl${i}`)} fill={INKC} fillOpacity={TONE.nong} filter="url(#edge)" />; })}
                {[0, 1, 2, 3, 4, 5].map((i) => { const k = lerp(f, A.wall, A.wall + 26, 0, 1, Easing.out(Easing.quad)); return <path key={i} d={blot(X(3) + 1320 + i * 40 + k * (60 + i * 30), 520 + i * 50 + k * k * 320, 18, `brk${i}`)} fill={INKC} fillOpacity={TONE.zhong} />; })}
              </g>}
            </g>}
            {/* S4 1888: house (Karl asleep), Motorwagen, Bertha + boys */}
            {visible(6) && <g>
              <House id="karl" f={f} a={A.century} x={X(6) + 120} y={864} w={460} h={360} win={false} />
              <path d={`M${X(6) + 280} 600 h140 v120 h-140 Z`} fill={INKC} fillOpacity={f >= A.without ? TONE.zhong : TONE.dan * fade(f, A.century + 8)} filter="url(#bleed)" />
              {f >= A.without && [0, 1].map((i) => { const k = ((f - A.without + i * 16) % 32) / 32; return <text key={i} x={X(6) + 440 + k * 60} y={590 - k * 90} fontFamily={F.brush} fontSize={50 + k * 30} fill={INKC} fillOpacity={0.8 * (1 - k)}>z</text>; })}
              <Motorwagen id="m4" f={f} a={A.y1888} x={X(6) + 860} y={866} s={1.35} />
              <XFig id="bertha" f={f} a={A.bertha} x={X(6) + 1440} y={868} s={2.8} hat="bonnet" skirt />
              <XFig id="eugen" f={f} a={A.bertha + 8} x={X(6) + 1630} y={868} s={2.0} hat="cap" />
              <XFig id="richard" f={f} a={A.bertha + 12} x={X(6) + 1760} y={868} s={1.8} hat="cap" />
            </g>}
            {/* S5 the route */}
            {visible(7) && <g>
              {[0, 1, 2, 3].map((i) => <Mass key={i} id={`hill${i}`} d={`M${X(7) + i * 520 - 100} 900 Q${X(7) + i * 520 + 160} ${560 + (i % 2) * 70} ${X(7) + i * 520 + 460} 900 Z`} tone={TONE.dan * 0.8} fade={[0, 0.8]} />)}
              {[0, 1, 2, 3, 4].map((i) => <Pine key={i} x={X(7) + 180 + i * 380} y={880 - (i % 2) * 30} s={0.9} prog={pg(f, A.drives + i * 3, 14)} />)}
              <path d={[...Array(41)].map((_, i) => `${i ? "L" : "M"}${routeX(i / 40)} ${routeY(i / 40)}`).join(" ")} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rp} fill="none" stroke={VERM} strokeWidth={10} strokeLinecap="round" filter="url(#inkEdge)" opacity={0.9} />
              {[0, 1].map((k) => <circle key={k} cx={routeX(k)} cy={routeY(k)} r={16} fill={VERM} opacity={rp >= k ? 0.9 : 0} />)}
              {f >= A.drives && <Motorwagen id="m5" f={f} a={A.drives - 30} x={routeX(rp) - 60} y={routeY(rp) + 14} s={0.45} roll={f * 0.25} riders />}
            </g>}
            {/* S6 pharmacy */}
            {visible(8) && <g>
              <House id="pharm" f={f} a={A.fuel - 4} x={X(8) + 380} y={864} w={760} h={440} win={false} />
              <path d={`M${X(8) + 520} 560 h480 v220 h-480 Z`} fill={INKC} fillOpacity={TONE.qing * fade(f, A.fuel, 10)} filter="url(#bleed)" />
              {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${X(8) + 570 + i * 110} 770)`} opacity={fade(f, A.pharmacy - 8 + i * 3, 8)}>
                <Mass id={`bt${i}`} d="M0 0 L0 -80 Q0 -104 18 -110 L18 -140 L40 -140 L40 -110 Q58 -104 58 -80 L58 0 Z" tone={TONE.zhong} fade={[0.2, 1.2]} />
                <BS seed={`btl${i}`} pts={[[0, 0], [0, -80], [18, -110], [18, -140]]} w={4} tone={TONE.jiao} dry={0.2} prof="even" bristles={3} wet={false} prog={pg(f, A.pharmacy - 8 + i * 3, 8)} />
              </g>)}
              <XFig id="bertha2" f={f} a={A.fuel} x={X(8) + 1500} y={868} s={2.8} hat="bonnet" skirt flip arm="out" />
            </g>}
            {/* S4 London 1868: the gas traffic light */}
            {visible(4) && <g>
              <g opacity={fade(f, A.london, 14)}>
                <Mass id="bigben" d={`M${X(4) + 1380} 866 L${X(4) + 1380} 300 L${X(4) + 1420} 220 L${X(4) + 1460} 120 L${X(4) + 1500} 220 L${X(4) + 1540} 300 L${X(4) + 1540} 866 Z`} tone={TONE.zhong} fade={[0, 1.05]} />
                <circle cx={X(4) + 1460} cy={360} r={46} fill={PAPER} opacity={0.8} />
                <BS seed="bbc" pts={circ(X(4) + 1460, 360, 46, 18)} w={6} tone={TONE.jiao} dry={0.3} prof="even" bristles={4} wet={false} prog={pg(f, A.london + 6, 10)} />
                {[0, 1, 2].map((i) => <House key={i} id={`ld${i}`} f={f} a={A.london + 4 + i * 3} x={X(4) + 1580 + i * 150} y={866} w={140} h={200 + i * 30} />)}
                <Mass id="parl" d={`M${X(4) + 900} 866 L${X(4) + 900} 600 L${X(4) + 1380} 600 L${X(4) + 1380} 866 Z`} tone={TONE.dan * 0.8} fade={[0, 1]} />
                {[...Array(8)].map((_, i) => <BS key={i} seed={`pw${i}`} pts={[[X(4) + 930 + i * 58, 640], [X(4) + 930 + i * 58, 700]]} w={8} tone={TONE.nong} dry={0.4} prof="even" bristles={3} wet={false} prog={pg(f, A.parliament + i, 6)} />)}
              </g>
              {/* the signal: pole, semaphore arms, gas lamp */}
              {f < A.explodes + 4 && <g>
                <BS seed="pole" pts={[[X(4) + 560, 866], [X(4) + 562, 520], [X(4) + 560, 330]]} w={16} tone={TONE.jiao} dry={0.25} prof="even" bristles={6} wet={false} prog={pg(f, A.light, 12)} />
                <BS seed="arm1" pts={[[X(4) + 560, 360], [X(4) + 700, 330]]} w={12} tone={TONE.nong} dry={0.3} prof="even" bristles={5} wet={false} prog={pg(f, A.light + 8, 8)} />
                <BS seed="arm2" pts={[[X(4) + 560, 360], [X(4) + 420, 330]]} w={12} tone={TONE.nong} dry={0.3} prof="even" bristles={5} wet={false} prog={pg(f, A.light + 10, 8)} />
                <path d={blot(X(4) + 560, 300, 30, "lamp")} fill={INKC} fillOpacity={TONE.nong * fade(f, A.light + 12, 8)} />
                {f >= A.gas && <circle cx={X(4) + 560} cy={300} r={22 + Math.sin(f / 2) * 4} fill={VERM} opacity={0.85} filter="url(#bleed)" />}
              </g>}
              <XFig id="bobby68" f={f} a={A.light + 4} x={X(4) + 760 + (f >= A.explodes ? lerp(f, A.explodes, A.explodes + 10, 0, 140, Easing.out(Easing.cubic)) : 0)} y={868} s={2.4} hat="cap" arm={f >= A.explodes ? "up" : "out"} flip />
              {f >= A.explodes && <g>
                <circle cx={X(4) + 560} cy={420} r={40 + Math.pow(Math.max(0, f - A.explodes) / 30, 0.6) * 340} fill={INKC} fillOpacity={0.2 * Math.max(0, 1 - (f - A.explodes) / 50)} filter="url(#bloom)" />
                <circle cx={X(4) + 560} cy={330} r={30 + Math.min(1, (f - A.explodes) / 6) * 160} fill={VERM} opacity={0.55 * Math.max(0, 1 - (f - A.explodes) / 24)} filter="url(#bloom)" />
                {[...Array(26)].map((_, i) => { const an = rnd(`ex${i}`) * Math.PI * 2, d = (60 + rnd(`ed${i}`) * 380) * lerp(f, A.explodes, A.explodes + 6, 0, 1, Easing.out(Easing.cubic)); return <path key={i} d={blot(X(4) + 560 + Math.cos(an) * d, 360 + Math.sin(an) * d * 0.8, 6 + rnd(`es${i}`) * 22, `exs${i}`)} fill={INKC} fillOpacity={TONE.nong} filter="url(#edge)" />; })}
                {[0, 1, 2].map((i) => { const k = lerp(f, A.explodes, A.explodes + 30, 0, 1, Easing.out(Easing.quad)); return <path key={i} d={blot(X(4) + 560 + (i - 1) * 90 * k, 330 + k * k * 520, 16, `pc${i}`)} fill={INKC} fillOpacity={TONE.zhong} />; })}
              </g>}
            </g>}
            {/* S5 1886: the patent */}
            {visible(5) && <g>
              <g opacity={fade(f, A.pat0, 12)}>
                <rect x={X(5) + 560} y={150} width={820} height={620} fill={PAPER} stroke={INKC} strokeOpacity={0.5} strokeWidth={4} filter="url(#edge)" />
                <BS seed="pb1" pts={[[X(5) + 590, 180], [X(5) + 1350, 182]]} w={8} tone={TONE.nong} dry={0.4} prof="even" bristles={4} wet={false} prog={pg(f, A.pat0 + 2, 10)} />
                <BS seed="pb2" pts={[[X(5) + 590, 740], [X(5) + 1350, 742]]} w={8} tone={TONE.nong} dry={0.4} prof="even" bristles={4} wet={false} prog={pg(f, A.pat0 + 6, 10)} />
                {[0, 1, 2, 3].map((i) => <BS key={i} seed={`pl${i}`} pts={[[X(5) + 620, 620 + i * 26], [X(5) + 1320 - i * 60, 622 + i * 26]]} w={3} tone={TONE.dan} dry={0.5} prof="even" bristles={2} wet={false} prog={pg(f, A.patents + i * 2, 8)} />)}
              </g>
              <Motorwagen id="pm" f={f} a={A.patents} x={X(5) + 820} y={560} s={0.95} />
              {f >= A.hardly && [0, 1, 2].map((i) => <XFig key={i} id={`pass${i}`} f={f} a={A.hardly + i * 4} x={X(5) + 1700 - (f - A.hardly - i * 4) * 2.2 - i * 200} y={868} s={2.1} hat={i === 1 ? "bonnet" : i === 2 ? "tricorn" : "cap"} skirt={i === 1} walk flip />)}
            </g>}
            {/* S9 brakes: a shoemaker nails leather onto the brake block */}
            {visible(9) && (() => {
              const hits = Math.max(0, Math.floor((f - A.shoemaker) / 9)), up = f >= A.shoemaker && ((f - A.shoemaker) % 9) < 4;
              return <g>
                <House id="cob" f={f} a={A.brakes - 6} x={X(9) + 1300} y={864} w={480} h={340} win />
                <g opacity={fade(f, A.brakes - 2, 10)}>
                  <Mass id="block" d={`M${X(9) + 420} 760 Q${X(9) + 700} 640 ${X(9) + 980} 760 L${X(9) + 960} 830 Q${X(9) + 700} 720 ${X(9) + 440} 830 Z`} tone={TONE.dan} fade={[0, 1.1]} />
                  <BS seed="blk" pts={[[X(9) + 420, 760], [X(9) + 700, 642], [X(9) + 980, 760]]} w={12} tone={TONE.nong} dry={0.3} prof="even" bristles={6} wet={false} prog={pg(f, A.brakes, 10)} />
                </g>
                {f >= A.leather && <BS seed="lth" pts={[[X(9) + 440, 742], [X(9) + 700, 626], [X(9) + 960, 742]]} w={26} tone={TONE.jiao} dry={0.15} loaded={1} bristles={10} prog={pg(f, A.leather, 10)} />}
                {[...Array(Math.min(7, hits))].map((_, i) => <path key={i} d={blot(X(9) + 470 + i * 75, 744 - Math.sin((i + 0.5) / 7 * Math.PI) * 110, 7, `nail${i}`)} fill={INKC} fillOpacity={TONE.jiao} />)}
                <XFig id="cobbler" f={f} a={A.shoemaker - 4} x={X(9) + 1120} y={868} s={2.6} hat="cap" arm={up ? "up" : "out"} flip />
              </g>;
            })()}
          </g>
          {/* near mist (parallax 1.5) */}
          <g transform={`translate(${-camX * 1.5} 0)`}>
            {[...Array(18)].map((_, i) => <ellipse key={i} cx={i * 1300 + 300} cy={1000 + (i % 2) * 30} rx={720} ry={95} fill={PAPER} opacity={0.82} filter="url(#mist)" />)}
          </g>
        </g>
        <rect width={W} height={H} fill="url(#inkvig)" />
        <defs><radialGradient id="inkvig" cx="50%" cy="50%" r="70%"><stop offset="0.6" stopColor="#3b2f20" stopOpacity={0} /><stop offset="1" stopColor="#3b2f20" stopOpacity={0.24} /></radialGradient></defs>
      </svg>
      {/* inscriptions (screen space) */}
      {f < A.nic + 10 && <><BrushText text="Paris" f={f} a={A.paris} x={110} y={90} size={120} vertical /><Seal text="1769" f={f} a={A.paris + 10} x={262} y={190} size={110} vertical /></>}
      {f >= A.nic && f < A.top - 6 && <><BrushText text="Nicolas-Joseph Cugnot" f={f} a={A.nic + 4} x={1820} y={120} size={74} o={0.88} align="right" /><BrushText text="a steam wagon to pull cannons" f={f} a={A.cannon - 4} x={1820} y={215} size={48} o={0.6} align="right" /></>}
      {f >= A.top && f < A.legend - 6 && <><BrushText text="top speed" f={f} a={A.top} x={960} y={110} size={64} o={0.65} align="center" /><BrushText text="≈ 4 km/h" f={f} a={A.walking} x={960} y={180} size={170} align="center" /></>}
      {f >= A.legend && f < A.light0 - 4 && <Seal text="LEGEND SAYS…" f={f} a={A.legend} x={440} y={190} size={110} rot={-6} />}
      {f >= A.century && f < A.drives - 6 && <><BrushText text="Mannheim" f={f} a={A.century + 6} x={1790} y={70} size={84} vertical /><Seal text="1888" f={f} a={A.y1888} x={1680} y={190} size={104} vertical /></>}
      {f >= A.bertha && f < A.drives - 6 && <BrushText text="Bertha Benz" f={f} a={A.bertha + 2} x={760} y={150} size={110} />}
      {f >= A.without && f < A.drives - 6 && <Seal text="without asking" f={f} a={A.without + 4} x={1010} y={330} size={78} rot={5} />}
      {f >= A.london && f < A.pat0 - 4 && <><BrushText text="London" f={f} a={A.london} x={110} y={80} size={110} vertical /><Seal text="1868" f={f} a={A.y1868} x={250} y={180} size={104} vertical /></>}
      {f >= A.light && f < A.explodes && <BrushText text="the first traffic light" f={f} a={A.light + 2} x={1820} y={110} size={64} o={0.8} align="right" />}
      {f >= A.gas && f < A.explodes && <Seal text="GAS-POWERED" f={f} a={A.gas} x={1500} y={230} size={80} rot={4} />}
      {f >= A.weeks && f < A.explodes && <BrushText text="weeks later…" f={f} a={A.weeks} x={1820} y={300} size={58} o={0.6} align="right" />}
      {f >= A.explodes && f < A.pat0 - 4 && <BrushText text="BOOM" f={f} a={A.explodes} x={1250} y={120} size={200} />}
      {f >= A.pat0 && f < A.century - 4 && <><BrushText text="Karl Benz" f={f} a={A.karl} x={960} y={40} size={84} align="center" /><Seal text="PATENT № 37435 · 1886" f={f} a={A.patents + 6} x={1510} y={760} size={70} rot={-5} /></>}
      {f >= A.born && f < A.hardly && <BrushText text="the car is born" f={f} a={A.born} x={960} y={860} size={70} o={0.75} align="center" />}
      {f >= A.hardly && f < A.century - 4 && <BrushText text="…anyone?" f={f} a={A.hardly + 4} x={180} y={200} size={110} />}
      {f >= A.brakes && <BrushText text="worn-out brakes" f={f} a={A.brakes} x={130} y={120} size={90} />}
      {f >= A.leather && <BrushText text="+ leather" f={f} a={A.leather + 2} x={130} y={230} size={90} o={0.7} />}
      {f >= A.according && <Seal text="AN EARLY BRAKE LINING" f={f} a={A.according + 10} x={1400} y={190} size={78} rot={-3} />}
      {f >= A.sons && f < A.drives - 6 && <Seal text="+ 2 sons" f={f} a={A.sons} x={1700} y={420} size={70} rot={6} />}
      {f >= A.drives && f < A.fuel - 6 && <BrushText text="≈ 100 km" f={f} a={A.hundred} x={960} y={120} size={170} align="center" />}
      {f >= A.fuel && f < A.brakes - 6 && <><BrushText text="fuel?" f={f} a={A.fuel} x={130} y={130} size={130} /><Seal text="PHARMACY · WIESLOCH" f={f} a={A.pharmacy} x={1500} y={190} size={80} rot={-3} /></>}
    </AbsoluteFill>
  );
};
