/** Pagesand props & sets – all hand-drawn SVG in the Pagesand ink style. */
import React from "react";
import { C, TITLE, HANDF, rnd } from "./kit";

const INK = C.ink;
const S = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const Wheel: React.FC<{ cx: number; cy: number; r: number; a: number; spokes?: number; tyre?: string }> = ({ cx, cy, r, a, spokes = 12, tyre = "#2b2622" }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <circle r={r} fill="none" stroke={tyre} strokeWidth={Math.max(10, r * 0.13)} />
    <circle r={r} fill="none" {...S} strokeWidth={4} />
    <circle r={r - r * 0.13} fill="none" stroke={INK} strokeWidth={3} />
    <g transform={`rotate(${a})`}>{[...Array(spokes)].map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / spokes) * 6.283) * (r - 8)} y2={Math.sin((i / spokes) * 6.283) * (r - 8)} stroke={INK} strokeWidth={4} />)}</g>
    <circle r={Math.max(8, r * 0.14)} fill={C.brown2} {...S} strokeWidth={4} />
  </g>
);

/** Benz Patent-Motorwagen, side view. Box 720×420, ground y=410. `a` = wheel angle, `puff` frame for exhaust */
export const Motorwagen: React.FC<{ a?: number; f?: number; smoke?: boolean; shake?: number; cover?: number; velo?: boolean; children?: React.ReactNode }> = ({ a = 0, f = 0, smoke = false, shake = 0, cover = 0, velo = false, children }) => {
  const j = shake ? Math.sin(f * 2.3) * shake : 0;
  return (
    <svg width={720} height={420} viewBox="0 0 720 420" style={{ overflow: "visible" }}>
      <ellipse cx={390} cy={410} rx={300} ry={16} fill={INK} opacity={0.18} />
      <g transform="translate(720 0) scale(-1 1)">
      {smoke && [0, 1, 2, 3].map((i) => {
        const k = ((f / 14 + i / 4) % 1);
        return <circle key={i} cx={640 + k * 160} cy={250 - k * 120} r={14 + k * 40} fill="#fffaf0" stroke={INK} strokeWidth={3} opacity={1 - k} />;
      })}
      <g transform={`translate(0 ${j})`}>
        {/* engine + flywheel (rear) */}
        <rect x={500} y={196} width={110} height={70} rx={8} fill="#6b6f78" {...S} />
        <rect x={520} y={176} width={40} height={30} rx={4} fill="#9aa0a8" {...S} strokeWidth={5} />
        <ellipse cx={560} cy={282} rx={78} ry={18} fill="#9aa0a8" {...S} />
        <path d="M600 230 L 640 236" {...S} strokeWidth={10} />
        {/* chassis */}
        <path d="M120 340 Q 140 248 240 238 L 610 238" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
        <path d="M120 340 Q 140 248 240 238 L 610 238" fill="none" stroke="#3d3a46" strokeWidth={12} strokeLinecap="round" />
        <path d="M470 238 L 470 290" {...S} strokeWidth={12} />
        {/* chain */}
        <path d="M520 262 L 470 300" stroke={INK} strokeWidth={5} strokeDasharray="6 5" />
        {/* seat */}
        <path d="M300 236 L 300 196 Q 300 180 316 180 L 470 180 Q 486 180 486 196 L 486 236 Z" fill={C.red} {...S} />
        <path d="M466 180 L 476 110 Q 478 98 466 98 L 456 98" fill="none" {...S} strokeWidth={10} />
        <path d="M300 196 L 486 196" stroke={INK} strokeWidth={4} />
        {/* tiller */}
        <path d="M250 238 L 228 150" {...S} strokeWidth={10} />
        <path d="M200 150 L 256 146" {...S} strokeWidth={10} />
        {/* wheels */}
        <Wheel cx={470} cy={300} r={112} a={-a} spokes={14} />
        {velo ? <Wheel cx={130} cy={322} r={88} a={-a * 1.3} spokes={12} /> : <Wheel cx={120} cy={352} r={58} a={-a * 1.9} spokes={10} />}
        {cover > 0 && <path d={`M90 ${420 - 330 * cover} Q 360 ${300 - 340 * cover} 680 ${420 - 330 * cover} L 690 415 L 80 415 Z`} fill="#e9e2cf" {...S} opacity={1} />}
      </g>
      </g>
      <g transform={`translate(0 ${j})`}>{children}</g>
    </svg>
  );
};

