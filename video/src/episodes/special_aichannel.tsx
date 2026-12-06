/**
 * SPECIAL EDITION 7 – "Can AI really run a YouTube channel?" – Pixel hosts, Bouncy + Wattson button.
 * One visual metaphor all the way through: THE AI CHANNEL MACHINE on the studio monitor.
 * Cold open (hype post + CLAIM stamp at frame 0), REAL footage of our own code + cast sheet,
 * custom ElevenLabs SFX (video/public/sp7/) and a high-energy music bed with ducking.
 * Voice: scripts/episodes/special-ai-channel-en.*
 */
import React from "react";
import { Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { C as T, FONT } from "../theme";
import { WORDS } from "../timing";
import { CHARACTERS } from "../presenter/characters";
import { word, seg, type Show } from "../presenter/Show";
import { P, HAND, PaperCard, Stamp, clamp } from "../presenter/kit";
import { Bouncy, mouthOpen } from "../presenter/Bouncy";

export const WEEK_LABEL = "SPECIAL";
export const SEG_COLOR: Record<string, string> = { hook: T.cyan, does: T.cyan, human: T.amber, money: T.pink, bouncy: T.purple, watt: T.amber, loop: T.cyan };
/** music bed for this show (WeeklyShort reads it): louder in the gaps between words */
export const MUSIC = { src: "sp7/music.wav", volume: 0.5, gapBoost: 1.9 };

const TAG = "AI BOUNCE · SPECIAL";
const FPS = 60;
const MONO = "DejaVu Sans Mono, monospace";

// ------------------------------------------------------------------ helpers
/** absolute show time inside a plate-local board */
const useT = (t0: number) => useCurrentFrame() / FPS + t0;
const pop = (t: number, at: number, damping = 9) => (t < at ? 0 : spring({ frame: (t - at) * FPS, fps: FPS, config: { damping, stiffness: 190 } }));
/** one-shot sound inside a board, at absolute time `at` */
const Sfx: React.FC<{ t0: number; at: number; src: string; vol?: number }> = ({ t0, at, src, vol = 0.6 }) => (
  <Sequence from={Math.max(0, Math.round((at - t0) * FPS))} layout="none"><Audio src={staticFile(src)} volume={vol} /></Sequence>
);

// ------------------------------------------------------------------ pieces
/** generic hype post mock-up (never a real account) */
const HypePost: React.FC<{ t: number; at: number; s?: number }> = ({ t, at, s = 1 }) => {
  const k = pop(t, at, 8);
  const shake = Math.sin(t * 40) * 3;
  return (
    <div style={{ width: 600 * s, transform: `scale(${k}) rotate(${-3 + shake * 0.2}deg)`, transformOrigin: "50% 50%" }}>
      <div style={{ background: "#1b1d22", borderRadius: 22 * s, border: `${5 * s}px solid ${P.ink}`, padding: 22 * s, boxShadow: "10px 14px 0 #0005" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 * s }}>
          <div style={{ width: 56 * s, height: 56 * s, borderRadius: "50%", background: "linear-gradient(135deg,#f59e0b,#ec4899)" }} />
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28 * s, color: "#fff" }}>@get_rich_with_ai</div>
        </div>
        <div style={{ marginTop: 16 * s, height: 250 * s, borderRadius: 14 * s, background: "linear-gradient(160deg,#2b2f3a,#111)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
          {/* gold paper play button */}
          <div style={{ width: 210 * s, height: 160 * s, borderRadius: 18 * s, background: "linear-gradient(135deg,#fde68a,#c98a1c 60%,#8a5a0c)", border: `${5 * s}px solid ${P.ink}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 0, height: 0, borderTop: `${36 * s}px solid transparent`, borderBottom: `${36 * s}px solid transparent`, borderLeft: `${58 * s}px solid #fff`, marginLeft: 12 * s }} />
          </div>
          {[...Array(6)].map((_, i) => <div key={i} style={{ position: "absolute", left: `${10 + i * 15}%`, top: `${((t * 60 + i * 37) % 100)}%`, fontSize: 40 * s }}>💸</div>)}
        </div>
        <div style={{ marginTop: 14 * s, fontFamily: FONT, fontWeight: 900, fontSize: 40 * s, lineHeight: 1.05, color: "#fde047" }}>I MADE $$$ FROM ONE AI VIDEO 🤑</div>
        <div style={{ marginTop: 6 * s, fontFamily: FONT, fontWeight: 700, fontSize: 24 * s, color: "#9ca3af" }}>comment "DETAILS" 👇</div>
      </div>
    </div>
  );
};

/** label for illustrations (CLAUDE.md §1) */
const Illu: React.FC<{ x?: number; y?: number }> = ({ x = 8, y = 610 }) => (
  <div style={{ position: "absolute", left: x, top: y, padding: "3px 10px", background: P.ink, color: P.paper, fontFamily: FONT, fontWeight: 900, fontSize: 20, letterSpacing: 3 }}>ILLUSTRATION</div>
);

/** big stamp positioned absolutely; thumps in at absolute time `at` */
const BigStamp: React.FC<{ t: number; at: number; x: number; y: number; color?: string; rot?: number; size?: number; children: React.ReactNode }> = ({ t, at, x, y, color = P.red, rot = -10, size = 92, children }) => {
  if (t < at) return null;
  const d = (t - at) * FPS;
  const s = interpolate(d, [0, 5, 10], [2.4, 0.88, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, padding: "8px 26px", border: `9px solid ${color}`, borderRadius: 16, color, background: "#fbf6eacc", fontFamily: FONT, fontSize: size, fontWeight: 900, letterSpacing: 4, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, whiteSpace: "nowrap", boxShadow: d < 6 ? `0 0 0 ${18 - d * 3}px ${color}33` : undefined }}>{children}</div>;
};

/** THE AI CHANNEL MACHINE – paper factory with gears, chimney, hatch, meter and an output belt */
const Machine: React.FC<{ t: number; x?: number; y?: number; s?: number; speed?: number; cough?: number; meter?: React.ReactNode; hatch?: number }> = ({ t, x = 40, y = 120, s = 1, speed = 1, cough = 0, meter, hatch = 0 }) => {
  const a = t * 160 * speed;
  const jit = cough > 0 ? Math.sin(t * 90) * 8 * cough : Math.sin(t * 30) * 1.5 * speed;
  const Gear: React.FC<{ cx: number; cy: number; r: number; dir: number; c: string }> = ({ cx, cy, r, dir, c }) => (
    <g transform={`translate(${cx} ${cy}) rotate(${a * dir})`}>
      {[...Array(10)].map((_, i) => <rect key={i} x={-r * 0.16} y={-r * 1.18} width={r * 0.32} height={r * 0.36} fill={c} stroke={P.ink} strokeWidth={4} transform={`rotate(${i * 36})`} />)}
      <circle r={r} fill={c} stroke={P.ink} strokeWidth={5} /><circle r={r * 0.32} fill={P.paper} stroke={P.ink} strokeWidth={4} />
    </g>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y + jit, width: 520 * s, height: 460 * s }}>
      <svg width={520 * s} height={460 * s} viewBox="0 0 520 460" style={{ overflow: "visible" }}>
        {/* smoke puffs */}
        {[0, 1, 2].map((i) => { const k = ((t * (0.9 + cough) + i / 3) % 1); return <circle key={i} cx={400 + Math.sin(k * 6 + i) * 18} cy={40 - k * 140} r={16 + k * 30} fill={cough > 0 ? "#57534e" : "#e7e5e4"} opacity={0.75 * (1 - k)} stroke={P.ink} strokeWidth={2} />; })}
        <rect x={378} y={30} width={44} height={90} fill={P.red} stroke={P.ink} strokeWidth={5} />
        {/* body */}
        <rect x={40} y={110} width={430} height={300} rx={22} fill={P.teal} stroke={P.ink} strokeWidth={7} />
        <rect x={60} y={130} width={390} height={56} rx={10} fill={P.paper2} stroke={P.ink} strokeWidth={5} />
        <text x={255} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={P.ink}>AI BOUNCE ⚙ MACHINE</text>
        <Gear cx={120} cy={270} r={48} dir={1} c={P.mustard} />
        <Gear cx={200} cy={330} r={34} dir={-1.4} c="#e8d3a6" />
        {/* hatch (Bouncy pops out of it) */}
        <rect x={290} y={220} width={150} height={120} rx={12} fill="#0f2f33" stroke={P.ink} strokeWidth={5} />
        <g transform={`rotate(${-hatch * 110} 290 220)`}><rect x={290} y={220} width={150} height={120} rx={12} fill="#2b8a92" stroke={P.ink} strokeWidth={5} /><circle cx={420} cy={280} r={8} fill={P.mustard} stroke={P.ink} strokeWidth={3} /></g>
        {/* feet + output slot */}
        <rect x={70} y={404} width={60} height={30} fill={P.ink} /><rect x={380} y={404} width={60} height={30} fill={P.ink} />
        <rect x={466} y={300} width={40} height={70} fill={P.ink} />
      </svg>
      {meter && <div style={{ position: "absolute", left: 60 * s, top: 196 * s }}>{meter}</div>}
    </div>
  );
};

/** split-flap readout */
const Flap: React.FC<{ text: string; t: number; size?: number; color?: string; bg?: string }> = ({ text, t, size = 44, color = P.paper, bg = "#1b1714" }) => (
  <div style={{ display: "flex", gap: 3 }}>
    {[...text].map((c, i) => <div key={i} style={{ minWidth: c === " " ? size * 0.3 : size * 0.72, height: size * 1.25, background: c === " " ? "transparent" : bg, color, fontFamily: FONT, fontWeight: 900, fontSize: size, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: c === " " ? undefined : "inset 0 -22px 0 #0004", transform: (Math.floor(t * 30) + i) % 7 === 0 && t % 1 < 0.2 ? "scaleY(0.7)" : undefined }}>{c}</div>)}
  </div>
);

/** output card on the belt */
const Card: React.FC<{ icon: string; label: string; k: number; x: number; y: number; rot?: number; color?: string }> = ({ icon, label, k, x, y, rot = 0, color = P.paper2 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 170, height: 150, background: color, border: `5px solid ${P.ink}`, borderRadius: 14, transform: `scale(${k}) rotate(${rot}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "6px 8px 0 #0004" }}>
    <div style={{ fontSize: 64, lineHeight: 1 }}>{icon}</div>
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: P.ink, marginTop: 6 }}>{label}</div>
  </div>
);

/** red-pen paper hand (the human) */
const PenHand: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <svg width={260} height={220} viewBox="0 0 260 220" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, overflow: "visible" }}>
    <rect x={30} y={40} width={30} height={170} rx={8} fill={P.red} stroke={P.ink} strokeWidth={5} transform="rotate(-30 45 125)" />
    <path d="M10 210 L20 196" stroke={P.ink} strokeWidth={6} />
    <path d="M80 70 Q120 40 170 60 L250 80 L250 180 L150 190 Q90 190 70 150 Q60 110 80 70 Z" fill="#e8c4a0" stroke={P.ink} strokeWidth={6} />
    {[0, 1, 2].map((i) => <path key={i} d={`M150 ${88 + i * 26} Q120 ${82 + i * 26} 96 ${92 + i * 26}`} stroke={P.ink} strokeWidth={4} fill="none" />)}
    <rect x={240} y={70} width={30} height={120} fill={P.teal} stroke={P.ink} strokeWidth={5} />
  </svg>
);

/** tiny background robot typing "comment DETAILS" (comment magnet) */
const TinyRobot: React.FC<{ t: number; x?: number; y?: number }> = ({ t, x = 760, y = 560 }) => {
  const n = Math.floor(t * 4) % 22;
  const txt = "comment DETAILS".slice(0, Math.min(15, n));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 150, opacity: 0.8 }}>
      <div style={{ fontFamily: MONO, fontSize: 14, color: P.ink, background: "#fff", border: `2px solid ${P.ink}`, borderRadius: 6, padding: "2px 6px", minHeight: 20 }}>{txt}<span style={{ opacity: t % 0.6 < 0.3 ? 1 : 0 }}>▌</span></div>
      <svg width={90} height={80} viewBox="0 0 90 80" style={{ marginLeft: 30 }}>
        <rect x={20} y={6} width={50} height={36} rx={6} fill="#9ca3af" stroke={P.ink} strokeWidth={3} />
        <circle cx={36} cy={24} r={5} fill="#22d3ee" /><circle cx={54} cy={24} r={5} fill="#22d3ee" />
        <rect x={6} y={56 + (Math.floor(t * 12) % 2) * 3} width={78} height={14} rx={3} fill="#4b5563" stroke={P.ink} strokeWidth={3} />
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ timings
const T_Q = word("hook", "so"), T_KNOW = word("hook", "we'd"), T_MAKES = word("hook", "ai", 1);
const T_DOES = seg("does"), T_CODE = word("does", "code");
const T_HUMAN = seg("human"), T_MONEY = seg("money"), T_FAST = word("money", "ai");
const T_B = seg("bouncy"), T_W = seg("watt"), T_LOOP = seg("loop");

// ------------------------------------------------------------------ boards
const B0Claim: React.FC = () => {
  const t = useT(0);
  return (
    <PaperCard seed="ac0" rot={-1} tag={TAG}>
      <div style={{ position: "absolute", left: 140, top: 10 }}><HypePost t={t} at={0} s={0.95} /></div>
      <BigStamp t={t} at={word("hook", "claim")} x={450} y={360} rot={-14} size={120}>CLAIM</BigStamp>
      <Illu />
      <Sfx t0={0} at={0} src="sp7/drop.wav" vol={0.8} />
      <Sfx t0={0} at={word("hook", "claim")} src="sp7/stamp.wav" vol={0.85} />
      <Sfx t0={0} at={word("hook", "fortune")} src="sp7/cash.wav" vol={0.45} />
    </PaperCard>
  );
};

const B1Question: React.FC = () => {
  const t = useT(T_Q);
  const k = pop(t, T_Q + 0.05);
  const q = pop(t, word("hook", "channel"), 7);
  return (
    <PaperCard seed="ac1" rot={1} tag={TAG}>
      <div style={{ textAlign: "center", marginTop: 30, transform: `scale(${k})` }}>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.02 }}>CAN AI <span style={{ color: P.red }}>RUN</span> A</div>
        <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.02 }}>YOUTUBE CHANNEL?</div>
      </div>
      <div style={{ position: "absolute", left: 300, top: 260, width: 290, height: 210, borderRadius: 40, background: P.red, border: `7px solid ${P.ink}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, T_Q + 0.3)}) rotate(${Math.sin(t * 6) * 4}deg)` }}>
        <div style={{ width: 0, height: 0, borderTop: "55px solid transparent", borderBottom: "55px solid transparent", borderLeft: "90px solid #fff", marginLeft: 16 }} />
      </div>
      {[[110, 300, -16], [740, 280, 14], [160, 520, 8], [700, 520, -8]].map(([x, y, r], i) => <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: HAND, fontWeight: 700, fontSize: 110, color: i % 2 ? P.mustard : P.teal, transform: `scale(${q}) rotate(${r + Math.sin(t * 8 + i) * 6}deg)` }}>{i % 2 ? "?!" : "?"}</div>)}
      <Sfx t0={T_Q} at={word("hook", "channel")} src="brand/boing.wav" vol={0.5} />
    </PaperCard>
  );
};

const B2Reveal: React.FC = () => {
  const t = useT(T_KNOW);
  const flap = t >= T_KNOW + 0.1;
  const suck = interpolate(t, [T_MAKES, T_MAKES + 0.5], [0, 1], clamp);
  const mk = pop(t, T_MAKES - 0.1, 10);
  return (
    <PaperCard seed="ac2" rot={-0.8} tag={TAG}>
      <div style={{ position: "absolute", left: 30, top: 6 }}>{flap && <Flap t={t} text="THIS CHANNEL:" size={40} />}</div>
      <div style={{ position: "absolute", left: 30, top: 70 }}>{flap && <Flap t={t} text="MADE WITH AI ✓" size={52} color="#86efac" />}</div>
      <div style={{ transform: `scale(${mk})`, transformOrigin: "50% 90%" }}><Machine t={t} x={170} y={200} s={0.95} speed={1 + suck * 2} /></div>
      {suck < 1 && <div style={{ position: "absolute", left: 610 - suck * 260, top: 230 + suck * 140, transform: `scale(${(1 - suck) * 0.45 + 0.02}) rotate(${suck * 540}deg)`, transformOrigin: "0 0" }}><HypePost t={t} at={T_KNOW - 1} s={1} /></div>}
      <Sfx t0={T_KNOW} at={T_KNOW} src="sp7/scratch.wav" vol={0.7} />
      <Sfx t0={T_KNOW} at={T_MAKES} src="sp7/drop.wav" vol={0.75} />
      <Sfx t0={T_KNOW} at={T_MAKES + 0.15} src="sp7/clank.wav" vol={0.6} />
    </PaperCard>
  );
};

const OUT = [
  { at: () => word("does", "finds"), icon: "📰", label: "NEWS" },
  { at: () => word("does", "drafts"), icon: "✍️", label: "SCRIPT" },
  { at: () => word("does", "voices"), icon: "🎙️", label: "VOICES" },
  { at: () => word("does", "writes"), icon: "💻", label: "CODE" },
];
const B3Does: React.FC = () => {
  const t = useT(T_DOES);
  return (
    <PaperCard seed="ac3" rot={0.8} tag={TAG}>
      <Machine t={t} x={-20} y={30} s={0.8} speed={2.2} />
      {/* belt */}
      <div style={{ position: "absolute", left: 380, top: 560, width: 520, height: 26, background: `repeating-linear-gradient(90deg, ${P.ink} 0 20px, #57534e 20px 40px)`, backgroundPosition: `${-t * 200}px 0`, border: `4px solid ${P.ink}`, borderRadius: 12 }} />
      {OUT.map((o, i) => {
        const at = o.at();
        const k = pop(t, at, 8);
        const slide = interpolate(t, [at, at + 0.35], [0, 1], clamp);
        const gx = [430, 660, 430, 660][i], gy = [40, 40, 300, 300][i];
        return <Card key={i} icon={o.icon} label={o.label} k={k} x={380 + (gx - 380) * slide} y={330 + (gy - 330) * slide} rot={(i % 2 ? 5 : -4)} />;
      })}
      <TinyRobot t={t} x={10} y={580} />
      <Sfx t0={T_DOES} at={T_DOES} src="sp7/whir.wav" vol={0.45} />
      {OUT.map((o, i) => <Sfx key={i} t0={T_DOES} at={o.at()} src="pop.wav" vol={0.65} />)}
    </PaperCard>
  );
};

