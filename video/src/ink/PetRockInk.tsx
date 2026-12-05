/**
 * DUMB IDEA, BIG MONEY #1 – "The Pet Rock" in the Chinese ink-wash style (9:16, 24 fps).
 * Style grammar from Lemo-Opuscar's ink-wash STYLE.md (github.com/lemomo-ai/lemo-opuscar), engine = ./InkProto.
 * Voice: the approved pilot read (scripts/episodes/dumb-01-petrock-en.json); visuals keyed to its word timestamps.
 */
import React from "react";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-sc/600.css";
import { AbsoluteFill, Audio, Sequence, interpolate, random, staticFile, useCurrentFrame, Easing } from "remotion";
import { WORDS } from "../timing";
import { talk } from "../presenter/Bouncy";
import { Stroke, Mass, Figure, blot, TONE, PAPER, INKC, VERM, type Pt } from "./InkProto";

export const PR_FPS = 24;
const W = 1080, H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const wt = (txt: string, nth = 0) => WORDS.filter((w) => w.word.toLowerCase().replace(/[^a-z0-9]/g, "") === txt)[nth]?.start ?? 0;
const segS = (id: string) => WORDS.find((w) => w.segment === id)?.start ?? 0;
const segE = (id: string) => Math.max(0, ...WORDS.filter((w) => w.segment === id).map((w) => w.end));
const F = (s: number) => Math.round(s * PR_FPS);
const END_VO = segE("b1");
const OUTRO_AT = END_VO + 0.5;
export const PR_LEN = F(OUTRO_AT + 3.4);
const on2 = (f: number) => Math.floor(f / 2) * 2;

