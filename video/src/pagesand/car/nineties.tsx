/** ERA 5b – the 1990s: eurodance & glitter. Laser beams, disco ball, twinkling glitter, strobe on the 140 bpm beat,
 * neon checker floor, chrome-rainbow type. Story: the Swedish moose test of October 1997 (mishap #7) → stability control. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, W, H, lerp, wf, sf, rnd, pop, Easing, Grain } from "./core";

export const N90 = { bg1: "#12002e", bg2: "#3d006e", pink: "#ff3fb4", cyan: "#3ff3ff", lime: "#b6ff3f", yellow: "#ffe94a", purple: "#8a3fff", ink: "#1a0033", white: "#fffaff" };
const BEAT = (60 / 140) * 30;
const chromeFill = "linear-gradient(180deg, #ffffff 0%, #bdf6ff 28%, #ff7fd0 52%, #ffe94a 72%, #ffffff 100%)";

export const Chrome90: React.FC<{ text: string; x: number; y: number; size: number; k?: number; rot?: number; center?: boolean }> = ({ text, x, y, size, k = 1, rot = 0, center }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(${center ? "-50%" : "0"},0) rotate(${rot}deg) scale(${k})`, opacity: k > 0.01 ? 1 : 0, whiteSpace: "nowrap",
    fontFamily: F.bungee, fontSize: size, lineHeight: 1, background: chromeFill, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
    WebkitTextStroke: `${Math.max(2, size * 0.025)}px ${N90.ink}`, filter: `drop-shadow(${size * 0.04}px ${size * 0.05}px 0 ${N90.pink}) drop-shadow(0 0 ${size * 0.15}px ${N90.purple})` }}>{text}</div>
);

const Sparkle: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = N90.white }) => (
  <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1 Z" transform={`translate(${x} ${y}) scale(${s})`} fill={c} />
);
const Glitter: React.FC<{ f: number; n?: number; seed?: string }> = ({ f, n = 60, seed = "gl" }) => (
  <svg width={W} height={H} style={{ position: "absolute", pointerEvents: "none" }}>
    {[...Array(n)].map((_, i) => {
      const tw = Math.max(0, Math.sin(f / (3 + rnd(`${seed}t${i}`) * 4) + i * 1.7));
      return <Sparkle key={i} x={rnd(`${seed}x${i}`) * W} y={rnd(`${seed}y${i}`) * H} s={tw * (8 + rnd(`${seed}s${i}`) * 22)} c={[N90.white, N90.cyan, N90.pink, N90.yellow][i % 4]} />;
    })}
  </svg>
);

const Club: React.FC<{ f: number; floor?: boolean }> = ({ f, floor = true }) => {
  const beat = (f % BEAT) / BEAT;
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 70% at 50% 30%, ${N90.bg2} 0%, ${N90.bg1} 75%)` }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs><filter id="n90glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter></defs>
        {/* lasers */}
        {[...Array(10)].map((_, i) => {
          const fromX = i < 5 ? 0 : W, a = (i < 5 ? 1 : -1) * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(f / 14 + i * 1.3)));
          const x2 = fromX + Math.sin(a) * 2600 * (i < 5 ? 1 : 1), y2 = Math.cos(a) * 2600;
          const c = [N90.pink, N90.cyan, N90.lime, N90.purple, N90.yellow][i % 5];
          return <g key={i}><line x1={fromX} y1={-10} x2={x2} y2={y2} stroke={c} strokeWidth={10} opacity={0.35} filter="url(#n90glow)" /><line x1={fromX} y1={-10} x2={x2} y2={y2} stroke={c} strokeWidth={2.5} opacity={0.9} /></g>;
        })}
        {/* neon checker floor */}
        {floor && <g>
          <rect x={0} y={800} width={W} height={280} fill={N90.ink} />
          {[...Array(8)].map((_, r) => [...Array(24)].map((__, c) => {
            const y0 = 800 + Math.pow(r / 8, 1.6) * 280, y1 = 800 + Math.pow((r + 1) / 8, 1.6) * 280;
            const sx = (y: number) => 0.3 + 0.7 * ((y - 800) / 280);
            const x = (cc: number, y: number) => 960 + (cc - 12) * 160 * sx(y) * 1.2;
            const lit = (r + c + Math.floor(f / BEAT)) % 2 === 0;
            return <path key={r + "-" + c} d={`M${x(c, y0)} ${y0} L${x(c + 1, y0)} ${y0} L${x(c + 1, y1)} ${y1} L${x(c, y1)} ${y1} Z`} fill={lit ? [N90.pink, N90.purple, N90.cyan][(r + c) % 3] : N90.ink} opacity={lit ? 0.55 : 1} />;
          }))}
        </g>}
        {/* disco ball */}
        <g transform="translate(960 60)">
          <line x1={0} y1={-80} x2={0} y2={0} stroke="#888" strokeWidth={3} />
          <circle r={70} cy={50} fill="#b8b8c8" />
          {[...Array(7)].map((_, r) => [...Array(10)].map((__, c) => { const a = (c / 10) * Math.PI * 2 + f / 20, rr = Math.sin(((r + 0.5) / 7) * Math.PI) * 70; const x = Math.cos(a) * rr; return Math.sin(a) > -0.1 ? <rect key={r + "-" + c} x={x - 6} y={50 - 70 + r * 20} width={12} height={16} fill={rnd(`db${r}${c}${Math.floor(f / 4)}`) > 0.7 ? "#fff" : ["#9aa", "#ccd", "#778"][(r + c) % 3]} /> : null; }))}
        </g>
      </svg>
      <Glitter f={f} />
      {/* strobe on the beat */}
      <AbsoluteFill style={{ background: "#fff", opacity: beat < 0.12 ? 0.07 : 0, pointerEvents: "none" }} />
    </>
  );
};