/** cartoon horse side view (faces right). box 420×360, ground y=350 */
export const Horse: React.FC<{ f?: number; walk?: number; laugh?: boolean; c?: string; flip?: boolean }> = ({ f = 0, walk = 0, laugh, c = C.brown2, flip }) => {
  const ph = f * 0.35 * walk;
  const leg = (x: number, o: number) => <path key={x} d={`M${x} 220 L ${x + Math.sin(ph + o) * 16 * walk} 340`} stroke={INK} strokeWidth={26} strokeLinecap="round" />;
  const legC = (x: number, o: number) => <path key={"c" + x} d={`M${x} 220 L ${x + Math.sin(ph + o) * 16 * walk} 334`} stroke={c} strokeWidth={14} strokeLinecap="round" />;
  const hb = laugh ? Math.sin(f / 2) * 8 : Math.sin(f / 8) * 3;
  return (
    <svg width={420} height={360} viewBox="0 0 420 360" style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      <ellipse cx={200} cy={350} rx={150} ry={12} fill={INK} opacity={0.18} />
      {[110, 140, 260, 290].map((x, i) => leg(x, i % 2 ? Math.PI : 0))}
      {[110, 140, 260, 290].map((x, i) => legC(x, i % 2 ? Math.PI : 0))}
      <path d={`M80 170 Q 30 ${170 + Math.sin(f / 5) * 20} 40 ${250 + Math.sin(f / 5) * 10}`} stroke="#3b2618" strokeWidth={20} strokeLinecap="round" fill="none" />
      <ellipse cx={200} cy={190} rx={130} ry={62} fill={c} {...S} />
      <g transform={`translate(0 ${hb}) rotate(${laugh ? -14 : 0} 300 150)`}>
        <path d="M290 170 Q 300 90 330 60 L 370 70 Q 350 120 340 180 Z" fill={c} {...S} />
        <path d="M300 70 Q 320 40 360 30 L 410 60 Q 420 80 400 96 L 350 100 Z" fill={c} {...S} />
        <path d="M296 160 Q 300 90 330 50" stroke="#3b2618" strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d="M330 34 l -6 -26 l 20 18" fill={c} {...S} strokeWidth={5} />
        <circle cx={356} cy={52} r={7} fill={INK} />
        {laugh ? <path d="M372 88 Q 396 108 412 84" fill="#5a1e1e" {...S} strokeWidth={5} /> : <path d="M378 90 q 14 6 26 -2" {...S} strokeWidth={4} fill="none" />}
        <circle cx={402} cy={70} r={4} fill={INK} />
      </g>
    </svg>
  );
};

/** Cugnot steam fardier (faces right). box 760×440, ground 430 */
export const Fardier: React.FC<{ a?: number; f?: number }> = ({ a = 0, f = 0 }) => (
  <svg width={760} height={440} viewBox="0 0 760 440" style={{ overflow: "visible" }}>
    <ellipse cx={380} cy={430} rx={330} ry={14} fill={INK} opacity={0.18} />
    {[0, 1, 2].map((i) => { const k = (f / 18 + i / 3) % 1; return <circle key={i} cx={640 - k * 80} cy={110 - k * 150} r={20 + k * 50} fill="#fffaf0" stroke={INK} strokeWidth={3} opacity={1 - k} />; })}
    <rect x={60} y={250} width={500} height={40} fill={C.brown} {...S} />
    <rect x={80} y={210} width={300} height={40} fill={C.brown2} {...S} />
    <path d="M100 210 L 380 190" {...S} strokeWidth={8} />
    <circle cx={640} cy={220} r={95} fill="#c0763a" {...S} />
    <path d="M560 200 Q 640 170 720 200 M560 240 Q 640 210 720 240" stroke={INK} strokeWidth={4} fill="none" />
    <rect x={620} y={100} width={30} height={40} fill="#555" {...S} strokeWidth={5} />
    <path d="M550 250 L 640 330" {...S} strokeWidth={14} />
    <Wheel cx={640} cy={350} r={78} a={a} spokes={10} tyre={C.brown} />
    <Wheel cx={150} cy={340} r={88} a={a} spokes={10} tyre={C.brown} />
    <path d="M200 205 L 330 160 L 360 175 L 230 220 Z" fill="#555" {...S} strokeWidth={5} />
  </svg>
);

