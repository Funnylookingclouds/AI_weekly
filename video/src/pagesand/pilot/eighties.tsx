/** ERA 4 – 1980s cel animation played off a VHS tape: airbrushed neon sunset, perspective grid, flat two-tone cels,
 * backlit glow, speed lines, chrome type, OSD, tracking noise, chroma offset, glitch on the crash. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { F, W, H, clamp, lerp, wf, sf, eraStart, rnd, roll, fmt, Easing } from "./core";

export const NEO = { night: "#14072e", purple: "#3b0f6b", magenta: "#e0218a", orange: "#ff8a3d", yellow: "#ffd23f", cyan: "#29f0ff", steel: "#b9c2cf", steelD: "#6f7a8c", steelL: "#eef3f8", ink: "#0b0614" };

const Sun: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <defs>
      <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NEO.yellow} /><stop offset="0.55" stopColor={NEO.orange} /><stop offset="1" stopColor={NEO.magenta} /></linearGradient>
      <mask id="sunM"><rect x={0} y={0} width={W} height={H} fill="white" />{[...Array(9)].map((_, i) => <rect key={i} x={0} y={y + 10 + i * 26} width={W} height={4 + i * 2.2} fill="black" />)}</mask>
    </defs>
    <circle cx={960} cy={y} r={300} fill="url(#sunG)" mask="url(#sunM)" />
    <circle cx={960} cy={y} r={340} fill={NEO.magenta} opacity={0.18} filter="url(#neoGlow)" />
  </g>
);
const Grid: React.FC<{ f: number; speed: number }> = ({ f, speed }) => {
  const hz = 640, off = (f * speed) % 1;
  return (
    <g>
      <rect x={0} y={hz} width={W} height={H - hz} fill={NEO.night} />
      {[...Array(14)].map((_, i) => { const k = (i + off) / 14, y = hz + Math.pow(k, 2.2) * (H - hz); return <line key={i} x1={0} y1={y} x2={W} y2={y} stroke={NEO.magenta} strokeWidth={1 + k * 4} opacity={0.4 + k * 0.6} />; })}
      {[...Array(25)].map((_, i) => { const x = (i - 12) * 160; return <line key={"v" + i} x1={960 + x * 0.05} y1={hz} x2={960 + x * 3.2} y2={H} stroke={NEO.magenta} strokeWidth={2.5} opacity={0.85} />; })}
      <rect x={0} y={hz - 3} width={W} height={6} fill={NEO.cyan} opacity={0.9} filter="url(#neoGlow)" />
    </g>
  );
};
const City: React.FC<{ f: number; x: number }> = ({ f, x }) => (
  <g transform={`translate(${x} 0)`}>
    {[...Array(26)].map((_, i) => {
      const bw = 70 + rnd(`cw${i}`) * 90, bh = 120 + rnd(`ch${i}`) * 300, bx = i * 120 - 300;
      return <g key={i}>
        <rect x={bx} y={640 - bh} width={bw} height={bh} fill="#1d0a3e" />
        {[...Array(Math.floor(bh / 34))].map((_, r) => [...Array(Math.floor(bw / 26))].map((__, c) => rnd(`wn${i}${r}${c}`) > 0.62 ? <rect key={r + "-" + c} x={bx + 8 + c * 26} y={640 - bh + 12 + r * 34} width={12} height={16} fill={rnd(`wc${i}${r}`) > 0.5 ? NEO.cyan : NEO.yellow} opacity={0.75 + 0.25 * Math.sin(f / 7 + r + c)} /> : null))}
      </g>;
    })}
  </g>
);
/** wedge sports car, side view, flat two-tone cel + backlit rim. door 0..1 = gull-wing open. origin = ground mid */
const Wedge: React.FC<{ door: number; glint: number; f: number }> = ({ door, glint, f }) => (
  <g>
    <ellipse cx={0} cy={6} rx={560} ry={34} fill="#000" opacity={0.55} />
    {/* body: lower dark cel + upper light cel */}
    <path d="M-560 -40 L-560 -150 L-200 -190 L60 -290 L330 -290 L540 -170 L560 -40 Z" fill={NEO.steel} stroke={NEO.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-560 -40 L-560 -110 L560 -100 L560 -40 Z" fill={NEO.steelD} />
    <path d="M-540 -150 L-200 -186 L-160 -170 L-540 -134 Z" fill={NEO.steelL} />
    {/* brushed-steel streaks */}
    {[...Array(7)].map((_, i) => <line key={i} x1={-520} y1={-120 + i * 10} x2={520} y2={-112 + i * 10} stroke={NEO.steelL} strokeWidth={1.5} opacity={0.35} />)}
    {/* glass + louvres */}
    <path d="M40 -280 L320 -282 L470 -180 L-150 -180 Z" fill="#0d0a22" stroke={NEO.ink} strokeWidth={5} />
    {[...Array(6)].map((_, i) => <line key={i} x1={-120 + i * 36} y1={-186} x2={-60 + i * 36} y2={-266} stroke={NEO.steelD} strokeWidth={8} />)}
    <path d="M60 -270 L300 -272 L250 -230 L80 -232 Z" fill={NEO.cyan} opacity={0.35} />
    {/* gull-wing door hinged on the roof */}
    <g transform={`rotate(${-door * 70} 180 -288)`}>
      <path d="M40 -284 L320 -286 L470 -176 L460 -110 L90 -110 Z" fill={NEO.steel} stroke={NEO.ink} strokeWidth={5} strokeLinejoin="round" opacity={door > 0.02 ? 1 : 0} />
      <path d="M60 -274 L300 -276 L430 -180 L80 -180 Z" fill="#0d0a22" opacity={door > 0.02 ? 1 : 0} />
    </g>
    {/* wheels */}
    {[-350, 360].map((x) => <g key={x}><circle cx={x} cy={-52} r={84} fill={NEO.ink} /><circle cx={x} cy={-52} r={50} fill={NEO.steelD} />{[...Array(5)].map((_, i) => { const a = f * 0.5 + (i / 5) * Math.PI * 2; return <line key={i} x1={x} y1={-52} x2={x + Math.cos(a) * 46} y2={-52 + Math.sin(a) * 46} stroke={NEO.steelL} strokeWidth={8} />; })}</g>)}
    {/* rim light from the sunset (backlit cel) */}
    <path d="M-560 -150 L-200 -190 L60 -290 L330 -290 L540 -170" fill="none" stroke={NEO.orange} strokeWidth={6} opacity={0.95} />
    <path d="M540 -170 L560 -40" fill="none" stroke={NEO.magenta} strokeWidth={6} />
    <rect x={530} y={-150} width={34} height={22} fill="#ff2d55" filter="url(#neoGlow)" />
    {/* specular glint sweeping across */}
    {glint > 0 && glint < 1 && <g opacity={Math.sin(glint * Math.PI)}><path d={`M${-600 + glint * 1200} -300 l60 0 l-120 260 l-60 0 Z`} fill="#fff" opacity={0.6} /><g transform={`translate(${-560 + glint * 1100} -200)`}><path d="M0 -60 L8 -8 L60 0 L8 8 L0 60 L-8 8 L-60 0 L-8 -8 Z" fill="#fff" filter="url(#neoGlow)" /></g></g>}
  </g>
);

const Neon: React.FC<{ text: string; x: number; y: number; size: number; c: string; font?: string; flick?: number }> = ({ text, x, y, size, c, font = F.mono, flick = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", fontFamily: font, fontSize: size, color: "#fff", whiteSpace: "nowrap", opacity: flick,
    textShadow: `0 0 6px ${c}, 0 0 18px ${c}, 0 0 42px ${c}, 0 0 80px ${c}` }}>{text}</div>
);
const Chrome: React.FC<{ text: string; x: number; y: number; size: number; k: number }> = ({ text, x, y, size, k }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k}) skewX(-8deg)`, fontFamily: F.orb, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", letterSpacing: 4,
    background: "linear-gradient(180deg, #ffffff 0%, #bfe9ff 38%, #2b3a6b 50%, #ff9ad5 62%, #ffffff 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
    WebkitTextStroke: "3px #1a0b3d", filter: "drop-shadow(0 0 18px rgba(224,33,138,0.85)) drop-shadow(6px 8px 0 #1a0b3d)" }}>{text}</div>
);

/** VHS playback layer: scanlines, tracking band, OSD, colour bleed */
export const VHS: React.FC<{ f: number; glitch?: number; label?: string }> = ({ f, glitch = 0, label = "PLAY ▶" }) => {
  const band = ((f * 7) % (H + 300)) - 150;
  return (
    <>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 4px)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 0, top: band, width: W, height: 40 + glitch * 60, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.12), rgba(255,255,255,0.05), transparent)", filter: "blur(2px)" }} />
      {[...Array(30)].map((_, i) => rnd(`vn${f}${i}`) > 0.6 ? <div key={i} style={{ position: "absolute", left: rnd(`vx${f}${i}`) * W, top: band + rnd(`vy${f}${i}`) * 40, width: 20 + rnd(`vw${f}${i}`) * 120, height: 2, background: "rgba(255,255,255,0.7)" }} /> : null)}
      <div style={{ position: "absolute", left: 90, top: 70, fontFamily: F.vt, fontSize: 64, color: "#fff", textShadow: "3px 3px 0 rgba(0,0,0,0.6)", letterSpacing: 4 }}>{label}</div>
      <div style={{ position: "absolute", right: 300, top: 70, fontFamily: F.vt, fontSize: 64, color: "#fff", textShadow: "3px 3px 0 rgba(0,0,0,0.6)" }}>SP</div>
      <div style={{ position: "absolute", left: 90, top: 140, fontFamily: F.vt, fontSize: 48, color: "#fff", opacity: 0.85 }}>{`0:0${Math.floor(f / 1800)}:${String(Math.floor(f / 30) % 60).padStart(2, "0")}`}</div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(5,0,15,0.6) 100%)" }} />
    </>
  );
};

export const EightiesEra: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = eraStart("eighties");
  const A = {
    y1981: sf("eighties_01"), future: wf("eighties_01", "future"), gull: wf("eighties_01", "gull"), stainless: wf("eighties_01", "stainless"), del: wf("eighties_01", "delorean"),
    about: wf("eighties_01", "about"), hp: wf("eighties_01", "horsepower"), then: wf("eighties_01", "then"), bankrupt: wf("eighties_01", "bankrupt"), nine: wf("eighties_01", "nine"), mishap: wf("eighties_01", "mishap"),
  };
  const crash = f >= A.bankrupt - 4;
  const glitch = crash ? 0.4 + 0.6 * (rnd(`g${Math.floor(f / 2)}`) > 0.5 ? 1 : 0.3) : rnd(`gg${Math.floor(f / 3)}`) > 0.93 ? 0.4 : 0;
  // car path: from the vanishing point toward camera, then hero side view
  const approach = lerp(f, A.future - 6, A.gull - 4, 0, 1, Easing.out(Easing.cubic));
  const hero = f >= A.gull - 4;
  const door = lerp(f, A.gull, A.gull + 16, 0, 1, Easing.out(Easing.back(1.5))) - lerp(f, A.del - 8, A.del + 4, 0, 1, Easing.in(Easing.cubic));
  const glint = lerp(f, A.stainless, A.stainless + 26, 0, 1);
  const speedLines = f >= A.del - 2 && f < A.about + 4;
  const tear = (i: number) => (crash ? (rnd(`t${Math.floor(f / 2)}${i}`) - 0.5) * 160 * glitch : 0);
  const colour = crash ? `saturate(${1 - Math.min(1, (f - A.bankrupt) / 30) * 0.7}) hue-rotate(${glitch * 30}deg)` : "none";
  return (
    <AbsoluteFill style={{ background: NEO.night, overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><defs><filter id="neoGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter></defs></svg>
      <AbsoluteFill style={{ filter: `drop-shadow(${4 + glitch * 12}px 0 0 rgba(255,0,90,0.55)) drop-shadow(${-4 - glitch * 12}px 0 0 rgba(0,230,255,0.55)) ${colour}` }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ position: "absolute", left: 0, top: (i * H) / 6, width: W, height: H / 6 + 1, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: tear(i), top: -(i * H) / 6, width: W, height: H }}>
              <svg width={W} height={H}>
                <defs><linearGradient id={`sky${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NEO.night} /><stop offset="0.38" stopColor={NEO.purple} /><stop offset="0.52" stopColor={NEO.magenta} /><stop offset="0.6" stopColor={NEO.orange} /></linearGradient></defs>
                <rect width={W} height={640} fill={`url(#sky${i})`} />
                {[...Array(40)].map((_, k) => <circle key={k} cx={rnd(`st${k}`) * W} cy={rnd(`sy${k}`) * 280} r={1.5 + rnd(`sr${k}`) * 2} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 9 + k))} />)}
                <Sun y={hero ? 560 : 520} />
                <City f={f} x={-((f - t0) * (hero ? 3 : 1)) % 120} />
                <Grid f={f} speed={hero ? 0.18 : 0.08} />
                {speedLines && [...Array(40)].map((_, k) => { const a = (k / 40) * Math.PI * 2 + rnd(`sl${k}`) * 0.1; const r0 = 360 + rnd(`sl0${k}${Math.floor(f / 2)}`) * 200; return <line key={k} x1={960 + Math.cos(a) * r0} y1={540 + Math.sin(a) * r0} x2={960 + Math.cos(a) * 1400} y2={540 + Math.sin(a) * 1400} stroke="#fff" strokeWidth={3 + rnd(`slw${k}`) * 8} opacity={0.75} />; })}
                {/* the car */}
                {f >= A.future - 6 && !hero && (() => {
                  const s = 0.08 + approach * 0.85, y = 640 + approach * 330;
                  return <g transform={`translate(960 ${y}) scale(${s})`}>
                    {/* front view: low wedge with pop-up lights */}
                    <ellipse cx={0} cy={10} rx={520} ry={40} fill="#000" opacity={0.5} />
                    <path d="M-500 -40 L-480 -160 L-260 -200 L260 -200 L480 -160 L500 -40 Z" fill={NEO.steel} stroke={NEO.ink} strokeWidth={8} />
                    <path d="M-250 -200 L-170 -330 L170 -330 L250 -200 Z" fill="#0d0a22" stroke={NEO.ink} strokeWidth={8} />
                    <rect x={-440} y={-150} width={170} height={40} fill="#fff" filter="url(#neoGlow)" /><rect x={270} y={-150} width={170} height={40} fill="#fff" filter="url(#neoGlow)" />
                    <rect x={-440} y={-150} width={170} height={40} fill="#fff" /><rect x={270} y={-150} width={170} height={40} fill="#fff" />
                    <path d="M-900 -130 L-440 -130 M440 -130 L900 -130" stroke="#fff" strokeWidth={30} opacity={0.25} filter="url(#neoGlow)" />
                  </g>;
                })()}
                {hero && <g transform={`translate(${lerp(f, A.gull - 4, A.gull + 6, 1300, 980, Easing.out(Easing.cubic))} 930) scale(1.05)`}><Wedge door={door} glint={glint} f={f} /></g>}
              </svg>
            </div>
          </div>
        ))}
        {/* type */}
        {f >= A.y1981 - 2 && f < A.gull && <Neon text="1981" x={960} y={330} size={260} c={NEO.magenta} flick={rnd(`nf${f}`) > 0.06 ? 1 : 0.4} />}
        {f >= A.stainless && f < A.del && <Neon text="STAINLESS STEEL" x={960} y={250} size={70} c={NEO.cyan} font={F.orb} />}
        {f >= A.gull && f < A.stainless && <Neon text="GULL-WING DOORS" x={960} y={250} size={70} c={NEO.cyan} font={F.orb} />}
        {f >= A.del && f < A.then && <Chrome text="DeLOREAN" x={960} y={240} size={190} k={interpolate(f - A.del, [0, 6, 10], [0.2, 1.1, 1], clamp)} />}
        {f >= A.about && f < A.then && (
          <div style={{ position: "absolute", left: 140, top: 390, width: 640 }}>
            <div style={{ fontFamily: F.orb, fontWeight: 700, fontSize: 40, color: NEO.cyan, textShadow: `0 0 12px ${NEO.cyan}`, letterSpacing: 6 }}>POWER</div>
            <div style={{ height: 40, border: `4px solid ${NEO.cyan}`, borderRadius: 6, marginTop: 8, boxShadow: `0 0 18px ${NEO.cyan}` }}>
              <div style={{ height: "100%", width: `${lerp(f, A.about, A.hp + 4, 0, 13, Easing.out(Easing.cubic))}%`, background: `linear-gradient(90deg, ${NEO.magenta}, ${NEO.yellow})` }} />
            </div>
            <div style={{ fontFamily: F.orb, fontWeight: 900, fontSize: 64, color: "#fff", textShadow: `0 0 16px ${NEO.magenta}` }}>≈ {roll(f, A.about, A.hp + 4, 0, 130)} HP</div>
          </div>
        )}
        {crash && (
          <>
            <Neon text="BANKRUPT" x={960} y={300} size={200} c="#ff2d2d" font={F.orb} flick={Math.floor(f / 4) % 2 ? 1 : 0.55} />
            {f >= A.nine - 2 && <Neon text={`≈ ${fmt(roll(f, A.nine - 2, A.nine + 14, 0, 9000))} CARS · 1982`} x={960} y={470} size={64} c={NEO.yellow} font={F.orb} />}
          </>
        )}
      </AbsoluteFill>
      <VHS f={f} glitch={glitch} label={crash ? "■ STOP" : "PLAY ▶"} />
    </AbsoluteFill>
  );
};
