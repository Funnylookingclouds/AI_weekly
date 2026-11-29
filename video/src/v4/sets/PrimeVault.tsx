/**
 * Set: PRIME VAULT (S01E01 "The Midnight Math Panic").
 * 2.5D isometric vault where numbers live: glowing prime blocks, the Riemann "critical line" (Re = ½)
 * running into depth with zeros lighting up along it, a toppling 17-million-line paper tower,
 * a paper CRT running the Lean check, and the giant RSA padlock.
 */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, Easing } from "remotion";
import { FONT } from "../../theme";
import { tornPath } from "../../presenter/kit";
import { IsoBox, IsoFloor, iso } from "../ParallaxWorld25D";
import { PAL, HAND4, FPS4, W4, H4, clamp4 } from "../life";

export type VaultCues = { zeros: number; primes: number; check: number; ok: number; topple: number; lock: number; nokey: number };
const PRIMES = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]);

export const VaultBack: React.FC<{ cues: VaultCues }> = ({ cues }) => {
  const f = useCurrentFrame();
  const glow = interpolate(f, [cues.primes, cues.primes + 30], [0.15, 1], clamp4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #1b2a3a 0%, #0c1018 60%, #06080c 100%)" }} />
      {/* giant round vault door far behind */}
      <svg width={W4} height={H4} style={{ position: "absolute" }}>
        <g transform={`translate(540 520) rotate(${f * 0.05})`}>
          <circle r={430} fill="#202a33" stroke="#0a0d11" strokeWidth={24} />
          <circle r={360} fill="none" stroke="#3a4651" strokeWidth={10} strokeDasharray="30 18" />
          {[...Array(12)].map((_, i) => <rect key={i} x={-14} y={-420} width={28} height={70} fill="#4b5865" transform={`rotate(${i * 30})`} />)}
          <circle r={120} fill="#2c3742" stroke="#0a0d11" strokeWidth={10} />
          {[0, 120, 240].map((a) => <rect key={a} x={-10} y={-230} width={20} height={130} rx={8} fill="#56636f" transform={`rotate(${a + f * 0.3})`} />)}
        </g>
        {/* drifting numbers – primes glow */}
        {[...Array(30)].map((_, i) => {
          const n = i + 2, p = PRIMES.has(n);
          const x = (random(`vx${i}`) * 1300 - 100 + f * 0.3 * (i % 3 ? 1 : -1)) % 1300;
          const y = 120 + random(`vy${i}`) * 900 + Math.sin(f / 40 + i) * 20;
          return <text key={i} x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={40 + random(`vs${i}`) * 50} fill={p ? "#5eead4" : "#64748b"} opacity={p ? 0.3 + 0.6 * glow : 0.25} style={p ? { filter: `drop-shadow(0 0 ${12 * glow}px #2dd4bf)` } : undefined}>{n}</text>;
        })}
      </svg>
      <div style={{ position: "absolute", left: 60, top: 1050, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#fff5", letterSpacing: 6 }}>ILLUSTRATION</div>
    </AbsoluteFill>
  );
};

/** iso floor, number blocks, the critical line with zeros appearing on it */
export const VaultMid: React.FC<{ cues: VaultCues }> = ({ cues }) => {
  const f = useCurrentFrame();
  const glow = interpolate(f, [cues.primes, cues.primes + 30], [0, 1], clamp4);
  const blocks: [number, number, number, number][] = [[0, 0, 1, 2], [1, 0, 2, 4], [2, 0, 1, 3], [6, 0, 2, 7], [7, 0, 1, 9], [0, 1, 1, 6], [0, 2, 2, 5], [0, 6, 1, 11], [0, 7, 2, 12], [7, 1, 1, 13], [6, 1, 3, 15], [7, 6, 1, 17]];
  const zerosK = (f - cues.zeros) / 6;
  return (
    <AbsoluteFill>
      <svg width={W4} height={H4} viewBox={`${-W4 / 2} -1000 ${W4} ${H4}`} style={{ position: "absolute" }}>
        <g transform="translate(0 -40)">
          <IsoFloor n={8} m={8} a="#1e2933" b="#26333e" s={120} />
          {/* the critical line Re(s) = ½ running into depth */}
          {(() => { const a = iso(4, 0, 0), b = iso(4, 8, 0); return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#facc15" strokeWidth={8} style={{ filter: "drop-shadow(0 0 14px #facc15)" }} />; })()}
          {(() => { const a = iso(4, 0.2, 0); return <text x={a.x + 20} y={a.y - 14} fontFamily={HAND4} fontSize={44} fill="#fde68a">Re(s) = ½</text>; })()}
          {[...Array(12)].map((_, i) => { if (zerosK < i) return null; const p = iso(4, 0.5 + i * 0.62, 0); const k = Math.min(1, zerosK - i); return <circle key={i} cx={p.x} cy={p.y} r={10 * k + 3 * Math.sin(f / 6 + i)} fill="#fff7cc" style={{ filter: "drop-shadow(0 0 10px #facc15)" }} />; })}
          {blocks.sort((a, b) => a[0] + a[1] - (b[0] + b[1])).map(([i, j, h, n], k) => {
            const p = PRIMES.has(n);
            const top = p ? (glow > 0 ? "#2dd4bf" : "#94a3b8") : "#94a3b8";
            const c = iso(i + 0.5, j + 0.5, h * 0.6);
            return (
              <g key={k}>
                <IsoBox i={i} j={j} h={h * 0.6} w={0.9} d={0.9} top={top} left={p ? "#0f766e" : "#475569"} right={p ? "#115e59" : "#334155"} />
                <text x={c.x} y={c.y + 14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={PAL.ink} style={p && glow > 0 ? { filter: `drop-shadow(0 0 ${10 * glow}px #5eead4)` } : undefined}>{n}</text>
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** the 17-million-line paper tower Kip stands on; topples at `topple` (reams rain down) */
export const PaperTower: React.FC<{ x: number; y: number; topple: number; part?: "tower" | "rain" }> = ({ x, y, topple, part = "tower" }) => {
  const f = useCurrentFrame();
  if (part === "tower") {
    return (
      <svg width={W4} height={H4} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {[...Array(9)].map((_, i) => <rect key={i} x={x - 120 + (i % 2) * 6} y={y - (i + 1) * 30} width={240} height={30} fill={i % 2 ? "#f6eedb" : "#ece0c2"} stroke={PAL.ink} strokeWidth={3} />)}
        <rect x={x - 112} y={y - 160} width={224} height={52} fill={PAL.paper2} stroke={PAL.ink} strokeWidth={3} />
        <text x={x} y={y - 125} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill={PAL.red}>17,000,000 LINES</text>
      </svg>
    );
  }
  if (f < topple - 14) return null;
  return (
    <>
      {[...Array(12)].map((_, i) => {
        const t0 = topple - 14 + i * 2, k = Math.max(0, Math.min(1, (f - t0) / 16));
        const ex = x - 150 + random(`pr${i}`) * 300, ey = y - 300 - random(`ps${i}`) * 40 + (f > topple ? 0 : 0);
        const yy = -400 + Easing.in(Easing.quad)(k) * (ey + 400 + i * 4);
        return <div key={i} style={{ position: "absolute", left: ex - 70, top: yy, width: 140, height: 26, background: i % 2 ? "#f6eedb" : "#ece0c2", border: `3px solid ${PAL.ink}`, transform: `rotate(${(random(`pa${i}`) - 0.5) * (k < 1 ? 60 : 24)}deg)` }} />;
      })}
    </>
  );
};

/** paper CRT that runs the Lean check: scrolling lines → "✓ PROOF CHECKS OUT" + falling ticks */
export const LeanMonitor: React.FC<{ at: number; until?: number; ok: number; x: number; y: number }> = ({ at, until, ok, x, y }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f > until + 10)) return null;
  const k = spring({ frame: f - at, fps: FPS4, config: { damping: 10, stiffness: 140 } });
  const out = until !== undefined ? interpolate(f, [until, until + 10], [0, 1], clamp4) : 0;
  const done = f >= ok;
  const n = Math.min(17000000, Math.round(interpolate(f, [at + 10, ok], [0, 17000000], { ...clamp4, easing: Easing.in(Easing.quad) })));
  return (
    <div style={{ position: "absolute", left: x - 260, top: y - 620 * (1 - k) - out * 900, width: 520, height: 400 }}>
      <svg width={520} height={400} style={{ position: "absolute" }}>
        <rect x={10} y={10} width={500} height={330} rx={30} fill="#d6d3c4" stroke={PAL.ink} strokeWidth={7} />
        <rect x={180} y={340} width={160} height={50} fill="#bdb8a6" stroke={PAL.ink} strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: 42, top: 40, width: 436, height: 270, borderRadius: 18, background: done ? "#062a14" : "#04130d", overflow: "hidden", boxShadow: `0 0 ${done ? 50 : 20}px #22c55e`, fontFamily: "Courier New, monospace", color: "#4ade80" }}>
        {!done && [...Array(8)].map((_, i) => <div key={i} style={{ position: "absolute", left: 18, top: 16 + ((i * 34 - f * 6) % 272 + 272) % 272, fontSize: 20, opacity: 0.8 }}>theorem step_{(Math.floor(f / 2) * 7 + i * 131) % 99991} ✓</div>)}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontWeight: 900, fontSize: done ? 46 : 30, color: done ? "#bbf7d0" : "#4ade80" }}>{done ? "✓ PROOF CHECKS OUT" : `LEAN: ${n.toLocaleString("en-US")} lines`}</div>
      </div>
      {done && [...Array(10)].map((_, i) => { const kk = ((f - ok) / 50 + random(`tk${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: random(`tx${i}`) * 520, top: -80 + kk * 600, fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#4ade80", opacity: 1 - kk, textShadow: "0 0 10px #22c55e" }}>✓</div>; })}
    </div>
  );
};

/** the giant RSA padlock with prime gears; `nokey` crosses out the key silhouette */
export const GiantPadlock: React.FC<{ at: number; until?: number; x: number; y: number }> = ({ at, until, x, y }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f > until + 10)) return null;
  const k = spring({ frame: f - at, fps: FPS4, config: { damping: 9, stiffness: 120 } });
  return (
    <div style={{ position: "absolute", left: x - 230, top: y - 520, width: 460, height: 560, transform: `scale(${k})`, transformOrigin: "50% 100%" }}>
      <svg width={460} height={560} style={{ position: "absolute", overflow: "visible", filter: "drop-shadow(10px 16px 0 #0006)" }}>
        <path d="M110 250 L110 150 Q110 40 230 40 Q350 40 350 150 L350 250" fill="none" stroke={PAL.ink} strokeWidth={62} />
        <path d="M110 250 L110 150 Q110 40 230 40 Q350 40 350 150 L350 250" fill="none" stroke="#9aa5ae" strokeWidth={46} />
        <rect x={40} y={230} width={380} height={310} rx={36} fill="#c98a1c" stroke={PAL.ink} strokeWidth={8} />
        {[[120, 320, 2], [340, 320, 3], [120, 470, 5], [340, 470, 7]].map(([gx, gy, n], i) => (
          <g key={i} transform={`translate(${gx} ${gy}) rotate(${f * (i % 2 ? 1.2 : -1.2)})`}>
            {[...Array(8)].map((_, t) => <rect key={t} x={-8} y={-42} width={16} height={18} fill="#7a5410" transform={`rotate(${t * 45})`} />)}
            <circle r={30} fill="#a8740f" stroke={PAL.ink} strokeWidth={4} />
            <text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill={PAL.paper2} transform={`rotate(${-f * (i % 2 ? 1.2 : -1.2)})`}>{n}</text>
          </g>
        ))}
        <circle cx={230} cy={360} r={34} fill="#1b1714" style={{ filter: `drop-shadow(0 0 ${16 + 10 * Math.sin(f / 6)}px #ef4444)` }} />
        <path d="M216 380 L244 380 L236 450 L224 450 Z" fill="#1b1714" />
        <text x={230} y={520} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={PAL.ink} letterSpacing={6}>RSA</text>
      </svg>
    </div>
  );
};

/** fg: blurred floating digits */
export const VaultFg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {["7", "½", "∞", "13"].map((t, i) => <div key={i} style={{ position: "absolute", left: [-40, 900, 80, 860][i], top: [1580, 1300, 260, 120][i] + Math.sin(f / 30 + i) * 30, fontFamily: FONT, fontWeight: 900, fontSize: 240, color: ["#2dd4bf", "#facc15", "#94a3b8", "#2dd4bf"][i], opacity: 0.7 }}>{t}</div>)}
    </AbsoluteFill>
  );
};

export const Sticky: React.FC<{ x: number; y: number; text: string; rot?: number }> = ({ x, y, text, rot = -6 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 240, height: 200, background: "#f6e27a", transform: `rotate(${rot}deg)`, boxShadow: "6px 10px 0 #0004", padding: 16, fontFamily: HAND4, fontSize: 30, lineHeight: 1.05, color: PAL.ink }}>{text}</div>
);

/** paper mouse nibbling a sheet in the corner (comment magnet) */
export const PaperMouse: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  const nib = Math.abs(Math.sin(f / 4)) * 4;
  return (
    <svg width={160} height={100} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <rect x={70} y={40} width={80} height={56} fill="#f6eedb" stroke={PAL.ink} strokeWidth={3} transform="rotate(8 110 68)" />
      <path d="M70 52 q-6 8 0 14 q-6 6 0 12" fill="#0b0712" />
      <path d="M10 90 Q14 50 50 54 Q68 56 70 74 L74 76 Q66 92 40 92 Z" fill="#cbd5e1" stroke={PAL.ink} strokeWidth={3} transform={`rotate(${-nib} 70 74)`} />
      <circle cx={46} cy={52} r={10} fill="#cbd5e1" stroke={PAL.ink} strokeWidth={3} />
      <circle cx={60} cy={66} r={3} fill={PAL.ink} />
      <path d="M10 88 Q-20 80 -10 60" stroke={PAL.ink} strokeWidth={3} fill="none" />
    </svg>
  );
};

/** torn-paper card helper */
export const TornCard: React.FC<{ w: number; h: number; seed: string; fill?: string; children: React.ReactNode }> = ({ w, h, seed, fill = PAL.paper2, children }) => (
  <>
    <svg width={w} height={h} style={{ position: "absolute" }}><path d={tornPath(w, h, seed, 16, 6)} fill={fill} stroke={PAL.ink} strokeWidth={4} /></svg>
    <div style={{ position: "relative", width: w, height: h }}>{children}</div>
  </>
);
