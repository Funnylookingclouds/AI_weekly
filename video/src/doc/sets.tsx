/**
 * Doc sets v2 – colourful 2.5D scenes built from parallax layers, coloured light and the cast.
 * Lounge (the gang's studio hangout), Summer1956, Winter (AI winters), Chess (1997), CatWall (2012).
 */
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, interpolate } from "remotion";
import { FONT } from "../theme";
import { P, HAND, tornPath } from "../presenter/kit";
import { Toon } from "../cast/cast";
import { Cam, Layer, Gels, Glow, Grade, PAL, drift, W, H } from "./fx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const PaperRect: React.FC<{ w: number; h: number; seed: string; fill: string; x: number; y: number; rot?: number; children?: React.ReactNode }> = ({ w, h, seed, fill, x, y, rot = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, filter: "drop-shadow(8px 14px 14px #0006)" }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <path d={tornPath(w, h, seed + "o", 20, 9)} fill="#fbf6ea" />
      <path d={tornPath(w - 18, h - 18, seed + "i", 18, 6)} transform="translate(9 9)" fill={fill} />
    </svg>
    <div style={{ position: "absolute", inset: 0, fontFamily: FONT, color: P.ink }}>{children}</div>
  </div>
);

// ---------------------------------------------------------------- the lounge (gang hangout studio)
export const Lounge: React.FC<{ children?: React.ReactNode; seed?: number; punch?: number; sign?: string }> = ({ children, seed = 0, punch = 0, sign = "AI BOUNCE DOCS" }) => {
  const f = useCurrentFrame();
  const flick = 0.85 + 0.15 * Math.sin(f / 3) * Math.sin(f / 7);
  return (
    <Cam cam={drift(f, seed, punch)}>
      {/* far: night city through a big window */}
      <Layer depth={0.15}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #1e1b4b 0%, #6d28d9 55%, #f472b6 100%)" }} />
        {[...Array(26)].map((_, i) => { const h = 160 + random(`b${i}`) * 380; return <div key={i} style={{ position: "absolute", left: i * 82 - 40, top: 760 - h, width: 70, height: h + 300, background: i % 2 ? "#2e1065" : "#3b0764" }}>{[...Array(10)].map((_, k) => <div key={k} style={{ position: "absolute", left: 10 + (k % 3) * 20, top: 14 + Math.floor(k / 3) * 34, width: 10, height: 16, background: random(`w${i}${k}`) > 0.45 ? "#fde68a" : "#4c1d95" }} />)}</div>; })}
        <Glow x={1500} y={160} r={140} color="#fff7d6" o={0.9} />
      </Layer>
      {/* back wall with window cut-out + neon sign + shelves */}
      <Layer depth={0.45}>
        <svg width={W + 400} height={H + 200} style={{ position: "absolute", left: -200, top: -100 }}>
          <defs><linearGradient id="lw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7c3aed" /><stop offset="0.5" stopColor="#c026d3" /><stop offset="1" stopColor="#0891b2" /></linearGradient></defs>
          <path fillRule="evenodd" d={`M0 0 H${W + 400} V${H + 200} H0 Z M520 150 H1500 V700 H520 Z`} fill="url(#lw)" />
          <rect x={520} y={150} width={980} height={550} fill="none" stroke="#fbf6ea" strokeWidth={22} />
          <line x1={1010} y1={150} x2={1010} y2={700} stroke="#fbf6ea" strokeWidth={14} />
          {[0, 1].map((k) => <rect key={k} x={k ? 1640 : 120} y={300} width={300} height={22} fill="#fbf6ea" />)}
        </svg>
        <div style={{ position: "absolute", left: 90, top: 70, padding: "10px 30px", border: "6px solid #fff", borderRadius: 20, fontFamily: FONT, fontWeight: 900, fontSize: 58, color: "#fff", letterSpacing: 4, opacity: flick, textShadow: "0 0 12px #f0abfc, 0 0 32px #e879f9, 0 0 60px #d946ef", boxShadow: "0 0 30px #e879f9, inset 0 0 20px #e879f9" }}>{sign}</div>
        {/* shelf props */}
        <div style={{ position: "absolute", left: 1460, top: 120, fontSize: 90 }}>🏆</div>
        <div style={{ position: "absolute", left: 1560, top: 120, fontSize: 90 }}>📚</div>
        <div style={{ position: "absolute", left: 1680, top: 120, fontSize: 90 }}>🪴</div>
        <div style={{ position: "absolute", left: -10, top: 140, fontSize: 80 }}>📺</div>
        <div style={{ position: "absolute", left: 90, top: 140, fontSize: 80 }}>🎙️</div>
      </Layer>
      {/* floor + rug */}
      <Layer depth={0.8}>
        <svg width={W + 600} height={H} style={{ position: "absolute", left: -300, top: 0 }}>
          <defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7c2d12" /><stop offset="1" stopColor="#431407" /></linearGradient>
            <radialGradient id="rug"><stop offset="0" stopColor="#facc15" /><stop offset="0.55" stopColor="#f97316" /><stop offset="1" stopColor="#be185d" /></radialGradient></defs>
          <path d={`M0 770 L${W + 600} 770 L${W + 600} ${H} L0 ${H} Z`} fill="url(#fl)" />
          {[...Array(16)].map((_, i) => <line key={i} x1={1260} y1={770} x2={-400 + i * 260} y2={H} stroke="#0003" strokeWidth={4} />)}
          <ellipse cx={1260} cy={985} rx={900} ry={120} fill="url(#rug)" opacity={0.9} />
          <ellipse cx={1260} cy={985} rx={860} ry={104} fill="none" stroke="#fbf6ea" strokeWidth={6} strokeDasharray="26 16" opacity={0.7} />
        </svg>
        {/* paper sofa */}
        <PaperRect w={1240} h={240} seed="sofa" fill="#0d9488" x={340} y={640}>
          <div style={{ position: "absolute", left: 40, right: 40, top: 26, height: 90, borderRadius: 30, background: "#14b8a6", border: "5px solid #2b2622" }} />
        </PaperRect>
        {/* floor lamp */}
        <svg width={220} height={720} style={{ position: "absolute", left: 1640, top: 260 }}><line x1={110} y1={130} x2={110} y2={700} stroke="#2b2622" strokeWidth={12} /><path d="M40 130 L180 130 L150 40 L70 40 Z" fill="#fde047" stroke="#2b2622" strokeWidth={6} /></svg>
        <Glow x={1750} y={420} r={300} color="#fde68a" o={0.75} />
      </Layer>
      {/* the cast lives on the subject plane */}
      <Layer depth={1}>{children}</Layer>
      {/* blurred foreground props */}
      <Layer depth={1.5} blur={9}>
        <div style={{ position: "absolute", left: -60, top: 820, fontSize: 300, transform: "rotate(-10deg)" }}>🪴</div>
        <div style={{ position: "absolute", left: 1620, top: 870, fontSize: 240 }}>🍿</div>
      </Layer>
      <Gels pal={PAL.studio} />
      <Grade tint="#f0abfc" />
    </Cam>
  );
};

