/** ERA 6 – cinematic close: low-key studio, 2.39:1 bars, wet-floor reflection, rim light sweep, volumetric beams,
 * anamorphic flares; a lit hanging scroll shows the ink painting from 1769 (callback); the car brakes on its own. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { F, W, H, clamp, lerp, wf, sf, eraStart, rnd, Easing, ENDSCREEN, MISHAPS } from "./core";
import { Hypercar, MOD } from "./today";
import { SIL } from "./silent";
import { MC } from "./fifties";
import { NEO } from "./eighties";
import { P70 } from "./seventies";
import { N90 } from "./nineties";

const BAR = 138;

export const CineEra: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = eraStart("end");
  const A = {
    two: sf("end_01"), crashed: wf("end_01", "crashed"), today: wf("end_01", "today"), brake: wf("end_01", "brake"), wall: wf("end_01", "wall", 1),
    every: wf("end_01", "ten"), mishap: wf("end_01", "mishaps"), outro: ENDSCREEN, sandy: sf("end_sandy"), plane: wf("end_sandy", "plane"),
  };
  const outro = f >= A.outro;
  // camera: starts on the scroll (left), dollies right to the car on "today"
  const dolly = lerp(f, A.today - 10, A.today + 30, 0, 1, Easing.inOut(Easing.cubic));
  const camX = -dolly * 1040 + (f - t0) * 0.4;
  const push = 1 + (f - t0) * 0.0004;
  const lights = f >= A.today + 8;
  const carX = 2000 + lerp(f, A.brake - 6, A.brake + 28, -260, 0, Easing.out(Easing.cubic));
  const dip = f >= A.brake + 22 && f < A.brake + 40 ? Math.sin(((f - A.brake - 22) / 18) * Math.PI) * 6 : 0;
  const sweep = ((f - t0) % 120) / 120;
  const recap = f >= A.every - 4 && f < A.sandy - 4;
  const teaser = f >= A.sandy - 4 && !outro;
  return (
    <AbsoluteFill style={{ background: "#020203", overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><defs>
        <filter id="cBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28" /></filter>
        <filter id="cBlur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <linearGradient id="refl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.6" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <mask id="reflM"><rect x={-3000} y={0} width={9000} height={400} fill="url(#refl)" /></mask>
        <radialGradient id="spot" cx="50%" cy="0%" r="100%"><stop offset="0" stopColor="#fff6e0" stopOpacity={0.55} /><stop offset="1" stopColor="#fff6e0" stopOpacity={0} /></radialGradient>
      </defs></svg>
      {!recap && !teaser && !outro && (
        <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 55%" }}>
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <g transform={`translate(${camX} 0)`}>
              {/* back wall + floor */}
              <rect x={-1000} y={0} width={5000} height={720} fill="#0b0c10" />
              <rect x={-1000} y={720} width={5000} height={360} fill="#050506" />
              <line x1={-1000} y1={720} x2={4000} y2={720} stroke="#1c1e26" strokeWidth={3} />
              {/* hanging scroll lit by a spotlight (ink painting callback) */}
              <path d="M700 0 L520 760 L1300 760 L1120 0 Z" fill="url(#spot)" opacity={0.7} />
              <line x1={760} y1={60} x2={910} y2={0} stroke="#555" strokeWidth={2} /><line x1={1060} y1={60} x2={910} y2={0} stroke="#555" strokeWidth={2} />
              <rect x={700} y={60} width={420} height={14} fill="#3a2a1a" />
              <rect x={714} y={74} width={392} height={520} fill="#e9e1cd" />
              <g opacity={0.9}>
                <path d="M760 520 Q900 512 1060 522" stroke="#1a1714" strokeWidth={5} fill="none" />
                <circle cx={800} cy={490} r={30} fill="none" stroke="#1a1714" strokeWidth={6} /><circle cx={960} cy={496} r={24} fill="none" stroke="#1a1714" strokeWidth={6} />
                <path d="M780 460 L960 450" stroke="#1a1714" strokeWidth={10} />
                <path d="M930 450 C920 400 935 360 965 358 C995 356 1000 400 990 450 Z" fill="#1a1714" opacity={0.75} />
                {[...Array(6)].map((_, r) => [...Array(2)].map((__, c) => <rect key={r + "-" + c} x={1010 + c * 34 + (r % 2) * 17} y={500 - r * 26} width={30} height={22} fill="#1a1714" opacity={0.6} />))}
                {f >= A.crashed && [...Array(10)].map((_, i) => { const a = rnd(`cs${i}`) * Math.PI * 2, d = 20 + rnd(`cd${i}`) * 60 * Math.min(1, (f - A.crashed) / 6); return <circle key={i} cx={1005 + Math.cos(a) * d} cy={440 + Math.sin(a) * d} r={3 + rnd(`cr${i}`) * 6} fill="#1a1714" />; })}
                <rect x={1040} y={110} width={40} height={54} fill="#b02e22" />
                <text x={760} y={150} fontFamily={F.brush} fontSize={46} fill="#1a1714">1769</text>
              </g>
              <rect x={700} y={594} width={420} height={14} fill="#3a2a1a" />
              {/* volumetric beams over the car */}
              {[0, 1, 2].map((i) => <path key={i} d={`M${1950 + i * 220} -40 L${1700 + i * 260} 760 L${2050 + i * 260} 760 L${2030 + i * 220} -40 Z`} fill="#cfe2ff" opacity={0.05 + (lights ? 0.03 : 0)} filter="url(#cBlur)" />)}
              {[...Array(40)].map((_, i) => <circle key={i} cx={1700 + rnd(`dx${i}`) * 900} cy={((rnd(`dy${i}`) * 700 + f * (0.3 + rnd(`ds${i}`) * 0.6)) % 700)} r={1 + rnd(`dr${i}`) * 2} fill="#fff" opacity={0.25} />)}
              {/* the wall it must not hit */}
              <rect x={2620} y={300} width={160} height={420} fill="#14151b" stroke="#22242e" strokeWidth={3} opacity={f >= A.brake - 10 ? 1 : 0} />
              {/* car + reflection */}
              <g transform={`translate(${carX} ${720 + dip})`}>
                <Hypercar c="#15171d" glow={lights ? 1 : 0} />
                {/* rim light */}
                <path d="M-505 -95 Q-470 -120 -330 -130 Q-150 -210 40 -214 Q200 -214 330 -150 Q450 -132 515 -110" fill="none" stroke="#dfe9ff" strokeWidth={5} opacity={0.85} />
                <path d="M-505 -95 Q-470 -120 -330 -130 Q-150 -210 40 -214 Q200 -214 330 -150 Q450 -132 515 -110" fill="none" stroke="#fff" strokeWidth={9} pathLength={1} strokeDasharray="0.08 1" strokeDashoffset={-sweep} filter="url(#cBlur2)" />
                {lights && <><ellipse cx={520} cy={-100} rx={30} ry={14} fill="#fff" /><rect x={-700 + 520} y={-104} width={1400} height={8} fill="#7fb4ff" opacity={0.55 * lerp(f, A.today + 8, A.today + 14, 0, 1)} filter="url(#cBlur2)" /><ellipse cx={520} cy={-100} rx={120} ry={60} fill="#9cc6ff" opacity={0.3} filter="url(#cBlur)" /></>}
                {/* radar arcs */}
                {f >= A.brake - 6 && f < A.every && [0, 1, 2, 3].map((i) => { const k = ((f - A.brake + i * 8) % 32) / 32; return <path key={i} d={`M${560 + k * 200} ${-200 - k * 60} Q${640 + k * 260} -100 ${560 + k * 200} ${0 + k * 60}`} fill="none" stroke="#5ff4ff" strokeWidth={4} opacity={0.8 * (1 - k)} />; })}
                <g transform="scale(1 -1)" mask="url(#reflM)"><Hypercar c="#15171d" glow={lights ? 1 : 0} /><path d="M-505 -95 Q-470 -120 -330 -130 Q-150 -210 40 -214 Q200 -214 330 -150 Q450 -132 515 -110" fill="none" stroke="#dfe9ff" strokeWidth={5} opacity={0.5} /></g>
              </g>
            </g>
          </svg>
          {f >= A.brake + 4 && f < A.every - 4 && <div style={{ position: "absolute", left: 960, top: 190, transform: "translateX(-50%)", whiteSpace: "nowrap", fontFamily: F.cin, fontSize: 34, letterSpacing: 14, color: "#cfe9ff", opacity: lerp(f, A.brake + 4, A.brake + 16, 0, 1) }}>AUTOMATIC EMERGENCY BRAKING</div>}
          {f >= A.two && f < A.today - 10 && <div style={{ position: "absolute", left: 170, top: 330, whiteSpace: "nowrap", fontFamily: F.cin, fontSize: 40, letterSpacing: 16, color: "#e9e1cd", opacity: lerp(f, A.two, A.two + 20, 0, 1) }}>250 YEARS AGO</div>}
        </AbsoluteFill>
      )}
      {/* recap: every mishap, in its own era style */}
      {recap && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", flexWrap: "wrap", width: 1300, gap: 24, justifyContent: "center", marginTop: -60 }}>
            {MISHAPS().map((m, i) => {
              const k = lerp(f, A.every - 4 + i * 3, A.every + 4 + i * 3, 0, 1, Easing.out(Easing.back(1.6)));
              const sty: React.CSSProperties[] = [
                { background: "#f2ecde", color: "#b02e22", fontFamily: F.brush, border: "6px solid #b02e22" },
                { background: "#f2ecde", color: "#13110f", fontFamily: F.brush, border: "6px solid #13110f" },
                { background: SIL.light, color: SIL.ink, fontFamily: F.fell, border: `6px double ${SIL.ink}`, filter: "sepia(0.4)" },
                { background: SIL.paper, color: SIL.ink, fontFamily: F.lime, border: `6px solid ${SIL.ink}`, filter: "sepia(0.4)" },
                { background: MC.salmon, color: MC.cream, fontFamily: F.fred, fontWeight: 700, border: `6px solid ${MC.ink}`, borderRadius: 30 },
                { background: P70.orange, color: P70.cream, fontFamily: F.groovy, border: `6px solid ${P70.ink}`, borderRadius: 40 },
                { background: NEO.night, color: "#fff", fontFamily: F.orb, fontWeight: 900, border: `4px solid ${NEO.magenta}`, boxShadow: `0 0 30px ${NEO.magenta}` },
                { background: N90.bg2, color: N90.yellow, fontFamily: F.bungee, border: `5px solid ${N90.pink}`, boxShadow: `0 0 26px ${N90.cyan}` },
                { background: "linear-gradient(180deg,#7fb6ff,#1747b8)", color: "#fff", fontFamily: F.aero, fontWeight: 900, border: "4px solid #fff", borderRadius: 16 },
                { background: "linear-gradient(180deg,#ff8a6a,#b52a17)", color: "#fff", fontFamily: F.aero, fontWeight: 900, border: "4px solid #fff", borderRadius: 16 },
              ];
              return <div key={i} style={{ width: 230, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${k}) rotate(${((i % 5) - 2) * 2}deg)`, opacity: k > 0 ? 1 : 0, ...sty[i] }}>
                <div style={{ fontSize: 26, opacity: 0.8, letterSpacing: 2 }}>MISHAP</div>
                <div style={{ fontSize: 92, lineHeight: 1 }}>#{m.n}</div>
                <div style={{ fontSize: 24, letterSpacing: 1, marginTop: 10, textAlign: "center", whiteSpace: "nowrap" }}>{m.what}</div>
              </div>;
            })}
          </div>
        </AbsoluteFill>
      )}
      {/* teaser: next time, the plane */}
      {teaser && (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 50% at 40% 45%, #141824 0%, #020203 100%)" }}>
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <path d="M560 0 L300 900 L1000 900 L760 0 Z" fill="#fff6e0" opacity={0.06} />
            <g transform={`translate(${lerp(f, A.sandy, A.outro, -300, 2200)} ${420 + Math.sin(f / 8) * 20}) rotate(-6)`}>
              <path d="M-180 0 L160 -10 Q200 0 160 12 L-180 10 Z" fill="#dfe6f2" />
              <path d="M-40 -6 L40 -120 L80 -120 L40 -4 Z M-40 6 L40 120 L80 120 L40 6 Z" fill="#c4cfdf" />
              <path d="M-170 -4 L-200 -70 L-160 -70 L-130 -4 Z" fill="#c4cfdf" />
              {[0, 1, 2].map((i) => <line key={i} x1={-200 - i * 60} y1={-10 + i * 10} x2={-400 - i * 80} y2={-10 + i * 10} stroke="#9db4d6" strokeWidth={3} opacity={0.5} />)}
            </g>
          </svg>
          {f >= A.plane - 6 && <div style={{ position: "absolute", left: 160, top: 230, fontFamily: F.cin, fontSize: 40, letterSpacing: 16, color: "#9db4d6", opacity: lerp(f, A.plane - 6, A.plane + 10, 0, 1) }}>NEXT TIME</div>}
          {f >= A.plane && <div style={{ position: "absolute", left: 150, top: 280, fontFamily: F.cin, fontWeight: 700, fontSize: 150, letterSpacing: 24, color: "#f1ece0", opacity: lerp(f, A.plane, A.plane + 14, 0, 1) }}>THE PLANE</div>}
        </AbsoluteFill>
      )}
      {/* outro title */}
      {false && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse 60% 50% at 50% 50%, #12141c 0%, #020203 100%)" }}>
          <div style={{ fontFamily: F.cin, fontWeight: 700, fontSize: 170, letterSpacing: 40, color: "#f1ece0", opacity: lerp(f, A.outro, A.outro + 20, 0, 1), transform: `scale(${1.08 - lerp(f, A.outro, A.outro + 150, 0, 0.08)})` }}>THE CAR</div>
          <div style={{ fontFamily: F.cin, fontSize: 44, letterSpacing: 18, color: "#9db4d6", marginTop: 10, opacity: lerp(f, A.outro + 14, A.outro + 34, 0, 1) }}>FROM 4 TO 412 KM/H · 250 YEARS OF MISHAPS</div>
          <div style={{ position: "absolute", bottom: BAR + 50, fontFamily: F.slab, fontSize: 40, letterSpacing: 8, color: "#d9483b", opacity: lerp(f, A.outro + 40, A.outro + 60, 0, 1) }}>PAGESAND</div>
        </AbsoluteFill>
      )}
      {/* anamorphic bars */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: BAR * lerp(f, t0, t0 + 20, 0, 1), background: "#000" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: W, height: BAR * lerp(f, t0, t0 + 20, 0, 1), background: "#000" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
