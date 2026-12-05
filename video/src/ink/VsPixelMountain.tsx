/**
 * DUMB IDEA vs. LIFE CHANGING #1 – "A Dollar a Pixel vs. A Hammer and a Mountain" (ink wash, 9:16, 24 fps).
 * Alex Tew's Million Dollar Homepage (2005) vs. Dashrath Manjhi, the "Mountain Man" (1959–1982).
 * Style grammar: Lemo-Opuscar ink-wash STYLE.md; engine: ./InkProto + helpers from ./PetRockInk.
 */
import React from "react";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-sc/600.css";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, Easing } from "remotion";
import { WORDS } from "../timing";
import { talk } from "../presenter/Bouncy";
import { Stroke, Mass, blot, TONE, PAPER, INKC, VERM, type Pt } from "./InkProto";
import { Man, InkBouncy, Stamp, Write, Counter, Inscriptions, stampShake } from "./PetRockInk";

export const VS_FPS = 24;
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const wt = (txt: string, nth = 0) => WORDS.filter((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, "") === txt)[nth]?.start ?? 0;
const segS = (id: string) => WORDS.find((w) => w.segment === id)?.start ?? 0;
const segE = (id: string) => Math.max(0, ...WORDS.filter((w) => w.segment === id).map((w) => w.end));
const F = (s: number) => Math.round(s * VS_FPS);
const on2 = (f: number) => Math.floor(f / 2) * 2;
const OUTRO_AT = segE("b1") + 0.5;
export const VS_LEN = F(OUTRO_AT + 3.4);

const T = {
  n2: segS("n2") - 0.15, pixel: wt("pixel"), n3: segS("n3") - 0.15, laughed: wt("laughed"), bought: wt("bought"), about: wt("about"), gone: wt("gone"), ebay: wt("ebay"), made: wt("made"), dollars: wt("dollars"),
  n4: segS("n4") - 0.2, falls: wt("falls"), seventy: wt("seventy"), around: wt("around"), she: wt("she"), n5: segS("n5") - 0.15, hammer: wt("hammer", 1), twenty: wt("twentytwo"), n6: segS("n6") - 0.15, straight: wt("straight"),
  b1: segS("b1") - 0.15, pixels2: wt("pixels", 1), mountain3: wt("mountain", 3),
};