/** real footage: an excerpt of the actual Show.tsx code + the real cast sheet */
const CODE = [
  "// Studio v3 – room show (Show.tsx)",
  "const WHIP = 11;",
  "const wp = Math.min(1, lf / WHIP);",
  "const camX = dir * whipK * 560;",
  "const blur = whipK * 38;",
  "const push = (1 + 0.045 * …);",
  "<Ensemble members={p.cast} … room />",
];
const B4Real: React.FC = () => {
  const t = useT(T_CODE);
  const n = Math.floor(interpolate(t, [T_CODE, T_CODE + 0.9], [0, CODE.length], clamp));
  return (
    <PaperCard seed="ac4" rot={-1} tag={TAG}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 560, height: 420, background: "#0d1117", border: `6px solid ${P.ink}`, borderRadius: 14, padding: 18, fontFamily: MONO, fontSize: 21, lineHeight: 1.55, color: "#c9d1d9", transform: `rotate(-2deg) scale(${pop(t, T_CODE)})` }}>
        {CODE.slice(0, n).map((l, i) => <div key={i} style={{ color: l.startsWith("//") ? "#8b949e" : l.startsWith("<") ? "#7ee787" : "#c9d1d9", whiteSpace: "nowrap" }}>{l}</div>)}
        <span style={{ opacity: t % 0.5 < 0.25 ? 1 : 0, color: "#58a6ff" }}>▌</span>
      </div>
      <div style={{ position: "absolute", left: 470, top: 250, width: 420, height: 300, border: `8px solid #fff`, boxShadow: "8px 10px 0 #0005", transform: `rotate(4deg) scale(${pop(t, T_CODE + 0.4)})`, overflow: "hidden", background: "#fff" }}>
        <Img src={staticFile("sp7/real_cast.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <BigStamp t={t} at={T_CODE + 0.25} x={230} y={520} color={P.teal} rot={-8} size={84}>REAL</BigStamp>
      <div style={{ position: "absolute", left: 6, bottom: 0, fontSize: 22, color: P.muted }}>Actual code + cast sheet from this channel</div>
      <Sfx t0={T_CODE} at={T_CODE} src="sp7/typing.wav" vol={0.5} />
      <Sfx t0={T_CODE} at={T_CODE + 0.25} src="sp7/stamp.wav" vol={0.7} />
    </PaperCard>
  );
};