export const Snail: React.FC<{ f?: number; happy?: boolean }> = ({ f = 0 }) => (
  <svg width={160} height={110} viewBox="0 0 160 110" style={{ overflow: "visible" }}>
    <path d={`M10 100 Q 80 ${92 + Math.sin(f / 4) * 3} 150 100 L 150 108 L 10 108 Z`} fill="#c9d48a" {...S} strokeWidth={5} />
    <circle cx={70} cy={66} r={38} fill={C.sun} {...S} strokeWidth={5} />
    <path d="M70 66 m -20 0 a 20 20 0 1 1 20 20 a 12 12 0 1 1 -10 -14" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M138 98 L 146 54 M126 98 L 128 56" stroke={INK} strokeWidth={4} />
    <circle cx={146} cy={52} r={6} fill={INK} /><circle cx={128} cy={54} r={6} fill={INK} />
    <path d="M132 86 q 8 6 14 0" stroke={INK} strokeWidth={3} fill="none" />
  </svg>
);

export const BrickWall: React.FC<{ w: number; h: number; hole?: number; seed?: string }> = ({ w, h, hole = 0, seed = "w" }) => {
  const rows = Math.ceil(h / 40), cols = Math.ceil(w / 90) + 1;
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <rect width={w} height={h} fill="#b5563f" />
      {[...Array(rows)].map((_, r) => [...Array(cols)].map((_, c) => {
        const x = c * 90 - (r % 2) * 45, y = r * 40;
        const dx = x + 45 - w / 2, dy = y + 20 - h * 0.55;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (hole > 0 && d < hole * 220) return null;
        return <rect key={`${r}-${c}`} x={x + 3} y={y + 3} width={84} height={34} rx={4} fill={rnd(seed + r + c) > 0.5 ? "#c4654a" : "#a94f39"} stroke={INK} strokeWidth={3} />;
      }))}
      <rect width={w} height={h} fill="none" stroke={INK} strokeWidth={6} />
    </svg>
  );
};

/** row of 1880s town houses, width w, ground at bottom */
export const Houses: React.FC<{ w: number; seed?: string; night?: boolean; lit?: number[] }> = ({ w, seed = "h", night, lit = [] }) => {
  const items: React.ReactNode[] = []; let x = 0, i = 0;
  const cols = [C.cream, "#e8c9a0", "#d9b48a", "#cfd8c4", "#e7d3b5", "#d8c0c8"];
  while (x < w) {
    const hw = 220 + rnd(seed + i) * 120, hh = 360 + rnd(seed + "h" + i) * 200;
    const col = night ? "#5a6273" : cols[Math.floor(rnd(seed + "c" + i) * 6)];
    items.push(
      <g key={i} transform={`translate(${x} ${620 - hh})`}>
        <rect width={hw} height={hh} fill={col} {...S} />
        <path d={`M-10 0 L ${hw / 2} ${-90 - rnd(seed + "r" + i) * 40} L ${hw + 10} 0 Z`} fill={night ? "#3b3f52" : C.red} {...S} />
        {[...Array(Math.floor(hh / 120))].map((_, r) => [0, 1].map((c) => {
          const on = lit.includes(i * 10 + r * 2 + c) || (!night);
          return <rect key={`${r}${c}`} x={hw * (0.18 + c * 0.42)} y={40 + r * 110} width={hw * 0.22} height={70} fill={night ? (on ? C.sun : "#2b3140") : "#a9cfd0"} {...S} strokeWidth={4} />;
        }))}
        <rect x={hw * 0.38} y={hh - 110} width={hw * 0.24} height={110} fill={C.brown} {...S} strokeWidth={5} />
      </g>,
    );
    x += hw + 6; i++;
  }
  return <svg width={w} height={640} viewBox={`0 -60 ${w} 700`} style={{ overflow: "visible" }}>{items}</svg>;
};