// ---------------------------------------------------------------- pieces
/** the homepage grid painted in ink; `fill` 0..1 = share of cells bought (tiny ink "ads") */
const PixelGrid: React.FC<{ x: number; y: number; size: number; n?: number; prog: number; fill: number; seed?: string }> = ({ x, y, size, n = 16, prog, fill, seed = "g" }) => {
  const c = size / n;
  const cells: React.ReactNode[] = [];
  const total = n * n, filled = Math.floor(total * fill);
  for (let k = 0; k < filled; k++) {
    const idx = Math.floor(random(`${seed}o${k}`) * 1e9) % total; // order is shuffled but deterministic
    const i = idx % n, j = Math.floor(idx / n);
    const tone = [TONE.jiao, TONE.nong, TONE.zhong, TONE.dan][Math.floor(random(`${seed}t${idx}`) * 4)];
    cells.push(<rect key={k} x={x + i * c + 2} y={y + j * c + 2} width={c - 4} height={c - 4} fill={INKC} fillOpacity={tone} />);
  }
  return (
    <g>
      {[...Array(n + 1)].map((_, k) => <Stroke key={`h${k}`} seed={`${seed}h${k}`} pts={[[x, y + k * c], [x + size / 2, y + k * c], [x + size, y + k * c]]} w={k % 4 === 0 ? 4 : 2.5} tone={TONE.dan} dry={0.3} prof="even" bristles={3} wet={false} prog={interpolate(prog, [k / (n + 1) * 0.5, k / (n + 1) * 0.5 + 0.3], [0, 1], clamp)} />)}
      {[...Array(n + 1)].map((_, k) => <Stroke key={`v${k}`} seed={`${seed}v${k}`} pts={[[x + k * c, y], [x + k * c, y + size / 2], [x + k * c, y + size]]} w={k % 4 === 0 ? 4 : 2.5} tone={TONE.dan} dry={0.3} prof="even" bristles={3} wet={false} prog={interpolate(prog, [0.3 + k / (n + 1) * 0.5, 0.6 + k / (n + 1) * 0.4], [0, 1], clamp)} />)}
      <g filter="url(#edge)">{cells}</g>
    </g>
  );
};
/** the mountain: big pale mass, textured near edge, moss dots; `split` 0..1 opens a path through its middle */
const Mountain: React.FC<{ cx: number; base: number; w: number; h: number; split?: number; seed?: string }> = ({ cx, base, w, h, split = 0, seed = "mt" }) => {
  // natural ridge: two shoulders and a main peak, rough edge; a pass is cut through the foot (`split`)
  const ridgeY = (x: number) => {
    const u = (x - cx) / (w / 2);
    const peak = Math.exp(-Math.pow(u * 1.25, 2)) * h;
    const sh = Math.exp(-Math.pow((u + 0.55) * 3, 2)) * h * 0.22 + Math.exp(-Math.pow((u - 0.6) * 2.6, 2)) * h * 0.3;
    return base - Math.max(0, peak + sh - h * 0.06) - (random(`${seed}${Math.round(x / 14)}`) - 0.5) * 14;
  };
  const pts: Pt[] = []; for (let x = cx - w / 2; x <= cx + w / 2; x += 14) pts.push([x, ridgeY(x)]);
  const d = `M${cx - w / 2} ${base + 40} L` + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L") + ` L${cx + w / 2} ${base + 40} Z`;
  const edgeL = pts.filter((_, i) => i % 4 === 0 && pts[i][0] <= cx + 10);
  const edgeR = pts.filter((_, i) => i % 4 === 0 && pts[i][0] >= cx - 10);
  const gap = 26 + split * 30, passH = h * 0.34 * Math.min(1, split * 1.4);
  return (
    <g>
      <Mass id={`${seed}m`} d={d} tone={TONE.dan * 1.05} fade={[0.05, 1.05]} />
      <Stroke seed={`${seed}ridgeL`} pts={edgeL} w={13} tone={TONE.nong} dry={0.42} loaded={-1} prof="brush" bristles={10} />
      <Stroke seed={`${seed}ridgeR`} pts={edgeR} w={11} tone={TONE.zhong} dry={0.48} loaded={1} prof="brush" bristles={10} />
      {[...Array(10)].map((_, k) => { const sd = k % 2 ? 1 : -1; const xx = cx + sd * (60 + random(`${seed}cx${k}`) * w * 0.3); const yy = Math.max(ridgeY(xx) + 40, base - h * (0.15 + random(`${seed}cy${k}`) * 0.5)); return <Stroke key={k} seed={`${seed}cun${k}`} pts={[[xx, yy], [xx - sd * 16, yy + 64]]} w={8} tone={TONE.zhong} dry={0.6} prof="nail" bristles={6} wet={false} />; })}
      {[...Array(16)].map((_, k) => { const xx = cx + (random(`${seed}mx${k}`) - 0.5) * w * 0.6; return <circle key={k} cx={xx} cy={ridgeY(xx) + 10 + random(`${seed}my${k}`) * 30} r={3 + random(`${seed}mr${k}`) * 4} fill={INKC} fillOpacity={TONE.jiao} />; })}
      {split > 0.02 && (
        <g>
          <path d={`M${cx - gap / 2 - 10} ${base + 30} L${cx - gap / 2} ${base - passH} L${cx + gap / 2} ${base - passH} L${cx + gap / 2 + 10} ${base + 30} Z`} fill={PAPER} />
          <Stroke seed={`${seed}passL`} pts={[[cx - gap / 2 - 10, base + 20], [cx - gap / 2 - 2, base - passH * 0.5], [cx - gap / 2, base - passH]]} w={6} tone={TONE.nong} dry={0.5} prof="even" bristles={4} wet={false} />
          <Stroke seed={`${seed}passR`} pts={[[cx + gap / 2 + 10, base + 20], [cx + gap / 2 + 2, base - passH * 0.5], [cx + gap / 2, base - passH]]} w={6} tone={TONE.nong} dry={0.5} prof="even" bristles={4} wet={false} />
        </g>
      )}
    </g>
  );
};
const VsSeal: React.FC<{ x: number; y: number; f: number; at: number; s?: number }> = ({ x, y, f, at, s = 1 }) => <Stamp at={at} text="VS" x={x} y={y} rot={-4} size={86 * s} f={f} />;