const GATE = [
  { w: () => word("human", "picks"), label: "PICKED", icon: "📰", ok: true },
  { w: () => word("human", "checks"), label: "CHECKED", icon: "🎙️", ok: true },
  { w: () => word("human", "facts"), label: "REJECTED", icon: "📄", ok: false },
  { w: () => word("human", "approves"), label: "APPROVED", icon: "✍️", ok: true },
];
const B5Human: React.FC = () => {
  const t = useT(T_HUMAN);
  const evs = GATE.map((g) => g.w()).sort((a, b) => a - b);
  const last = [...evs].reverse().find((e) => t >= e) ?? -1;
  const handDown = last > 0 ? Math.exp(-(t - last) * 9) : 0;
  return (
    <PaperCard seed="ac5" rot={1} tag={TAG}>
      <div style={{ fontSize: 50, fontWeight: 900 }}>THE <span style={{ color: P.red }}>HUMAN</span> GATE</div>
      <div style={{ fontFamily: HAND, fontSize: 38, color: P.mustard }}>nothing goes out unchecked</div>
      {/* gate */}
      <div style={{ position: "absolute", left: 360, top: 170, width: 26, height: 430, background: P.red, border: `5px solid ${P.ink}` }} />
      {GATE.map((g, i) => {
        const at = g.w();
        const k = pop(t, T_HUMAN + 0.1 + i * 0.12, 9);
        const rej = !g.ok && t >= at ? interpolate(t, [at + 0.25, at + 0.75], [0, 1], clamp) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: 40 + (i % 2) * 150, top: 170 + Math.floor(i / 2) * 210 + rej * 500, transform: `rotate(${rej * 80}deg)`, opacity: 1 - rej }}>
            <Card icon={g.icon} label="" k={k} x={0} y={0} rot={i % 2 ? 4 : -3} />
          </div>
        );
      })}
      {GATE.map((g, i) => <BigStamp key={i} t={t} at={g.w()} x={640} y={215 + i * 112} color={g.ok ? P.green : P.red} rot={i % 2 ? 4 : -4} size={50}>{g.label}{g.ok ? " ✓" : " ✗"}</BigStamp>)}
      {(() => { const li = Math.max(0, GATE.map((g) => g.w()).filter((e) => t >= e).length - 1); return <PenHand x={720 + Math.sin(t * 3) * 10} y={215 + li * 112 - 230 + handDown * 50} rot={-10 + handDown * 14} />; })()}
      {GATE.map((g, i) => <Sfx key={i} t0={T_HUMAN} at={g.w()} src={g.ok ? "sp7/stamp.wav" : "sp7/buzzer.wav"} vol={g.ok ? 0.75 : 0.5} />)}
    </PaperCard>
  );
};

