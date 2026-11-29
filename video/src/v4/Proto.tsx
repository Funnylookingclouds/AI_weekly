/**
 * Studio v4 – "The Living Pop-Up Book" – 10 s prototype (9:16, 60 fps).
 * Week 48 Story 1 (AI Riemann proof passes its computer check, Wattson).
 * Building blocks: PopUpBook (CSS 3D book on a lit desk, hinge-up cardstock props, page turn),
 * IsoWorld (4-plane parallax isometric math world), Rough* (roughjs hand-inked overlays with line boil),
 * Director (camera presets BOOK_ESTABLISH / WORLD_25D_WIDE / TIGHT_PORTRAIT + spotlight, rim lights, dust).
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, random, Easing } from "remotion";
// @ts-expect-error – roughjs ships its own bundle without matching types for this entry
import rough from "roughjs/bundled/rough.cjs.js";
import { FONT } from "../theme";
import { WORDS } from "../timing";
import { P, HAND, tornPath } from "../presenter/kit";
import { Toon } from "../cast/cast";
import { Bouncy, talk } from "../presenter/Bouncy";

const FPS = 60, W = 1080, H = 1920;
const VO = 2.2; // voice starts after the book intro (seconds)
export const V4_LEN = 600;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const wt = (txt: string, nth = 0) => VO + WORDS.filter((w) => w.word.toLowerCase().replace(/[^a-z]/g, "") === txt)[nth].start;
const fr = (s: number) => Math.round(s * FPS);

// ======================================================================= RoughOverlay
const gen = rough.generator();
type RoughProps = { at: number; dur?: number; color?: string; width?: number; boil?: boolean };
/** draw any roughjs drawable as self-drawing ink (stroke-dashoffset), boiling on twos */
const RoughPath: React.FC<RoughProps & { make: (seed: number) => unknown; w: number; h: number; x: number; y: number }> = ({ make, at, dur = 18, color = P.red, width = 7, boil = true, w, h, x, y }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const seed = boil ? 1 + (Math.floor(f / 6) % 2) : 1; // 2-state line boil, 10 fps
  const paths: { d: string }[] = gen.toPaths(make(seed));
  const k = interpolate(f, [at, at + dur], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, overflow: "visible", filter: "drop-shadow(2px 3px 0 #0003)" }}>
      {paths.map((p, i) => <path key={i} d={p.d} pathLength={1} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={k} />)}
    </svg>
  );
};
const RoughCircle: React.FC<RoughProps & { cx: number; cy: number; rx: number; ry: number }> = ({ cx, cy, rx, ry, ...p }) =>
  <RoughPath {...p} x={cx - rx - 20} y={cy - ry - 20} w={rx * 2 + 40} h={ry * 2 + 40} make={(seed) => gen.ellipse(rx + 20, ry + 20, rx * 2, ry * 2, { seed, roughness: 1.8, bowing: 1.5, stroke: "x" })} />;
