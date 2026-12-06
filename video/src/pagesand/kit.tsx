/**
 * Pagesand look – hand-drawn cartoon on warm sand paper. Thick ink, teal / tomato / sun accents,
 * line boil on twos, parallax camera. 16:9, 30 fps.
 */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, Easing } from "remotion";
import "@fontsource/alfa-slab-one/400.css";
import "@fontsource/patrick-hand/400.css";
import "@fontsource/caveat/700.css";

export const FPS = 30, W = 1920, H = 1080;
export const C = {
  sand: "#efe2c4", sand2: "#e3d0a6", sand3: "#d6bf8f", cream: "#fbf4e2", ink: "#1f1b16", teal: "#1f6f78", teal2: "#5aa6a8",
  red: "#d9483b", sun: "#f2b632", sky: "#cfe6e0", sky2: "#f6e7c4", grass: "#9db55f", grass2: "#7f9a45", brown: "#8a5a3b",
  brown2: "#b98252", skin: "#f7dcc2", skin2: "#e9bf9a", grey: "#8b8278", night: "#27364a", white: "#fffaf0",
};
export const TITLE = "'Alfa Slab One', 'DejaVu Serif', serif";
export const HANDF = "'Patrick Hand', 'Caveat', cursive";
export const SANS = "Inter, 'DejaVu Sans', sans-serif";
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const twos = (f: number) => Math.floor(f / 2) * 2;
export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const sp = (f: number, d = 12, s = 150) => spring({ frame: f, fps: FPS, config: { damping: d, stiffness: s } });

/** svg filter defs for line boil (3 noise frames cycled on twos) – put once at the root */
export const BoilDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    {[0, 1, 2].map((i) => (
      <filter key={i} id={`boil${i}`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed={i * 7 + 3} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    ))}
  </svg>
);
export const Boil: React.FC<{ children: React.ReactNode; on?: boolean; style?: React.CSSProperties }> = ({ children, on = true, style }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ filter: on ? `url(#boil${Math.floor(f / 4) % 3})` : undefined, ...style }}>{children}</AbsoluteFill>;
};

