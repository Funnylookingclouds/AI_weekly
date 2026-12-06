/**
 * Ink-wash prototype (16:9, 24 fps, ~18 s) – "Move 37", following the Chinese Ink Wash style prompt of
 * Lemo-Opuscar (styles/ink-wash/STYLE.md, github.com/lemomo-ai/lemo-opuscar), re-implemented in our own
 * Remotion/SVG pipeline: procedural rice paper, five ink tones multiplied onto paper, bristle brushstrokes with
 * flying white, loaded strokes, masses that dissolve into mist, xieyi figure, ink blooms, one vermilion seal,
 * inscription subtitles. Figures step on twos (12 fps), camera on ones.
 */
import React from "react";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-sc/600.css";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, Easing } from "remotion";
import { WORDS } from "../timing";

export const INK_FPS = 24;
export const INK_LEN = Math.round(18.2 * INK_FPS);
const W = 1920, H = 1080;
const VO = 2.6;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const PAPER = "#F2ECDE", INKC = "#13110f", VERM = "#B02E22";
export const TONE = { jiao: 0.96, nong: 0.82, zhong: 0.6, dan: 0.34, qing: 0.16 };
const wStart = (seg: string, w?: string) => VO + (WORDS.find((x) => x.segment === seg && (!w || x.word.toLowerCase().startsWith(w)))?.start ?? 0);
const wEnd = (seg: string) => VO + Math.max(0, ...WORDS.filter((x) => x.segment === seg).map((x) => x.end));
const F = (s: number) => Math.round(s * INK_FPS);

// ---------------------------------------------------------------- noise + geometry
const vnoise = (x: number, seed: string) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return random(`${seed}${i}`) * (1 - u) + random(`${seed}${i + 1}`) * u; };
export const fbm = (x: number, seed: string) => vnoise(x, seed) * 0.6 + vnoise(x * 2.3, seed + "b") * 0.3 + vnoise(x * 5.1, seed + "c") * 0.1;
export type Pt = [number, number];
/** Catmull-Rom resample of control points into n points */
export const spline = (c: Pt[], n: number): Pt[] => {
  const out: Pt[] = [];
  for (let k = 0; k < n; k++) {
    const t = (k / (n - 1)) * (c.length - 1), i = Math.min(c.length - 2, Math.floor(t)), u = t - i;
    const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)];
    const f = (a: number, b: number, cc: number, d: number) => 0.5 * (2 * b + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - d) * u * u + (-a + 3 * b - 3 * cc + d) * u * u * u);
    out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
  }
  return out;
};
const normals = (p: Pt[]) => p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l] as Pt; });
const PROFILES: Record<string, (s: number) => number> = {
  brush: (s) => Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.15 + 0.02)), 0.55) * (1 - s * 0.35),
  tip: (s) => Math.pow(Math.sin(Math.PI * s), 1.2),
  even: (s) => Math.min(1, s * 10, (1 - s) * 10),
  nail: (s) => (s < 0.15 ? s / 0.15 : 1 - (s - 0.15) * 0.9),
};

// ---------------------------------------------------------------- the brushstroke
type StrokeP = { pts: Pt[]; w: number; tone: number; dry?: number; prog?: number; seed: string; prof?: keyof typeof PROFILES; bristles?: number; loaded?: number; wet?: boolean };
/**
 * centreline × pressure profile × width noise + bristles whose ink load drops along the stroke and breaks
 * on long-scale noise (flying white). `loaded` (-1..1) darkens one side so the stroke carries its contour.
 */