const RoughArrow: React.FC<RoughProps & { x1: number; y1: number; x2: number; y2: number }> = ({ x1, y1, x2, y2, ...p }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 46;
  const hx1 = x2 - L * Math.cos(a - 0.45), hy1 = y2 - L * Math.sin(a - 0.45), hx2 = x2 - L * Math.cos(a + 0.45), hy2 = y2 - L * Math.sin(a + 0.45);
  const mx = (x1 + x2) / 2 + (y2 - y1) * 0.18, my = (y1 + y2) / 2 - (x2 - x1) * 0.18;
  return <RoughPath {...p} x={0} y={0} w={W} h={H} make={(seed) => gen.path(`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2} M${hx1} ${hy1} L${x2} ${y2} L${hx2} ${hy2}`, { seed, roughness: 1.4, bowing: 1 })} />;
};
/** wax/ink stamp that slams in with a 4-frame micro shake (returns shake offset for the camera) */
export const stampShake = (f: number, at: number) => (f >= at && f < at + 4 ? (random(`sh${f}`) - 0.5) * 18 : 0);
const InkStamp: React.FC<{ at: number; text: string; x: number; y: number; color?: string; rot?: number; size?: number }> = ({ at, text, x, y, color = P.red, rot = -9, size = 54 }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = interpolate(f - at, [0, 5, 9], [2.6, 0.9, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${s})`, padding: "10px 26px", border: `8px double ${color}`, borderRadius: 14, color, fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 4, background: "#fbf6eadd", opacity: 0.92, mixBlendMode: "multiply", filter: "url(#inkrough)" }}>{text}</div>
  );
};

// ======================================================================= Director (lights)
const LightRig: React.FC<{ warm?: string; rimL?: string; rimR?: string; spot?: { x: number; y: number } }> = ({ warm = "#ffd99a", rimL = "#ff3fa4", rimR = "#22d3ee", spot = { x: 540, y: -100 } }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* warm overhead spotlight cone */}
      <svg width={W} height={H} style={{ position: "absolute", mixBlendMode: "screen", opacity: 0.55 }}>
        <defs><linearGradient id="cone4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={warm} stopOpacity={0.9} /><stop offset="1" stopColor={warm} stopOpacity={0} /></linearGradient></defs>
        <path d={`M${spot.x - 60} ${spot.y} L${spot.x + 60} ${spot.y} L${spot.x + 620} ${H} L${spot.x - 620} ${H} Z`} fill="url(#cone4)" style={{ filter: "blur(30px)" }} />
      </svg>
      {/* coloured rim lights */}
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.5, background: `radial-gradient(ellipse 50% 60% at -5% 60%, ${rimL}cc, transparent 70%), radial-gradient(ellipse 50% 60% at 105% 55%, ${rimR}cc, transparent 70%)` }} />
      {/* dust motes in the beam */}
      <svg width={W} height={H} style={{ position: "absolute", mixBlendMode: "screen" }}>
        {[...Array(50)].map((_, i) => { const y = (random(`my${i}`) * H - f * (0.5 + random(`mv${i}`))) % H; const yy = y < 0 ? y + H : y; const spread = 60 + (yy / H) * 560; const x = spot.x + (random(`mx${i}`) - 0.5) * 2 * spread + Math.sin(f / 40 + i) * 14; return <circle key={i} cx={x} cy={yy} r={1.5 + random(`mr${i}`) * 3} fill={warm} opacity={0.3 + 0.4 * Math.sin(f / 18 + i)} />; })}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, transparent 50%, rgba(12,6,20,0.65) 100%)" }} />
    </AbsoluteFill>
  );
};

// ======================================================================= PopUpBook
/** cardstock prop that hinges up from the page (rotateX -90 → 0, spring with overshoot) */
const PopUp: React.FC<{ at: number; x: number; y: number; w: number; h: number; children: React.ReactNode; z?: number }> = ({ at, x, y, w, h, children, z = 0 }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: f - at, fps: FPS, config: { damping: 9, stiffness: 120, mass: 0.9 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transformOrigin: "50% 100%", transform: `translateZ(${z + 1}px) rotateX(${-Math.min(80, Math.max(2, k * 68))}deg)`, transformStyle: "preserve-3d", opacity: f < at ? 0 : 1 }}>
      <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 0 0 #f3ead6) drop-shadow(0 -4px 0 #f3ead6) drop-shadow(10px -14px 10px #0006)" }}>{children}</div>
    </div>
  );
};
const PageTex: React.FC<{ w: number; h: number; seed: string; side: "L" | "R" }> = ({ w, h, seed, side }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    <defs><linearGradient id={`pg${seed}`} x1={side === "L" ? "1" : "0"} y1="0" x2={side === "L" ? "0" : "1"} y2="0"><stop offset="0" stopColor="#c9b892" /><stop offset="0.12" stopColor="#efe4c8" /><stop offset="1" stopColor="#f6eedb" /></linearGradient></defs>
    <path d={tornPath(w, h, seed, 22, 4)} fill={`url(#pg${seed})`} />
    {[...Array(9)].map((_, i) => <line key={i} x1={40} x2={w - 40} y1={120 + i * 90} y2={120 + i * 90} stroke="#2b262214" strokeWidth={3} />)}
  </svg>
);

/** the open book on a warm desk; `open` 0..1 = cover opening, `turn` 0..1 = page turn to story page */
const Book: React.FC<{ open: number; turn: number; title: React.ReactNode; story: React.ReactNode; right?: React.ReactNode }> = ({ open, turn, title, story, right }) => {
  const PW = 500, PH = 660;
  return (
    <div style={{ position: "absolute", left: W / 2, top: 760, perspective: 1800, perspectiveOrigin: "50% 20%" }}>
      <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: "rotateX(36deg) translate(0, -55%)" }}>
        {/* leather case */}
        <div style={{ position: "absolute", left: -PW - 26, top: -22, width: PW * 2 + 52, height: PH + 44, borderRadius: 18, background: "linear-gradient(135deg, #7f1d1d, #4c0519)", boxShadow: "0 60px 80px #000a, inset 0 0 0 6px #b45309" }} />
        {/* pages */}
        <div style={{ position: "absolute", left: -PW, top: 0, width: PW, height: PH, transformStyle: "preserve-3d" }}><PageTex w={PW} h={PH} seed="pl" side="L" />{turn < 0.5 ? title : story}</div>
        <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transformStyle: "preserve-3d" }}><PageTex w={PW} h={PH} seed="pr" side="R" />{turn >= 0.5 && right}</div>
        {/* turning leaf */}
        {turn > 0 && turn < 1 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, transformOrigin: "0 50%", transform: `rotateY(${-turn * 180}deg)`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden" }}><PageTex w={PW} h={PH} seed="tr" side="R" /></div>
            <div style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}><PageTex w={PW} h={PH} seed="tl" side="L" /></div>
          </div>
        )}
        {/* cover */}
        {open < 1 && (
          <div style={{ position: "absolute", left: -PW - 26, top: -22, width: PW + 26, height: PH + 44, transformOrigin: "100% 50%", transform: `rotateY(${open * 180}deg)`, transformStyle: "preserve-3d" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "linear-gradient(135deg, #991b1b, #581c87)", boxShadow: "inset 0 0 0 8px #d97706", backfaceVisibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 80, color: "#fde68a", textShadow: "0 4px 0 #78350f", textAlign: "center", lineHeight: 0.95 }}>AI<br />BOUNCE</div>
            </div>
            <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "#5b1717", transform: "rotateY(180deg)", backfaceVisibility: "hidden" }} />
          </div>
        )}
      </div>
    </div>
  );
};

