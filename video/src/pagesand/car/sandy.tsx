/** Sandy – Pagesand's original mascot: a little hourglass with legs (pages + sand). Redrawn in every era's style.
 * Origin = between the feet. ~360 px tall at s=1. `open` 0..1 = mouth (lip-sync), `look` -1..1 = eye direction. */
import React from "react";
import { EraId, F } from "./core";

type Look = { line: string; glass: string; cap: string; sand: string; sand2?: string; eye: string; lw: number; filter?: string; glow?: string; extra?: "flower" | "shades" | "cap" | "bowler" | "gloss" | "sparkle" | "seal" | "none" };
export const SANDY_LOOK: Record<EraId | "brand", Look> = {
  brand: { line: "#1f1b16", glass: "#fff8ea", cap: "#1f6f78", sand: "#f2b632", eye: "#1f1b16", lw: 7, extra: "none" },
  cold: { line: "#1f1b16", glass: "#fff8ea", cap: "#1f6f78", sand: "#f2b632", eye: "#1f1b16", lw: 7, extra: "none" },
  ink: { line: "#13110f", glass: "#f2ecde", cap: "#3a3430", sand: "#9a8f80", eye: "#13110f", lw: 6, filter: "url(#inkEdge)", extra: "seal" },
  silent: { line: "#1d1712", glass: "#efe6cf", cap: "#4a3d2e", sand: "#b8a27a", eye: "#1d1712", lw: 5, extra: "bowler" },
  fifties: { line: "#2a2624", glass: "#f4ead5", cap: "#3bb3a8", sand: "#f0bf4c", eye: "#2a2624", lw: 6, extra: "none" },
  seventies: { line: "#2a160a", glass: "#fbe9c8", cap: "#b5481c", sand: "#e8731c", sand2: "#e2447a", eye: "#2a160a", lw: 7, extra: "flower" },
  eighties: { line: "#29f0ff", glass: "#14072e", cap: "#e0218a", sand: "#ffd23f", eye: "#ffffff", lw: 5, glow: "#e0218a", extra: "shades" },
  nineties: { line: "#1a0033", glass: "#e8e8ff", cap: "#ff3fb4", sand: "#ffe94a", sand2: "#3ff3ff", eye: "#1a0033", lw: 6, extra: "cap" },
  y2k: { line: "#10203a", glass: "#dff1ff", cap: "#3a86f5", sand: "#8fe05a", eye: "#10203a", lw: 5, extra: "gloss" },
  today: { line: "#f5f5f0", glass: "#0a0a0a", cap: "#f5f5f0", sand: "#c8ff2e", eye: "#f5f5f0", lw: 4, extra: "none" },
  end: { line: "#dfe9ff", glass: "#0b0c10", cap: "#2a2d38", sand: "#e9c46a", eye: "#f1ece0", lw: 4, glow: "#7fb4ff", extra: "none" },
};