export const Stroke: React.FC<StrokeP> = ({ pts, w, tone, dry = 0.2, prog = 1, seed, prof = "brush", bristles = 14, loaded = 0, wet = true }) => {
  if (prog <= 0) return null;
  const N = 64, P = spline(pts, N), Nn = normals(P), pr = PROFILES[prof];
  const len = P.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
  const upto = Math.max(2, Math.ceil(N * prog));
  const half = (i: number) => w * 0.5 * pr(i / (N - 1)) * (0.82 + 0.36 * vnoise((i / N) * 6, seed + "w"));
  const L = P.slice(0, upto).map((p, i) => [p[0] + Nn[i][0] * half(i), p[1] + Nn[i][1] * half(i)]);
  const R = P.slice(0, upto).map((p, i) => [p[0] - Nn[i][0] * half(i), p[1] - Nn[i][1] * half(i)]).reverse();
  const body = "M" + [...L, ...R].map((q) => q.join(" ")).join(" L") + " Z";
  const bodyA = tone * Math.pow(1 - dry, 1.6);
  const brs: React.ReactNode[] = [];
  for (let k = 0; k < bristles; k++) {
    const o = (k / (bristles - 1)) * 2 - 1;
    const side = loaded ? 0.55 + 0.45 * (o * Math.sign(loaded)) : 0.75;
    let seg: string[] = [];
    const flush = (key: string) => { if (seg.length > 1) brs.push(<polyline key={key} points={seg.join(" ")} fill="none" stroke={INKC} strokeOpacity={Math.min(1, tone * side * 1.05)} strokeWidth={Math.max(0.8, (w / bristles) * 0.9)} strokeLinecap="round" />); seg = []; };
    for (let i = 0; i < upto; i++) {
      const s = i / (N - 1);
      const load = 1 - s * (0.35 + dry * 0.9);                        // ink runs out along the stroke
      const br = fbm((s * len) / 120 + k * 3.7, seed + "br" + k);     // breaks on normalized arc length × ref length
      const on = br < load - dry * 0.55 + 0.25;
      const x = P[i][0] + Nn[i][0] * half(i) * o * 0.92, y = P[i][1] + Nn[i][1] * half(i) * o * 0.92;
      if (on) seg.push(`${x.toFixed(1)},${y.toFixed(1)}`); else flush(`${k}-${i}`);
    }
    flush(`${k}-end`);
  }
  return (
    <g>
      {wet && bodyA > 0.02 && <path d={body} fill={INKC} fillOpacity={bodyA * 0.55} filter="url(#bleed)" />}
      {bodyA > 0.02 && <path d={body} fill={INKC} fillOpacity={bodyA} filter="url(#edge)" />}
      <g filter="url(#tooth)">{brs}</g>
    </g>
  );
};