const B6Money: React.FC = () => {
  const t = useT(T_MONEY);
  const ride = interpolate(t, [T_MONEY, T_MONEY + 0.9], [0, 1], clamp);
  const sell = word("money", "selling");
  const tag = pop(t, sell, 7);
  return (
    <PaperCard seed="ac6" rot={-1} tag={TAG}>
      <div style={{ position: "absolute", left: 470 - ride * 340, top: 40, transform: `rotate(${4 - ride * 8}deg)` }}><HypePost t={t} at={T_MONEY - 1} s={0.82} /></div>
      <BigStamp t={t} at={word("money", "claims")} x={430} y={330} rot={-12} size={120}>CLAIM</BigStamp>
      <div style={{ position: "absolute", left: 590, top: 420, transform: `scale(${tag}) rotate(${(1 - tag) * 720 + 12 + Math.sin(t * 10) * 4}deg)` }}>
        <svg width={330} height={180} style={{ position: "absolute" }}><path d="M40 0 L330 0 L330 180 L40 180 L0 90 Z" fill={P.mustard} stroke={P.ink} strokeWidth={6} /><circle cx={44} cy={90} r={12} fill={P.paper} stroke={P.ink} strokeWidth={4} /></svg>
        <div style={{ position: "relative", width: 330, height: 180, paddingLeft: 66, display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: FONT, fontWeight: 900, color: P.ink }}>
          <div style={{ fontSize: 34 }}>COURSE:</div><div style={{ fontSize: 50, color: P.red }}>45% OFF!!</div>
        </div>
      </div>
      <Illu x={8} y={640} />
      <Sfx t0={T_MONEY} at={T_MONEY} src="sp7/whir.wav" vol={0.35} />
      <Sfx t0={T_MONEY} at={word("money", "claims")} src="sp7/stamp.wav" vol={0.85} />
      <Sfx t0={T_MONEY} at={sell} src="sp7/cash.wav" vol={0.7} />
    </PaperCard>
  );
};

