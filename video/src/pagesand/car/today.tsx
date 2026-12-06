/** ERA 5 – today: Swiss-grid motion graphics. One typeface, black/white + one signal colour, hard snaps on the beat,
 * masks and split screens, counters, a sleek hypercar silhouette. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { F, W, H, clamp, lerp, wf, sf, eraStart, rnd, roll, fmt, Easing } from "./core";

export const MOD = { bg: "#0a0a0a", fg: "#f5f5f0", sig: "#c8ff2e", grey: "#2a2a2a", mid: "#8a8a85" };
const snapE = Easing.bezier(0.7, 0, 0.15, 1);
const sl = (f: number, a: number, d = 9) => lerp(f, a, a + d, 0, 1, snapE);

/** sleek hypercar silhouette (side). origin = ground mid */
export const Hypercar: React.FC<{ c?: string; glow?: number; detail?: boolean }> = ({ c = MOD.fg, glow = 0, detail = true }) => (
  <g>
    <path d="M-520 -40 L-505 -95 Q-470 -120 -330 -130 Q-150 -210 40 -214 Q200 -214 330 -150 Q450 -132 515 -110 L530 -70 L520 -40 Z" fill={c} />
    {detail && <>
      <path d="M-260 -140 Q-120 -198 40 -200 Q170 -200 260 -152 Z" fill={MOD.bg} opacity={0.85} />
      <path d="M-500 -70 L520 -66" stroke={MOD.bg} strokeWidth={4} opacity={0.5} />
      {[-330, 330].map((x) => <g key={x}><circle cx={x} cy={-44} r={64} fill={MOD.bg} /><circle cx={x} cy={-44} r={48} fill="none" stroke={c} strokeWidth={6} /><circle cx={x} cy={-44} r={12} fill={c} /></g>)}
      <rect x={470} y={-118} width={56} height={10} rx={5} fill={MOD.sig} opacity={0.6 + glow * 0.4} />
    </>}
  </g>
);

const Big: React.FC<{ text: string; x: number; y: number; size: number; c?: string; k?: number; align?: "left" | "right" | "center"; weight?: number }> = ({ text, x, y, size, c = MOD.fg, k = 1, align = "left", weight = 700 }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F.grot, fontWeight: weight, fontSize: size, color: c, letterSpacing: -size * 0.04, lineHeight: 0.9, whiteSpace: "nowrap",
    transform: `translateX(${align === "right" ? "-100%" : align === "center" ? "-50%" : "0"}) translateY(${(1 - k) * 60}px)`, clipPath: `inset(${(1 - k) * 100}% 0 0 0)` }}>{text}</div>
);
const Label: React.FC<{ text: string; x: number; y: number; c?: string; align?: "left" | "right" }> = ({ text, x, y, c = MOD.mid, align = "left" }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: align === "right" ? "translateX(-100%)" : undefined, fontFamily: F.grot, fontWeight: 500, fontSize: 30, letterSpacing: 6, color: c, textTransform: "uppercase", whiteSpace: "nowrap" }}>{text}</div>
);