/** tall compact car, front view. origin = ground centre */
const Compact: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <g>
    <rect x={-170} y={-380} width={340} height={340} rx={70} fill="#d9dbe6" stroke={N90.ink} strokeWidth={8} />
    <path d="M-130 -340 L130 -340 L150 -220 L-150 -220 Z" fill="#2a2f5c" stroke={N90.ink} strokeWidth={6} />
    <path d="M-110 -330 L0 -330 L-60 -230 L-140 -230 Z" fill="#fff" opacity={0.25} />
    <rect x={-150} y={-170} width={70} height={36} rx={14} fill={glow ? N90.yellow : "#fff8c8"} stroke={N90.ink} strokeWidth={5} />
    <rect x={80} y={-170} width={70} height={36} rx={14} fill={glow ? N90.yellow : "#fff8c8"} stroke={N90.ink} strokeWidth={5} />
    <rect x={-60} y={-160} width={120} height={30} rx={8} fill="#9aa0b5" stroke={N90.ink} strokeWidth={4} />
    {[-130, 130].map((x) => <rect key={x} x={x - 30} y={-60} width={60} height={64} rx={12} fill={N90.ink} />)}
  </g>
);

const Cone: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-14 0 L0 -40 L14 0 Z" fill="#ff7a1a" stroke={N90.ink} strokeWidth={3} /><rect x={-9} y={-24} width={18} height={6} fill="#fff" /></g>
);