// ---------------------------------------------------------------- props in ink
export const Rock: React.FC<{ x: number; y: number; r?: number; seed?: string }> = ({ x, y, r = 46, seed = "rock" }) => (
  <g>
    <path d={blot(x, y, r, seed)} transform={`translate(${x} ${y}) scale(1 0.72) translate(${-x} ${-y})`} fill={INKC} fillOpacity={TONE.dan} filter="url(#bleed)" />
    <Stroke seed={seed + "c"} pts={[[x - r * 0.95, y + r * 0.1], [x - r * 0.4, y - r * 0.62], [x + r * 0.5, y - r * 0.6], [x + r, y]]} w={r * 0.16} tone={TONE.nong} dry={0.35} loaded={1} prof="brush" bristles={7} wet={false} />
    {[...Array(7)].map((_, i) => <circle key={i} cx={x + (random(`${seed}d${i}`) - 0.5) * r * 1.3} cy={y + (random(`${seed}e${i}`) - 0.3) * r * 0.6} r={1.5 + random(`${seed}r${i}`) * 3} fill={INKC} fillOpacity={TONE.jiao} />)}
  </g>
);
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; prog?: number; seed?: string; lid?: number; label?: boolean; holes?: boolean }> = ({ x, y, w = 300, h = 190, prog = 1, seed = "box", lid = 0, label = true, holes = true }) => {
  const p = (a: number, b: number) => interpolate(prog, [a, b], [0, 1], clamp);
  const d = h * 0.32; // depth of the top face
  return (
    <g>
      <Mass id={`bx${seed}`} d={`M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`} tone={TONE.qing * 1.3} fade={[0, 1.6]} wet={false} />
      <Stroke seed={seed + "fl"} pts={[[x, y], [x - 2, y + h * 0.5], [x, y + h]]} w={9} tone={TONE.nong} dry={0.3} prof="even" bristles={6} prog={p(0, 0.2)} loaded={-1} />
      <Stroke seed={seed + "fb"} pts={[[x, y + h], [x + w * 0.5, y + h + 2], [x + w, y + h]]} w={10} tone={TONE.nong} dry={0.3} prof="even" bristles={6} prog={p(0.15, 0.35)} wet={false} />
      <Stroke seed={seed + "fr"} pts={[[x + w, y + h], [x + w + 2, y + h * 0.5], [x + w, y]]} w={9} tone={TONE.nong} dry={0.3} prof="even" bristles={6} prog={p(0.3, 0.5)} loaded={1} />
      <Stroke seed={seed + "t"} pts={[[x, y], [x + w * 0.5, y - 2], [x + w, y]]} w={7} tone={TONE.zhong} dry={0.35} prof="even" bristles={5} prog={p(0.4, 0.6)} wet={false} />
      {/* lid flaps (lid 0 = closed flat, 1 = opened up) */}
      <g opacity={p(0.5, 0.75)}>
        <Stroke seed={seed + "l1"} pts={[[x, y], [x - w * 0.08 * lid, y - d * (0.3 + lid)], [x - w * 0.12 * lid, y - d * (0.5 + lid * 1.6)]]} w={6} tone={TONE.zhong} dry={0.4} prof="even" bristles={4} wet={false} />
        <Stroke seed={seed + "l2"} pts={[[x + w, y], [x + w + w * 0.08 * lid, y - d * (0.3 + lid)], [x + w + w * 0.12 * lid, y - d * (0.5 + lid * 1.6)]]} w={6} tone={TONE.zhong} dry={0.4} prof="even" bristles={4} wet={false} />
      </g>
      {holes && [0, 1, 2].map((k) => <circle key={k} cx={x + w * 0.3 + k * w * 0.2} cy={y + h * 0.28} r={8} fill={INKC} fillOpacity={p(0.6, 0.8) * TONE.nong} />)}
      {label && <text x={x + w / 2} y={y + h * 0.72} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={w * 0.14} letterSpacing={4} fill={INKC} fillOpacity={p(0.7, 1) * 0.85} filter="url(#edge)">PET ROCK</text>}
    </g>
  );
};
/** standing xieyi man (Gary): pale robe mass + two loaded strokes, burnt-ink limbs, arm pose */
export const Man: React.FC<{ x: number; y: number; s?: number; arm?: "down" | "lift" | "cheer"; f: number; hop?: number }> = ({ x, y, s = 1, arm = "down", f, hop = 0 }) => {
  const g = on2(f), br = Math.sin(g / 8) * 1.5;
  const armPts: Record<string, [Pt[], Pt[]]> = {
    down: [[[-18, -150], [-34, -100], [-30, -60]], [[18, -150], [34, -100], [30, -60]]],
    lift: [[[-18, -150], [-34, -100], [-30, -60]], [[18, -150], [52, -190], [60, -240]]],
    cheer: [[[-18, -150], [-56, -200], [-62, -250]], [[18, -150], [56, -200], [62, -250]]],
  };
  const [a1, a2] = armPts[arm];
  return (
    <g transform={`translate(${x} ${y - hop + br}) scale(${s})`}>
      <Mass id={`man${arm}`} d="M-30 -160 Q-40 -90 -34 -40 L34 -40 Q40 -90 30 -160 Q0 -172 -30 -160 Z" tone={TONE.dan} fade={[0, 1.2]} />
      <Stroke seed="m1" pts={[[-26, -158], [-36, -100], [-32, -42]]} w={8} tone={TONE.nong} dry={0.3} loaded={-1} prof="brush" bristles={6} wet={false} />
      <Stroke seed="m2" pts={[[24, -156], [34, -100], [30, -44]]} w={7} tone={TONE.zhong} dry={0.35} loaded={1} prof="brush" bristles={6} wet={false} />
      <Stroke seed="lg1" pts={[[-14, -42], [-18, 0]]} w={6} tone={TONE.jiao} dry={0.2} prof="tip" bristles={3} wet={false} />
      <Stroke seed="lg2" pts={[[14, -42], [18, 0]]} w={6} tone={TONE.jiao} dry={0.2} prof="tip" bristles={3} wet={false} />
      <Stroke seed={`a1${arm}`} pts={a1} w={6} tone={TONE.jiao} dry={0.2} prof="tip" bristles={3} wet={false} />
      <Stroke seed={`a2${arm}`} pts={a2} w={6} tone={TONE.jiao} dry={0.2} prof="tip" bristles={3} wet={false} />
      <circle cx={0} cy={-192} r={24} fill={INKC} fillOpacity={TONE.qing} filter="url(#edge)" />
      {/* 70s hair + moustache in a few burnt strokes */}
      <Stroke seed="hair" pts={[[-24, -198], [-6, -222], [20, -214], [26, -196]]} w={10} tone={TONE.jiao} dry={0.3} prof="brush" bristles={6} wet={false} />
      <Stroke seed="mst" pts={[[-10, -182], [0, -185], [10, -182]]} w={4} tone={TONE.jiao} dry={0.1} prof="tip" bristles={3} wet={false} />
      {arm === "lift" && <Rock x={60} y={-262} r={26} seed="liftrock" />}
    </g>
  );
};
/** Bouncy in ink: a round wet mass with a loaded contour, burnt-ink eyes, lip-synced mouth */
export const InkBouncy: React.FC<{ x: number; y: number; r: number; open: number; f: number; wink?: boolean }> = ({ x, y, r, open, f, wink }) => {
  const g = on2(f), b = Math.abs(Math.sin(g / 6)), sq = 1 - b * 0.08;
  const yy = y - b * 60;
  const ring = [...Array(13)].map((_, i) => { const a = -Math.PI * 0.9 + (i / 12) * Math.PI * 1.85; return [x + Math.cos(a) * r, yy + Math.sin(a) * r * sq] as Pt; });
  return (
    <g>
      <ellipse cx={x} cy={y + r + 10} rx={r * (0.9 - b * 0.3)} ry={14} fill={INKC} fillOpacity={0.12} filter="url(#bleed)" />
      <path d={blot(x, yy, r, "bouncy")} fill={INKC} fillOpacity={TONE.qing * 1.6} filter="url(#bleed)" />
      <Stroke seed="bring" pts={ring} w={r * 0.14} tone={TONE.nong} dry={0.3} loaded={1} prof="brush" bristles={10} wet={false} />
      {[-1, 1].map((s) => (wink && s > 0 ? <Stroke key={s} seed="wink" pts={[[x + s * r * 0.32 - 18, yy - r * 0.18], [x + s * r * 0.32, yy - r * 0.26], [x + s * r * 0.32 + 18, yy - r * 0.18]]} w={6} tone={TONE.jiao} dry={0.1} prof="tip" bristles={3} wet={false} /> : <g key={s}><circle cx={x + s * r * 0.32} cy={yy - r * 0.2} r={r * 0.15} fill={INKC} fillOpacity={TONE.jiao} /><circle cx={x + s * r * 0.32 - r * 0.05} cy={yy - r * 0.26} r={r * 0.045} fill={PAPER} /></g>))}
      <ellipse cx={x} cy={yy + r * 0.28} rx={r * (0.28 - open * 0.06)} ry={r * (0.05 + open * 0.2)} fill={INKC} fillOpacity={TONE.jiao} filter="url(#edge)" />
      <Stroke seed="arm1" pts={[[x - r, yy + r * 0.1], [x - r * 1.35, yy - r * 0.3], [x - r * 1.4, yy - r * 0.6]]} w={7} tone={TONE.jiao} dry={0.2} prof="tip" bristles={3} wet={false} />
      <Stroke seed="arm2" pts={[[x + r, yy + r * 0.1], [x + r * 1.35, yy - r * 0.3], [x + r * 1.4, yy - r * 0.6]]} w={7} tone={TONE.jiao} dry={0.2} prof="tip" bristles={3} wet={false} />
    </g>
  );
};

