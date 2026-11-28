/**
 * Doc FX v2 – lighting, colour and 2.5D for the documentary format.
 * <Cam> parallax camera, <Layer depth> planes, <Gels> coloured rim/key lights + god rays + dust,
 * <Bloom> soft glow, <Grade> colour grade, <Gang> the cast as an energetic, interacting ensemble.
 */
import React from "react";
import { AbsoluteFill, random, spring, useCurrentFrame } from "remotion";
import { Toon, CAST, type CastId } from "../cast/cast";
import type { Expr } from "../cast/rig";
import { talk, type Talk } from "../presenter/Bouncy";
import { WORDS } from "../timing";

export const W = 1920, H = 1080;
export const DFPS = 30; // documentary renders at 30 fps (long film, 4-core box)

// ---------------------------------------------------------------- camera + layers
export type CamState = { x: number; y: number; zoom: number; rot: number };
const CamCtx = React.createContext<CamState>({ x: 0, y: 0, zoom: 1, rot: 0 });
export const Cam: React.FC<{ cam: CamState; children: React.ReactNode }> = ({ cam, children }) => <CamCtx.Provider value={cam}><AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill></CamCtx.Provider>;
/** depth 0 = infinitely far (static), 1 = subject plane, >1 = foreground */
export const Layer: React.FC<{ depth: number; blur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ depth, blur = 0, children, style }) => {
  const c = React.useContext(CamCtx);
  const z = 1 + (c.zoom - 1) * depth;
  return (
    <AbsoluteFill style={{ transform: `translate(${-c.x * depth}px, ${-c.y * depth}px) scale(${z}) rotate(${c.rot * depth}deg)`, transformOrigin: "50% 55%", filter: blur ? `blur(${blur}px)` : undefined, ...style }}>
      {children}
    </AbsoluteFill>
  );
};
/** gentle handheld drift + slow dolly in, plus optional punch */
export const drift = (f: number, seed = 0, punch = 0): CamState => ({
  x: Math.sin(f / 70 + seed) * 26 + Math.sin(f / 23 + seed * 2) * 6,
  y: Math.cos(f / 85 + seed) * 14,
  zoom: 1.02 + Math.min(1, f / 300) * 0.06 + punch * 0.05,
  rot: Math.sin(f / 110 + seed) * 0.4,
});