const Meters: React.FC<{ t: number; views: string }> = ({ t, views }) => {
  const sp = interpolate(t, [T_FAST, T_FAST + 0.8], [0, 1], clamp);
  return (
    <div style={{ background: P.paper2, border: `4px solid ${P.ink}`, borderRadius: 10, padding: "6px 10px", width: 200 }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 18 }}>SPEED</div>
      <div style={{ height: 16, border: `3px solid ${P.ink}`, borderRadius: 8, overflow: "hidden" }}><div style={{ width: `${sp * 100}%`, height: "100%", background: "#22c55e" }} /></div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 18, marginTop: 6 }}>VIEWS</div>
      <div style={{ fontFamily: MONO, fontWeight: 900, fontSize: 30, color: P.red }}>{views}</div>
    </div>
  );
};
const B7Truth: React.FC = () => {
  const t = useT(T_FAST);
  const watch = word("money", "watch");
  const cough = t >= watch ? Math.max(0, 1 - (t - watch) * 0.8) : 0;
  return (
    <PaperCard seed="ac7" rot={0.8} tag={TAG}>
      <Machine t={t} x={190} y={140} s={1} speed={t < watch ? 3 : 0.4} cough={cough} meter={<Meters t={t} views={t < watch ? "???" : "0"} />} />
      <BigStamp t={t} at={word("money", "faster")} x={240} y={80} color={P.green} rot={-6} size={70}>FASTER ✓</BigStamp>
      <BigStamp t={t} at={word("money", "people")} x={640} y={80} color={P.red} rot={6} size={62}>VIEWERS? ✗</BigStamp>
      <TinyRobot t={t} x={20} y={560} />
      <Sfx t0={T_FAST} at={T_FAST} src="sp7/whir.wav" vol={0.5} />
      <Sfx t0={T_FAST} at={word("money", "faster")} src="sp7/stamp.wav" vol={0.6} />
      <Sfx t0={T_FAST} at={watch} src="sp7/cough.wav" vol={0.7} />
    </PaperCard>
  );
};