// ---------------------------------------------------------------- vermilion stamps, inscriptions, counters
export const stampShake = (f: number, ats: number[]) => ats.reduce((a, at) => a + (f >= at && f < at + 3 ? (random(`sh${f}`) - 0.5) * 14 : 0), 0);
export const Stamp: React.FC<{ at: number; text: string; x: number; y: number; rot?: number; size?: number; f: number; sub?: string }> = ({ at, text, x, y, rot = -8, size = 64, f, sub }) => {
  if (f < at) return null;
  const k = interpolate(f - at, [0, 3, 5], [2.2, 0.94, 1], clamp);
  const w = text.length * size * 0.66 + 70, h = size * (sub ? 1.9 : 1.45);
  const sq = "M" + [[0, 0], [w, 0], [w, h], [0, h]].flatMap(([a, b], i, arr) => { const [c, d] = arr[(i + 1) % 4]; return [...Array(10)].map((_, j) => { const u = j / 10; return `${a + (c - a) * u + (random(`st${text}${i}${j}`) - 0.5) * 4} ${b + (d - b) * u + (random(`su${text}${i}${j}`) - 0.5) * 4}`; }); }).join(" L") + " Z";
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k}) translate(${-w / 2} ${-h / 2})`} style={{ mixBlendMode: "multiply" }}>
      <path d={sq} fill={VERM} opacity={0.9} filter="url(#edge)" />
      <text x={w / 2} y={size * 1.08} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={size} letterSpacing={3} fill={PAPER}>{text}</text>
      {sub && <text x={w / 2} y={size * 1.62} textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontSize={size * 0.42} fill={PAPER}>{sub}</text>}
      {[...Array(18)].map((_, i) => <circle key={i} cx={random(`sp${text}${i}`) * w} cy={random(`sq${text}${i}`) * h} r={0.8 + random(`sr${text}${i}`) * 2} fill={PAPER} opacity={0.75} />)}
    </g>
  );
};
export const Write: React.FC<{ x: number; y: number; at: number; f: number; size?: number; children: React.ReactNode; anchor?: "start" | "middle"; italic?: boolean; color?: string }> = ({ x, y, at, f, size = 54, children, anchor = "start", italic = true, color = INKC }) => {
  if (f < at) return null;
  const k = interpolate(f - at, [0, 8], [0, 1], clamp);
  return <text x={x} y={y} textAnchor={anchor} fontFamily={italic ? "Cormorant Garamond" : "Cormorant SC"} fontStyle={italic ? "italic" : "normal"} fontWeight={italic ? 500 : 600} fontSize={size} fill={color} fillOpacity={0.9 * k} style={{ filter: `blur(${(1 - k) * 2.5}px)` }}>{children}</text>;
};
export const Counter: React.FC<{ x: number; y: number; from: number; to: number; at: number; dur: number; f: number; fmt: (v: number) => string; size?: number }> = ({ x, y, from, to, at, dur, f, fmt, size = 120 }) => {
  if (f < at) return null;
  const v = interpolate(f, [at, at + dur], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <text x={x} y={y} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={size} fill={INKC} fillOpacity={0.9} filter="url(#edge)" style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(v)}</text>;
};
const BrushCircle: React.FC<{ cx: number; cy: number; r: number; at: number; f: number; color?: string }> = ({ cx, cy, r, at, f, color = VERM }) => {
  if (f < at) return null;
  const k = interpolate(f, [at, at + 8], [0, 1], clamp);
  const pts = [...Array(26)].map((_, i) => { const a = -1.2 + (i / 25) * Math.PI * 2.15 * k; const rr = r * (1 + (i / 25) * 0.08); return `${cx + Math.cos(a) * rr * 1.25},${cy + Math.sin(a) * rr}`; }).join(" ");
  return <polyline points={pts} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeOpacity={0.85} filter="url(#edge)" style={{ mixBlendMode: "multiply" }} />;
};

// ---------------------------------------------------------------- inscription captions (lower third, ≤ 2 lines)
type Chunk = { words: typeof WORDS; start: number; end: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = []; let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => { cur.push(w); const len = cur.map((x) => x.display).join(" ").length; if (/[.?!–]$/.test(w.word) || /…$/.test(w.display) || len > 34 || i === WORDS.length - 1 || WORDS[i + 1]?.segment !== w.segment) { out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; } });
  return out;
})();
export const Inscriptions: React.FC<{ t: number }> = ({ t }) => {
  const i = CHUNKS.findIndex((c, k) => t >= c.start - 0.05 && t < (CHUNKS[k + 1]?.start ?? 1e9) - 0.05);
  const c = CHUNKS[i];
  if (!c || t > c.end + 0.6) return null;
  const k = interpolate(t, [c.start - 0.05, c.start + 0.25], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 80, right: 160, top: 1500, fontFamily: "Cormorant Garamond", fontStyle: "italic", fontWeight: 500, fontSize: 66, lineHeight: 1.25, color: INKC, opacity: k, filter: `blur(${(1 - k) * 3}px)` }}>
      <span style={{ display: "inline-block", width: 18, height: 18, background: VERM, marginRight: 22, transform: "translateY(-10px)" }} />
      {c.words.map((w, j) => <span key={j} style={{ opacity: t >= w.start - 0.03 ? 1 : 0.35 }}>{w.display.replace(/–/g, "")} </span>)}
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const T = {
  n1: 0, three: wt("three"), n2: segS("n2") - 0.15, bar: wt("bar"), complain: wt("complain"), n3: segS("n3") - 0.15, rock: wt("rock", 0), food: wt("food"), walks: wt("walks"), mess: wt("mess"),
  n4: segS("n4") - 0.15, stones: wt("stones"), breathing: wt("breathing"), manual: wt("manual"), n5: segS("n5") - 0.1, sit: wt("sit"), stay: wt("stay"), inst: wt("instantly"),
  n6: segS("n6") - 0.15, about: wt("about", 1), sold: wt("sold", 1), gary2: wt("gary", 1), mill: wt("millionaire", 0), b1: segS("b1") - 0.15, crazy: wt("crazy"), genius: wt("genius"),
};
type Sc = { t: number; C: React.FC<{ lf: number; f: number }>; focus: Pt };

const S1: React.FC<{ lf: number; f: number }> = ({ lf, f }) => (
  <g>
    <Write x={540} y={300} at={0} f={f} size={104} anchor="middle" italic={false}>$3.95…</Write>
    <Write x={540} y={410} at={4} f={f} size={92} anchor="middle" italic={false}>FOR A ROCK?!</Write>
    <Stroke seed="arrow" pts={[[690, 470], [760, 620], [700, 800]]} w={16} tone={TONE.nong} dry={0.55} prof="nail" bristles={10} wet={false} prog={interpolate(lf, [8, 16], [0, 1], clamp)} />
    <Stroke seed="arrowh" pts={[[650, 760], [700, 805], [748, 755]]} w={14} tone={TONE.nong} dry={0.4} prof="even" bristles={8} wet={false} prog={interpolate(lf, [15, 19], [0, 1], clamp)} />
    <Box x={390} y={900} w={320} h={210} prog={interpolate(lf, [2, 22], [0, 1], clamp)} lid={0.8} seed="b1" />
    <g opacity={interpolate(lf, [14, 20], [0, 1], clamp)}><Rock x={550} y={870} r={60} /></g>
    {/* price tag */}
    <Stroke seed="tag" pts={[[720, 950], [790, 1010]]} w={4} tone={TONE.zhong} dry={0.3} prof="even" bristles={3} wet={false} prog={f >= F(T.three) ? 1 : 0} />
    <Counter x={850} y={1080} from={0} to={3.95} at={F(T.three)} dur={F(0.9)} f={f} size={86} fmt={(v) => `$${v.toFixed(2)}`} />
    <text x={980} y={600} fontFamily="Cormorant SC" fontWeight={600} fontSize={60} letterSpacing={14} fill={INKC} fillOpacity={0.8} transform="rotate(90 980 600)" filter="url(#edge)">1975</text>
  </g>
);
const S2: React.FC<{ lf: number; f: number }> = ({ lf, f }) => (
  <g>
    {/* bar sign + calendar + counter */}
    <g opacity={interpolate(lf, [0, 6], [0, 1], clamp)}>
      <Stroke seed="sgn" pts={[[120, 290], [420, 290]]} w={70} tone={TONE.qing} dry={0.2} prof="even" bristles={12} />
      <text x={270} y={312} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={64} letterSpacing={20} fill={INKC} fillOpacity={0.88} filter="url(#edge)">BAR</text>
      <path d="M720 230 L900 230 L900 410 L720 410 Z" fill="none" stroke={INKC} strokeOpacity={TONE.zhong} strokeWidth={4} filter="url(#edge)" />
      <text x={810} y={290} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={40} fill={INKC} fillOpacity={0.85}>APRIL</text>
      <text x={810} y={380} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={76} fill={INKC} fillOpacity={0.85}>1975</text>
    </g>
    <Stroke seed="counter" pts={[[40, 1010], [540, 1000], [1040, 1010]]} w={34} tone={TONE.nong} dry={0.3} loaded={1} prof="brush" bristles={16} prog={interpolate(lf, [0, 8], [0, 1], clamp)} />
    {/* tip jar with a rock in it */}
    <path d="M820 1000 L812 880 Q850 860 888 880 L880 1000 Z" fill="none" stroke={INKC} strokeOpacity={TONE.zhong} strokeWidth={4} filter="url(#edge)" opacity={interpolate(lf, [6, 10], [0, 1], clamp)} />
    <g opacity={interpolate(lf, [8, 12], [0, 1], clamp)}><Rock x={850} y={975} r={20} seed="tiprock" /></g>
    <Write x={850} y={860} at={10} f={f} size={30} anchor="middle">tips</Write>
    {[[230, "a"], [450, "b"], [640, "c"]].map(([x, k]) => <Figure key={k as string} x={x as number} y={990} s={1.6} f2={on2(f)} />)}
    {/* friends' complaints */}
    {f >= F(T.complain) && <g>
      {[[230, 600, "my dog ate my shoes!", "🐕"], [600, 520, "my cat shredded the sofa!", "🐈"]].map(([x, y, tx], k) => {
        const kk = interpolate(f - F(T.complain) - k * 6, [0, 6], [0, 1], clamp);
        return <g key={k} opacity={kk}>
          <Stroke seed={`bub${k}`} pts={[...Array(14)].map((_, i) => [(x as number) + Math.cos(i * 0.5) * 210, (y as number) + Math.sin(i * 0.5) * 90] as Pt)} w={6} tone={TONE.zhong} dry={0.35} prof="even" bristles={4} wet={false} />
          {[0, 1, 2].map((d) => <circle key={d} cx={(x as number) - 60 + d * 26} cy={(y as number) + 130 + d * 40} r={10 - d * 3} fill="none" stroke={INKC} strokeOpacity={TONE.zhong} strokeWidth={3} />)}
          <Write x={x as number} y={(y as number) + 14} at={0} f={1e9} size={40} anchor="middle">{tx as string}</Write>
        </g>;
      })}
    </g>}
  </g>
);
const S3: React.FC<{ lf: number; f: number }> = ({ f }) => (
  <g>
    <Man x={540} y={1180} s={2.6} arm={f >= F(T.rock) ? "lift" : "down"} f={f} />
    <Write x={540} y={330} at={F(T.n3 + 0.3)} f={f} size={64} anchor="middle">“the perfect pet…”</Write>
    <Stamp at={F(T.food)} text="NO FOOD ✓" x={215} y={560} rot={-9} size={42} f={f} />
    <Stamp at={F(T.walks)} text="NO WALKS ✓" x={870} y={700} rot={7} size={42} f={f} />
    <Stamp at={F(T.mess)} text="NO MESS ✓" x={215} y={860} rot={-5} size={42} f={f} />
  </g>
);
const S4: React.FC<{ lf: number; f: number }> = ({ lf, f }) => (
  <g>
    <Box x={260} y={760} w={560} h={360} lid={1} seed="big" label={false} prog={interpolate(lf, [0, 10], [0, 1], clamp)} />
    {[0, 1, 2, 3].map((k) => { const at = F(T.stones) + k * 4; const y = interpolate(f, [at, at + 6], [300, 840 + (k % 2) * 30], { ...clamp, easing: Easing.in(Easing.quad) }); return f >= at ? <Rock key={k} x={360 + k * 120} y={y} r={38} seed={`pk${k}`} /> : null; })}
    <BrushCircle cx={540} cy={862} r={70} at={F(T.breathing)} f={f} />
    <Write x={540} y={690} at={F(T.breathing) + 4} f={f} size={44} anchor="middle" color={VERM}>breathing holes</Write>
    {f >= F(T.manual) - 2 && (() => { const k = interpolate(f, [F(T.manual) - 2, F(T.manual) + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }); return (
      <g transform={`translate(560 320) rotate(-6) scale(${k}) translate(-250 -170)`}>
        <path d="M0 0 L500 0 L500 340 L0 340 Z" fill={PAPER} stroke={INKC} strokeOpacity={TONE.nong} strokeWidth={5} filter="url(#edge)" />
        <line x1={250} y1={0} x2={250} y2={340} stroke={INKC} strokeOpacity={TONE.dan} strokeWidth={3} />
        <text x={125} y={80} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={34} fill={INKC}>TRAINING</text>
        <text x={125} y={122} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={34} fill={INKC}>MANUAL</text>
        <text x={375} y={90} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={30} fill={INKC}>ROLL OVER</text>
        <text x={375} y={140} textAnchor="middle" fontFamily="Cormorant Garamond" fontStyle="italic" fontSize={28} fill={INKC}>needs a gentle push</text>
      </g>); })()}
  </g>
);
const S5: React.FC<{ lf: number; f: number }> = ({ f }) => {
  const lid = interpolate(f, [F(T.sit) - 4, F(T.sit) + 4], [0, 1], clamp);
  const rise = interpolate(f, [F(T.sit), F(T.sit) + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <g>
      <Box x={310} y={980} w={460} h={300} lid={lid} seed="sitbox" />
      <Rock x={540} y={960 - rise * 90} r={78} seed="sitrock" />
      <Stamp at={F(T.sit)} text="SIT ✓" x={280} y={520} rot={-8} size={84} f={f} />
      <Stamp at={F(T.stay)} text="STAY ✓" x={790} y={640} rot={6} size={84} f={f} />
      <Write x={540} y={800} at={F(T.inst) + 2} f={f} size={58} anchor="middle">(it never moved)</Write>
    </g>
  );
};
const S6: React.FC<{ lf: number; f: number }> = ({ lf, f }) => {
  const stack: Pt[] = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 5 - r; c++) stack.push([150 + c * 160 + r * 80, 1180 - r * 110]);
  const cheer = f >= F(T.gary2);
  return (
    <g>
      {stack.map(([x, y], k) => f >= F(T.about) + k * 2 ? <Box key={k} x={x} y={y} w={150} h={100} seed={`s${k}`} label={false} holes={false} prog={interpolate(f - F(T.about) - k * 2, [0, 6], [0, 1], clamp)} /> : null)}
      <Counter x={540} y={330} from={0} to={1500000} at={F(T.about)} dur={F(T.sold - T.about + 0.3)} f={f} size={110} fmt={(v) => Math.round(v).toLocaleString("en-US")} />
      <Write x={540} y={420} at={F(T.sold)} f={f} size={64} anchor="middle" italic={false}>SOLD</Write>
      {cheer && <Man x={880} y={1120} s={1.6} arm="cheer" f={f} hop={Math.abs(Math.sin(on2(f) / 4)) * 40} />}
      {cheer && [...Array(26)].map((_, i) => { const a = (f - F(T.gary2)) / PR_FPS; const x = random(`bx${i}`) * W, y = -100 + ((random(`by${i}`) * 400 + a * (380 + random(`bv${i}`) * 260)) % 1500); return (
        <g key={i} transform={`translate(${x + Math.sin(a * 3 + i) * 30} ${y}) rotate(${(a * 120 + i * 40) % 360})`}>
          <path d="M-34 -16 L34 -16 L34 16 L-34 16 Z" fill={PAPER} stroke={INKC} strokeOpacity={TONE.nong} strokeWidth={3} filter="url(#edge)" />
          <text x={0} y={10} textAnchor="middle" fontFamily="Cormorant SC" fontWeight={600} fontSize={26} fill={INKC} fillOpacity={0.85}>$</text>
        </g>); })}
      <Stamp at={F(T.mill)} text="MILLIONAIRE" x={520} y={620} rot={-7} size={74} f={f} />
    </g>
  );
};
const S7: React.FC<{ lf: number; f: number }> = ({ f }) => {
  const t = f / PR_FPS;
  return (
    <g>
      <InkBouncy x={540} y={980} r={170} open={talk(WORDS, t).open} f={f} wink={f >= F(T.genius) + 6} />
      <Rock x={820} y={1210} r={44} seed="b1rock" />
      <Stamp at={F(T.crazy)} text="CRAZY?" x={300} y={520} rot={-9} size={90} f={f} />
      <Stamp at={F(T.genius)} text="GENIUS?" x={770} y={640} rot={7} size={90} f={f} />
    </g>
  );
};
const S8: React.FC<{ lf: number; f: number }> = ({ lf, f }) => (
  <g>
    <text x={700} y={260} fontFamily="Cormorant SC" fontWeight={600} fontSize={74} letterSpacing={16} fill={INKC} fillOpacity={0.88} transform="rotate(90 700 260)" filter="url(#edge)" opacity={interpolate(lf, [0, 8], [0, 1], clamp)}>DUMB IDEA</text>
    <text x={560} y={260} fontFamily="Cormorant SC" fontWeight={600} fontSize={74} letterSpacing={16} fill={INKC} fillOpacity={0.88} transform="rotate(90 560 260)" filter="url(#edge)" opacity={interpolate(lf, [4, 12], [0, 1], clamp)}>BIG MONEY</text>
    <Rock x={330} y={1060} r={70} seed="endrock" />
    <Stamp at={F(OUTRO_AT) + 10} text="AI BOUNCE" x={300} y={560} rot={-4} size={70} f={f} sub="follow for more" />
  </g>
);

const SCENES: Sc[] = [
  { t: T.n1, C: S1, focus: [540, 700] }, { t: T.n2, C: S2, focus: [540, 900] }, { t: T.n3, C: S3, focus: [540, 900] }, { t: T.n4, C: S4, focus: [540, 900] },
  { t: T.n5, C: S5, focus: [540, 1000] }, { t: T.n6, C: S6, focus: [540, 900] }, { t: T.b1, C: S7, focus: [540, 980] }, { t: OUTRO_AT, C: S8, focus: [540, 900] },
];

export const PetRockInk: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / PR_FPS;
  const ci = Math.max(0, SCENES.findIndex((s, i) => s.t <= t && (SCENES[i + 1]?.t ?? 1e9) > t));
  const shake = stampShake(f, [T.food, T.walks, T.mess, T.sit, T.stay, T.mill, T.crazy, T.genius].map(F));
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
            const from = F(s.t), to = i + 1 < SCENES.length ? F(SCENES[i + 1].t) : PR_LEN;
            if (f < from || f >= to) return null;
            const lf = f - from;
            const bloomR = interpolate(lf, [0, 9], [0, 2000], { ...clamp, easing: Easing.in(Easing.quad) });
            const push = 1 + Math.min(1, lf / (to - from)) * 0.045;
            return (
              <g key={i} mask={i > 0 && lf < 10 ? `url(#m${i})` : undefined}>
                {i > 0 && lf < 10 && <mask id={`m${i}`}><rect width={W} height={H} fill="black" /><circle cx={s.focus[0]} cy={s.focus[1]} r={bloomR} fill="white" filter="url(#bloom)" /></mask>}
                {i > 0 && lf < 10 && <rect width={W} height={H} fill={PAPER} />}
                {i > 0 && lf < 10 && <circle cx={s.focus[0]} cy={s.focus[1]} r={bloomR * 0.98} fill="none" stroke={INKC} strokeOpacity={0.25} strokeWidth={10} filter="url(#bloom)" />}
                <g transform={`translate(${s.focus[0]} ${s.focus[1]}) scale(${push}) translate(${-s.focus[0]} ${-s.focus[1]})`}><s.C lf={lf} f={f} /></g>
              </g>
            );
          })}
        </g>
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
      {t < OUTRO_AT && <Inscriptions t={t} />}
      {/* the small ILLUSTRATION note required on illustrative scenes */}
      <div style={{ position: "absolute", right: 40, top: 70, fontFamily: "Cormorant SC", fontWeight: 600, fontSize: 24, letterSpacing: 4, color: INKC, opacity: 0.5 }}>ILLUSTRATION</div>
      <Audio src={staticFile("voiceover.mp3")} />
      <Audio src={staticFile("ink/petrock_music.wav")} volume={(fr) => (WORDS.some((w) => fr / PR_FPS >= w.start - 0.1 && fr / PR_FPS <= w.end + 0.15) ? 0.38 : 0.85)} />
      {[T.food, T.walks, T.mess, T.sit, T.stay, T.mill, T.crazy, T.genius].map((s, k) => <Sequence key={k} from={F(s)}><Audio src={staticFile("ink/seal.wav")} volume={0.75} /></Sequence>)}
      {[T.n2, T.n3, T.n4, T.n5, T.n6, T.b1, OUTRO_AT].map((s, k) => <Sequence key={`b${k}`} from={F(s)}><Audio src={staticFile("ink/brush.wav")} volume={0.6} /></Sequence>)}
      <Sequence from={F(T.stones)}><Audio src={staticFile("ink/drop.wav")} volume={0.8} /></Sequence>
      <Sequence from={F(T.mill)}><Audio src={staticFile("ink/stone.wav")} volume={0.7} /></Sequence>
      <Sequence from={F(OUTRO_AT) + 4}><Audio src={staticFile("brand/outro_vo.mp3")} /></Sequence>
      <Sequence from={F(OUTRO_AT) + 10}><Audio src={staticFile("ink/seal.wav")} volume={0.9} /></Sequence>
    </AbsoluteFill>
  );
};
