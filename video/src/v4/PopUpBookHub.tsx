/**
 * <PopUpBookHub /> – the Living Pop-Up Book on a candlelit desk (Studio v4 hub scene).
 * CSS preserve-3d leather book: cover slams/opens, pages turn, cardstock props hinge upright from the page
 * (transformOrigin bottom centre, rotateX −90° → upright with spring overshoot).
 * Exports the desk planes separately so the hub can sit inside <ParallaxWorld25D/>.
 */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import { tornPath } from "../presenter/kit";
import { PAL, HAND4, FPS4, W4, H4, clamp4 } from "./life";

export const BOOK = { cx: W4 / 2, top: 1180, PW: 480, PH: 600, tilt: 44 };

/** cardstock prop that hinges up from the page */
export const PopUp: React.FC<{ at: number; x: number; y: number; w: number; h: number; children: React.ReactNode; fold?: number; lean?: number }> = ({ at, x, y, w, h, children, fold, lean = 0 }) => {
  const f = useCurrentFrame();
  const k = fold ?? spring({ frame: f - at, fps: FPS4, config: { damping: 9, stiffness: 140, mass: 0.8 } });
  const ang = 90 - k * (90 - lean); // 90 = flat on page, `lean` = final angle back from vertical
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transformOrigin: "50% 100%", transform: `rotateX(${-(90 - ang) + 0}deg) translateZ(1px)`, transformStyle: "preserve-3d", opacity: f < at && fold === undefined ? 0 : 1 }}>
      <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(10px -10px 8px #0006)" }}>{children}</div>
    </div>
  );
};

const PageTex: React.FC<{ w: number; h: number; seed: string; side: "L" | "R" }> = ({ w, h, seed, side }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id={`pg${seed}`} x1={side === "L" ? "1" : "0"} y1="0" x2={side === "L" ? "0" : "1"} y2="0"><stop offset="0" stopColor="#bba77d" /><stop offset="0.1" stopColor="#e9dcbc" /><stop offset="1" stopColor={PAL.paper} /></linearGradient>
      <radialGradient id={`st${seed}`}><stop offset="0" stopColor="#a0773a" stopOpacity="0.25" /><stop offset="1" stopColor="#a0773a" stopOpacity="0" /></radialGradient>
    </defs>
    <path d={tornPath(w, h, seed, 22, 4)} fill={`url(#pg${seed})`} />
    {[0, 1, 2].map((i) => <circle key={i} cx={random(`${seed}c${i}`) * w} cy={random(`${seed}d${i}`) * h} r={60 + random(`${seed}r${i}`) * 80} fill={`url(#st${seed})`} />)}
    {/* faint hand-drawn town map, like the reference pages */}
    {[...Array(7)].map((_, i) => <path key={i} d={`M${30 + random(`${seed}m${i}`) * w * 0.4} ${60 + i * 80} q${80 + random(`${seed}n${i}`) * 120} ${30 - random(`${seed}o${i}`) * 60} ${220} ${10}`} stroke="#2b262230" strokeWidth={3} fill="none" />)}
  </svg>
);