const BOUNCY_WORDS = WORDS.filter((w) => w.segment === "bouncy");
const B8Bouncy: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT(t0);
  const h = pop(t, T_B - 0.05, 8);
  const up = pop(t, T_B, 7);
  const one = word("bouncy", "watch");
  const laugh = t >= T_W + 0.5;
  return (
    <PaperCard seed="ac8" rot={-0.6} tag={TAG}>
      <Machine t={t} x={190} y={140} s={1} speed={0.6} hatch={h} meter={<Meters t={t + 99} views={t < one ? "0" : "1"} />} />
      <div style={{ position: "absolute", left: 470, top: 290 - up * 220, transform: `scale(${0.3 + up * 0.7}) rotate(${Math.sin(t * 7) * 6}deg)`, transformOrigin: "50% 100%" }}>
        <Bouncy size={300} mood={laugh ? "laugh" : t >= one ? "wow" : "talk"} open={laugh ? 0 : mouthOpen(BOUNCY_WORDS, t)} />
      </div>
      {t >= one && <div style={{ position: "absolute", left: 40, top: 40, fontFamily: FONT, fontWeight: 900, fontSize: 80, color: P.mustard, WebkitTextStroke: `4px ${P.ink}`, transform: `scale(${pop(t, one, 6)}) rotate(-10deg)` }}>BOING!</div>}
      {t0 === T_B && <><Sfx t0={t0} at={T_B} src="brand/boing.wav" vol={0.6} /><Sfx t0={t0} at={one} src="sp7/tick.wav" vol={0.8} /></>}
      {t0 === T_W && <><Sfx t0={t0} at={word("watt", "it") + 0.25} src="brand/rimshot.wav" vol={0.75} /><Sfx t0={t0} at={word("watt", "it") + 0.35} src="sp7/laugh.wav" vol={0.5} /></>}
    </PaperCard>
  );
};
const B8a: React.FC = () => <B8Bouncy t0={T_B} />;
const B8b: React.FC = () => <B8Bouncy t0={T_W} />;

