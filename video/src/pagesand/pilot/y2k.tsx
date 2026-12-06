/** ERA 5c – the 2000s: early-internet desktop aesthetic (Y2K / glossy "aero"). Sky-and-hill wallpaper, glossy
 * windows with gel title bars, pixel cursor, pop-up dialogs, error cascades, progress bars. Original design, no real OS
 * branding. Story: GM's EV1 is taken back and crushed (mishap #8) → 2008 Tesla Roadster, electric is back. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { F, W, H, lerp, wf, sf, rnd, pop, Easing } from "./core";

export const Y2K = { sky1: "#1f6fd8", sky2: "#a9dcff", hill1: "#3f9f22", hill2: "#8fe05a", bar1: "#3a86f5", bar2: "#1747b8", body: "#f3f2ec", ink: "#10203a", red: "#e2452f", green: "#3cc23c", grey: "#c9ccd4" };

export const Wallpaper: React.FC<{ f: number }> = ({ f }) => (
  <>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${Y2K.sky1} 0%, ${Y2K.sky2} 70%)` }} />
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs><linearGradient id="hillG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={Y2K.hill2} /><stop offset="1" stopColor={Y2K.hill1} /></linearGradient>
        <filter id="cloudB"><feGaussianBlur stdDeviation="14" /></filter></defs>
      {[...Array(6)].map((_, i) => <ellipse key={i} cx={((rnd(`cl${i}`) * 2400 + f * (0.4 + i * 0.1)) % 2400) - 240} cy={120 + rnd(`cy${i}`) * 300} rx={180 + rnd(`cr${i}`) * 140} ry={50 + rnd(`ch${i}`) * 30} fill="#fff" opacity={0.75} filter="url(#cloudB)" />)}
      <path d="M-50 780 Q600 560 1250 700 Q1700 790 1980 720 L1980 1100 L-50 1100 Z" fill="url(#hillG)" />
      <path d="M-50 780 Q600 560 1250 700" fill="none" stroke="#c6ff9a" strokeWidth={6} opacity={0.6} />
    </svg>
  </>
);

/** glossy window */
export const Win: React.FC<{ x: number; y: number; w: number; h: number; title: string; k?: number; children?: React.ReactNode; tone?: "blue" | "red" }> = ({ x, y, w, h, title, k = 1, children, tone = "blue" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${k})`, transformOrigin: "50% 50%", opacity: k > 0.01 ? 1 : 0, borderRadius: "14px 14px 6px 6px", overflow: "hidden",
    boxShadow: "0 18px 40px rgba(0,0,0,0.35)", border: `3px solid ${tone === "red" ? "#a8261a" : Y2K.bar2}`, background: Y2K.body }}>
    <div style={{ height: 54, background: tone === "red" ? "linear-gradient(180deg,#ff8a6a 0%,#e2452f 45%,#b52a17 100%)" : `linear-gradient(180deg, #7fb6ff 0%, ${Y2K.bar1} 40%, ${Y2K.bar2} 100%)`, display: "flex", alignItems: "center", padding: "0 16px", position: "relative" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 22, background: "rgba(255,255,255,0.28)" }} />
      <div style={{ fontFamily: F.aero, fontWeight: 900, fontSize: 28, color: "#fff", textShadow: "1px 2px 0 rgba(0,0,0,0.35)", flex: 1, whiteSpace: "nowrap" }}>{title}</div>
      {["#5f9bff", "#5f9bff", Y2K.red].map((c, i) => <div key={i} style={{ width: 34, height: 34, marginLeft: 6, borderRadius: 7, border: "2px solid #fff", background: `linear-gradient(180deg, #fff6 0%, ${c} 50%)`, color: "#fff", fontFamily: F.aero, fontWeight: 900, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>{["_", "□", "×"][i]}</div>)}
    </div>
    <div style={{ position: "relative", width: "100%", height: h - 54 }}>{children}</div>
  </div>
);

const Btn: React.FC<{ label: string; pressed?: boolean }> = ({ label, pressed }) => (
  <div style={{ display: "inline-block", padding: "8px 40px", borderRadius: 22, border: `2px solid ${Y2K.bar2}`, fontFamily: F.aero, fontWeight: 900, fontSize: 30, color: Y2K.ink,
    background: pressed ? "linear-gradient(180deg,#9cc6ff,#5f9bff)" : "linear-gradient(180deg,#ffffff 0%,#dfe9ff 50%,#c2d6ff 51%,#e8f0ff 100%)", transform: pressed ? "scale(0.94)" : undefined }}>{label}</div>
);

const Cursor: React.FC<{ x: number; y: number; click?: number }> = ({ x, y, click = 0 }) => (
  <svg width={W} height={H} style={{ position: "absolute", pointerEvents: "none" }}>
    {click > 0 && click < 1 && <circle cx={x} cy={y} r={10 + click * 50} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - click} />}
    <path d={`M${x} ${y} l0 46 l11 -11 l8 19 l8 -4 l-8 -18 l16 0 Z`} fill="#fff" stroke="#000" strokeWidth={3} strokeLinejoin="round" />
  </svg>
);

const Icon: React.FC<{ x: number; y: number; k: number; kind: string; label: string; f: number }> = ({ x, y, k, kind, label, f }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 150, textAlign: "center", transform: `scale(${k})`, opacity: k > 0.01 ? 1 : 0 }}>
    <svg width={110} height={110} viewBox="-55 -55 110 110" style={{ filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.3))" }}>
      <defs><radialGradient id={`ig${kind}`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor={{ web: "#4fb3ff", mail: "#ffd24a", music: "#ff6fb0", chat: "#6fe06f", photo: "#b08aff" }[kind]} /><stop offset="1" stopColor="#1a3a7a" /></radialGradient></defs>
      {kind === "web" && <><circle r={46} fill={`url(#ig${kind})`} /><ellipse rx={20} ry={46} fill="none" stroke="#fff" strokeWidth={4} /><line x1={-46} y1={0} x2={46} y2={0} stroke="#fff" strokeWidth={4} /><g transform={`rotate(${f * 3})`}><ellipse rx={54} ry={14} fill="none" stroke="#ffd24a" strokeWidth={5} /></g></>}
      {kind === "mail" && <><rect x={-46} y={-32} width={92} height={64} rx={8} fill={`url(#ig${kind})`} /><path d="M-46 -30 L0 8 L46 -30" fill="none" stroke="#fff" strokeWidth={5} /><circle cx={38} cy={-30} r={16} fill={Y2K.red} /><text x={38} y={-23} textAnchor="middle" fontFamily={F.aero} fontWeight={900} fontSize={20} fill="#fff">3</text></>}
      {kind === "music" && <><circle r={46} fill={`url(#ig${kind})`} /><path d="M-10 22 L-10 -24 L22 -30 L22 14" fill="none" stroke="#fff" strokeWidth={7} /><circle cx={-18} cy={22} r={9} fill="#fff" /><circle cx={14} cy={14} r={9} fill="#fff" /></>}
      {kind === "chat" && <><path d="M-46 -30 Q-46 -42 -34 -42 L34 -42 Q46 -42 46 -30 L46 16 Q46 28 34 28 L-10 28 L-30 46 L-26 28 L-34 28 Q-46 28 -46 16 Z" fill={`url(#ig${kind})`} /><text x={0} y={2} textAnchor="middle" fontFamily={F.aero} fontWeight={900} fontSize={30} fill="#fff">:-)</text></>}
      {kind === "photo" && <><rect x={-46} y={-34} width={92} height={68} rx={12} fill={`url(#ig${kind})`} /><circle r={20} fill="none" stroke="#fff" strokeWidth={6} /><rect x={20} y={-30} width={16} height={10} rx={3} fill="#fff" /></>}
    </svg>
    <div style={{ fontFamily: F.aero, fontWeight: 700, fontSize: 24, color: "#fff", textShadow: "1px 2px 2px #000" }}>{label}</div>
  </div>
);