/** the open book; `open` 0..1 = cover, `turn` 0..1 = page turn */
export const PopUpBookHub: React.FC<{
  open: number; turn?: number; left?: React.ReactNode; right?: React.ReactNode; leftAfter?: React.ReactNode; rightAfter?: React.ReactNode;
  coverTitle?: string; coverSub?: string;
}> = ({ open, turn = 0, left, right, leftAfter, rightAfter, coverTitle = "THE UNFOLDED FILES", coverSub = "Page and Sand" }) => {
  const { PW, PH, cx, top, tilt } = BOOK;
  return (
    <div style={{ position: "absolute", left: cx, top, perspective: 1900, perspectiveOrigin: "50% -40%" }}>
      <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg) translate(0, -50%)` }}>
        {/* page-block thickness + leather case */}
        <div style={{ position: "absolute", left: -PW - 30, top: -26, width: PW * 2 + 60, height: PH + 52, borderRadius: 16, background: "linear-gradient(135deg, #5a2a16, #2e130a)", boxShadow: "0 70px 90px #000c, inset 0 0 0 5px #8a5a2b", transform: "translateZ(-14px)" }} />
        <div style={{ position: "absolute", left: -PW - 6, top: PH - 4, width: PW * 2 + 12, height: 22, background: "repeating-linear-gradient(0deg, #e4d6b4 0 3px, #c8b48a 3px 4px)", transformOrigin: "50% 0", transform: "rotateX(-90deg)" }} />
        <div style={{ position: "absolute", left: -PW, top: 0, width: PW, height: PH, transformStyle: "preserve-3d" }}><PageTex w={PW} h={PH} seed="pl" side="L" />{turn < 0.5 ? left : leftAfter ?? left}</div>
        <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transformStyle: "preserve-3d" }}><PageTex w={PW} h={PH} seed="pr" side="R" />{turn < 1 ? right : rightAfter ?? right}</div>
        <div style={{ position: "absolute", left: -18, top: 0, width: 36, height: PH, background: "linear-gradient(90deg, transparent, #0000003a, transparent)", transform: "translateZ(1px)" }} />
        {turn > 0 && turn < 1 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transformOrigin: "0 50%", transform: `rotateY(${-turn * 180}deg) translateZ(2px)`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden" }}><PageTex w={PW} h={PH} seed="tr" side="R" /></div>
            <div style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}><PageTex w={PW} h={PH} seed="tl" side="L" /></div>
          </div>
        )}
        {open < 1 && (
          <div style={{ position: "absolute", left: 0, top: -26, width: PW + 30, height: PH + 52, transformOrigin: "0 50%", transform: `rotateY(${-open * 180}deg) translateZ(3px)`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: "linear-gradient(135deg, #6b2d17, #3a160b)", boxShadow: "inset 0 0 0 8px #a0713a, inset 0 0 0 14px #3a160b, inset 0 0 0 17px #c79a4a", backfaceVisibility: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
              <div style={{ fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 64, color: "#e8c77a", textShadow: "0 3px 0 #3a160b", textAlign: "center", lineHeight: 1.05, letterSpacing: 3 }}>{coverTitle.split(" ").slice(0, 1).join(" ")}<br />{coverTitle.split(" ").slice(1).join(" ")}</div>
              <div style={{ fontFamily: HAND4, fontSize: 42, color: "#e8c77a" }}>{coverSub}</div>
            </div>
            <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: "#4a1d0e", transform: "rotateY(180deg)", backfaceVisibility: "hidden" }} />
          </div>
        )}
      </div>
    </div>
  );
};

/** candle with a living flame (screen-space element) */
export const Candle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const fl = 1 + Math.sin(f / 3.1) * 0.06 + Math.sin(f / 7.3) * 0.05 + (random(`fl${Math.floor(f / 4)}`) - 0.5) * 0.05;
  const sway = Math.sin(f / 11) * 3;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: -260, top: -360, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle, #ffcf7a${Math.round(70 * fl).toString(16)} 0%, transparent 65%)`, mixBlendMode: "screen" }} />
      <svg width={240} height={420} viewBox="-120 -260 240 420" style={{ position: "absolute", left: -120, top: -260, overflow: "visible" }}>
        <ellipse cx={0} cy={150} rx={110} ry={26} fill="#5e4520" stroke="#2b1a0b" strokeWidth={4} />
        <ellipse cx={0} cy={140} rx={100} ry={22} fill="#a07a38" />
        <path d="M70 140 q40 -10 44 -34 q2 -18 -18 -16" stroke="#7a5a26" strokeWidth={10} fill="none" />
        <rect x={-34} y={-60} width={68} height={200} rx={8} fill="#f1e6c8" stroke="#3a2a14" strokeWidth={4} />
        <path d="M-34 -50 q10 30 4 60 M20 -58 q8 24 0 40" stroke="#e2d2a8" strokeWidth={8} fill="none" />
        <line x1={0} y1={-60} x2={sway * 0.3} y2={-74} stroke="#2b2622" strokeWidth={4} />
        <path d={`M${sway * 0.3} -70 Q${-18 * fl} ${-110} ${sway} ${-150 * fl} Q${18 * fl} ${-110} ${sway * 0.3} -70 Z`} fill="#ffb74a" />
        <path d={`M${sway * 0.3} -72 Q${-8} ${-100} ${sway * 0.8} ${-124 * fl} Q${8} ${-100} ${sway * 0.3} -72 Z`} fill="#fff4cf" />
      </svg>
    </div>
  );
};

/** back wall + shelves (bgFar plane) */
export const DeskBack: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1c120b 0%, #2c1b10 45%, #3b2414 60%)" }} />
    {[...Array(9)].map((_, i) => <div key={i} style={{ position: "absolute", left: 600 + i * 58, top: 210 + (i % 3) * 8, width: 48, height: 240 - (i % 3) * 20, background: ["#5a2a16", "#2f4a3a", "#6b4a1c", "#3a2a4a"][i % 4], borderRadius: 4, boxShadow: "inset -8px 0 0 #0003" }} />)}
    <div style={{ position: "absolute", left: 560, top: 450, width: 600, height: 26, background: "#4a2e18" }} />
  </AbsoluteFill>
);

/** desk surface (stage plane, under the book) */
export const DeskTop: React.FC = () => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: -200, top: 560, width: W4 + 400, height: H4, background: "linear-gradient(180deg, #5b3a1f 0%, #6e4624 40%, #4a2c15 100%)" }} />
    <svg width={W4} height={H4} style={{ position: "absolute", opacity: 0.35 }}>
      {[...Array(26)].map((_, i) => <path key={i} d={`M-50 ${600 + i * 52} Q540 ${600 + i * 52 + 24 * Math.sin(i)} 1130 ${600 + i * 52 - 10}`} stroke="#2a1608" strokeWidth={3 + (i % 3)} fill="none" />)}
    </svg>
  </AbsoluteFill>
);

/** "@pagesand" ink-stamped on a torn tag on the desk margin */
export const ChannelTag: React.FC<{ x: number; y: number; at?: number }> = ({ x, y, at = 0 }) => {
  const f = useCurrentFrame();
  const s = interpolate(f - at, [0, 5, 9], [2.2, 0.92, 1], clamp4);
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(-5deg) scale(${s})` }}>
      <svg width={300} height={96} style={{ position: "absolute" }}><path d={tornPath(300, 96, "ctag", 14, 6)} fill={PAL.paper2} /></svg>
      <div style={{ position: "relative", width: 300, height: 96, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: PAL.wax, letterSpacing: 1, mixBlendMode: "multiply" }}>@pagesand</div>
    </div>
  );
};

/** paper name tag with a pin (MARGIN / KIP) */
export const NameTag: React.FC<{ x: number; y: number; text: string; rot?: number }> = ({ x, y, text, rot = -3 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) rotate(${rot}deg)` }}>
    <svg width={190} height={70} style={{ position: "absolute" }}><path d={tornPath(190, 70, `nt${text}`, 12, 5)} fill={PAL.paper2} stroke="#0002" /></svg>
    <div style={{ position: "relative", width: 190, height: 70, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HAND4, fontWeight: 700, fontSize: 44, color: PAL.ink }}>{text}</div>
  </div>
);