/** sand paper background with grain + fibres */
export const SandBg: React.FC<{ tint?: string; dark?: number }> = ({ tint = C.sand, dark = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: tint }}>
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.55 }}>
        <filter id="sgrain"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed={Math.floor(f / 6) % 4} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.22 0" /></filter>
        <rect width={W} height={H} filter="url(#sgrain)" />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 75% at 50% 45%, transparent 55%, rgba(60,35,10,${0.35 + dark}) 100%)` }} />
    </AbsoluteFill>
  );
};
/** subtle paper grain over everything */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.35, pointerEvents: "none", mixBlendMode: "multiply" }}>
      <filter id="pgrain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(f / 2) % 5} /><feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.25 0" /></filter>
      <rect width={W} height={H} filter="url(#pgrain)" />
    </svg>
  );
};

// ---------------------------------------------------------------- camera
export type CamS = { x: number; y: number; z: number; r: number };
const CamCtx = React.createContext<CamS>({ x: 0, y: 0, z: 1, r: 0 });
export const Cam: React.FC<{ c: CamS; children: React.ReactNode }> = ({ c, children }) => <CamCtx.Provider value={c}><AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill></CamCtx.Provider>;
export const Layer: React.FC<{ d: number; children: React.ReactNode; blur?: number }> = ({ d, children, blur }) => {
  const c = React.useContext(CamCtx);
  const z = 1 + (c.z - 1) * d;
  return <AbsoluteFill style={{ transform: `translate(${-c.x * d}px, ${-c.y * d}px) scale(${z}) rotate(${c.r * d}deg)`, transformOrigin: "50% 55%", filter: blur ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};
/** slow push-in + handheld drift; `punch` for keyword hits */
export const drift = (f: number, seed = 0, push = 0.06, punch = 0): CamS => ({
  x: Math.sin(f / 80 + seed) * 18 + Math.sin(f / 27 + seed * 2) * 4,
  y: Math.cos(f / 95 + seed) * 10,
  z: 1.02 + Math.min(1, f / 360) * push + punch * 0.035,
  r: Math.sin(f / 120 + seed) * 0.35,
});

// ---------------------------------------------------------------- pop-in helpers
export const Pop: React.FC<{ at: number; x: number; y: number; children: React.ReactNode; rot?: number; from?: number; out?: number; origin?: string }> = ({ at, x, y, children, rot = 0, from = 0, out, origin = "50% 50%" }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const s = sp(f, 9, 170);
  const o = out !== undefined ? interpolate(useCurrentFrame(), [out, out + 8], [1, 0], clamp) : 1;
  if (o <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, transform: `scale(${from + (1 - from) * s}) rotate(${rot * s}deg)`, transformOrigin: origin, opacity: o }}>{children}</div>;
};
export const SlideIn: React.FC<{ at: number; x: number; y: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ at, x, y, dx = 0, dy = 300, children }) => {
  const f = useCurrentFrame() - at;
  const s = f < 0 ? 0 : sp(f, 13, 120);
  return <div style={{ position: "absolute", left: x + dx * (1 - s), top: y + dy * (1 - s), opacity: f < 0 ? 0 : 1 }}>{children}</div>;
};

/** handwritten label on a little torn paper tag, optional arrow */
export const Tag: React.FC<{ at: number; x: number; y: number; text: string; rot?: number; color?: string; size?: number; bg?: string; arrow?: [number, number] }> = ({ at, x, y, text, rot = -3, color = C.ink, size = 48, bg = C.cream, arrow }) => (
  <Pop at={at} x={x} y={y} rot={rot} from={0.2}>
    <div style={{ position: "relative" }}>
      {arrow && (
        <svg width={600} height={400} style={{ position: "absolute", left: -300, top: -200, overflow: "visible", pointerEvents: "none" }}>
          <path d={`M300 200 Q ${300 + arrow[0] * 0.5 + 40} ${200 + arrow[1] * 0.5 - 50} ${300 + arrow[0]} ${200 + arrow[1]}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M${300 + arrow[0]} ${200 + arrow[1]} l -16 -6 m 16 6 l -4 -17`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" transform={`rotate(${Math.atan2(arrow[1], arrow[0]) * 57.3} ${300 + arrow[0]} ${200 + arrow[1]})`} />
        </svg>
      )}
      <div style={{ position: "relative", background: bg, border: `4px solid ${C.ink}`, borderRadius: 10, padding: "4px 20px 6px", fontFamily: HANDF, fontSize: size, color, whiteSpace: "nowrap", boxShadow: `5px 6px 0 ${C.ink}33`, transform: "translate(-50%, -50%)" }}>{text}</div>
    </div>
  </Pop>
);

export const Stamp: React.FC<{ at: number; text: string; x: number; y: number; rot?: number; size?: number; color?: string }> = ({ at, text, x, y, rot = -9, size = 80, color = C.red }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const s = interpolate(f, [0, 5, 9], [2.6, 0.9, 1], clamp);
  const sh = f < 8 ? Math.sin(f * 3) * (8 - f) : 0;
  return (
    <div style={{ position: "absolute", left: x + sh, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, border: `9px solid ${color}`, borderRadius: 14, color, padding: "2px 28px 6px", fontFamily: TITLE, fontSize: size, letterSpacing: 2, whiteSpace: "nowrap", background: "#fbf4e2cc", mixBlendMode: "multiply" }}>
      {text}
    </div>
  );
};

/** big paper card with a giant number / title */
export const BigCard: React.FC<{ at: number; kicker?: string; big: string; sub?: string; x?: number; y?: number; w?: number; color?: string; rot?: number; size?: number }> = ({ at, kicker, big, sub, x = 960, y = 470, w = 1100, color = C.red, rot = -1.5, size = 190 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const s = sp(f, 11, 140);
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - s) * 700, width: w, transform: `translate(-50%,-50%) rotate(${rot}deg)`, background: C.cream, border: `6px solid ${C.ink}`, borderRadius: 18, boxShadow: `14px 16px 0 ${C.ink}`, padding: "26px 40px 34px", textAlign: "center" }}>
      {kicker && <div style={{ fontFamily: HANDF, fontSize: 56, color: C.teal }}>{kicker}</div>}
      <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1, color }}>{big}</div>
      {sub && <div style={{ fontFamily: HANDF, fontSize: 54, color: C.ink, marginTop: 10 }}>{sub}</div>}
    </div>
  );
};

/** "ILLUSTRATION" label (required on reconstructed documents / scenes) */
export const IllusTag: React.FC = () => <div style={{ position: "absolute", left: 40, bottom: 40, padding: "4px 14px", background: "#1f1b16cc", color: C.cream, fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 4, borderRadius: 6 }}>ILLUSTRATION</div>;

/** round ink speech/thought burst text e.g. "?!" */
export const Doodle: React.FC<{ at: number; x: number; y: number; text: string; size?: number; color?: string; rot?: number }> = ({ at, x, y, text, size = 110, color = C.red, rot = 8 }) => (
  <Pop at={at} x={x} y={y} rot={rot}><div style={{ fontFamily: TITLE, fontSize: size, color, WebkitTextStroke: `4px ${C.ink}`, transform: "translate(-50%,-50%)" }}>{text}</div></Pop>
);

/** sticky chapter progress / year badge */
export const YearBadge: React.FC<{ year: string; at?: number }> = ({ year, at = 0 }) => {
  const f = useCurrentFrame() - at;
  const s = sp(Math.max(0, f), 10, 160);
  return (
    <div style={{ position: "absolute", left: 46, top: 40, transform: `rotate(-4deg) scale(${0.6 + 0.4 * s})`, transformOrigin: "0 0", background: C.sun, border: `5px solid ${C.ink}`, borderRadius: 12, padding: "2px 22px 6px", fontFamily: TITLE, fontSize: 52, color: C.ink, boxShadow: `6px 6px 0 ${C.ink}` }}>
      {year}
    </div>
  );
};
export const Bug: React.FC = () => <div style={{ position: "absolute", right: 46, top: 44, fontFamily: TITLE, fontSize: 30, letterSpacing: 3, color: C.ink, opacity: 0.55 }}>PAGESAND</div>;

export const rnd = (s: string) => random(s);