/** simple rolling landscape band: hills + road. width 2600 */
export const Hills: React.FC<{ c1?: string; c2?: string; y?: number; seed?: string; trees?: boolean }> = ({ c1 = C.grass, c2 = C.grass2, y = 0, seed = "hl", trees = true }) => (
  <svg width={2600} height={500} viewBox="0 0 2600 500" style={{ overflow: "visible", position: "absolute", left: -340, top: y }}>
    <path d="M0 200 Q 300 80 600 180 T 1200 160 T 1800 190 T 2600 150 L 2600 500 L 0 500 Z" fill={c2} {...S} />
    <path d="M0 290 Q 400 200 800 270 T 1600 250 T 2600 270 L 2600 500 L 0 500 Z" fill={c1} {...S} />
    {trees && [...Array(14)].map((_, i) => {
      const x = 80 + i * 185 + rnd(seed + i) * 60, yy = 190 + rnd(seed + "y" + i) * 50;
      return <g key={i} transform={`translate(${x} ${yy})`}><path d="M0 0 L 0 50" {...S} strokeWidth={8} /><circle cx={0} cy={-10} r={30 + rnd(seed + "r" + i) * 16} fill={i % 3 ? "#6f8f3c" : "#86a64a"} {...S} strokeWidth={5} /></g>;
    })}
  </svg>
);

export const Sun: React.FC<{ r?: number; c?: string; f?: number }> = ({ r = 80, c = C.sun, f = 0 }) => (
  <svg width={r * 4} height={r * 4} viewBox={`${-r * 2} ${-r * 2} ${r * 4} ${r * 4}`} style={{ overflow: "visible" }}>
    <g transform={`rotate(${f / 3})`}>{[...Array(12)].map((_, i) => <line key={i} x1={0} y1={-r - 14} x2={0} y2={-r - 44} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}</g>
    <circle r={r} fill={c} {...S} />
  </svg>
);

export const Cloud: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={260 * s} height={120 * s} viewBox="0 0 260 120" style={{ overflow: "visible" }}>
    <path d="M30 100 Q 0 100 10 70 Q 20 40 60 50 Q 70 10 120 20 Q 160 0 180 40 Q 230 30 240 70 Q 260 100 220 100 Z" fill={C.white} {...S} strokeWidth={5} />
  </svg>
);