const B9Loop: React.FC = () => {
  const t = useT(T_LOOP);
  const pr = interpolate(t, [word("loop", "make"), word("loop", "make") + 0.6], [0, 1], clamp);
  return (
    <PaperCard seed="ac9" rot={1} tag={TAG}>
      <Machine t={t} x={-30} y={40} s={0.78} speed={1.5} />
      <BigStamp t={t} at={T_LOOP + 0.05} x={640} y={110} color={P.teal} rot={-5} size={56}>FASTER TOOLS</BigStamp>
      <BigStamp t={t} at={word("loop", "same")} x={660} y={230} color={P.mustard} rot={5} size={56}>SAME RULE</BigStamp>
      <div style={{ position: "absolute", left: 380, top: 560 - pr * 220, width: 500, padding: "18px 20px", background: P.paper2, border: `6px solid ${P.ink}`, borderRadius: 16, transform: `scale(${0.4 + pr * 0.6}) rotate(${-3 + (1 - pr) * 20}deg)`, opacity: pr > 0 ? 1 : 0, textAlign: "center", boxShadow: "8px 10px 0 #0005" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, lineHeight: 1.05 }}>MAKE SOMETHING<br /><span style={{ color: P.red }}>WORTH WATCHING</span></div>
      </div>
      <Sfx t0={T_LOOP} at={T_LOOP} src="sp7/drop.wav" vol={0.6} />
      <Sfx t0={T_LOOP} at={word("loop", "same")} src="sp7/stamp.wav" vol={0.6} />
      <Sfx t0={T_LOOP} at={word("loop", "make")} src="sp7/clank.wav" vol={0.5} />
      <Sfx t0={T_LOOP} at={word("loop", "worth")} src="brand/ding.wav" vol={0.6} />
    </PaperCard>
  );
};