// ---------------------------------------------------------------- scenes
type ScP = { lf: number; f: number };
const S0: React.FC<ScP> = ({ f }) => (
  <g>
    <Write x={540} y={250} at={0} f={f} size={92} anchor="middle" italic={false}>$1 A PIXEL…</Write>
    <PixelGrid x={340} y={330} size={400} n={10} prog={interpolate(f, [2, 30], [0, 1], clamp)} fill={interpolate(f, [20, 90], [0, 0.35], clamp)} seed="s0" />
    <VsSeal x={540} y={890} f={f} at={6} />
    <Mountain cx={540} base={1300} w={640} h={320} seed="s0m" />
    <Man x={700} y={1300} s={0.7} arm="lift" f={f} />
    <Write x={540} y={1400} at={6} f={f} size={64} anchor="middle" italic={false}>22 YEARS WITH A HAMMER</Write>
  </g>
);
const S1: React.FC<ScP> = ({ f }) => (
  <g>
    <text x={960} y={260} fontFamily="Cormorant SC" fontWeight={600} fontSize={80} letterSpacing={14} fill={INKC} fillOpacity={0.85} transform="rotate(90 960 260)" filter="url(#edge)">2005</text>
    <Man x={330} y={1180} s={2.0} arm="down" f={f} />
    {/* laptop */}
    <path d="M470 1080 L700 1080 L720 1180 L450 1180 Z" fill="none" stroke={INKC} strokeOpacity={TONE.nong} strokeWidth={6} filter="url(#edge)" />
    <path d="M490 960 L680 960 L700 1080 L470 1080 Z" fill={INKC} fillOpacity={TONE.qing} stroke={INKC} strokeOpacity={TONE.nong} strokeWidth={6} filter="url(#edge)" />
    <Write x={580} y={1040} at={F(T.n2 + 4.5)} f={f} size={40} anchor="middle" italic={false}>$1 / px</Write>
    {f >= F(T.pixel) - 4 && <PixelGrid x={260} y={300} size={560} n={16} prog={interpolate(f, [F(T.pixel) - 4, F(T.pixel) + 16], [0, 1], clamp)} fill={interpolate(f, [F(T.pixel) + 10, F(T.pixel) + 50], [0, 0.04], clamp)} seed="main" />}
  </g>
);
const S2: React.FC<ScP> = ({ f }) => {
  const fill = interpolate(f, [F(T.bought), F(T.gone)], [0.04, 0.999], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <g>
      <PixelGrid x={260} y={300} size={560} n={16} prog={1} fill={f >= F(T.ebay) ? 1 : fill} seed="main" />
      {f >= F(T.laughed) && f < F(T.bought) + 10 && [[150, "HA!"], [880, "HA HA!"], [520, "a PIXEL?"]].map(([x, tx], k) => (
        <g key={k} opacity={interpolate(f - F(T.laughed) - k * 3, [0, 4], [0, 1], clamp)}>
          <Write x={x as number} y={1000 - k * 40} at={0} f={1e9} size={56} anchor="middle">{tx as string}</Write>
        </g>
      ))}
      <Counter x={540} y={1060} from={0} to={999000} at={F(T.about)} dur={F(T.gone - T.about + 0.3)} f={f} size={96} fmt={(v) => (f >= F(T.made) ? "" : `$${Math.round(v).toLocaleString("en-US")}`)} />
      {f >= F(T.made) && <Counter x={540} y={1060} from={999000} to={1037100} at={F(T.made)} dur={F(0.9)} f={f} size={96} fmt={(v) => `$${Math.round(v).toLocaleString("en-US")}`} />}
      <Stamp at={F(T.ebay)} text="LAST 1,000 PX" sub="eBay · $38,100" x={300} y={1210} rot={-6} size={44} f={f} />
      <Stamp at={F(T.dollars)} text="SOLD OUT" x={760} y={1230} rot={7} size={70} f={f} />
    </g>
  );
};
const S3: React.FC<ScP> = ({ f }) => {
  const road = interpolate(f, [F(T.seventy) - 2, F(T.around) + 10], [0, 1], clamp);
  return (
    <g>
      <text x={960} y={250} fontFamily="Cormorant SC" fontWeight={600} fontSize={80} letterSpacing={14} fill={INKC} fillOpacity={0.85} transform="rotate(90 960 250)" filter="url(#edge)">1959</text>
      <Mountain cx={540} base={1180} w={980} h={780} seed="big" />
      {/* village and doctor: the long way round */}
      <Write x={130} y={1270} at={F(T.seventy) - 2} f={f} size={40} anchor="middle" italic={false}>village</Write>
      <Write x={950} y={1270} at={F(T.seventy) + 6} f={f} size={40} anchor="middle" italic={false}>doctor</Write>
      <Stroke seed="road" pts={[[130, 1230], [60, 900], [200, 330], [540, 230], [880, 330], [1020, 900], [950, 1230]]} w={8} tone={TONE.nong} dry={0.6} prof="even" bristles={5} wet={false} prog={road} />
      <Write x={540} y={190} at={F(T.around)} f={f} size={56} anchor="middle">≈ 70 km around</Write>
      <Man x={150} y={1230} s={0.8} arm="down" f={f} />
      {/* she doesn't make it: one drop of ink, in silence */}
      {f >= F(T.she) && <path d={blot(540, 1340, 6 + Math.min(1, (f - F(T.she)) / 10) * 22, "tear")} fill={INKC} fillOpacity={TONE.jiao} filter="url(#bleed)" />}
    </g>
  );
};
const S4: React.FC<ScP> = ({ f }) => {
  const g = on2(f), strike = Math.floor(g / 10) % 2 === 0; // a blow every ~0.8 s, figure on twos
  const split = interpolate(f, [F(T.n5), F(T.twenty) + 18], [0, 0.55], clamp);
  return (
    <g>
      <Mountain cx={540} base={1180} w={980} h={780} split={split} seed="big" />
      <g transform="translate(470 1180) scale(1.15)">
        <Man x={0} y={0} s={1} arm={strike ? "lift" : "down"} f={f} />
      </g>
      {strike && [...Array(6)].map((_, k) => <circle key={k} cx={540 + (random(`ch${g}${k}`) - 0.3) * 90} cy={1040 + (random(`cy${g}${k}`) - 0.5) * 80} r={2 + random(`cr${g}${k}`) * 4} fill={INKC} fillOpacity={TONE.nong} />)}
      <Counter x={540} y={300} from={1960} to={1982} at={F(T.twenty) - 4} dur={F(1.0)} f={f} size={110} fmt={(v) => `${Math.round(v)}`} />
      <Write x={540} y={380} at={F(T.twenty) + 10} f={f} size={56} anchor="middle">22 years</Write>
    </g>
  );
};
const S5: React.FC<ScP> = ({ lf, f }) => {
  const walk = interpolate(lf, [6, 60], [0, 1], clamp);
  return (
    <g transform={`translate(540 960) scale(${interpolate(lf, [0, 50], [1, 0.82], clamp)}) translate(-540 -960)`}>
      <Mountain cx={540} base={1180} w={980} h={780} split={1} seed="big" />
      <Stroke seed="path" pts={[[540, 1300], [540, 1240], [540, 1100]]} w={10} tone={TONE.dan} dry={0.7} prof="even" bristles={5} wet={false} />
      <Man x={540} y={1290 - walk * 120} s={0.62 - walk * 0.3} arm="down" f={f} />
      <Write x={540} y={300} at={F(T.straight) - F(T.n6)} f={lf} size={60} anchor="middle">110 metres · by hand</Write>
    </g>
  );
};
const S6: React.FC<ScP> = ({ f }) => (
  <g>
    <PixelGrid x={380} y={200} size={320} n={16} prog={1} fill={1} seed="main" />
    <Mountain cx={540} base={1360} w={620} h={420} split={1} seed="end" />
    <InkBouncy x={540} y={860} r={110} open={talk(WORDS, f / VS_FPS).open} f={f} wink={f >= F(T.mountain3) + 10} />
    <Stamp at={F(T.pixels2)} text="PIXELS?" x={230} y={640} rot={-8} size={64} f={f} />
    <Stamp at={F(T.mountain3)} text="MOUNTAIN?" x={810} y={1080} rot={7} size={60} f={f} />
  </g>
);
const S7: React.FC<ScP> = ({ lf, f }) => (
  <g>
    <text x={720} y={240} fontFamily="Cormorant SC" fontWeight={600} fontSize={70} letterSpacing={14} fill={INKC} fillOpacity={0.88} transform="rotate(90 720 240)" filter="url(#edge)" opacity={interpolate(lf, [0, 8], [0, 1], clamp)}>DUMB IDEA</text>
    <text x={590} y={240} fontFamily="Cormorant SC" fontWeight={600} fontSize={70} letterSpacing={14} fill={INKC} fillOpacity={0.88} transform="rotate(90 590 240)" filter="url(#edge)" opacity={interpolate(lf, [4, 12], [0, 1], clamp)}>VS LIFE CHANGING</text>
    <Stamp at={F(OUTRO_AT) + 10} text="AI BOUNCE" x={300} y={560} rot={-4} size={70} f={f} sub="follow for more" />
  </g>
);