/** soft ink mass with jittered edges and a vertical fade (mountains, robes, hats) */
export const Mass: React.FC<{ d: string; tone: number; fade?: [number, number]; id: string; wet?: boolean }> = ({ d, tone, fade = [0, 1], id, wet = true }) => (
  <g>
    <defs><linearGradient id={`mg${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset={fade[0]} stopColor={INKC} stopOpacity={tone} /><stop offset={fade[1]} stopColor={INKC} stopOpacity={0} /></linearGradient></defs>
    <path d={d} fill={`url(#mg${id})`} filter={wet ? "url(#bleed)" : "url(#edge)"} />
  </g>
);
export const blot = (cx: number, cy: number, r: number, seed: string) => "M" + [...Array(28)].map((_, i) => { const a = (i / 28) * Math.PI * 2; const rr = r * (0.86 + 0.28 * fbm(i * 0.6, seed)); return `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`; }).join(" L") + " Z";

// ---------------------------------------------------------------- landscape pieces
export const ridge = (x0: number, x1: number, base: number, peaks: { x: number; h: number; w: number }[], seed: string, rough = 18) => {
  const pts: string[] = [`M${x0} ${base + 200}`];
  for (let x = x0; x <= x1; x += 12) {
    let h = 0; peaks.forEach((p) => { h = Math.max(h, p.h * Math.exp(-Math.abs(x - p.x) / p.w)); });
    h += (fbm(x / 90, seed) - 0.5) * rough * 2;
    pts.push(`L${x} ${(base - h).toFixed(1)}`);
  }
  pts.push(`L${x1} ${base + 200} Z`);
  return pts.join(" ");
};
export const Pine: React.FC<{ x: number; y: number; s?: number; prog?: number }> = ({ x, y, s = 1, prog = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Stroke seed="trunk" pts={[[0, 0], [-14, -70], [10, -140], [-8, -210], [24, -260]]} w={20} tone={TONE.nong} dry={0.35} loaded={1} prog={prog} prof="nail" bristles={10} />
    {[[-6, -120, -1], [6, -190, 1], [20, -250, 1], [-10, -80, -1]].map(([bx, by, dir], k) => (
      <g key={k} opacity={prog > 0.4 + k * 0.12 ? 1 : 0}>
        <Stroke seed={`br${k}`} pts={[[bx, by], [bx + dir * 50, by - 14], [bx + dir * 95, by - 10]]} w={7} tone={TONE.nong} dry={0.4} prof="tip" bristles={5} wet={false} />
        {[...Array(9)].map((_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.28; const cx = bx + dir * 95, cy = by - 10; return <Stroke key={i} seed={`nd${k}${i}`} pts={[[cx, cy], [cx + Math.cos(a) * 34, cy + Math.sin(a) * 22]]} w={4} tone={TONE.jiao} dry={0.5} prof="tip" bristles={3} wet={false} />; })}
      </g>
    ))}
  </g>
);
/** xieyi figure seated at a small board: pale body mass + two loaded strokes + hat (wet mass + burnt brim) */
export const Figure: React.FC<{ x: number; y: number; s?: number; f2: number }> = ({ x, y, s = 1, f2 }) => {
  const br = Math.sin(f2 / 9) * 1.5; // breathing, on twos
  return (
    <g transform={`translate(${x} ${y + br}) scale(${s})`}>
      <Mass id="robe" d="M-30 0 Q-34 -40 -14 -70 Q0 -78 14 -70 Q30 -40 34 0 Z" tone={TONE.dan} fade={[0.1, 1.1]} />
      <Stroke seed="r1" pts={[[-12, -68], [-26, -36], [-32, 0]]} w={7} tone={TONE.nong} dry={0.3} loaded={-1} prof="brush" bristles={6} wet={false} />
      <Stroke seed="r2" pts={[[10, -66], [22, -34], [30, 0]]} w={6} tone={TONE.zhong} dry={0.35} loaded={1} prof="brush" bristles={6} wet={false} />
      <Mass id="hat" d="M-34 -78 Q0 -112 34 -78 Q0 -84 -34 -78 Z" tone={TONE.dan} fade={[0, 1.4]} wet={false} />
      <Stroke seed="brim" pts={[[-36, -78], [0, -82], [36, -78]]} w={3.5} tone={TONE.jiao} dry={0.1} prof="even" bristles={3} wet={false} />
      <Stroke seed="arm" pts={[[8, -48], [34, -30], [52, -24]]} w={4} tone={TONE.jiao} dry={0.2} prof="tip" bristles={3} wet={false} />
      {/* tiny board in front */}
      <path d="M40 -10 L96 -10 L104 4 L34 4 Z" fill="none" stroke={INKC} strokeOpacity={TONE.zhong} strokeWidth={2.5} />
      {[0, 1, 2].map((k) => <circle key={k} cx={52 + k * 15} cy={-3 + (k % 2) * 3} r={3} fill={INKC} fillOpacity={TONE.jiao} />)}
    </g>
  );
};

// ---------------------------------------------------------------- seal (白文, drawn by code)
export const Seal: React.FC<{ x: number; y: number; s?: number; at: number; f: number }> = ({ x, y, s = 1, at, f }) => {
  if (f < at) return null;
  const k = interpolate(f - at, [0, 3, 6], [1.25, 0.97, 1], clamp);
  const sq = "M" + [[0, 0], [100, 0], [100, 100], [0, 100]].flatMap(([a, b], i, arr) => { const [c, d] = arr[(i + 1) % 4]; return [...Array(8)].map((_, j) => { const u = j / 8; return `${a + (c - a) * u + (random(`se${i}${j}`) - 0.5) * 3} ${b + (d - b) * u + (random(`sf${i}${j}`) - 0.5) * 3}`; }); }).join(" L") + " Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} style={{ mixBlendMode: "multiply" }}>
      <path d={sq} fill={VERM} opacity={0.92} filter="url(#edge)" />
      <text x={50} y={46} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={44} fill={PAPER}>AI</text>
      <text x={50} y={82} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={22} letterSpacing={2} fill={PAPER}>BOUNCE</text>
      {[...Array(30)].map((_, i) => <circle key={i} cx={random(`sx${i}`) * 100} cy={random(`sy${i}`) * 100} r={0.6 + random(`sr${i}`) * 1.6} fill={PAPER} opacity={0.8} />)}
    </g>
  );
};

// ---------------------------------------------------------------- inscription subtitles (screen space)
const Inscription: React.FC<{ t: number }> = ({ t }) => {
  const lines: { seg: string; x: number; y: number; text: string[] }[] = [
    { seg: "l1", x: 150, y: 760, text: ["Seoul, 2016.", "A board of nineteen lines."] },
    { seg: "l2", x: 1220, y: 760, text: ["Then, move thirty-seven.", "A stone no master", "would have placed."] },
    { seg: "l3", x: 1200, y: 800, text: ["One move. And a very old game", "began to change."] },
  ];
  return (
    <>
      {lines.map((l) => {
        const s = wStart(l.seg), e = wEnd(l.seg), hold = Math.max(e + 0.6, s + 1.8);
        if (t < s - 0.05 || t > hold + 0.4) return null;
        const dryK = interpolate(t, [s - 0.05, s + 0.3], [0, 1], clamp), out = interpolate(t, [hold, hold + 0.4], [1, 0], clamp);
        return (
          <div key={l.seg} style={{ position: "absolute", left: l.x, top: l.y, fontFamily: "Cormorant Garamond", fontStyle: "italic", fontWeight: 500, fontSize: 46, letterSpacing: 1, color: INKC, lineHeight: 1.35, opacity: dryK * out * 0.9, filter: `blur(${(1 - dryK) * 3}px)` }}>
            {l.text.map((tx, i) => <div key={i}>{i === 0 && <span style={{ display: "inline-block", width: 14, height: 14, background: VERM, marginRight: 18, transform: "translateY(-6px)" }} />}<span style={{ marginLeft: i ? 32 : 0 }}>{tx}</span></div>)}
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- the handscroll world (3200 px wide)
const SCROLL_W = 3300;
const Scroll: React.FC<{ f: number; reveal: number }> = ({ f, reveal }) => {
  const f2 = Math.floor(f / 2) * 2;
  return (
    <g>
      {/* far ranges: clear tone, untextured, dissolving into mist */}
      <Mass id="far" d={ridge(0, SCROLL_W, 640, [{ x: 500, h: 210, w: 260 }, { x: 1250, h: 260, w: 300 }, { x: 2100, h: 200, w: 280 }, { x: 2800, h: 150, w: 260 }], "far", 10)} tone={TONE.qing} fade={[0.2, 0.62]} />
      {/* mid range */}
      <Mass id="mid" d={ridge(900, 2500, 720, [{ x: 1500, h: 300, w: 160 }, { x: 1900, h: 220, w: 140 }], "mid", 22)} tone={TONE.dan * 0.9} fade={[0.15, 0.6]} />
      {[0, 1, 2, 3, 4, 5].map((k) => <Stroke key={k} seed={`cun${k}`} pts={[[1440 + k * 30, 470 + k * 18], [1430 + k * 34, 560 + k * 14]]} w={6} tone={TONE.zhong} dry={0.65} prof="tip" bristles={5} wet={false} prog={interpolate(reveal, [0.25 + k * 0.03, 0.4 + k * 0.03], [0, 1], clamp)} />)}
      {[...Array(12)].map((_, k) => <circle key={k} cx={1470 + random(`md${k}`) * 160} cy={430 + random(`me${k}`) * 90} r={3 + random(`mr${k}`) * 3} fill={INKC} fillOpacity={reveal > 0.35 ? TONE.jiao : 0} />)}
      {/* near cliff, bottom-left, with axe-cut texture and moss dots */}
      <Mass id="cliff" d="M120 1080 L180 760 Q260 700 420 690 Q600 684 700 720 L760 1080 Z" tone={TONE.dan * 1.15} fade={[0, 1.05]} />
      <Stroke seed="cliffEdge" pts={[[170, 780], [250, 712], [430, 692], [620, 690], [705, 724]]} w={16} tone={TONE.nong} dry={0.3} loaded={1} prof="brush" bristles={12} />
      {[0, 1, 2, 3, 4].map((k) => <Stroke key={k} seed={`axe${k}`} pts={[[260 + k * 90, 760 + (k % 2) * 30], [230 + k * 90, 900 + (k % 2) * 20]]} w={14} tone={TONE.zhong} dry={0.55} prof="nail" bristles={8} wet={false} />)}
      {[...Array(14)].map((_, k) => <circle key={k} cx={200 + random(`cm${k}`) * 480} cy={700 + random(`cn${k}`) * 40} r={3 + random(`co${k}`) * 4} fill={INKC} fillOpacity={TONE.jiao} />)}
      <Pine x={640} y={700} s={1.1} />
      <Figure x={430} y={690} s={1.1} f2={f2} />
      {/* water: blank paper moved by faint dry streaks */}
      {[0, 1, 2].map((k) => <Stroke key={k} seed={`wat${k}`} pts={[[900 + k * 420, 900 + k * 40], [1200 + k * 420, 905 + k * 40]]} w={4} tone={TONE.qing} dry={0.8} prof="tip" bristles={4} wet={false} />)}
    </g>
  );
};

// ---------------------------------------------------------------- the board (top-down, painted)
const STONES: { i: number; j: number; c: "b" | "w"; at: number }[] = [
  { i: 3, j: 3, c: "b", at: 0 }, { i: 15, j: 15, c: "w", at: 2 }, { i: 15, j: 3, c: "b", at: 4 }, { i: 3, j: 15, c: "w", at: 6 }, { i: 13, j: 2, c: "w", at: 8 },
  { i: 16, j: 5, c: "b", at: 10 }, { i: 9, j: 3, c: "w", at: 12 }, { i: 2, j: 10, c: "b", at: 14 }, { i: 14, j: 9, c: "w", at: 16 }, { i: 16, j: 12, c: "b", at: 18 },
];
const Board: React.FC<{ f: number; lf: number; m37: number }> = ({ f, lf, m37 }) => {
  const N = 19, S = 46, X0 = 720 - (S * 18) / 2, Y0 = 520 - (S * 18) / 2;
  const P = (i: number, j: number): Pt => [X0 + i * S, Y0 + j * S];
  const mx = P(4, 10), mAge = (f - m37) / INK_FPS;
  return (
    <g>
      {[...Array(N)].map((_, k) => <Stroke key={`h${k}`} seed={`h${k}`} pts={[P(0, k), P(9, k), P(18, k)]} w={k % 6 === 0 ? 5 : 3.2} tone={k % 6 === 0 ? TONE.zhong : TONE.dan} dry={0.3 + (k % 3) * 0.06} prof="even" bristles={4} wet={false} prog={interpolate(lf, [k * 0.7, k * 0.7 + 6], [0, 1], clamp)} />)}
      {[...Array(N)].map((_, k) => <Stroke key={`v${k}`} seed={`v${k}`} pts={[P(k, 0), P(k, 9), P(k, 18)]} w={k % 6 === 0 ? 5 : 3.2} tone={k % 6 === 0 ? TONE.zhong : TONE.dan} dry={0.3 + (k % 3) * 0.06} prof="even" bristles={4} wet={false} prog={interpolate(lf, [6 + k * 0.7, 12 + k * 0.7], [0, 1], clamp)} />)}
      {STONES.map((s, k) => {
        const on = lf >= 22 + s.at; if (!on) return null;
        const [cx, cy] = P(s.i, s.j);
        return s.c === "b"
          ? <path key={k} d={blot(cx, cy, 19, `st${k}`)} fill={INKC} fillOpacity={TONE.jiao} filter="url(#edge)" />
          : <Stroke key={k} seed={`ws${k}`} pts={[...Array(9)].map((_, a) => [cx + Math.cos(a * 0.75 + 0.4) * 18, cy + Math.sin(a * 0.75 + 0.4) * 18] as Pt)} w={4} tone={TONE.nong} dry={0.25} prof="even" bristles={4} wet={false} />;
      })}
      {/* move 37: the decisive stone + bloom with a dark tide line + splatter */}
      {mAge >= 0 && (
        <g>
          <circle cx={mx[0]} cy={mx[1]} r={30 + Math.pow(mAge, 0.6) * 150} fill={INKC} fillOpacity={0.12 * Math.max(0, 1 - mAge / 3)} filter="url(#bloom)" />
          <circle cx={mx[0]} cy={mx[1]} r={30 + Math.pow(mAge, 0.6) * 150} fill="none" stroke={INKC} strokeOpacity={0.35 * Math.max(0, 1 - mAge / 3)} strokeWidth={5} filter="url(#bloom)" />
          <path d={blot(mx[0], mx[1], 22, "m37")} fill={INKC} fillOpacity={TONE.jiao} filter="url(#edge)" />
          {[...Array(14)].map((_, k) => { const a = random(`sp${k}`) * Math.PI * 2, d = 40 + random(`sd${k}`) * 160 * Math.min(1, mAge * 4); return <circle key={k} cx={mx[0] + Math.cos(a) * d} cy={mx[1] + Math.sin(a) * d} r={1.5 + random(`ss${k}`) * 4} fill={INKC} fillOpacity={TONE.nong} />; })}
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- film
export const InkProto: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / INK_FPS;
  const DROP = F(0.35), TITLE = F(0.9), SEAL1 = F(2.0);
  const PAN0 = F(VO), PAN1 = F(wEnd("l1") + 0.9);
  const BLOOM_IN = F(wStart("l2") - 0.45), BOARD = BLOOM_IN + 10;
  const M37 = F(wStart("l2", "thirty") + 0.75); // stillness, then the stone lands just after "thirty-seven"
  const PULL0 = F(wStart("l3") - 0.35), PULL1 = PULL0 + F(2.6);
  const SEAL2 = F(wEnd("l3") + 0.5);
  // camera on ones
  const pan = interpolate(f, [PAN0, PAN1], [SCROLL_W - W, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const inBoard = f >= BOARD && f < PULL0;
  const pullK = interpolate(f, [PULL0, PULL1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const boardPush = 1 + interpolate(f, [BOARD, M37], [0, 0.05], clamp) + interpolate(f, [M37, M37 + 3, M37 + 8], [0, 0.03, 0], clamp); // slow 5 % push, a jolt on the stone
  const bloomR = interpolate(f, [BLOOM_IN, BOARD + 4], [0, 1500], { ...clamp, easing: Easing.in(Easing.quad) });
  const figurePt: Pt = [430 + 75, 690 - 6]; // the small board on the cliff, in scroll coords
  // flying white stroke across the frame (4 frames) right before the stone
  const fw = interpolate(f, [M37 - 4, M37], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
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
          <mask id="bloomMask"><rect width={W} height={H} fill="black" /><circle cx={W / 2} cy={H / 2} r={bloomR} fill="white" filter="url(#bloom)" /></mask>
        </defs>
        <rect width={W} height={H} fill={PAPER} />
        <rect width={W} height={H} filter="url(#paperf)" />
        <g style={{ mixBlendMode: "multiply" }}>
          {/* opening drop: one stroke is everything */}
          {f >= DROP && f < PAN0 + 40 && (() => { const a = (f - DROP) / INK_FPS; const fall = interpolate(f, [DROP, DROP + 5], [-200, 0], clamp); return (
            <g transform={`translate(${-pan + (SCROLL_W - W)} 0)`}>
              {a > 0.2 && <circle cx={1500} cy={430} r={20 + Math.pow(a, 0.6) * 90} fill="none" stroke={INKC} strokeOpacity={0.3 * Math.max(0, 1 - a / 2.6)} strokeWidth={4} filter="url(#bloom)" />}
              <path d={blot(1500, 430 + fall, 14 + Math.min(1, a * 3) * 16, "drop")} fill={INKC} fillOpacity={TONE.jiao * interpolate(f, [PAN0 + 10, PAN0 + 40], [1, 0], clamp)} filter="url(#bleed)" />
            </g>); })()}
          {/* the handscroll (pan right → left), later the pull-back target */}
          {!inBoard && (
            <g transform={f < PULL0 ? `translate(${-pan} 0)` : (() => { const z = interpolate(pullK, [0, 1], [7, 1]); return `translate(${W * 0.32} ${H * 0.62}) scale(${z}) translate(${-figurePt[0]} ${-figurePt[1]})`; })()}>
              <Scroll f={f} reveal={interpolate(f, [PAN0, PAN1], [0, 1], clamp)} />
              {/* title written on the painting (English letterforms rotated, vertical column) */}
              <g opacity={interpolate(f, [TITLE, TITLE + 8], [0, 1], clamp) * interpolate(f, [PAN0 + 30, PAN0 + 60], [1, 0], clamp)}>
                <text x={SCROLL_W - 300} y={170} fontFamily="Cormorant SC" fontWeight={600} fontSize={64} letterSpacing={18} fill={INKC} fillOpacity={0.88} transform={`rotate(90 ${SCROLL_W - 300} 170)`} filter="url(#edge)">MOVE 37</text>
              </g>
              <Seal x={SCROLL_W - 360} y={560} s={0.9} at={SEAL1} f={f < PAN0 + 60 ? f : -1} />
            </g>
          )}
          {/* the board, entered through an ink bloom; jolt + stroke on the stone */}
          {f >= BLOOM_IN && f < PULL1 && (
            <g mask={f < BOARD + 4 ? "url(#bloomMask)" : undefined} opacity={f >= PULL0 ? interpolate(pullK, [0.15, 0.55], [1, 0], clamp) : 1}>
              {f < BOARD + 4 && <rect width={W} height={H} fill={PAPER} />}
              <g transform={`translate(${f >= PULL0 ? interpolate(pullK, [0, 0.55], [W / 2, W * 0.32], clamp) : W / 2} ${f >= PULL0 ? interpolate(pullK, [0, 0.55], [H / 2, H * 0.62], clamp) : H / 2}) scale(${boardPush * (f >= PULL0 ? interpolate(pullK, [0, 0.55], [1, 0.12], clamp) : 1)}) translate(${-W / 2} ${-H / 2})`}>
                <Board f={f} lf={f - BLOOM_IN} m37={M37} />
              </g>
              {fw > 0 && fw < 1 && <Stroke seed="flywhite" pts={[[1900, 160], [1300, 380], [700, 560], [320, 640]]} w={70} tone={TONE.nong} dry={0.82} prof="nail" bristles={26} wet={false} prog={fw} />}
            </g>
          )}
          {f >= SEAL2 && <Seal x={1640} y={150} s={1.1} at={SEAL2} f={f} />}
        </g>
        {/* light vignette */}
        <rect width={W} height={H} fill="url(#vig)" />
        <defs><radialGradient id="vig" cx="50%" cy="50%" r="70%"><stop offset="0.6" stopColor="#3b2f20" stopOpacity={0} /><stop offset="1" stopColor="#3b2f20" stopOpacity={0.22} /></radialGradient></defs>
      </svg>
      <Inscription t={t} />
      {/* sound: guqin cued to picture, digital silence before the stone, foley by material */}
      <Audio src={staticFile("ink/guqin.wav")} volume={(fr) => (fr >= M37 - F(1.1) && fr < M37 ? 0 : (WORDS.some((w) => fr / INK_FPS >= VO + w.start - 0.1 && fr / INK_FPS <= VO + w.end + 0.2) ? 0.42 : 1) * interpolate(fr, [M37, M37 + 6], [0.5, 1], clamp))} />
      <Sequence from={F(VO)}><Audio src={staticFile("voiceover.mp3")} /></Sequence>
      <Sequence from={DROP + 5}><Audio src={staticFile("ink/drop.wav")} volume={0.9} /></Sequence>
      <Sequence from={SEAL1}><Audio src={staticFile("ink/seal.wav")} volume={0.7} /></Sequence>
      <Sequence from={M37 - 4}><Audio src={staticFile("ink/brush.wav")} volume={0.8} /></Sequence>
      <Sequence from={M37}><Audio src={staticFile("ink/stone.wav")} volume={1} /></Sequence>
      <Sequence from={SEAL2}><Audio src={staticFile("ink/seal.wav")} volume={0.8} /></Sequence>
    </AbsoluteFill>
  );
};