/** shop / building facade with a sign. box 560×560, ground at 560 */
export const Shop: React.FC<{ sign: string; col?: string; awning?: string; kind?: "pharmacy" | "cobbler" | "workshop" | "house" }> = ({ sign, col = C.cream, awning = C.teal, kind = "pharmacy" }) => (
  <svg width={560} height={560} viewBox="0 0 560 560" style={{ overflow: "visible" }}>
    <rect x={10} y={60} width={540} height={500} fill={col} {...S} />
    <path d="M0 64 L 280 -40 L 560 64 Z" fill={C.red} {...S} />
    <rect x={60} y={90} width={440} height={70} rx={8} fill={C.cream} {...S} />
    <text x={280} y={143} textAnchor="middle" fontFamily={TITLE} fontSize={sign.length > 14 ? 34 : 44} fill={INK}>{sign}</text>
    {kind !== "workshop" && <path d="M30 200 L 530 200 L 500 250 L 60 250 Z" fill={awning} {...S} />}
    {kind !== "workshop" && [...Array(8)].map((_, i) => <path key={i} d={`M${60 + i * 56} 250 q 28 26 56 0`} fill={i % 2 ? awning : C.cream} {...S} strokeWidth={4} />)}
    {kind === "workshop"
      ? <><rect x={110} y={250} width={340} height={310} fill="#3b2a1f" {...S} /><path d="M110 250 L 450 250" {...S} /><path d="M280 250 L 280 560" stroke={INK} strokeWidth={4} /></>
      : <><rect x={60} y={300} width={170} height={150} fill="#a9cfd0" {...S} /><rect x={330} y={300} width={110} height={260} fill={C.brown} {...S} /><circle cx={425} cy={430} r={7} fill={C.sun} {...S} strokeWidth={3} /></>}
    {kind === "pharmacy" && <><g transform="translate(145 375)">{[-40, 0, 40].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><rect x={-14} y={-30} width={28} height={60} rx={8} fill={[C.teal2, C.red, C.sun][i]} {...S} strokeWidth={4} /><rect x={-8} y={-44} width={16} height={16} fill="#777" {...S} strokeWidth={3} /></g>)}</g><g transform="translate(500 330)"><circle r={30} fill={C.white} {...S} strokeWidth={4} /><path d="M-14 0 h28 M0 -14 v28" stroke={C.red} strokeWidth={9} /></g></>}
    {kind === "cobbler" && <g transform="translate(145 380)"><path d="M-50 20 L -50 -30 L -10 -30 L 0 0 L 50 10 Q 60 30 40 30 L -50 30 Z" fill={C.brown} {...S} strokeWidth={4} /></g>}
  </svg>
);

/** stylised map of the Mannheim → Pforzheim area (not to scale). box 1000×700 */
export const RouteMap: React.FC<{ progress: number; showLabels?: number; extra?: React.ReactNode }> = ({ progress, showLabels = 1, extra }) => {
  const pts: [number, number, string][] = [[300, 120, "Mannheim"], [360, 260, "Heidelberg"], [400, 360, "Wiesloch"], [470, 470, "Bruchsal"], [700, 600, "Pforzheim"]];
  const d = "M300 120 C 330 180 350 220 360 260 S 390 330 400 360 S 440 440 470 470 S 620 560 700 600";
  return (
    <svg width={1000} height={700} viewBox="0 0 1000 700" style={{ overflow: "visible" }}>
      <rect x={10} y={10} width={980} height={680} rx={20} fill="#f4e6c4" {...S} />
      <path d="M200 10 C 230 120 180 250 230 380 S 210 560 260 690" stroke="#7fb6c0" strokeWidth={26} fill="none" />
      <text x={150} y={460} fontFamily={HANDF} fontSize={36} fill={C.teal} transform="rotate(-70 150 460)">Rhine</text>
      {[...Array(9)].map((_, i) => <path key={i} d={`M${600 + (i % 3) * 110} ${140 + Math.floor(i / 3) * 90} l 40 -50 l 40 50 z`} fill="#c6b48a" stroke={INK} strokeWidth={3} />)}
      <path d={d} stroke={INK} strokeWidth={8} fill="none" strokeDasharray="4 16" strokeLinecap="round" opacity={0.35} />
      <path d={d} stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - progress)} />
      {pts.map(([x, y, n], i) => (
        <g key={n} opacity={showLabels}>
          <circle cx={x} cy={y} r={i === 0 || i === 4 ? 16 : 10} fill={i === 0 || i === 4 ? C.red : C.cream} {...S} strokeWidth={4} />
          <text x={x + 26} y={y + 12} fontFamily={HANDF} fontSize={i === 0 || i === 4 ? 46 : 34} fill={INK}>{n}</text>
        </g>
      ))}
      {extra}
    </svg>
  );
};