export const Sandy: React.FC<{ era: EraId | "brand"; f: number; s?: number; open?: number; look?: number; wave?: boolean; mood?: "happy" | "shock" | "smug" }> = ({ era, f, s = 1, open = 0, look = 0, wave, mood = "happy" }) => {
  const L = SANDY_LOOK[era];
  const st = { stroke: L.line, strokeWidth: L.lw, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const f2 = Math.floor(f / 2) * 2;               // on twos
  const bob = Math.sin(f2 / 6) * 4, lean = Math.sin(f2 / 11) * 2;
  const sandTop = 0.55 + 0.25 * Math.sin(f / 90);  // level in the upper bulb
  const blink = (f % 97) < 4;
  const armA = wave ? Math.sin(f2 / 3) * 30 : Math.sin(f2 / 8) * 8;
  const id = `sd${era}`;
  return (
    <g transform={`scale(${s}) translate(0 ${bob}) rotate(${lean} 0 -180)`} filter={L.filter} style={L.glow ? { filter: `drop-shadow(0 0 8px ${L.glow}) drop-shadow(0 0 18px ${L.glow})` } : undefined}>
      <defs>
        <clipPath id={`${id}t`}><path d="M-92 -310 L92 -310 Q92 -230 10 -190 L-10 -190 Q-92 -230 -92 -310 Z" /></clipPath>
        <clipPath id={`${id}b`}><path d="M-10 -170 L10 -170 Q92 -130 92 -50 L-92 -50 Q-92 -130 -10 -170 Z" /></clipPath>
      </defs>
      {/* legs + shoes */}
      <path d={`M-34 -40 L-40 -8`} {...st} strokeWidth={L.lw + 3} fill="none" />
      <path d={`M34 -40 L40 -8`} {...st} strokeWidth={L.lw + 3} fill="none" />
      <ellipse cx={-48} cy={-4} rx={26} ry={12} fill={L.cap} {...st} />
      <ellipse cx={48} cy={-4} rx={26} ry={12} fill={L.cap} {...st} />
      {/* arms */}
      <path d={`M-92 -200 Q-140 ${-170 - armA * 0.3} -150 ${-130 - armA}`} {...st} strokeWidth={L.lw + 2} fill="none" />
      <path d={wave ? `M92 -200 Q150 -250 ${170 + armA * 0.5} ${-300 + Math.abs(armA) * 0.4}` : `M92 -200 Q140 ${-170 + armA * 0.3} 150 ${-130 + armA}`} {...st} strokeWidth={L.lw + 2} fill="none" />
      <circle cx={-150} cy={-130 - armA} r={12} fill={L.glass} {...st} />
      <circle cx={wave ? 170 + armA * 0.5 : 150} cy={wave ? -300 + Math.abs(armA) * 0.4 : -130 + armA} r={12} fill={L.glass} {...st} />
      {/* glass bulbs */}
      <path d="M-92 -310 L92 -310 Q92 -230 10 -190 L-10 -190 Q-92 -230 -92 -310 Z" fill={L.glass} />
      <path d="M-10 -170 L10 -170 Q92 -130 92 -50 L-92 -50 Q-92 -130 -10 -170 Z" fill={L.glass} />
      {/* sand */}
      <g clipPath={`url(#${id}t)`}><rect x={-100} y={-310 + (1 - sandTop) * 120} width={200} height={200} fill={L.sand} />{L.sand2 && <rect x={-100} y={-240} width={200} height={18} fill={L.sand2} />}</g>
      <rect x={-3} y={-192} width={6} height={140} fill={L.sand} opacity={0.9} />
      <g clipPath={`url(#${id}b)`}><path d={`M-100 -50 L-100 ${-90 + sandTop * 20} Q0 ${-150 + sandTop * 30} 100 ${-90 + sandTop * 20} L100 -50 Z`} fill={L.sand} />{L.sand2 && <rect x={-100} y={-78} width={200} height={14} fill={L.sand2} />}</g>
      <path d="M-92 -310 L92 -310 Q92 -230 10 -190 L-10 -190 Q-92 -230 -92 -310 Z" fill="none" {...st} />
      <path d="M-10 -170 L10 -170 Q92 -130 92 -50 L-92 -50 Q-92 -130 -10 -170 Z" fill="none" {...st} />
      <path d="M-10 -190 L-10 -170 M10 -190 L10 -170" {...st} fill="none" />
      {/* wooden caps */}
      <rect x={-112} y={-334} width={224} height={30} rx={10} fill={L.cap} {...st} />
      <rect x={-112} y={-56} width={224} height={26} rx={10} fill={L.cap} {...st} />
      {[-96, 96].map((x) => <line key={x} x1={x} y1={-304} x2={x} y2={-56} {...st} strokeWidth={L.lw + 1} />)}
      {/* face on the upper bulb */}
      {[-30, 30].map((x) => <g key={x}>
        <ellipse cx={x} cy={-272} rx={20} ry={blink ? 3 : mood === "shock" ? 26 : 22} fill="#fff" {...st} strokeWidth={L.lw * 0.7} />
        {!blink && <circle cx={x + look * 7} cy={-270} r={mood === "shock" ? 7 : 9} fill={L.eye === "#ffffff" ? "#14072e" : L.eye} />}
      </g>)}
      {mood === "smug" && <path d="M-50 -300 L-12 -294 M12 -294 L50 -300" {...st} fill="none" />}
      {open > 0.05 ? <ellipse cx={0} cy={-226} rx={16 + open * 6} ry={4 + open * 14} fill={L.line === "#f5f5f0" || L.line === "#29f0ff" || L.line === "#dfe9ff" ? "#ff5a6a" : L.line} />
        : <path d={mood === "shock" ? "M-10 -228 Q0 -238 10 -228" : "M-20 -232 Q0 -214 20 -232"} {...st} fill="none" />}
      {/* era accessories */}
      {L.extra === "flower" && <g transform="translate(70 -330)">{[...Array(6)].map((_, i) => <ellipse key={i} cx={0} cy={-18} rx={10} ry={18} fill="#e2447a" stroke={L.line} strokeWidth={3} transform={`rotate(${i * 60})`} />)}<circle r={10} fill="#f2b632" stroke={L.line} strokeWidth={3} /></g>}
      {L.extra === "shades" && <g><rect x={-62} y={-290} width={52} height={30} rx={8} fill="#14072e" stroke="#29f0ff" strokeWidth={4} /><rect x={10} y={-290} width={52} height={30} rx={8} fill="#14072e" stroke="#29f0ff" strokeWidth={4} /><line x1={-10} y1={-278} x2={10} y2={-278} stroke="#29f0ff" strokeWidth={4} /></g>}
      {L.extra === "cap" && <g><path d="M-80 -334 Q0 -400 80 -334 Z" fill="#ff3fb4" {...st} /><path d="M-80 -334 L-150 -330" {...st} strokeWidth={L.lw + 6} stroke="#3ff3ff" /></g>}
      {L.extra === "bowler" && <g><path d="M-70 -334 Q-70 -400 0 -400 Q70 -400 70 -334 Z" fill="#1d1712" /><rect x={-96} y={-340} width={192} height={10} rx={5} fill="#1d1712" /></g>}
      {L.extra === "gloss" && <path d="M-80 -300 Q-60 -240 -20 -215" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" opacity={0.8} />}
      {L.extra === "seal" && <rect x={50} y={-110} width={34} height={44} fill="#B02E22" opacity={0.9} />}
    </g>
  );
};

/** quick label for the bubble font per era */
export const SANDY_FONT: Record<string, string> = {
  cold: F.fred, ink: F.brush, silent: F.fell, fifties: F.fred, seventies: F.groovy, eighties: F.orb, nineties: F.bungee, y2k: F.aero, today: F.grot, end: F.cin,
};
