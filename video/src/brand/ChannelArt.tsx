/**
 * YouTube channel art for @AIBounce: profile picture (800×800, shown as a circle), banner (2560×1440 with the
 * 1546×423 all-device safe area in the middle) and a video watermark (300×300, transparent).
 */
import React from "react";
import { AbsoluteFill, Sequence, random } from "remotion";
import { C, FONT } from "../theme";
import { Wordmark, Ball } from "./Brand";
import { Bouncy } from "../presenter/Bouncy";
import { Toon, type CastId } from "../cast/cast";
import type { Expr } from "../cast/rig";

const GRAD = `linear-gradient(135deg, ${C.cyan}, ${C.purple} 55%, ${C.pink})`;

/** Profile picture: Bouncy (the logo ball come alive) inside a neon ring – reads at 98 px. */
export const ChannelAvatar: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #2e1065, #0b0620 72%)", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
    {/* speed trails like the logo */}
    {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: 40 + k * 30, top: 300 + k * 90, width: 230 - k * 60, height: 30, borderRadius: 15, background: `linear-gradient(90deg, transparent, ${C.cyan})`, opacity: 0.85 - k * 0.2 }} />)}
    <div style={{ position: "absolute", inset: 46, borderRadius: "50%", border: "14px solid transparent", background: `${GRAD} border-box`, WebkitMask: "linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0)", WebkitMaskComposite: "xor", maskComposite: "exclude", filter: `drop-shadow(0 0 24px ${C.purple})` }} />
    <div style={{ position: "absolute", left: 170, top: 150 }}><Sequence from={-40} layout="none"><Bouncy size={520} mood="talk" open={0.5} bounce={false} look={0.15} /></Sequence></div>
    <div style={{ position: "absolute", left: 92, top: 120, fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 110, letterSpacing: -4, background: GRAD, WebkitBackgroundClip: "text", color: "transparent", filter: `drop-shadow(0 6px 0 #0b0620) drop-shadow(0 0 18px ${C.cyan}88)` }}>AI</div>
  </AbsoluteFill>
);

/** Banner: safe-area centre holds logo, tagline and the series; the cast fills the TV/desktop edges. */
export const ChannelBanner: React.FC = () => {
  const SAFE = { w: 1546, h: 423 };
  const cast: { id: CastId; expr: Expr; x: number; y: number; s: number; yaw: number }[] = [
    { id: "wattson", expr: "smug", x: 150, y: 560, s: 420, yaw: 0.25 }, { id: "chip", expr: "surprised", x: 470, y: 760, s: 330, yaw: 0.2 },
    { id: "lumi", expr: "happy", x: 2200, y: 1120, s: 300, yaw: -0.2 }, { id: "pixel", expr: "laugh", x: 2140, y: 560, s: 400, yaw: -0.25 }, { id: "cloudy", expr: "love", x: 2380, y: 780, s: 290, yaw: -0.3 },
  ];
  const series = ["WEEKLY AI NEWS", "DUMB IDEA vs LIFE CHANGING", "AI JOKES", "AI DOCS"];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b0620 0%, #1e1050 50%, #0b0620 100%)", overflow: "hidden", fontFamily: FONT }}>
      {/* neon grid floor + glows */}
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.cyan}22 2px, transparent 2px), linear-gradient(90deg, ${C.cyan}22 2px, transparent 2px)`, backgroundSize: "110px 110px", transform: "perspective(900px) rotateX(58deg) translateY(520px) scale(2.2)", transformOrigin: "50% 100%", opacity: 0.8 }} />
      <div style={{ position: "absolute", left: 300, top: 200, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, ${C.purple}55, transparent 65%)` }} />
      <div style={{ position: "absolute", right: 300, top: 300, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, ${C.cyan}44, transparent 65%)` }} />
      {[...Array(70)].map((_, i) => <div key={i} style={{ position: "absolute", left: random(`bs${i}`) * 2560, top: random(`bt${i}`) * 1440, width: 3 + random(`bz${i}`) * 4, height: 3 + random(`bz${i}`) * 4, borderRadius: 4, background: "#fff", opacity: 0.25 + random(`bo${i}`) * 0.5 }} />)}
      {/* ink-wash strip: our second look, a torn rice-paper band behind the centre */}
      <div style={{ position: "absolute", left: (2560 - SAFE.w - 120) / 2, top: (1440 - SAFE.h - 60) / 2, width: SAFE.w + 120, height: SAFE.h + 60, background: "#F2ECDE", clipPath: "polygon(0% 6%, 3% 0%, 22% 3%, 48% 0%, 71% 4%, 97% 0%, 100% 8%, 99% 92%, 96% 100%, 70% 97%, 45% 100%, 20% 96%, 2% 100%, 0% 90%)", opacity: 0.96, boxShadow: "0 40px 80px #000a" }} />
      {/* the cast outside the safe area (desktop/TV) */}
      {cast.map((c) => <div key={c.id} style={{ position: "absolute", left: c.x - c.s / 2, top: c.y - c.s * 0.65, filter: `drop-shadow(0 0 26px ${C.purple}aa)` }}><Toon id={c.id} expr={c.expr} f={0} size={c.s} yaw={c.yaw} still /></div>)}
      {/* safe area content */}
      <div style={{ position: "absolute", left: (2560 - SAFE.w) / 2, top: (1440 - SAFE.h) / 2, width: SAFE.w, height: SAFE.h, display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ marginLeft: 20 }}><Sequence from={-40} layout="none"><Bouncy size={300} mood="wink" open={0.4} bounce={false} /></Sequence></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, transform: "scale(0.58)", transformOrigin: "0 100%", marginTop: -95, marginBottom: 6, height: 120 }}><Ball size={120} /><div style={{ filter: "drop-shadow(0 8px 0 #2b2622)" }}><Wordmark /></div></div>
          <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 10, color: "#2b2622" }}>KEEP UP WITH AI</div>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", maxWidth: 1080 }}>
            {series.map((s, k) => <div key={s} style={{ padding: "6px 18px", borderRadius: 10, background: ["#2b2622", "#B02E22", "#1d6b73", "#7c3aed"][k], color: "#fbf6ea", fontSize: 27, fontWeight: 900, letterSpacing: 2 }}>{s}</div>)}
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#2b2622", opacity: 0.8, fontStyle: "italic" }}>New Shorts every week · follow along!</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Video watermark (shown bottom-right on every video): Bouncy, transparent background. */
export const ChannelWatermark: React.FC = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "transparent" }}>
    <Sequence from={-40} layout="none"><Bouncy size={260} mood="wink" open={0.3} bounce={false} /></Sequence>
  </AbsoluteFill>
);