/** paper document (patent, act, telegram). children = content */
export const Doc: React.FC<{ w?: number; h?: number; title: string; children?: React.ReactNode; tone?: string; seal?: boolean }> = ({ w = 760, h = 900, title, children, tone = "#f6ecd2", seal }) => (
  <div style={{ position: "relative", width: w, height: h, background: tone, border: `6px solid ${INK}`, borderRadius: 8, boxShadow: `14px 16px 0 ${INK}55`, padding: "40px 54px", boxSizing: "border-box", fontFamily: HANDF, color: INK }}>
    <div style={{ fontFamily: TITLE, fontSize: 52, textAlign: "center", lineHeight: 1.1, borderBottom: `4px double ${INK}`, paddingBottom: 18, marginBottom: 22 }}>{title}</div>
    {children}
    {seal && <div style={{ position: "absolute", right: 46, bottom: 46, width: 130, height: 130, borderRadius: "50%", background: C.red, border: `6px solid ${INK}`, color: C.cream, fontFamily: TITLE, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", transform: "rotate(-12deg)" }}>DRP</div>}
  </div>
);

export const Newspaper: React.FC<{ head: string; sub?: string; w?: number }> = ({ head, sub, w = 700 }) => (
  <div style={{ width: w, background: "#f1ead8", border: `6px solid ${INK}`, padding: "18px 30px 26px", boxShadow: `12px 14px 0 ${INK}55`, fontFamily: TITLE, color: INK }}>
    <div style={{ fontSize: 30, letterSpacing: 6, textAlign: "center", borderBottom: `4px solid ${INK}`, paddingBottom: 6 }}>THE DAILY GAZETTE</div>
    <div style={{ fontSize: 70, lineHeight: 1.0, textAlign: "center", margin: "18px 0 12px" }}>{head}</div>
    {sub && <div style={{ fontFamily: HANDF, fontSize: 34, textAlign: "center" }}>{sub}</div>}
    <div style={{ display: "flex", gap: 14, marginTop: 14 }}>{[0, 1, 2].map((i) => <div key={i} style={{ flex: 1, height: 70, background: `repeating-linear-gradient(180deg, ${INK}55 0 4px, transparent 4px 12px)` }} />)}</div>
  </div>
);

/** small icons for lists */
export const Icon: React.FC<{ k: "bottle" | "hatpin" | "garter" | "boot" | "coin" | "chest" | "heart" | "house" | "gear" | "wrench" | "cross" | "check" | "telegram" | "family" | "clock" | "flag" | "money"; s?: number; f?: number }> = ({ k, s = 160, f = 0 }) => {
  const g: Record<string, React.ReactNode> = {
    bottle: <><rect x={50} y={50} width={60} height={100} rx={16} fill={C.teal2} {...S} /><rect x={66} y={20} width={28} height={34} fill="#777" {...S} strokeWidth={5} /><rect x={58} y={84} width={44} height={34} fill={C.cream} {...S} strokeWidth={4} /></>,
    hatpin: <><path d="M30 140 L 140 30" {...S} strokeWidth={7} /><circle cx={140} cy={30} r={18} fill={C.red} {...S} strokeWidth={5} /><circle cx={135} cy={25} r={5} fill={C.white} /></>,
    garter: <><ellipse cx={80} cy={90} rx={62} ry={30} fill="none" stroke={C.red} strokeWidth={18} /><ellipse cx={80} cy={90} rx={62} ry={30} fill="none" stroke={INK} strokeWidth={4} /><path d="M70 60 l 10 -14 l 10 14 l -10 10 z" fill={C.cream} {...S} strokeWidth={4} /></>,
    boot: <><path d="M40 30 L 40 120 L 140 130 Q 150 100 120 96 L 90 90 L 90 30 Z" fill={C.brown} {...S} /><path d="M110 40 L 150 10 M 140 30 l 20 -20" {...S} strokeWidth={8} /><rect x={140} y={0} width={30} height={20} fill="#777" {...S} strokeWidth={4} transform="rotate(-36 155 10)" /></>,
    coin: <><circle cx={80} cy={80} r={56} fill={C.sun} {...S} /><text x={80} y={100} textAnchor="middle" fontFamily={TITLE} fontSize={60} fill={INK}>M</text></>,
    chest: <><rect x={20} y={70} width={120} height={70} fill={C.brown2} {...S} /><path d="M20 70 Q 80 20 140 70 Z" fill={C.brown} {...S} /><rect x={70} y={80} width={20} height={24} fill={C.sun} {...S} strokeWidth={4} /></>,
    heart: <path d="M80 140 C 10 90 20 30 60 30 Q 80 30 80 56 Q 80 30 100 30 C 140 30 150 90 80 140 Z" fill={C.red} {...S} />,
    house: <><rect x={36} y={76} width={88} height={70} fill={C.cream} {...S} /><path d="M24 80 L 80 26 L 136 80 Z" fill={C.red} {...S} /></>,
    gear: <g transform={`translate(80 80) rotate(${f * 3})`}><circle r={44} fill="#9aa0a8" {...S} />{[...Array(8)].map((_, i) => <rect key={i} x={-10} y={-62} width={20} height={22} fill="#9aa0a8" {...S} strokeWidth={4} transform={`rotate(${i * 45})`} />)}<circle r={14} fill={C.cream} {...S} strokeWidth={4} /></g>,
    wrench: <path d="M40 130 L 110 60 Q 100 30 130 20 L 120 44 L 136 60 L 150 40 Q 156 76 120 76 L 50 140 Z" fill="#9aa0a8" {...S} />,
    cross: <path d="M40 40 L 120 120 M120 40 L 40 120" stroke={C.red} strokeWidth={20} strokeLinecap="round" />,
    check: <path d="M30 86 L 66 120 L 134 40" stroke={C.teal} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
    telegram: <><rect x={20} y={40} width={120} height={84} fill={C.cream} {...S} /><path d="M20 40 L 80 90 L 140 40" fill="none" {...S} strokeWidth={5} /><path d="M60 140 l 20 -16 l 20 16" stroke={C.red} strokeWidth={6} fill="none" /></>,
    family: <><circle cx={50} cy={60} r={22} fill={C.skin} {...S} strokeWidth={4} /><circle cx={110} cy={60} r={22} fill={C.skin} {...S} strokeWidth={4} /><circle cx={80} cy={96} r={16} fill={C.skin} {...S} strokeWidth={4} /><path d="M20 140 Q 50 90 80 140 Q 110 90 140 140" fill={C.teal} {...S} strokeWidth={4} /></>,
    clock: <><circle cx={80} cy={80} r={60} fill={C.cream} {...S} /><path d={`M80 80 L ${80 + Math.sin(f / 6) * 40} ${80 - Math.cos(f / 6) * 40} M80 80 L 80 50`} {...S} strokeWidth={6} /></>,
    flag: <><path d="M40 150 L 40 20" {...S} strokeWidth={7} /><path d={`M40 24 Q 80 ${10 + Math.sin(f / 3) * 8} 130 30 L 130 80 Q 80 ${66 + Math.sin(f / 3) * 8} 40 76 Z`} fill={C.red} {...S} strokeWidth={5} /></>,
    money: <><path d="M40 60 Q 30 150 80 150 Q 130 150 120 60 Z" fill="#d8c08a" {...S} /><path d="M56 60 L 104 60 L 94 40 L 66 40 Z" fill="#d8c08a" {...S} strokeWidth={5} /><text x={80} y={122} textAnchor="middle" fontFamily={TITLE} fontSize={46} fill={INK}>M</text></>,
  };
  return <svg width={s} height={s} viewBox="0 0 160 160" style={{ overflow: "visible" }}>{g[k]}</svg>;
};

/** Ford Model T side view. box 640×400, ground 390 */
export const ModelT: React.FC<{ a?: number; col?: string; f?: number }> = ({ a = 0, col = "#1f1b16", f = 0 }) => (
  <svg width={640} height={400} viewBox="0 0 640 400" style={{ overflow: "visible" }}>
    <ellipse cx={320} cy={392} rx={280} ry={14} fill={INK} opacity={0.18} />
    <path d="M60 280 L 60 230 Q 60 210 90 210 L 230 210 L 250 150 L 330 70 L 520 70 L 520 210 L 590 220 Q 610 230 600 280 Z" fill={col} {...S} />
    <path d="M340 84 L 506 84 L 506 200 L 270 200 Z" fill="#a9cfd0" {...S} strokeWidth={5} />
    <path d="M330 70 L 300 40 L 540 40 L 520 70" fill={col} {...S} />
    <rect x={40} y={230} width={40} height={50} fill="#777" {...S} strokeWidth={5} />
    <path d="M100 230 Q 160 200 230 230" stroke={C.sun} strokeWidth={6} fill="none" />
    <Wheel cx={150} cy={320} r={66} a={a} spokes={12} />
    <Wheel cx={500} cy={320} r={66} a={a} spokes={12} />
    <path d="M70 290 L 600 290" stroke={INK} strokeWidth={8} />
  </svg>
);

export const Earth: React.FC<{ r?: number; f?: number }> = ({ r = 300, f = 0 }) => (
  <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{ overflow: "visible" }}>
    <defs><clipPath id="earthclip"><circle r={r} /></clipPath></defs>
    <circle r={r} fill="#7fb6c0" {...S} strokeWidth={8} />
    <g clipPath="url(#earthclip)"><g transform={`translate(${((f * 1.2) % (r * 2)) - r} 0)`}>
      {[-1, 0, 1].map((k) => <g key={k} transform={`translate(${k * r * 2} 0)`}>
        <path d={`M${-r * 0.6} ${-r * 0.4} q ${r * 0.3} ${-r * 0.3} ${r * 0.6} ${-r * 0.1} q ${r * 0.2} ${r * 0.3} ${-r * 0.1} ${r * 0.5} q ${-r * 0.4} ${r * 0.1} ${-r * 0.5} ${-r * 0.4} Z`} fill={C.grass} {...S} strokeWidth={5} />
        <path d={`M${r * 0.2} ${r * 0.1} q ${r * 0.3} ${-r * 0.1} ${r * 0.45} ${r * 0.2} q ${-r * 0.05} ${r * 0.4} ${-r * 0.35} ${r * 0.35} q ${-r * 0.2} ${-r * 0.3} ${-r * 0.1} ${-r * 0.55} Z`} fill={C.grass} {...S} strokeWidth={5} />
      </g>)}
    </g></g>
    <circle r={r} fill="none" {...S} strokeWidth={8} />
  </svg>
);

/** simple bicycle rider (side view, faces right) box 360×340, ground 330 */
export const Cyclist: React.FC<{ f?: number }> = ({ f = 0 }) => (
  <svg width={360} height={340} viewBox="0 0 360 340" style={{ overflow: "visible" }}>
    <Wheel cx={80} cy={260} r={66} a={f * 12} spokes={10} />
    <Wheel cx={280} cy={260} r={66} a={f * 12} spokes={10} />
    <path d="M80 260 L 160 180 L 260 180 L 280 260 M160 180 L 190 260 L 80 260 M250 150 L 260 180" {...S} fill="none" strokeWidth={7} />
    <path d={`M190 260 L ${190 + Math.cos(f / 2) * 30} ${260 + Math.sin(f / 2) * 30}`} {...S} strokeWidth={7} />
    <path d="M170 170 L 220 90 L 250 150" stroke={C.teal} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={`M170 170 L ${190 + Math.cos(f / 2) * 26} ${255 + Math.sin(f / 2) * 26}`} stroke="#4b5563" strokeWidth={20} strokeLinecap="round" />
    <circle cx={230} cy={60} r={34} fill={C.skin} {...S} />
    <path d="M200 46 q 30 -30 62 0" fill={C.sun} {...S} strokeWidth={5} />
    <path d="M232 70 q 10 8 20 0" {...S} strokeWidth={4} fill="none" />
    <circle cx={244} cy={56} r={5} fill={INK} />
  </svg>
);