// ---------------------------------------------------------------- lights
export type Palette = { key: string; rimL: string; rimR: string; haze: string };
export const PAL: Record<string, Palette> = {
  studio: { key: "#ffd9a0", rimL: "#ff3fa4", rimR: "#22d3ee", haze: "#a855f7" },
  sunset: { key: "#ffe08a", rimL: "#ff6b3d", rimR: "#ffb347", haze: "#ff8fab" },
  winter: { key: "#ffd59a", rimL: "#60a5fa", rimR: "#a5f3fc", haze: "#93c5fd" },
  neon: { key: "#c4b5fd", rimL: "#22d3ee", rimR: "#f472b6", haze: "#6366f1" },
  pop: { key: "#fff3b0", rimL: "#f43f5e", rimR: "#10b981", haze: "#facc15" },
};
/** coloured rim lights from the sides, warm key from above, moving god rays and floating dust */
export const Gels: React.FC<{ pal: Palette; rays?: boolean; dust?: boolean; strength?: number }> = ({ pal, rays = true, dust = true, strength = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.55 * strength, background: `radial-gradient(ellipse 45% 70% at 0% 55%, ${pal.rimL}cc, transparent 70%), radial-gradient(ellipse 45% 70% at 100% 55%, ${pal.rimR}cc, transparent 70%), radial-gradient(ellipse 60% 45% at 50% -5%, ${pal.key}, transparent 70%)` }} />
      {rays && (
        <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.35 * strength }}>
          {[...Array(7)].map((_, i) => {
            const a = -32 + i * 10 + Math.sin(f / 60 + i) * 4;
            return <div key={i} style={{ position: "absolute", left: 960 + (i - 3) * 90, top: -200, width: 70 + (i % 3) * 50, height: 1700, transformOrigin: "50% 0", transform: `rotate(${a}deg)`, background: `linear-gradient(180deg, ${pal.key}99, transparent 80%)`, filter: "blur(22px)" }} />;
          })}
        </AbsoluteFill>
      )}
      {dust && (
        <svg width={W} height={H} style={{ position: "absolute", mixBlendMode: "screen" }}>
          {[...Array(45)].map((_, i) => {
            const x = (random(`dx${i}`) * W + Math.sin(f / 50 + i) * 30) % W;
            const y = (random(`dy${i}`) * H - f * (0.4 + random(`dv${i}`) * 0.8) + H * 4) % H;
            return <circle key={i} cx={x} cy={y} r={1.5 + random(`dr${i}`) * 3} fill={i % 3 ? pal.key : pal.haze} opacity={0.35 + 0.35 * Math.sin(f / 20 + i)} />;
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};
/** soft bloom glow spot (light source / neon) */
export const Glow: React.FC<{ x: number; y: number; r: number; color: string; o?: number }> = ({ x, y, r, color, o = 0.7 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${color}, transparent 68%)`, mixBlendMode: "screen", opacity: o, pointerEvents: "none" }} />
);
/** colour grade: saturate + tint + vignette */
export const Grade: React.FC<{ tint?: string; vig?: number }> = ({ tint = "#ff8fab", vig = 0.55 }) => (
  <>
    <AbsoluteFill style={{ background: tint, mixBlendMode: "soft-light", opacity: 0.35, pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 72% at 50% 50%, transparent 52%, rgba(10,6,25,${vig}) 100%)`, pointerEvents: "none" }} />
  </>
);

// ---------------------------------------------------------------- the gang
export type Action = "laugh" | "hop" | "highfive" | "dance" | "shock" | "facepalm" | "cheer";
export type React1 = { at: number; dur?: number; who: CastId; act: Action; with?: CastId };
export type Member = { id: CastId; x: number; depth?: number; expr?: Expr; flip?: boolean };
/**
 * The cast as an ensemble: the speaker (from `speaker`) lip-syncs with hops on keywords; everyone else
 * bobs to an inner beat, looks at the speaker and reacts on cue (laugh, hop, high-five, dance, shock…).
 */
export const Gang: React.FC<{ members: Member[]; t: number; speaker?: CastId; reactions?: React1[]; floor?: number; size?: number }> = ({ members, t, speaker, reactions = [], floor = 1000, size = 330 }) => {
  const f = Math.round(t * DFPS);
  const tk: Talk = talk(WORDS, t);
  const sp = members.find((m) => m.id === speaker);
  const sorted = [...members].sort((a, b) => (b.depth ?? 0) - (a.depth ?? 0));
  const pop = spring({ frame: useCurrentFrame(), fps: DFPS, config: { damping: 9, stiffness: 160 } });
  return (
    <>
      {sorted.map((m) => {
        const d = m.depth ?? 0;
        const s = size * (1 - d * 0.3);
        const isSp = m.id === speaker;
        const act = reactions.find((r) => (r.who === m.id || r.with === m.id) && t >= r.at && t < r.at + (r.dur ?? 1.4));
        const ap = act ? (t - act.at) / (act.dur ?? 1.4) : 0;
        let expr: Expr = m.expr ?? "happy";
        let jump = 0, lean = 0, dx = 0, rot = 0;
        // inner beat: everyone grooves a little all the time (energy!)
        const beat = Math.abs(Math.sin((f + m.x) / 7.5));
        jump -= beat * (isSp ? 10 : 7);
        rot += Math.sin((f + m.x) / 15) * 3;
        if (isSp) { expr = m.expr ?? "happy"; jump -= tk.stress * 26; }
        if (act) {
          const k = Math.sin(Math.min(1, ap) * Math.PI);
          if (act.act === "laugh") { expr = "laugh"; jump -= Math.abs(Math.sin(ap * 18)) * 18; rot += Math.sin(ap * 30) * 5; }
          if (act.act === "hop" || act.act === "cheer") { expr = act.act === "cheer" ? "happy" : "surprised"; jump -= Math.abs(Math.sin(ap * Math.PI * 2)) * 120; }
          if (act.act === "shock") { expr = "surprised"; jump -= k * 60; rot += Math.sin(ap * 60) * 4; }
          if (act.act === "facepalm") { expr = "sad"; lean = k * 10; }
          if (act.act === "dance") { expr = "laugh"; dx = Math.sin(ap * 14) * 40; rot += Math.sin(ap * 14) * 12; jump -= Math.abs(Math.cos(ap * 14)) * 40; }
          if (act.act === "highfive") {
            const partner = members.find((o) => o.id === (act.who === m.id ? act.with : act.who));
            if (partner) { dx = (partner.x - m.x) * 0.32 * k; jump -= k * 110; expr = "happy"; rot += (partner.x > m.x ? 1 : -1) * k * 14; }
          }
        }
        const look = sp && !isSp ? { x: Math.max(-1, Math.min(1, (sp.x - m.x) / 400)), y: -0.1 } : { x: Math.sin(t / 1.7) * 0.3, y: 0 };
        const yaw = isSp ? Math.sin(t / 1.3) * 0.25 : look.x * 0.45;
        const top = floor - s * 1.3 * 0.92 + jump + (1 - pop) * 400 - d * 70;
        const accent = CAST.find((c) => c.id === m.id)!.accent;
        return (
          <React.Fragment key={m.id}>
            <div style={{ position: "absolute", left: m.x + dx - s * 0.36, top: floor - d * 70 - 14, width: s * 0.72, height: 34, borderRadius: "50%", background: "radial-gradient(ellipse, #000a, transparent 70%)", transform: `scale(${Math.max(0.4, 1 + jump / 300)})` }} />
            <div style={{ position: "absolute", left: m.x + dx - s / 2, top, transform: `rotate(${rot + lean}deg) scaleX(${m.flip ? -1 : 1})`, transformOrigin: "50% 90%", filter: `drop-shadow(0 0 ${isSp ? 30 : 16}px ${accent}${isSp ? "cc" : "77"}) brightness(${isSp ? 1.08 : 0.97}) saturate(1.15)` }}>
              <Toon id={m.id} expr={expr} f={f * 2 + m.x} size={s} yaw={m.flip ? -yaw : yaw} {...(isSp ? tk : {})} look={m.flip ? { x: -look.x, y: look.y } : look} />
            </div>
          </React.Fragment>
        );
      })}
    </>
  );
};