// ======================================================================= IsoWorld (4 planes)
const iso = (i: number, j: number, k: number, s = 135) => ({ x: (i - j) * s * 0.866, y: (i + j) * s * 0.5 - k * s });
const IsoBlock: React.FC<{ i: number; j: number; h: number; top: string; side: [string, string]; label?: string; glow?: boolean; s?: number }> = ({ i, j, h, top, side, label, glow, s = 135 }) => {
  const a = iso(i, j, h, s), b = iso(i + 1, j, h, s), c = iso(i + 1, j + 1, h, s), d = iso(i, j + 1, h, s);
  const b0 = iso(i + 1, j, 0, s), c0 = iso(i + 1, j + 1, 0, s), d0 = iso(i, j + 1, 0, s);
  const pt = (p: { x: number; y: number }) => `${p.x},${p.y}`;
  return (
    <g>
      <polygon points={`${pt(d)} ${pt(c)} ${pt(c0)} ${pt(d0)}`} fill={side[0]} stroke={P.ink} strokeWidth={3} />
      <polygon points={`${pt(c)} ${pt(b)} ${pt(b0)} ${pt(c0)}`} fill={side[1]} stroke={P.ink} strokeWidth={3} />
      <polygon points={`${pt(a)} ${pt(b)} ${pt(c)} ${pt(d)}`} fill={top} stroke={glow ? "#67e8f9" : P.ink} strokeWidth={glow ? 6 : 3} style={glow ? { filter: "drop-shadow(0 0 14px #22d3ee)" } : undefined} />
      {label && <text x={(a.x + c.x) / 2} y={(a.y + c.y) / 2 + 18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={P.ink} style={{ filter: "drop-shadow(0 2px 0 #fff8)" }}>{label}</text>}
    </g>
  );
};
const BLOCKS: { i: number; j: number; h: number; c: number; label?: string; glow?: boolean }[] = [
  { i: 0, j: 0, h: 1, c: 0, label: "ζ" }, { i: 1, j: 0, h: 2, c: 1, label: "½" }, { i: 2, j: 0, h: 1, c: 2 }, { i: 3, j: 0, h: 3, c: 0, label: "∑", glow: true },
  { i: 0, j: 1, h: 2, c: 2 }, { i: 1, j: 1, h: 1, c: 0, label: "π" }, { i: 2, j: 1, h: 2, c: 1, label: "✓", glow: true }, { i: 3, j: 1, h: 1, c: 2 },
  { i: 0, j: 2, h: 1, c: 1, label: "∞" }, { i: 1, j: 2, h: 3, c: 2 }, { i: 2, j: 2, h: 1, c: 0 }, { i: 3, j: 2, h: 2, c: 1, label: "s" },
];
const COLS: [string, string, string][] = [["#2dd4bf", "#0f766e", "#115e59"], ["#fbbf24", "#b45309", "#92400e"], ["#f87171", "#b91c1c", "#7f1d1d"]];
const IsoWorld: React.FC<{ cam: { x: number; y: number; z: number }; blurBg?: number; children?: React.ReactNode }> = ({ cam, blurBg = 0, children }) => {
  const f = useCurrentFrame();
  const plane = (d: number, blur = 0): React.CSSProperties => ({ position: "absolute", inset: 0, transform: `translate(${-cam.x * d}px, ${-cam.y * d}px) scale(${1 + (cam.z - 1) * d})`, transformOrigin: "50% 55%", filter: blur ? `blur(${blur}px)` : undefined });
  return (
    <AbsoluteFill style={{ background: "#0b0624", overflow: "hidden" }}>
      {/* bgFar 0.25 – night sky, glowing grid, floating formulas */}
      <div style={plane(0.25, blurBg)}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #4c1d95, #0b0624 70%)" }} />
        <svg width={W} height={H} style={{ position: "absolute" }}>{[...Array(14)].map((_, i) => <line key={i} x1={i * 90} y1={0} x2={i * 90 - 300} y2={H} stroke="#22d3ee22" strokeWidth={2} />)}</svg>
        {["ζ(s)=0", "Re(s)=½", "∑ 1/nˢ", "∀ s ∈ ℂ"].map((t, i) => <div key={i} style={{ position: "absolute", left: 80 + (i % 2) * 560, top: 160 + i * 230 + Math.sin(f / 50 + i) * 20, fontFamily: HAND, fontSize: 90, color: i % 2 ? "#f0abfc" : "#67e8f9", opacity: 0.55, textShadow: "0 0 20px currentColor" }}>{t}</div>)}
      </div>
      {/* midIsometric 0.6 – extruded blocks */}
      <div style={plane(0.6, blurBg * 0.6)}>
        <svg width={W} height={H} viewBox={`${-W / 2} -720 ${W} ${H}`} style={{ position: "absolute" }}>
          {BLOCKS.slice().sort((a, b) => a.i + a.j - (b.i + b.j)).map((b, k) => { const c = COLS[b.c]; return <IsoBlock key={k} i={b.i - 1.5} j={b.j - 0.5} h={b.h} top={c[0]} side={[c[1], c[2]]} label={b.label} glow={b.glow} />; })}
        </svg>
      </div>
      {/* characterStage 1.0 */}
      <div style={plane(1)}>{children}</div>
      {/* fgProps 1.35 – blurred floating symbols */}
      <div style={plane(1.35, 6)}>
        {["π", "∞", "½"].map((t, i) => <div key={i} style={{ position: "absolute", left: [-40, 860, 120][i], top: [1500, 1250, 300][i] + Math.sin(f / 30 + i) * 30, fontFamily: FONT, fontWeight: 900, fontSize: 260, color: ["#fbbf24", "#f472b6", "#2dd4bf"][i], opacity: 0.8 }}>{t}</div>)}
      </div>
    </AbsoluteFill>
  );
};

// ======================================================================= captions (lower third)
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const v = t - VO;
  const chunks: (typeof WORDS)[] = []; let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => { cur.push(w); if (/[.,?!]$/.test(w.word) || cur.length >= 3 || i === WORDS.length - 1) { chunks.push(cur); cur = []; } });
  const c = chunks.find((x, i) => v >= x[0].start - 0.05 && v < (chunks[i + 1]?.[0].start ?? 99) - 0.05);
  if (!c || v > c[c.length - 1].end + 0.4) return null;
  return (
    <div style={{ position: "absolute", top: 1490, left: 50, right: 170, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 24px", fontFamily: FONT }}>
      {c.map((w, i) => <span key={i} style={{ fontSize: 84, fontWeight: 900, color: w.keyword ? "#3fe0d0" : "#fff", WebkitTextStroke: "14px #0a0a0a", paintOrder: "stroke fill", textShadow: "0 8px 0 #000", opacity: v >= w.start - 0.02 ? 1 : 0.5 }}>{w.display.replace(/[,]$/, "")}</span>)}
    </div>
  );
};

// ======================================================================= the 10 s slice
export const V4Proto: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // beats
  const OPEN = [10, 70], TITLE = 50, BOUNCY = 85, TURN = [fr(VO) - 6, fr(VO) + 30];
  const PROPS = fr(VO) + 34;
  const DIVE = fr(wt("check")) + 20, DIVE_END = DIVE + 16;
  const PORTRAIT = fr(wt("the", 2)) - 4; // "The humans?"
  const STAMP = fr(wt("humans")) + 4;
  const open = interpolate(f, OPEN, [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const turn = interpolate(f, TURN, [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const inBook = f < DIVE_END;
  // BOOK_ESTABLISH camera: slow push + slight tilt; dive = scale into the computer screen on the page
  const dk = interpolate(f, [DIVE, DIVE_END], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const bookCam = { s: 1 + Math.min(1, f / 300) * 0.06 + dk * 7, x: 0 + dk * 180, y: dk * 380 };
  const shake = stampShake(f, STAMP);
  const portrait = f >= PORTRAIT;
  const pk = spring({ frame: f - PORTRAIT, fps: FPS, config: { damping: 14, stiffness: 120 } });
  const wcam = { x: Math.sin(f / 70) * 30 + (portrait ? 120 * pk : 0), y: Math.cos(f / 90) * 18 + (portrait ? -240 * pk : 0), z: 1.02 + Math.min(1, (f - DIVE_END) / 300) * 0.06 + (portrait ? 0.6 * pk : 0) };
  const tk = talk(WORDS, t - VO);
  const wattTalks = WORDS.some((w) => w.segment === "w1" && t - VO >= w.start - 0.05 && t - VO <= w.end + 0.05);
  const flash = interpolate(f, [DIVE_END - 4, DIVE_END, DIVE_END + 10], [0, 1, 0], clamp);
  const blur = interpolate(f, [DIVE_END - 8, DIVE_END, DIVE_END + 8], [0, 26, 0], clamp);

  const title = (
    <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
      <PopUp at={TITLE} x={40} y={150} w={390} h={300}>
        <svg width={390} height={300} style={{ position: "absolute" }}><path d={tornPath(390, 300, "tt", 18, 8)} fill="#fbf6ea" stroke={P.ink} strokeWidth={4} /></svg>
        <div style={{ position: "absolute", top: 40, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontStyle: "italic", fontSize: 76, lineHeight: 0.95 }}><span style={{ color: "#7c3aed" }}>AI</span><br />BOUNCE</div>
        <div style={{ position: "absolute", bottom: 26, width: "100%", textAlign: "center", fontFamily: HAND, fontSize: 36, color: P.teal }}>what did AI solve this week?</div>
      </PopUp>
    </div>
  );
  const story = (
    <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
      <PopUp at={PROPS} x={30} y={180} w={250} h={360}>
        <svg width={250} height={360} style={{ position: "absolute" }}><path d="M20 360 L20 90 Q125 0 230 90 L230 360 Z" fill="#e7e5e4" stroke={P.ink} strokeWidth={5} /></svg>
        <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: HAND, fontSize: 48, fontWeight: 700 }}>ζ(s)=0<br />Re(s)=½</div>
      </PopUp>
      <PopUp at={PROPS + 8} x={250} y={240} w={210} h={300}>
        <div style={{ position: "absolute", inset: 0, background: "#d6d3c4", border: `6px solid ${P.ink}`, borderRadius: 18 }}>
          <div style={{ position: "absolute", left: 18, top: 18, right: 18, height: 150, background: "#04130d", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Courier New, monospace", fontWeight: 900, fontSize: 40, color: "#4ade80", boxShadow: `0 0 ${20 + 30 * Math.abs(Math.sin(f / 10))}px #22c55e` }}>LEAN ✓</div>
          <div style={{ position: "absolute", bottom: 24, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 26 }}>COMPUTER CHECK</div>
        </div>
      </PopUp>
    </div>
  );

  const wattPage = (
    <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
      <PopUp at={PROPS + 16} x={110} y={170} w={300} h={390}>
        <div style={{ position: "absolute", left: -10, top: -20 }}><Toon id="wattson" expr="smug" f={f} size={300} yaw={-0.3} look={{ x: -0.8, y: 0.3 }} /></div>
      </PopUp>
      <div style={{ position: "absolute", left: 60, top: 40, fontFamily: HAND, fontSize: 44, color: P.red, transform: "rotate(-3deg)" }}>story 1 · math</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#120a06", overflow: "hidden", transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><defs>
        <filter id="inkrough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed={Math.floor(f / 6) % 2} /><feDisplacementMap in="SourceGraphic" scale="5" /></filter>
        <filter id="v4blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`0 ${blur.toFixed(1)}`} /></filter>
      </defs></svg>
      {inBook ? (
        <AbsoluteFill style={{ filter: blur > 0.5 ? "url(#v4blur)" : undefined }}>
          {/* warm desk */}
          <AbsoluteFill style={{ transform: `scale(${bookCam.s}) translate(${-bookCam.x / bookCam.s}px, ${-bookCam.y / bookCam.s}px)`, transformOrigin: "50% 50%" }}>
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #a16207, #3b1d0a 75%)" }} />
            <svg width={W} height={H} style={{ position: "absolute", opacity: 0.25 }}>{[...Array(30)].map((_, i) => <path key={i} d={`M0 ${i * 70} Q540 ${i * 70 + 30} 1080 ${i * 70}`} stroke="#1c0a02" strokeWidth={4} fill="none" />)}</svg>
            <div style={{ position: "absolute", left: 60, top: 1500, fontSize: 200, transform: "rotate(-14deg)", filter: "blur(3px)" }}>☕</div>
            <div style={{ position: "absolute", left: 820, top: 1560, fontSize: 180, transform: "rotate(20deg)", filter: "blur(3px)" }}>🖋️</div>
            <Book open={open} turn={turn} title={title} story={story} right={wattPage} />
            {/* Bouncy hops onto the title card, then onto the story page */}
            {f >= BOUNCY && f < TURN[0] + 20 && <div style={{ position: "absolute", left: 120, top: 640 + interpolate(f, [BOUNCY, BOUNCY + 14], [-700, 0], { ...clamp, easing: Easing.out(Easing.bounce) }) }}><Bouncy size={260} mood="wow" /></div>}
            <RoughCircle at={fr(wt("check")) - 6} cx={360} cy={1140} rx={150} ry={120} color={P.red} width={8} />
            <RoughArrow at={fr(wt("computer")) - 4} x1={170} y1={560} x2={320} y2={990} color={P.teal} width={8} />
            <div style={{ position: "absolute", left: 120, top: 440, fontFamily: HAND, fontSize: 64, color: P.teal, transform: "rotate(-6deg)", opacity: interpolate(f, [fr(wt("computer")), fr(wt("computer")) + 10], [0, 1], clamp) }}>passed!</div>
          </AbsoluteFill>
          <LightRig spot={{ x: 540, y: -120 }} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <IsoWorld cam={wcam} blurBg={portrait ? 5 * pk : 0}>
            {/* cast inhabits the world */}
            <div style={{ position: "absolute", left: 220, top: 820 - Math.abs(Math.sin((f - DIVE_END) / 9)) * 90, filter: "drop-shadow(0 0 24px #a855f7)", opacity: portrait ? 1 - pk : 1 }}><Bouncy size={200} mood="laugh" /></div>
            <div style={{ position: "absolute", left: 700, top: 560, opacity: portrait ? 1 - pk : 1 }}><Toon id="chip" expr="surprised" f={f} size={260} yaw={0.3} look={{ x: -0.6, y: 0.2 }} /></div>
            <div style={{ position: "absolute", left: portrait ? 160 : 70, top: portrait ? 820 : 1000, filter: "drop-shadow(0 0 30px #f97316) drop-shadow(0 0 60px #22d3ee88)", transform: `scale(${portrait ? 1 + pk * 0.7 : 1})`, transformOrigin: "50% 100%" }}>
              <Toon id="wattson" expr={f >= STAMP ? "angry" : "smug"} f={f} size={460} yaw={-0.2} {...(wattTalks ? tk : {})} look={{ x: 0.5, y: -0.1 }} />
            </div>
            <RoughArrow at={DIVE_END + 30} x1={760} y1={420} x2={720} y2={700} color="#fde047" width={9} />
            <div style={{ position: "absolute", left: 640, top: 330, fontFamily: HAND, fontSize: 70, color: "#fde047", textShadow: "0 0 18px #000", opacity: interpolate(f, [DIVE_END + 34, DIVE_END + 44], [0, 1], clamp) * (portrait ? 1 - pk : 1) }}>Lean says ✓</div>
          </IsoWorld>
          <LightRig spot={{ x: 420, y: -100 }} rimL="#f97316" rimR="#22d3ee" />
          <InkStamp at={STAMP} text="HUMAN REVIEW: ONGOING" x={120} y={260} color={P.red} rot={-8} size={50} />
          <InkStamp at={DIVE_END + 6} text="ILLUSTRATION" x={640} y={120} color="#1e293b" rot={6} size={30} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash, pointerEvents: "none" }} />
      <Captions t={t} />
      <Sequence from={fr(VO)}><Audio src={staticFile("voiceover.mp3")} /></Sequence>
      <Audio src={staticFile("brand/jingle_intro.wav")} volume={0.7} />
      <Sequence from={TURN[0]}><Audio src={staticFile("whoosh.wav")} volume={0.5} /></Sequence>
      <Sequence from={DIVE}><Audio src={staticFile("whoosh.wav")} volume={0.6} /></Sequence>
      <Sequence from={STAMP}><Audio src={staticFile("pop.wav")} volume={0.6} /></Sequence>
      <Sequence from={fr(VO)}><Audio src={staticFile("music.wav")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};