// ---------------------------------------------------------------- 1956 summer (cast as time travellers)
export const Summer1956v2: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <Cam cam={drift(f, 1)}>
      <Layer depth={0.1}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #ff9a3c 0%, #ff5e7e 45%, #ffd36e 100%)" }} />
        <Glow x={1450} y={300} r={420} color="#fff1a8" o={1} />
        <div style={{ position: "absolute", left: 1330, top: 180, width: 240, height: 240, borderRadius: "50%", background: "#fff6c7", boxShadow: "0 0 80px #fff3b0" }} />
      </Layer>
      <Layer depth={0.35}><svg width={W + 400} height={H} style={{ position: "absolute", left: -200 }}><path d={tornPath(W + 400, 500, "fh", 50, 40)} transform="translate(0 600)" fill="#e2558a" opacity={0.7} /></svg></Layer>
      <Layer depth={0.6}>
        <svg width={W + 400} height={H} style={{ position: "absolute", left: -200 }}><path d={tornPath(W + 400, 420, "mh", 40, 30)} transform="translate(0 720)" fill="#2fb36d" /><path d={tornPath(W + 400, 300, "nh", 40, 24)} transform="translate(0 820)" fill="#1f8f55" /></svg>
        <PaperRect w={560} h={360} seed="hall2" fill="#fff1d6" x={160} y={420}>
          <svg width={560} height={360}><path d="M30 130 L280 20 L530 130 Z" fill="#e11d48" stroke={P.ink} strokeWidth={5} />{[0, 1, 2, 3].map((i) => <rect key={i} x={80 + i * 110} y={170} width={60} height={80} fill="#38bdf8" stroke={P.ink} strokeWidth={4} />)}<rect x={250} y={260} width={60} height={90} fill={P.ink} /></svg>
        </PaperRect>
        <PaperRect w={700} h={380} seed="plan2" fill="#14532d" x={900} y={380} rot={2}>
          <div style={{ position: "absolute", left: 46, top: 34, color: "#fefce8", fontFamily: HAND, fontSize: 60, lineHeight: 1.15 }}>SUMMER PROJECT:<br />☐ solve intelligence<br /><span style={{ color: "#fde047" }}>time needed: 2 months</span></div>
        </PaperRect>
      </Layer>
      <Layer depth={1}>{children}</Layer>
      <Layer depth={1.5} blur={8}><div style={{ position: "absolute", left: 1650, top: 800, fontSize: 280 }}>🌻</div><div style={{ position: "absolute", left: -40, top: 860, fontSize: 240 }}>🌼</div></Layer>
      <Gels pal={PAL.sunset} />
      <Grade tint="#ffb347" vig={0.4} />
    </Cam>
  );
};