export const TodayEra: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = eraStart("today");
  const A = {
    now: sf("today_01"), bertha: wf("today_01", "bertha"), less: wf("today_01", "less"), modern: wf("today_01", "modern"), nineteen: wf("today_01", "nineteen"),
    top: wf("today_01", "top"), sixteen: wf("today_01", "sixteen"), versus: wf("today_01", "versus", 1), four: wf("today_01", "four"), cars: wf("today_01", "cars"), billion: wf("today_01", "billion"),
    robo: sf("today_robo"), robotaxis: wf("today_robo", "robotaxis"), hundreds: wf("today_robo", "hundreds"), week: wf("today_robo", "week"), nobody: wf("today_robo", "nobody"),
  };
  const sc = f < A.bertha ? 0 : f < A.top ? 1 : f < A.cars ? 2 : f < A.robo ? 3 : 4;
  const split = sc === 1 || sc === 2 ? sl(f, sc === 1 ? A.bertha - 4 : A.top - 4, 10) : 0;
  return (
    <AbsoluteFill style={{ background: MOD.bg, overflow: "hidden" }}>
      {/* 12-column grid ticks */}
      <svg width={W} height={H} style={{ position: "absolute", opacity: 0.18 }}>{[...Array(13)].map((_, i) => <line key={i} x1={120 + i * 140} y1={0} x2={120 + i * 140} y2={H} stroke={MOD.fg} strokeWidth={1} />)}<line x1={0} y1={540} x2={W} y2={540} stroke={MOD.fg} strokeWidth={1} /></svg>

      {/* S0 THEN / NOW slam */}
      {sc === 0 && (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, background: MOD.fg, transform: `translateY(${(1 - sl(f, t0 + 20, 10)) * -H}px)` }} />
          <div style={{ position: "absolute", left: W / 2, top: 0, width: W / 2, height: H, background: MOD.sig, transform: `translateY(${(1 - sl(f, t0 + 24, 10)) * H}px)` }} />
          <Big text="THEN" x={W / 4} y={400} size={300} c={MOD.bg} k={sl(f, A.now + 6, 8)} align="center" />
          <Big text="NOW" x={(W * 3) / 4} y={400} size={300} c={MOD.bg} k={sl(f, A.now + 14, 8)} align="center" />
          <Big text="VS" x={W / 2} y={470} size={110} c={MOD.bg} k={sl(f, A.now + 10, 8)} align="center" />
        </>
      )}
      {/* S1 horsepower / S2 top speed – split screen */}
      {(sc === 1 || sc === 2) && (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: (W / 2) * split, height: H, background: "#1a1712" }} />
          <div style={{ position: "absolute", left: W - (W / 2) * split, top: 0, width: (W / 2) * split, height: H, background: MOD.bg, borderLeft: `4px solid ${MOD.sig}` }} />
          <Label text={sc === 1 ? "1888 · Benz Patent-Motorwagen" : "1888 · top speed"} x={120} y={110} c="#c9b98f" />
          <Label text={sc === 1 ? "today · electric hypercar" : "today · top speed"} x={W - 120} y={110} align="right" c={MOD.sig} />
          {sc === 1 && (
            <>
              <svg width={W} height={H} style={{ position: "absolute" }}>
                {/* left: tiny line drawing of the Motorwagen */}
                <g transform="translate(480 700) scale(0.75)" fill="none" stroke="#c9b98f" strokeWidth={6} opacity={sl(f, A.bertha, 10)}>
                  <circle cx={-150} cy={-110} r={110} /><circle cx={230} cy={-55} r={55} /><path d="M-260 -140 Q-40 -150 230 -120 M-245 -150 L-245 -235 L-70 -238 L-60 -150 M-40 -150 L60 -260 L95 -250" />
                </g>
                {/* right: hypercar with light streak */}
                {f >= A.modern - 2 && <g transform={`translate(${1440 + (1 - sl(f, A.modern - 2, 12)) * 700} 720) scale(0.78)`}><Hypercar glow={1} /><rect x={-560} y={-230} width={lerp(f, A.modern + 6, A.modern + 20, 0, 1100)} height={3} fill={MOD.sig} /></g>}
              </svg>
              <Big text={f >= A.less ? "0.75" : ""} x={120} y={190} size={240} c="#efe2c4" k={sl(f, A.less, 8)} />
              <Label text="horsepower" x={130} y={420} c="#c9b98f" />
              {f >= A.modern && <Big text={fmt(roll(f, A.nineteen - 6, A.nineteen + 10, 1, 1900))} x={W - 120} y={190} size={240} c={MOD.sig} k={sl(f, A.modern, 8)} align="right" />}
              {f >= A.modern && <Label text="horsepower" x={W - 120} y={420} align="right" c={MOD.sig} />}
              {/* bar race */}
              <div style={{ position: "absolute", left: 120, top: 800, width: 3, height: 60, background: "#efe2c4" }} />
              <div style={{ position: "absolute", left: 120, top: 840, height: 24, width: lerp(f, A.nineteen - 6, A.nineteen + 12, 0, 1680, snapE), background: MOD.sig, opacity: f >= A.modern ? 1 : 0 }} />
              <Label text="≈ 2,500 ×" x={W - 120} y={880} align="right" c={MOD.mid} />
            </>
          )}
          {sc === 2 && (
            <>
              {/* left lane: crawl; right lane: streak */}
              <svg width={W} height={H} style={{ position: "absolute" }}>
                <line x1={120} y1={720} x2={900} y2={720} stroke="#3a3328" strokeWidth={4} strokeDasharray="20 16" />
                <circle cx={120 + lerp(f, A.sixteen, A.cars, 0, 120)} cy={720} r={22} fill="#efe2c4" />
                <line x1={1020} y1={720} x2={1800} y2={720} stroke={MOD.grey} strokeWidth={4} strokeDasharray="20 16" />
                {f >= A.versus && [...Array(8)].map((_, i) => { const k = ((f - A.versus) * 0.09 + i / 8) % 1; return <line key={i} x1={1020 + k * 900} y1={680 + (i % 4) * 26} x2={1020 + k * 900 - 260} y2={680 + (i % 4) * 26} stroke={MOD.sig} strokeWidth={i % 2 ? 3 : 7} opacity={0.9} />; })}
                {f >= A.versus && <g transform={`translate(${lerp(f, A.versus, A.versus + 14, 1100, 1560, snapE)} 760) scale(0.34)`}><Hypercar c={MOD.sig} detail={false} /></g>}
              </svg>
              <Big text={String(roll(f, A.sixteen - 4, A.sixteen + 8, 0, 16))} x={120} y={210} size={280} c="#efe2c4" k={sl(f, A.sixteen - 4, 8)} />
              <Label text="km/h" x={130} y={480} c="#c9b98f" />
              {f >= A.versus && <Big text={String(roll(f, A.four - 4, A.four + 26, 16, 412))} x={W - 120} y={210} size={280} c={MOD.sig} k={sl(f, A.versus, 8)} align="right" />}
              {f >= A.versus && <Label text="km/h" x={W - 120} y={480} align="right" c={MOD.sig} />}
            </>
          )}
        </>
      )}
      {/* S3 1.5 billion */}
      {sc === 3 && (() => {
        const fill = lerp(f, A.cars, A.billion + 12, 0, 1, Easing.inOut(Easing.cubic));
        const N = 48 * 27;
        return (
          <>
            <svg width={W} height={H} style={{ position: "absolute" }}>
              {[...Array(N)].map((_, i) => { const c = i % 48, r = Math.floor(i / 48); const k = (c / 48 + r / 27) / 2; return k <= fill ? <rect key={i} x={24 + c * 39.5} y={20 + r * 39.5} width={28} height={14} rx={4} fill={i % 97 === 0 ? MOD.sig : "#3b3b38"} /> : null; })}
            </svg>
            <div style={{ position: "absolute", left: 120, top: 330, padding: "30px 50px 40px", background: MOD.bg, border: `4px solid ${MOD.sig}` }}>
              <div style={{ fontFamily: F.grot, fontWeight: 700, fontSize: 250, color: MOD.fg, letterSpacing: -10, lineHeight: 0.9 }}>{(roll(f, A.cars, A.billion + 8, 0, 15) / 10).toFixed(1)}<span style={{ color: MOD.sig }}> BN</span></div>
              <div style={{ fontFamily: F.grot, fontWeight: 500, fontSize: 34, letterSpacing: 8, color: MOD.mid, marginTop: 16 }}>CARS ON EARTH TODAY · APPROX.</div>
            </div>
          </>
        );
      })()}
      {sc === 4 && (
        <>
          <svg width={W} height={H} style={{ position: "absolute" }}>
            {/* city grid map with moving robotaxi dots */}
            {[...Array(9)].map((_, i) => <line key={i} x1={0} y1={140 + i * 100} x2={W} y2={140 + i * 100} stroke={MOD.grey} strokeWidth={2} />)}
            {[...Array(15)].map((_, i) => <line key={"v" + i} x1={60 + i * 130} y1={0} x2={60 + i * 130} y2={H} stroke={MOD.grey} strokeWidth={2} />)}
            {[...Array(28)].map((_, i) => { const row = i % 9, horiz = i % 2 === 0; const k = ((f - A.robo) * (0.003 + rnd(`rs${i}`) * 0.004) + rnd(`ro${i}`)) % 1; const x = horiz ? k * W : 60 + (i % 15) * 130, y = horiz ? 140 + row * 100 : k * H; return f >= A.robo + (i % 10) ? <circle key={i} cx={x} cy={y} r={9} fill={MOD.sig} /> : null; })}
            {/* robotaxi silhouette with sensor dome */}
            <g transform={`translate(${lerp(f, A.robotaxis - 6, A.robotaxis + 10, 2300, 1380, snapE)} 760) scale(0.62)`}>
              <rect x={-60} y={-300} width={120} height={60} rx={24} fill={MOD.fg} />
              <Hypercar c={MOD.fg} detail />
              {[0, 1, 2].map((i) => { const k = ((f + i * 10) % 30) / 30; return <circle key={i} cx={0} cy={-270} r={60 + k * 260} fill="none" stroke={MOD.sig} strokeWidth={4} opacity={1 - k} />; })}
            </g>
          </svg>
          <div style={{ position: "absolute", left: 120, top: 250, padding: "30px 50px 40px", background: MOD.bg, border: `4px solid ${MOD.sig}` }}>
            <div style={{ fontFamily: F.grot, fontWeight: 700, fontSize: 200, color: MOD.fg, letterSpacing: -8, lineHeight: 0.9 }}>{fmt(roll(f, A.hundreds - 4, A.week + 6, 0, 500000))}<span style={{ color: MOD.sig, fontSize: 90 }}>+</span></div>
            <div style={{ fontFamily: F.grot, fontWeight: 500, fontSize: 30, letterSpacing: 6, color: MOD.mid, marginTop: 16 }}>PAID ROBOTAXI RIDES / WEEK · US · 2026</div>
          </div>
          {f >= A.nobody && <div style={{ position: "absolute", left: 120, top: 640, fontFamily: F.grot, fontWeight: 700, fontSize: 96, color: MOD.sig, letterSpacing: -3, clipPath: `inset(0 ${(1 - sl(f, A.nobody, 10)) * 100}% 0 0)` }}>0 DRIVERS</div>}
        </>
      )}
      {/* constant hairline HUD */}
      <div style={{ position: "absolute", left: 120, bottom: 54, right: 120, height: 2, background: MOD.grey }} />
      <div style={{ position: "absolute", left: 120, bottom: 54, width: (W - 240) * lerp(f, t0, A.nobody + 20, 0, 1), height: 2, background: MOD.sig }} />
      <div style={{ position: "absolute", right: 120, top: 46, fontFamily: F.grot, fontWeight: 700, fontSize: 28, letterSpacing: 6, color: MOD.fg }}>2026</div>
    </AbsoluteFill>
  );
};