export const NinetiesEra: React.FC = () => {
  const f = useCurrentFrame();
  const S = "nineties_01";
  const A = {
    t0: sf(S), airbags: wf(S, "airbags"), cd: wf(S, "cd"), emb: wf(S, "embarrassing"), sweden: wf(S, "sweden"), oct: wf(S, "october"), mag: wf(S, "magazine"),
    swerves: wf(S, "swerves"), brand: wf(S, "brand"), aclass: wf(S, "aclass"), imaginary: wf(S, "imaginary"), moose: wf(S, "moose"), tips: wf(S, "tips"), mishap: wf(S, "mishap"),
    recalled: wf(S, "recalled"), electronic: wf(S, "electronic"), stability: wf(S, "stability"), today: wf(S, "today"), required: wf(S, "required"), europe: wf(S, "europe"),
    prius: sf("nineties_prius"), toyota: wf("nineties_prius", "toyota"), japan: wf("nineties_prius", "japan"), hybrid: wf("nineties_prius", "hybrid"),
  };
  const sc = f < A.emb ? 0 : f < A.swerves ? 1 : f < A.recalled ? 2 : f < A.prius ? 3 : 4;
  return (
    <AbsoluteFill style={{ background: N90.bg1, overflow: "hidden" }}>
      {sc === 0 && (
        <>
          <Club f={f} />
          <Chrome90 text="NINETIES!" x={960} y={170} size={230} k={pop(f, A.t0, 8, 200)} rot={-4} center />
          {f >= A.airbags && <svg width={W} height={H} style={{ position: "absolute" }}>
            <g transform={`translate(500 640) scale(${pop(f, A.airbags, 9, 180)})`}>
              <circle r={130} fill="none" stroke={N90.cyan} strokeWidth={22} /><circle r={36} fill={N90.cyan} />
              <ellipse cx={0} cy={-20} rx={lerp(f, A.airbags + 4, A.airbags + 10, 10, 170, Easing.out(Easing.back(2)))} ry={lerp(f, A.airbags + 4, A.airbags + 10, 10, 140, Easing.out(Easing.back(2)))} fill={N90.white} stroke={N90.ink} strokeWidth={6} />
              <text x={0} y={-6} textAnchor="middle" fontFamily={F.bungee} fontSize={44} fill={N90.ink} opacity={f >= A.airbags + 8 ? 1 : 0}>AIRBAG</text>
            </g>
          </svg>}
          {f >= A.cd && <div style={{ position: "absolute", left: 1220, top: 450, width: 380, height: 380, borderRadius: "50%", transform: `rotate(${f * 9}deg) scale(${pop(f, A.cd, 9, 180)})`,
            background: "conic-gradient(from 0deg, #e8e8ff, #ff9be0, #9bfff2, #fff59b, #c49bff, #e8e8ff)", border: `6px solid ${N90.ink}`, boxShadow: `0 0 50px ${N90.cyan}` }}>
            <div style={{ position: "absolute", left: 150, top: 150, width: 80, height: 80, borderRadius: "50%", background: N90.bg1, border: `6px solid ${N90.ink}` }} />
            <div style={{ position: "absolute", left: 40, top: 120, fontFamily: F.bungee, fontSize: 34, color: N90.ink, transform: `rotate(${-f * 9}deg)` }}>CD</div>
          </div>}
        </>
      )}
      {sc === 1 && (
        <>
          <AbsoluteFill style={{ background: "#0a4fa3" }} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            {/* waving flag cross */}
            {[...Array(40)].map((_, i) => { const x = i * 50, wv = Math.sin(f / 6 + i / 3) * 14; return <g key={i}><rect x={x} y={420 + wv} width={52} height={200} fill="#ffcd00" /><rect x={x} y={0} width={52} height={H} fill="transparent" /></g>; })}
            {[...Array(22)].map((_, i) => { const y = i * 50, wv = Math.sin(f / 6 + 17 / 3) * 14; return <rect key={"v" + i} x={560 + wv} y={y} width={200} height={52} fill="#ffcd00" />; })}
          </svg>
          <Glitter f={f} n={50} seed="se" />
          <Chrome90 text="SWEDEN" x={1300} y={150} size={150} k={pop(f, A.sweden, 8, 200)} rot={-3} center />
          {f >= A.oct && <Chrome90 text="OCT 1997" x={1300} y={330} size={110} k={pop(f, A.oct, 8, 200)} rot={2} center />}
          {f >= A.mag && <div style={{ position: "absolute", left: 1080, top: 520, width: 420, height: 520, background: N90.white, border: `8px solid ${N90.ink}`, transform: `rotate(6deg) scale(${pop(f, A.mag, 9, 170)})`, boxShadow: `16px 16px 0 ${N90.pink}`, overflow: "hidden" }}>
            <div style={{ background: N90.pink, fontFamily: F.bungee, fontSize: 62, color: N90.white, textAlign: "center", padding: "10px 0" }}>CAR MAG</div>
            <div style={{ fontFamily: F.bungee, fontSize: 54, color: N90.ink, padding: "40px 24px 0", lineHeight: 1.05 }}>THE BIG<br />TEST<br /><span style={{ color: N90.purple }}>1997</span></div>
            <div style={{ position: "absolute", bottom: 12, left: 0, right: 0, textAlign: "center", fontFamily: F.aero, fontWeight: 900, fontSize: 22, letterSpacing: 4, color: "#666" }}>ILLUSTRATION</div>
          </div>}
        </>
      )}
      {sc === 2 && (() => {
        const topDown = f < A.tips - 2;
        // top-down lane change: car travels left→right, swerves into the left lane around the moose
        const p = lerp(f, A.swerves, A.tips - 2, 0, 1, Easing.linear);
        const cx = 200 + p * 1500, laneY = (x: number) => 640 - 190 * Math.exp(-Math.pow((x - 1150) / 260, 2));
        const cy = laneY(cx), ang = Math.atan2(laneY(cx + 10) - cy, 10) * 180 / Math.PI;
        const tip = lerp(f, A.tips - 2, A.tips + 10, 0, 90, Easing.in(Easing.quad));
        const bounce = f >= A.tips + 10 ? Math.abs(Math.sin((f - A.tips - 10) / 3)) * 18 * Math.max(0, 1 - (f - A.tips - 10) / 18) : 0;
        return <>
          <Club f={f} floor={!topDown} />
          {topDown ? (
            <svg width={W} height={H} style={{ position: "absolute" }}>
              <rect x={0} y={330} width={W} height={440} fill="#1c0a3a" opacity={0.92} />
              {[...Array(26)].map((_, i) => <g key={i}><Cone x={i * 80} y={350} s={0.8} /><Cone x={i * 80} y={780} s={0.8} /></g>)}
              <line x1={0} y1={550} x2={W} y2={550} stroke={N90.yellow} strokeWidth={6} strokeDasharray="40 30" />
              {/* imaginary moose: dashed outline in the right lane */}
              {f >= A.imaginary - 6 && <g transform={`translate(1150 660) scale(${pop(f, A.imaginary - 6, 9, 170) * 0.9})`} fill="none" stroke={N90.cyan} strokeWidth={6} strokeDasharray="14 10">
                <path d="M-90 40 L-90 -30 Q-60 -70 40 -60 L70 -90 Q90 -120 130 -100 L120 -60 L90 -30 L80 40 M-60 40 L-60 0 M50 40 L50 0" />
                <path d="M70 -95 L40 -150 L70 -130 L90 -160 L100 -120" />
              </g>}
              {f >= A.moose && <text x={1150} y={300} textAnchor="middle" fontFamily={F.bungee} fontSize={60} fill={N90.cyan} opacity={pop(f, A.moose, 9, 200)}>MOOSE?!</text>}
              <g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
                <rect x={-110} y={-62} width={220} height={124} rx={36} fill="#d9dbe6" stroke={N90.ink} strokeWidth={6} />
                <rect x={10} y={-50} width={60} height={100} rx={14} fill="#2a2f5c" />
                {[...Array(5)].map((_, i) => <line key={i} x1={-130 - i * 40} y1={-40 + i * 20} x2={-200 - i * 40} y2={-40 + i * 20} stroke={N90.pink} strokeWidth={5} opacity={0.7} />)}
              </g>
            </svg>
          ) : (
            <svg width={W} height={H} style={{ position: "absolute" }}>
              <g transform={`translate(${960 - 170} ${880 - bounce})`}>
                <g transform={`rotate(${-tip})`}><g transform="translate(170 0)"><Compact /></g></g>
              </g>
              {f >= A.tips + 10 && [...Array(12)].map((_, i) => { const a = rnd(`sp${i}`) * Math.PI, d = (f - A.tips - 10) * (8 + rnd(`sd${i}`) * 10); return f - A.tips - 10 < 16 ? <Sparkle key={i} x={790 + Math.cos(a) * d} y={860 - Math.sin(a) * d} s={14} c={[N90.yellow, N90.white, N90.pink][i % 3]} /> : null; })}
            </svg>
          )}
          {f >= A.brand && topDown && <Chrome90 text="A-CLASS · 1997" x={960} y={110} size={80} k={pop(f, A.brand, 9, 180)} center />}
          {f >= A.tips + 6 && <Chrome90 text="OOPS!" x={1380} y={300} size={170} k={pop(f, A.tips + 6, 7, 220)} rot={12} center />}
        </>;
      })()}
      {sc === 3 && (
        <>
          <Club f={f} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <g transform={`translate(560 ${880}) rotate(${Math.sin((f - A.recalled) / 4) * 4 * Math.max(0, 1 - (f - A.recalled) / 40)})`}><Compact glow={1} /></g>
            {f >= A.electronic && <g transform={`translate(560 380) scale(${pop(f, A.electronic, 9, 180)})`}>
              <path d="M0 -120 L110 -80 Q110 60 0 130 Q-110 60 -110 -80 Z" fill={N90.bg2} stroke={N90.lime} strokeWidth={10} />
              <text x={0} y={22} textAnchor="middle" fontFamily={F.bungee} fontSize={70} fill={N90.lime}>ESC</text>
            </g>}
          </svg>
          {f >= A.stability && <Chrome90 text="STABILITY" x={1000} y={300} size={110} k={pop(f, A.stability, 9, 180)} />}
          {f >= A.stability + 6 && <Chrome90 text="CONTROL" x={1000} y={430} size={110} k={pop(f, A.stability + 6, 9, 180)} />}
          {f >= A.required && <div style={{ position: "absolute", left: 1000, top: 620, padding: "16px 36px", background: N90.lime, border: `6px solid ${N90.ink}`, fontFamily: F.bungee, fontSize: 50, color: N90.ink, transform: `rotate(-3deg) scale(${pop(f, A.required, 8, 200)})`, boxShadow: `10px 10px 0 ${N90.pink}` }}>REQUIRED ON NEW CARS</div>}
          {f >= A.europe && <div style={{ position: "absolute", left: 1040, top: 760, fontFamily: F.bungee, fontSize: 56, color: N90.white, letterSpacing: 4, transform: `scale(${pop(f, A.europe, 8, 200)})` }}>EUROPE ★ US</div>}
        </>
      )}
      {sc === 4 && (
        <>
          <Club f={f} />
          <svg width={W} height={H} style={{ position: "absolute" }}>
            {/* rounded hybrid hatch, side view */}
            <g transform={`translate(${lerp(f, A.prius, A.prius + 14, 2300, 760, Easing.out(Easing.back(1.3)))} 840)`}>
              <path d="M-330 -30 Q-340 -110 -250 -140 Q-80 -250 120 -235 Q260 -220 330 -110 L330 -30 Z" fill="#c9d7e6" stroke={N90.ink} strokeWidth={8} />
              <path d="M-200 -140 Q-60 -225 110 -215 L180 -140 Z" fill="#2a2f5c" />
              {[-200, 200].map((x) => <circle key={x} cx={x} cy={-30} r={52} fill={N90.ink} stroke="#9aa0b5" strokeWidth={10} />)}
            </g>
            {/* fuel + battery = hybrid */}
            {f >= A.hybrid - 6 && <g transform={`translate(1360 560) scale(${pop(f, A.hybrid - 6, 9, 180)})`}>
              <rect x={-230} y={-60} width={120} height={150} rx={14} fill={N90.pink} stroke={N90.ink} strokeWidth={6} /><text x={-170} y={40} textAnchor="middle" fontFamily={F.bungee} fontSize={70} fill={N90.white}>⛽</text>
              <text x={-60} y={40} textAnchor="middle" fontFamily={F.bungee} fontSize={80} fill={N90.white}>+</text>
              <rect x={20} y={-40} width={180} height={110} rx={12} fill={N90.lime} stroke={N90.ink} strokeWidth={6} /><rect x={200} y={-10} width={18} height={50} fill={N90.ink} />
              <text x={110} y={34} textAnchor="middle" fontFamily={F.bungee} fontSize={56} fill={N90.ink}>⚡</text>
            </g>}
          </svg>
          <Chrome90 text="1997 · PRIUS" x={960} y={110} size={120} k={pop(f, A.toyota, 8, 200)} center />
          {f >= A.japan && <div style={{ position: "absolute", left: 1150, top: 300, fontFamily: F.bungee, fontSize: 48, color: N90.cyan, transform: `scale(${pop(f, A.japan, 8, 200)})` }}>JAPAN</div>}
          {f >= A.hybrid && <div style={{ position: "absolute", left: 960, top: 720, transform: `translate(-50%,0) rotate(-2deg) scale(${pop(f, A.hybrid, 8, 200)})`, padding: "14px 34px", background: N90.yellow, border: `6px solid ${N90.ink}`, boxShadow: `10px 10px 0 ${N90.pink}`, fontFamily: F.bungee, fontSize: 44, color: N90.ink, whiteSpace: "nowrap" }}>FIRST MASS-PRODUCED HYBRID</div>}
        </>
      )}
      <Grain id="g90" o={0.12} blend="screen" tint={[0.6, 0.4, 0.9]} />
    </AbsoluteFill>
  );
};