// ---------------------------------------------------------------- AI winter
export const Winter: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <Cam cam={drift(f, 2)}>
      <Layer depth={0.1}><AbsoluteFill style={{ background: "linear-gradient(180deg, #0b1d4d 0%, #1e3a8a 50%, #60a5fa 100%)" }} /><Glow x={300} y={200} r={200} color="#e0f2fe" o={0.8} /><div style={{ position: "absolute", left: 240, top: 140, width: 120, height: 120, borderRadius: "50%", background: "#f0f9ff", boxShadow: "0 0 60px #bae6fd" }} /></Layer>
      <Layer depth={0.4}><svg width={W + 400} height={H} style={{ position: "absolute", left: -200 }}><path d={tornPath(W + 400, 600, "wm", 60, 120)} transform="translate(0 420)" fill="#c7d2fe" /><path d={tornPath(W + 400, 400, "wm2", 40, 50)} transform="translate(0 720)" fill="#e0e7ff" /></svg></Layer>
      <Layer depth={0.7}>
        <PaperRect w={520} h={300} seed="lab" fill="#1e293b" x={1180} y={420}>
          <div style={{ position: "absolute", left: 30, top: 30, color: "#93c5fd", fontFamily: "Courier New, monospace", fontWeight: 900, fontSize: 40, lineHeight: 1.3 }}>AI LAB<br /><span style={{ color: "#f87171" }}>FUNDING: $0</span><br /><span style={{ fontSize: 28, color: "#e2e8f0" }}>(back in spring?)</span></div>
        </PaperRect>
        <Glow x={1440} y={560} r={260} color="#fbbf24" o={0.55} />
      </Layer>
      <Layer depth={1}>{children}</Layer>
      <AbsoluteFill style={{ pointerEvents: "none" }}>{[...Array(90)].map((_, i) => { const x = (random(`sx${i}`) * W + Math.sin(f / 20 + i) * 40) % W; const y = (random(`sy${i}`) * H + f * (2 + random(`sv${i}`) * 3)) % H; const r = 3 + random(`sr${i}`) * 7; return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: "#fff", opacity: 0.85, filter: r > 7 ? "blur(2px)" : undefined }} />; })}</AbsoluteFill>
      <Gels pal={PAL.winter} rays={false} />
      <Grade tint="#93c5fd" vig={0.5} />
    </Cam>
  );
};

/** ice block that freezes a character */
export const IceBlock: React.FC<{ x: number; y: number; w: number; h: number; at: number }> = ({ x, y, w, h, at }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const k = interpolate(f, [0, 8], [0, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y + h * (1 - k), width: w, height: h * k, background: "linear-gradient(135deg, #e0f2fecc, #7dd3fc88 50%, #e0f2fecc)", border: "6px solid #f0f9ff", borderRadius: 24, boxShadow: "0 0 40px #bae6fd, inset 0 0 40px #fff" }}><div style={{ position: "absolute", left: 30, top: 20, width: 40, height: h * 0.6, background: "#fff9", borderRadius: 20, transform: "rotate(12deg)" }} /></div>;
};