type Sc = { t: number; C: React.FC<ScP>; focus: Pt };
const SCENES: Sc[] = [
  { t: 0, C: S0, focus: [540, 900] }, { t: T.n2, C: S1, focus: [540, 900] }, { t: T.n3, C: S2, focus: [540, 700] }, { t: T.n4, C: S3, focus: [540, 900] },
  { t: T.n5, C: S4, focus: [540, 1000] }, { t: T.n6, C: S5, focus: [540, 900] }, { t: T.b1, C: S6, focus: [540, 860] }, { t: OUTRO_AT, C: S7, focus: [540, 900] },
];

export const VsPixelMountain: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / VS_FPS;
  const STAMPS = [6, F(T.ebay), F(T.dollars), F(T.pixels2), F(T.mountain3)];
  const shake = stampShake(f, STAMPS);
  const strikeFrames = [...Array(12)].map((_, k) => F(T.n5) + 4 + k * 20).filter((x) => x < F(T.n6));
  const HALF = F(T.n4);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute", transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
        <defs>
          <filter id="paperf" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.004 0.0035" numOctaves="3" seed={4} result="m" />
            <feColorMatrix in="m" values="0 0 0 0 0.45  0 0 0 0 0.40  0 0 0 0 0.32  0 0 0 0.14 0" result="mott" />
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.9" numOctaves="1" seed={9} result="fib" />
            <feColorMatrix in="fib" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0" result="fibw" />
            <feMerge><feMergeNode in="mott" /><feMergeNode in="fibw" /></feMerge>
          </filter>
          <filter id="bleed" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed={2} /><feDisplacementMap in="SourceGraphic" scale="9" result="d" /><feGaussianBlur in="d" stdDeviation="4" /></filter>
          <filter id="edge" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed={5} /><feDisplacementMap in="SourceGraphic" scale="3" /></filter>
          <filter id="tooth"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed={7} result="n" /><feColorMatrix in="n" type="luminanceToAlpha" result="na" /><feComposite in="SourceGraphic" in2="na" operator="out" result="c" /><feGaussianBlur in="c" stdDeviation="0.3" /></filter>
          <filter id="bloom" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed={11} /><feDisplacementMap in="SourceGraphic" scale="70" result="d" /><feGaussianBlur in="d" stdDeviation="3" /></filter>
          <radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset="0.6" stopColor="#3b2f20" stopOpacity={0} /><stop offset="1" stopColor="#3b2f20" stopOpacity={0.24} /></radialGradient>
        </defs>
        <rect width={W} height={H} fill={PAPER} />
        <rect width={W} height={H} filter="url(#paperf)" />
        <g style={{ mixBlendMode: "multiply" }}>
          {SCENES.map((s, i) => {
            const from = F(s.t), to = i + 1 < SCENES.length ? F(SCENES[i + 1].t) : VS_LEN;
            if (f < from || f >= to) return null;
            const lf = f - from;
            const bloomR = interpolate(lf, [0, 10], [0, 2000], { ...clamp, easing: Easing.in(Easing.quad) });
            const push = 1 + Math.min(1, lf / Math.max(1, to - from)) * 0.045;
            return (
              <g key={i} mask={i > 0 && lf < 11 ? `url(#vm${i})` : undefined}>
                {i > 0 && lf < 11 && <mask id={`vm${i}`}><rect width={W} height={H} fill="black" /><circle cx={s.focus[0]} cy={s.focus[1]} r={bloomR} fill="white" filter="url(#bloom)" /></mask>}
                {i > 0 && lf < 11 && <rect width={W} height={H} fill={PAPER} />}
                {i > 0 && lf < 11 && <circle cx={s.focus[0]} cy={s.focus[1]} r={bloomR * 0.98} fill="none" stroke={INKC} strokeOpacity={0.25} strokeWidth={10} filter="url(#bloom)" />}
                <g transform={`translate(${s.focus[0]} ${s.focus[1]}) scale(${push}) translate(${-s.focus[0]} ${-s.focus[1]})`}><s.C lf={lf} f={f} /></g>
              </g>
            );
          })}
        </g>
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
      {t < OUTRO_AT && <Inscriptions t={t} />}
      <div style={{ position: "absolute", right: 40, top: 70, fontFamily: "Cormorant SC", fontWeight: 600, fontSize: 24, letterSpacing: 4, color: INKC, opacity: 0.5 }}>ILLUSTRATION</div>
      <Audio src={staticFile("voiceover.mp3")} />
      {/* playful score for the dumb idea, solemn guqin for the life-changing story; silence after "She doesn't make it" */}
      <Sequence durationInFrames={HALF + 12}><Audio src={staticFile("ink/petrock_music.wav")} volume={(fr) => interpolate(fr, [HALF - 12, HALF + 12], [1, 0], clamp) * (WORDS.some((w) => fr / VS_FPS >= w.start - 0.1 && fr / VS_FPS <= w.end + 0.15) ? 0.38 : 0.85)} /></Sequence>
      <Sequence from={HALF}><Audio src={staticFile("ink/solemn.wav")} volume={(fr) => { const a = (fr + HALF) / VS_FPS; if (a > T.she && a < T.n5 + 0.2) return 0; return (WORDS.some((w) => a >= w.start - 0.1 && a <= w.end + 0.15) ? 0.45 : 0.9) * interpolate(fr, [0, 12], [0, 1], clamp); }} /></Sequence>
      <Sequence from={F(T.b1)}><Audio src={staticFile("ink/petrock_music.wav")} startFrom={F(30)} volume={(fr) => interpolate(fr, [0, 12], [0, 0.5], clamp)} /></Sequence>
      {STAMPS.map((s, k) => <Sequence key={k} from={s}><Audio src={staticFile("ink/seal.wav")} volume={0.75} /></Sequence>)}
      {strikeFrames.map((s, k) => <Sequence key={`h${k}`} from={s}><Audio src={staticFile("ink/stone.wav")} volume={0.35} /></Sequence>)}
      {SCENES.slice(1).map((s, k) => <Sequence key={`b${k}`} from={F(s.t)}><Audio src={staticFile("ink/brush.wav")} volume={0.55} /></Sequence>)}
      <Sequence from={F(T.she)}><Audio src={staticFile("ink/drop.wav")} volume={0.7} /></Sequence>
      <Sequence from={F(OUTRO_AT) + 4}><Audio src={staticFile("brand/outro_vo.mp3")} /></Sequence>
      <Sequence from={F(OUTRO_AT) + 10}><Audio src={staticFile("ink/seal.wav")} volume={0.9} /></Sequence>
    </AbsoluteFill>
  );
};