/** rounded teardrop commuter EV, side view, origin ground mid */
const Teardrop: React.FC<{ squash?: number }> = ({ squash = 1 }) => (
  <g transform={`scale(${1 + (1 - squash) * 0.25} ${squash})`}>
    <path d="M-300 -30 Q-310 -110 -200 -150 Q-40 -215 120 -190 Q260 -165 310 -60 L300 -30 Z" fill="#a9c4d9" stroke={Y2K.ink} strokeWidth={6} />
    <path d="M-150 -150 Q-30 -200 110 -180 Q180 -168 220 -120 L-170 -122 Z" fill="#2b3e5c" />
    <path d="M-120 -150 Q-40 -186 40 -180 L0 -130 L-140 -130 Z" fill="#fff" opacity={0.3} />
    {[-180, 190].map((x) => <g key={x}><path d={`M${x - 62} -30 A62 62 0 0 1 ${x + 62} -30`} fill="#a9c4d9" /><circle cx={x} cy={-34} r={44} fill={Y2K.ink} /><circle cx={x} cy={-34} r={18} fill={Y2K.grey} /></g>)}
  </g>
);
/** low roadster, side view, origin ground mid */
const Roadster: React.FC = () => (
  <g>
    <path d="M-330 -40 L-320 -90 Q-260 -112 -150 -116 L-60 -160 Q30 -176 90 -150 L150 -118 Q290 -112 340 -80 L345 -40 Z" fill="#d6262b" stroke={Y2K.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-40 -150 Q30 -166 80 -146 L120 -120 L-80 -120 Z" fill="#1b2433" />
    <path d="M-300 -86 Q-150 -104 330 -84" stroke="#fff" strokeWidth={4} opacity={0.5} fill="none" />
    {[-200, 210].map((x) => <g key={x}><circle cx={x} cy={-40} r={48} fill={Y2K.ink} /><circle cx={x} cy={-40} r={24} fill={Y2K.grey} /></g>)}
  </g>
);

export const Y2KEra: React.FC = () => {
  const f = useCurrentFrame();
  const S = "y2k_01";
  const A = {
    t0: sf(S), twoK: wf(S, "twothousands"), everything: wf(S, "everything"), online: wf(S, "online"), elec0: wf(S, "electric"), should: wf(S, "should"),
    gm: wf(S, "gm"), taken: wf(S, "taken"), ev1: wf(S, "ev1"), back: wf(S, "back"), drivers: wf(S, "drivers"), crushed: wf(S, "crushed"), almost: wf(S, "almost"), mishap: wf(S, "mishap"),
    then2: wf(S, "then", 1), y2008: wf(S, "2008"), startup: wf(S, "startup"), tesla: wf(S, "tesla"), roadster: wf(S, "roadster"), sports: wf(S, "sports"),
    laptop: wf(S, "laptop"), batteries: wf(S, "batteries"), elecBack: wf(S, "electric", 3), back2: wf(S, "back", 1),
  };
  const sc = f < A.elec0 ? 0 : f < A.then2 ? 1 : 2;
  const icons = [["web", "Internet"], ["mail", "Mail"], ["music", "Music"], ["chat", "Chat"], ["photo", "Photos"]] as const;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Wallpaper f={f} />
      {sc === 0 && (
        <>
          {icons.map(([k, l], i) => <Icon key={k} x={50} y={40 + i * 175} k={pop(f, A.online - 6 + i * 3, 9, 200)} kind={k} label={l} f={f} />)}
          <Win x={460} y={160} w={1000} h={460} title="the_2000s.exe" k={pop(f, A.t0 + 2, 11, 160)}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: F.pixel, fontSize: 120, color: Y2K.bar2, textShadow: `6px 6px 0 #9cc6ff` }}>2000s</div>
            <div style={{ position: "absolute", left: 80, right: 80, top: 270, height: 40, borderRadius: 20, border: `3px solid ${Y2K.bar2}`, background: "#fff", overflow: "hidden" }}>
              <div style={{ width: `${lerp(f, A.t0, A.online + 10, 4, 100)}%`, height: "100%", background: `repeating-linear-gradient(90deg, ${Y2K.green} 0 30px, #7ee07e 30px 36px)` }} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: F.aero, fontWeight: 700, fontSize: 30, color: Y2K.ink }}>{f < A.online ? "Connecting…" : "Everything is online!"}</div>
          </Win>
          {f >= A.online + 4 && <div style={{ position: "absolute", left: 1390, top: 700, padding: "18px 30px", background: "#fffbe0", border: "3px solid #8a7a2a", borderRadius: 18, fontFamily: F.aero, fontWeight: 900, fontSize: 32, color: Y2K.ink, transform: `scale(${pop(f, A.online + 4, 9, 200)})`, boxShadow: "0 10px 20px rgba(0,0,0,0.3)" }}>💬 New message!</div>}
          <Cursor x={lerp(f, A.t0, A.online, 1500, 1100, Easing.inOut(Easing.cubic))} y={lerp(f, A.t0, A.online, 900, 560, Easing.inOut(Easing.cubic))} click={(f - A.online) / 10} />
        </>
      )}
      {sc === 1 && (() => {
        const okClick = A.taken + 14;
        const press = lerp(f, A.crushed - 4, A.crushed + 4, 0, 1, Easing.in(Easing.cubic));
        const squash = 1 - press * 0.85;
        return <>
          <Win x={260} y={110} w={1000} h={640} title="electric_car.exe" k={pop(f, A.elec0 - 2, 11, 160)}>
            <svg width={1000} height={590} style={{ position: "absolute" }}>
              <rect x={0} y={420} width={1000} height={170} fill="#dfe3ea" />
              {/* hydraulic press */}
              <rect x={260} y={-40 + press * 285} width={480} height={50} fill="#5a6070" stroke={Y2K.ink} strokeWidth={5} />
              <rect x={470} y={-400} width={60} height={360 + press * 285} fill="#8a909e" />
              <g transform="translate(500 440)"><Teardrop squash={squash} /></g>
              {f >= A.crushed + 4 && [...Array(10)].map((_, i) => { const k = f - A.crushed - 4; return k < 14 ? <rect key={i} x={500 + (rnd(`cx${i}`) - 0.5) * k * 50} y={420 - rnd(`cy${i}`) * k * 14} width={10} height={10} fill={Y2K.grey} /> : null; })}
            </svg>
            <div style={{ position: "absolute", left: 30, top: 24, fontFamily: F.pixel, fontSize: 30, color: Y2K.bar2 }}>{f >= A.gm ? "GM EV1 · 1996" : "electric car"}</div>
            {f >= A.should && f < A.gm && <div style={{ position: "absolute", left: 30, top: 80, fontFamily: F.aero, fontWeight: 900, fontSize: 34, color: Y2K.ink }}>Status: online? ✓</div>}
          </Win>
          {f >= A.taken && f < A.crushed && <Win x={980} y={330} w={620} h={280} title="Lease ended" k={pop(f, A.taken, 9, 200)}>
            <div style={{ padding: "30px 30px 0", fontFamily: F.aero, fontWeight: 700, fontSize: 32, color: Y2K.ink }}>⚠ Please return the car to GM.</div>
            <div style={{ position: "absolute", bottom: 30, left: 0, right: 0, textAlign: "center" }}><Btn label="OK" pressed={f >= okClick && f < okClick + 5} /></div>
          </Win>}
          {f >= A.crushed + 10 && [...Array(6)].map((_, i) => f >= A.crushed + 10 + i * 4 ? <Win key={i} x={860 + i * 50} y={220 + i * 60} w={640} h={220} title="Error" tone="red" k={pop(f, A.crushed + 10 + i * 4, 9, 220)}>
            <div style={{ padding: "26px 30px 0", fontFamily: F.aero, fontWeight: 900, fontSize: 34, color: Y2K.ink }}>✖ electric_car not found</div>
          </Win> : null)}
          {f >= A.taken - 4 && f < A.crushed && <Cursor x={lerp(f, A.taken - 4, okClick, 1600, 1290, Easing.inOut(Easing.cubic))} y={lerp(f, A.taken - 4, okClick, 900, 560, Easing.inOut(Easing.cubic))} click={(f - okClick) / 10} />}
        </>;
      })()}
      {sc === 2 && (() => {
        const cells = 18 * 7, lit = Math.floor(lerp(f, A.laptop - 4, A.batteries + 16, 0, cells));
        return <>
          <Win x={120} y={90} w={1060} h={620} title="roadster_2008.exe" k={pop(f, A.then2, 11, 160)}>
            <svg width={1060} height={570} style={{ position: "absolute" }}>
              <rect x={0} y={400} width={1060} height={170} fill="#dfe3ea" />
              {[...Array(8)].map((_, i) => <line key={i} x1={((f * 22 + i * 160) % 1300) - 200} y1={300 + (i % 4) * 30} x2={((f * 22 + i * 160) % 1300) - 360} y2={300 + (i % 4) * 30} stroke="#9cc6ff" strokeWidth={6} />)}
              <g transform={`translate(${lerp(f, A.then2, A.roadster + 4, 1400, 560, Easing.out(Easing.cubic))} 430)`}><Roadster /></g>
            </svg>
            <div style={{ position: "absolute", left: 30, top: 24, fontFamily: F.pixel, fontSize: 34, color: Y2K.bar2 }}>{f >= A.y2008 ? "2008" : ""}</div>
            {f >= A.tesla && <div style={{ position: "absolute", left: 30, top: 80, fontFamily: F.aero, fontWeight: 900, fontSize: 46, color: Y2K.ink, transform: `scale(${pop(f, A.tesla, 9, 200)})`, transformOrigin: "0 50%" }}>TESLA ROADSTER</div>}
          </Win>
          {f >= A.laptop - 6 && <Win x={1220} y={150} w={600} h={520} title="battery.exe" k={pop(f, A.laptop - 6, 10, 180)}>
            <svg width={600} height={330} style={{ position: "absolute", top: 20 }}>
              {[...Array(cells)].map((_, i) => { const c = i % 18, r = Math.floor(i / 18); return <rect key={i} x={30 + c * 30} y={20 + r * 42} width={22} height={34} rx={8} fill={i < lit ? Y2K.green : "#c9ccd4"} stroke={Y2K.ink} strokeWidth={2} />; })}
            </svg>
            <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", fontFamily: F.aero, fontWeight: 900, fontSize: 44, color: Y2K.ink }}>6,831 cells</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: F.aero, fontWeight: 700, fontSize: 28, color: "#566" }}>laptop-style lithium-ion</div>
          </Win>}
          {f >= A.elecBack - 6 && <Win x={460} y={760} w={1000} h={200} title="Download complete" k={pop(f, A.elecBack - 6, 10, 200)}>
            <div style={{ position: "absolute", left: 30, top: 20, fontFamily: F.aero, fontWeight: 900, fontSize: 32, color: Y2K.ink }}>electric_is_back.zip {lerp(f, A.elecBack - 4, A.back2 + 6, 0, 100) >= 100 ? "✔" : ""}</div>
            <div style={{ position: "absolute", left: 30, right: 30, top: 80, height: 36, borderRadius: 18, border: `3px solid ${Y2K.bar2}`, background: "#fff", overflow: "hidden" }}>
              <div style={{ width: `${lerp(f, A.elecBack - 4, A.back2 + 6, 0, 100)}%`, height: "100%", background: `repeating-linear-gradient(90deg, ${Y2K.green} 0 30px, #7ee07e 30px 36px)` }} />
            </div>
          </Win>}
        </>;
      })()}
      {/* gloss + bubbles */}
      <svg width={W} height={H} style={{ position: "absolute", pointerEvents: "none" }}>
        {[...Array(10)].map((_, i) => { const y = H + 100 - ((f * (1.2 + rnd(`by${i}`)) + i * 140) % (H + 300)); return <g key={i}><circle cx={rnd(`bx${i}`) * W} cy={y} r={14 + rnd(`br${i}`) * 30} fill="#fff" opacity={0.12} stroke="#fff" strokeOpacity={0.5} strokeWidth={2} /></g>; })}
      </svg>
    </AbsoluteFill>
  );
};