// ------------------------------------------------------------------ show
const TINT = { claim: "#ef4444", q: "#8b5cf6", ai: "#06b6d4", real: "#22c55e", human: "#f59e0b", money: "#ec4899", truth: "#3b82f6" };
export const SHOW: Show = {
  presenter: CHARACTERS.rune,
  stage: true,
  coldOpen: true,
  poster: { title: "Can AI really run a YouTube channel?", kicker: "SPECIAL EDITION · THE TRUTH ABOUT AI CHANNELS" },
  plates: [
    { t: 0, C: B0Claim, mood: "body", tint: TINT.claim, chip: "THE CLAIM", cast: [{ id: "pixel", expr: "surprised", talk: true }, { id: "wattson", expr: "smug" }] },
    { t: T_Q, C: B1Question, mood: "body", tint: TINT.q, chip: "SPECIAL · AI CHANNELS", cast: [{ id: "pixel", expr: "confused", talk: true }, { id: "chip", expr: "scared" }, { id: "wattson", expr: "smug" }] },
    { t: T_KNOW, C: B2Reveal, mood: "body", tint: TINT.ai, chip: "BEHIND THE SCENES", cast: [{ id: "pixel", expr: "smug", talk: true }, { id: "lumi", expr: "surprised" }] },
    { t: T_DOES, C: B3Does, mood: "body", tint: TINT.ai, chip: "WHAT AI DOES", cast: [{ id: "pixel", expr: "happy", talk: true }, { id: "chip", expr: "surprised" }, { id: "lumi", expr: "happy" }] },
    { t: T_CODE, C: B4Real, mood: "body", tint: TINT.real, chip: "REAL FOOTAGE", cast: [{ id: "pixel", expr: "laugh", talk: true }, { id: "lumi", expr: "love" }] },
    { t: T_HUMAN, C: B5Human, mood: "body", tint: TINT.human, chip: "THE HUMAN CHECK", cast: [{ id: "pixel", expr: "neutral", talk: true }, { id: "wattson", expr: "happy" }] },
    { t: T_MONEY, C: B6Money, mood: "body", tint: TINT.money, chip: "THE MONEY", cast: [{ id: "pixel", expr: "angry", talk: true }, { id: "wattson", expr: "smug" }, { id: "chip", expr: "scared" }] },
    { t: T_FAST, C: B7Truth, mood: "body", tint: TINT.truth, chip: "THE TRUTH", cast: [{ id: "pixel", expr: "sad", talk: true }, { id: "wattson", expr: "confused" }] },
    { t: T_B, C: B8a, mood: "body", tint: TINT.q, chip: "THE TRUTH", cast: [{ id: "pixel", expr: "laugh" }, { id: "wattson", expr: "confused" }] },
    { t: T_W, C: B8b, mood: "body", tint: TINT.human, chip: "THE TRUTH", cast: [{ id: "wattson", expr: "smug", talk: true }, { id: "pixel", expr: "laugh" }] },
    { t: T_LOOP, C: B9Loop, mood: "body", tint: TINT.ai, chip: "VERDICT", cast: [{ id: "lumi", expr: "happy" }, { id: "pixel", expr: "happy", talk: true }, { id: "wattson", expr: "smug" }] },
  ],
};