// ---------------------------------------------------------------- 1997 chess (neon)
export const Chess: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <Cam cam={drift(f, 3)}>
      <Layer depth={0.1}><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #312e81, #0b0820 70%)" }} />{[...Array(8)].map((_, i) => <div key={i} style={{ position: "absolute", left: i * 260, top: 0, width: 6, height: H, background: "linear-gradient(180deg, transparent, #22d3ee55, transparent)" }} />)}</Layer>
      <Layer depth={0.6}>
        <div style={{ position: "absolute", left: 360, top: 470, width: 1200, height: 700, perspective: 900 }}>
          <div style={{ width: 1200, height: 700, transform: "rotateX(58deg)", transformOrigin: "50% 0", display: "grid", gridTemplateColumns: "repeat(8, 1fr)", border: "10px solid #f472b6", boxShadow: "0 0 60px #f472b6" }}>
            {[...Array(64)].map((_, i) => <div key={i} style={{ background: (i + Math.floor(i / 8)) % 2 ? "#1e1b4b" : "#e0e7ff", boxShadow: (i * 7 + Math.floor(f / 10)) % 23 === 0 ? "inset 0 0 40px #22d3ee" : undefined }} />)}
          </div>
        </div>
        <div style={{ position: "absolute", left: 760, top: 300, fontSize: 200, filter: "drop-shadow(0 0 20px #22d3ee)" }}>♚</div>
        <div style={{ position: "absolute", left: 1000, top: 360, fontSize: 160, color: "#fff", filter: "drop-shadow(0 0 20px #f472b6)" }}>♞</div>
        <PaperRect w={360} h={420} seed="deepblue" fill="#1d4ed8" x={1460} y={220}>
          <div style={{ position: "absolute", top: 30, width: "100%", textAlign: "center", color: "#fff", fontWeight: 900, fontSize: 48 }}>DEEP<br />BLUE</div>
          {[...Array(12)].map((_, i) => <div key={i} style={{ position: "absolute", left: 50 + (i % 4) * 66, top: 200 + Math.floor(i / 4) * 54, width: 34, height: 18, borderRadius: 4, background: (i + Math.floor(f / 4)) % 3 ? "#22d3ee" : "#f472b6", boxShadow: "0 0 12px currentColor" }} />)}
        </PaperRect>
      </Layer>
      <Layer depth={1}>{children}</Layer>
      <Gels pal={PAL.neon} />
      <Grade tint="#818cf8" vig={0.6} />
    </Cam>
  );
};

// ---------------------------------------------------------------- 2012 cat wall
export const CatWall: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const cols = ["#f43f5e", "#f59e0b", "#10b981", "#06b6d4", "#8b5cf6", "#ec4899"];
  return (
    <Cam cam={drift(f, 4)}>
      <Layer depth={0.3}>
        <AbsoluteFill style={{ background: "#0f172a" }} />
        <div style={{ position: "absolute", left: -120, top: -40, display: "grid", gridTemplateColumns: "repeat(11, 200px)", gap: 14 }}>
          {[...Array(66)].map((_, i) => {
            const on = interpolate(f, [i * 0.25, i * 0.25 + 5], [0, 1], clamp);
            return <div key={i} style={{ height: 150, borderRadius: 18, background: cols[i % 6], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90, transform: `scale(${on})`, boxShadow: `0 0 24px ${cols[i % 6]}88` }}>{["🐱", "😺", "😸", "🐈", "😻", "🙀"][i % 6]}</div>;
          })}
        </div>
        <div style={{ position: "absolute", left: 560, top: 120, padding: "16px 40px", background: "#fbf6ea", border: "8px solid #2b2622", borderRadius: 20, fontFamily: FONT, fontWeight: 900, fontSize: 76, transform: "rotate(-3deg)", boxShadow: "12px 14px 0 #0008" }}>NEURAL NETWORK SAYS: <span style={{ color: "#e11d48" }}>CAT.</span></div>
      </Layer>
      <Layer depth={1}>{children}</Layer>
      <Gels pal={PAL.pop} />
      <Grade tint="#fde047" vig={0.5} />
    </Cam>
  );
};

/** paper sunglasses / props worn by the cast in sketches */
export const Shades: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <div style={{ position: "absolute", left: x, top: y, fontSize: 90 * s }}>🕶️</div>;
export const Sign: React.FC<{ x: number; y: number; text: string; rot?: number }> = ({ x, y, text, rot = -6 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)` }}>
    <div style={{ padding: "14px 26px", background: "#fbf6ea", border: "6px solid #2b2622", borderRadius: 12, fontFamily: FONT, fontWeight: 900, fontSize: 44, boxShadow: "8px 10px 0 #0006" }}>{text}</div>
    <div style={{ width: 14, height: 160, background: "#92400e", margin: "0 auto" }} />
  </div>
);
export { Toon };
