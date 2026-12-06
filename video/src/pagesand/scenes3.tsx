/** Chapter 5, ending, logo sting, chapter cards, end screen */
import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { C, TITLE, HANDF, Cam, Layer, drift, Pop, Tag, Stamp, BigCard, Doodle, SlideIn, clamp, sp, IllusTag, W, SandBg } from "./kit";
import { Person, At, Riders, BERTHA, KARL, EUGEN, RICHARD, FORD, TOWN } from "./chars";
import { Motorwagen, Houses, Hills, Sun, Cloud, Doc, Icon, Newspaper, ModelT, Earth, RouteMap, Wheel } from "./props";
import { Sky, Ground, Studio } from "./scenes1";
import { useT } from "./time";

const Std: React.FC<{ seed?: number; push?: number; children: React.ReactNode }> = ({ seed = 0, push = 0.06, children }) => {
  const { f } = useT();
  return <Cam c={drift(f, seed, push)}>{children}</Cam>;
};

// ================================================================= CHAPTER 5
export const C5News: React.FC = () => {
  const { f, w, s } = useT();
  const proof = f >= s("ch5_02");
  return (
    <Std seed={40}>
      <Layer d={0.1}><Sky /></Layer>
      <Layer d={0.4}><div style={{ position: "absolute", left: -200, top: 120 }}><Houses w={2400} seed="nw" /></div></Layer>
      <Layer d={1}>
        <Ground y={760} c="#c4a57a" />
        {[0, 1, 2, 3, 4, 5].map((i) => <At key={i} x={160 + i * 320} y={1080} s={0.72}><Person L={TOWN(i)} e="shock" arms={i % 2 ? "up" : "point"} f={f + i * 5} /></At>)}
        <SlideIn at={6} x={520} y={120} dy={-700}><div style={{ transform: `rotate(${-3 + Math.sin(f / 30)}deg)` }}><Newspaper head="WOMAN DRIVES MOTOR CARRIAGE ≈100 KM!" sub="…and fixes it herself" w={880} /></div></SlideIn>
        {!proof && <IllusTag />}
        {proof && <div style={{ position: "absolute", left: 160, top: 170, fontFamily: TITLE, fontSize: 120, color: C.ink, textDecoration: f > w("ch5_02", "proof") - 20 ? `line-through 14px ${C.red}` : "none", background: C.cream, border: `6px solid ${C.ink}`, padding: "0 30px" }}>TOY</div>}
        {proof && <Stamp at={w("ch5_02", "proof")} text="PROOF" x={1500} y={300} size={130} color={C.teal} />}
      </Layer>
    </Std>
  );
};

export const C5Notes: React.FC = () => {
  const { f, w } = useT();
  return (
    <Studio c1="#f6e7c4" c2="#dcc08a" seed={41}>
      <At x={360} y={1000} s={1.05}><Person L={BERTHA} e="smirk" arms="point" f={f} /></At>
      <At x={1600} y={1000} s={1.05}><Person L={KARL} e="worried" arms="think" f={f} flip /></At>
      <SlideIn at={w("ch5_03", "list")} x={620} y={140}>
        <div style={{ width: 680, height: 640, background: "#fffdf3", border: `6px solid ${C.ink}`, boxShadow: `10px 12px 0 ${C.ink}55`, padding: "30px 40px", backgroundImage: "repeating-linear-gradient(180deg, transparent 0 58px, #9cc3d5 58px 61px)", fontFamily: HANDF, fontSize: 50, lineHeight: "61px" }}>
          <div style={{ fontFamily: TITLE, fontSize: 48 }}>Notes for Karl</div>
          {f > w("ch5_03", "lower") - 10 && <div>1. add a LOWER GEAR</div>}
          {f > w("ch5_03", "push") - 10 && <div>   (boys hate pushing)</div>}
          <div style={{ color: C.grey }}>2. …</div>
        </div>
      </SlideIn>
      <Stamp at={w("ch5_03", "reportedly")} text="REPORTEDLY" x={1300} y={820} size={54} color={C.teal} rot={-6} />
    </Studio>
  );
};

export const C5Velo: React.FC = () => {
  const { f, w } = useT();
  return (
    <Std seed={42} push={0.03}>
      <Layer d={0.1}><Sky /><div style={{ position: "absolute", left: 200, top: 60 }}><Sun f={f} /></div></Layer>
      <Layer d={0.4}><Hills y={330} seed="velo" /></Layer>
      <Layer d={1}>
        <Ground y={800} c="#c9a874" />
        {[...Array(12)].map((_, i) => { const k = ((f / 60 + i / 12) % 1); return <div key={i} style={{ position: "absolute", left: (i * 157) % 1800, top: -100 + k * 900, transform: `rotate(${i * 30 + f * 2}deg)`, opacity: f < w("ch5_04", "orders") ? 0 : 1 }}><Icon k="telegram" s={90} /></div>; })}
        <div style={{ position: "absolute", left: interpolate(f, [w("ch5_04", "1894") - 20, w("ch5_04", "1894") + 220], [-700, 700], clamp), top: 470, transform: "scale(0.85)" }}><Motorwagen a={f * 6} f={f} smoke velo /></div>
        <Tag at={w("ch5_04", "orders")} x={960} y={160} text="orders start coming in 📬" size={56} />
        <BigCard at={w("ch5_04", "velo")} kicker="Benz Velo · 1894" big="≈1,200" sub="built – one of the first production cars" x={1460} y={460} w={720} size={120} rot={2} />
      </Layer>
    </Std>
  );
};

export const C5Ford: React.FC = () => {
  const { f, w } = useT();
  const line = w("ch5_05", "assembly");
  const t = interpolate(f, [w("ch5_05", "twelve"), w("ch5_05", "half", 1) + 10], [0, 1], clamp);
  const mins = Math.round(750 - t * (750 - 93));
  return (
    <Std seed={43} push={0.03}>
      <Layer d={0.2}><AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, #c9c2b0 0 160px, #b9b19c 160px 166px)" }} /></Layer>
      <Layer d={1}>
        <div style={{ position: "absolute", left: -100, top: 760, width: 2200, height: 70, background: "#555", border: `6px solid ${C.ink}`, backgroundImage: `repeating-linear-gradient(90deg, transparent 0 60px, #333 60px 66px)`, backgroundPositionX: f > line ? -(f * 6) % 66 : 0 }} />
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: (((f > line ? f * 3 : 0) + i * 560) % 2300) - 400, top: 450, transform: "scale(0.75)" }}><ModelT a={0} col={["#1f1b16", "#2f3a4a", "#1f1b16", "#3a2f2f"][i]} /></div>)}
        <At x={1720} y={1070} s={1.0}><Person L={FORD} e="happy" arms="point" f={f} flip /></At>
        <Pop at={w("ch5_05", "ford")} x={1280} y={170}><div style={{ background: C.teal, color: C.cream, fontFamily: TITLE, fontSize: 50, padding: "4px 20px", border: `5px solid ${C.ink}` }}>HENRY FORD · 1913</div></Pop>
        <Pop at={w("ch5_05", "twelve")} x={160} y={120}><div style={{ background: C.cream, border: `6px solid ${C.ink}`, borderRadius: 16, padding: "10px 30px", boxShadow: `8px 8px 0 ${C.ink}` }}><div style={{ fontFamily: HANDF, fontSize: 44 }}>one chassis</div><div style={{ fontFamily: TITLE, fontSize: 110, color: t > 0.99 ? C.teal : C.red }}>{Math.floor(mins / 60)}h {String(mins % 60).padStart(2, "0")}m</div></div></Pop>
        <Tag at={w("ch5_05", "supercharged")} x={700} y={180} text="America: supercharged" size={50} />
      </Layer>
    </Std>
  );
};

export const C5Price: React.FC = () => {
  const { f, w } = useT();
  const n = Math.round(interpolate(f, [w("ch5_06", "fifteen") - 10, w("ch5_06", "fifteen") + 50], [0, 15], clamp));
  return (
    <Studio c1="#f6e7c4" c2="#dcc08a" seed={44}>
      <div style={{ position: "absolute", left: 160, top: 420 }}><ModelT a={f * 3} /></div>
      <Pop at={w("ch5_06", "1925")} x={520} y={150} rot={-8}><div style={{ background: C.sun, border: `6px solid ${C.ink}`, borderRadius: "14px 40px 40px 14px", padding: "8px 40px", fontFamily: TITLE, fontSize: 100, boxShadow: `8px 8px 0 ${C.ink}` }}>$260</div></Pop>
      <Tag at={w("ch5_06", "cheapest")} x={720} y={330} text="cheapest Model T, 1925" size={46} />
      <BigCard at={w("ch5_06", "fifteen") - 10} big={`${n},000,000+`} sub="sold" x={1430} y={470} w={760} size={100} rot={2} />
      {f > w("ch5_06", "ordinary") - 10 && [0, 1, 2].map((i) => <At key={i} x={1180 + i * 200} y={1050} s={0.6}><Person L={TOWN(i * 2)} e="happy" arms="wave" f={f + i * 9} /></At>)}
    </Studio>
  );
};

export const C5Earth: React.FC = () => {
  const { f, w } = useT();
  return (
    <Studio c1="#2d3c57" c2="#121a2a" seed={45}>
      {[...Array(60)].map((_, i) => <div key={i} style={{ position: "absolute", left: (i * 331) % W, top: (i * 197) % 1080, width: 4, height: 4, borderRadius: 2, background: C.cream, opacity: 0.4 + 0.5 * Math.sin(f / 10 + i) }} />)}
      <div style={{ position: "absolute", left: 960 - 390, top: 540 - 390 }}><Earth r={300} f={f} /></div>
      {[...Array(28)].map((_, i) => { const a = (i / 28) * 6.283 + f / 90; return <div key={i} style={{ position: "absolute", left: 960 + Math.cos(a) * 340 - 18, top: 540 + Math.sin(a) * 340 - 10, transform: `rotate(${a * 57.3 + 90}deg)` }}><svg width={36} height={20}><rect x={2} y={6} width={32} height={10} rx={4} fill={[C.red, C.sun, C.teal2, C.cream][i % 4]} stroke={C.ink} strokeWidth={2} /><rect x={10} y={2} width={14} height={8} rx={2} fill="#a9cfd0" stroke={C.ink} strokeWidth={2} /></svg></div>; })}
      <BigCard at={w("ch5_07", "billion") - 6} big="≈1.5 BILLION" sub="cars on Earth today" x={960} y={900} w={980} size={100} rot={-1} />
    </Studio>
  );
};

export const C5Route: React.FC = () => {
  const { f, w, s } = useT();
  const garage = f >= s("ch5_09");
  if (garage) {
    const open = interpolate(f, [s("ch5_09") + 10, s("ch5_09") + 70], [0, 1], clamp);
    return (
      <Studio c1="#3d3a46" c2="#1f1b16" seed={47}>
        <div style={{ position: "absolute", left: 460, top: 200, width: 1000, height: 700, background: `radial-gradient(circle at 50% 70%, #fff3c8, ${C.sun} 40%, #b0782e)`, border: `10px solid ${C.ink}`, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 140, top: 270 }}><Motorwagen a={0} f={f} /></div>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1000, height: 700 * (1 - open), background: "repeating-linear-gradient(180deg, #8a5a3b 0 64px, #6b4a2b 64px 70px)", borderBottom: `8px solid ${C.ink}` }} />
        </div>
        <Tag at={w("ch5_09", "refused")} x={960} y={130} text="one woman refused" size={64} bg={C.cream} />
      </Studio>
    );
  }
  return (
    <Studio c1="#f3e7c9" c2="#d9c08f" seed={46}>
      <Pop at={w("ch5_08", "family")} x={250} y={160} rot={-4}><div style={{ background: "#2b2622", color: C.sun, fontFamily: TITLE, fontSize: 150, padding: "10px 60px", border: `8px solid ${C.sun}`, borderRadius: 20, boxShadow: `0 0 0 8px ${C.ink}` }}>BENZ</div></Pop>
      <Tag at={w("ch5_08", "millions")} x={560} y={520} text="still on millions of cars" size={52} />
      {f > w("ch5_08", "route") - 10 && <div style={{ position: "absolute", left: 980, top: 140, transform: "scale(0.82)", transformOrigin: "0 0" }}><RouteMap progress={interpolate(f, [w("ch5_08", "route"), w("ch5_08", "route") + 120], [0, 1], clamp)} /></div>}
      <Pop at={w("ch5_08", "bertha")} x={1100} y={760} rot={3}><div style={{ background: "#7a5a3a", color: C.cream, fontFamily: TITLE, fontSize: 44, padding: "10px 26px", border: `6px solid ${C.ink}`, borderRadius: 10 }}>BERTHA BENZ MEMORIAL ROUTE</div></Pop>
      <Doodle at={w("ch5_08", "amazes") + 4} x={1500} y={260} text="!" size={140} />
    </Studio>
  );
};

// ================================================================= ENDING
export const End1: React.FC = () => {
  const { f, w, s } = useT();
  const next = f >= s("end_03");
  if (next) {
    return (
      <Std seed={51} push={0.04}>
        <Layer d={0.1}><Sky /></Layer>
        <Layer d={0.4}><Hills y={420} seed="nx" /></Layer>
        <Layer d={1}>
          <svg width={600} height={260} style={{ position: "absolute", left: interpolate(f, [s("end_03"), s("end_03") + 150], [-700, 1300], clamp), top: 220 - Math.sin(f / 10) * 20 }} viewBox="0 0 600 260">
            <rect x={40} y={60} width={520} height={18} fill={C.cream} stroke={C.ink} strokeWidth={5} /><rect x={40} y={150} width={520} height={18} fill={C.cream} stroke={C.ink} strokeWidth={5} />
            {[80, 200, 320, 440, 520].map((x) => <line key={x} x1={x} y1={78} x2={x} y2={150} stroke={C.ink} strokeWidth={5} />)}
            <rect x={560} y={90} width={40} height={50} fill={C.cream} stroke={C.ink} strokeWidth={5} /><path d="M10 100 L 40 110 L 10 130 Z" fill={C.cream} stroke={C.ink} strokeWidth={5} />
          </svg>
          <BigCard at={w("end_03", "next")} kicker="next week" big="THE FIRST AIRPLANE" sub="two bicycle mechanics vs. the sky" x={960} y={700} w={1200} size={100} />
        </Layer>
      </Std>
    );
  }
  const two = f >= s("end_02");
  return (
    <Std seed={50} push={0.08}>
      <Layer d={0.08}><Sky mode="sunset" /><div style={{ position: "absolute", left: 760, top: 420 }}><Sun r={130} c="#f6894a" f={f} /></div></Layer>
      <Layer d={0.35}><Hills y={430} seed="end" c1="#b7a35a" c2="#93814a" /></Layer>
      <Layer d={1}>
        <Ground y={840} c="#b89a63" />
        <div style={{ position: "absolute", left: 560, top: 480 }}><Motorwagen a={f * 2} f={f}>
          <Riders f={f} e={two ? "smirk" : "happy"} boys="sleep" />
        </Motorwagen></div>
        <Pop at={w("end_01", "car")} x={960} y={140}><div style={{ transform: "translate(-50%,0)", fontFamily: TITLE, fontSize: 70, color: C.ink, whiteSpace: "nowrap" }}>The car: invented by a man.</div></Pop>
        {two && <Pop at={w("end_02", "road")} x={960} y={250}><div style={{ transform: "translate(-50%,0)", fontFamily: TITLE, fontSize: 70, color: C.red, whiteSpace: "nowrap" }}>The road trip: by a woman.</div></Pop>}
        {two && <Stamp at={w("end_02", "permission")} text="NO PERMISSION NEEDED" x={1450} y={420} size={50} rot={-6} />}
      </Layer>
    </Std>
  );
};

// ================================================================= brand pieces
export const Logo: React.FC<{ size?: number; f?: number }> = ({ size = 160, f = 0 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.18 }}>
    <svg width={size} height={size} viewBox="0 0 160 160">
      <path d="M30 20 L 130 20 L 90 80 L 130 140 L 30 140 L 70 80 Z" fill={C.sun} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M48 128 Q 80 ${100 + Math.sin(f / 6) * 4} 112 128 Z`} fill="#c98a3a" stroke={C.ink} strokeWidth={5} />
      <circle cx={80} cy={84 + ((f * 2) % 40)} r={4} fill="#c98a3a" />
    </svg>
    <div style={{ fontFamily: TITLE, fontSize: size * 0.62, color: C.ink, letterSpacing: 2, lineHeight: 1 }}>PAGE<span style={{ color: C.red }}>SAND</span></div>
  </div>
);
export const Sting: React.FC = () => {
  const { f } = useT();
  const s = sp(f, 10, 170);
  return (
    <AbsoluteFill>
      <SandBg />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -8}deg)` }}>
        <Logo size={190} f={f} />
        <div style={{ fontFamily: HANDF, fontSize: 60, color: C.teal, marginTop: 10, opacity: interpolate(f, [8, 16], [0, 1], clamp) }}>the story of everything</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const ChapterCard: React.FC<{ n: string; title: string; f: number }> = ({ n, title, f }) => {
  const inS = sp(f, 12, 160);
  const out = interpolate(f, [70, 82], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: C.sand, transform: `translateY(${(1 - inS) * -1100 + out * 1100}px)`, borderBottom: `10px solid ${C.ink}` }}>
        <SandBg />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 10 }}>
          <div style={{ fontFamily: HANDF, fontSize: 70, color: C.teal }}>chapter {n}</div>
          <div style={{ fontFamily: TITLE, fontSize: 110, color: C.ink, textAlign: "center", maxWidth: 1600, lineHeight: 1.05 }}>{title}</div>
          <svg width={600} height={40}><path d="M10 25 Q 150 5 300 22 T 590 18" stroke={C.red} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="700" strokeDashoffset={700 * (1 - Math.min(1, f / 30))} /></svg>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EndScreen: React.FC<{ f: number }> = ({ f }) => {
  const s = sp(f, 12, 140);
  return (
    <AbsoluteFill>
      <SandBg />
      <div style={{ position: "absolute", left: 960, top: 120, transform: `translate(-50%,0) scale(${0.7 + 0.3 * s})` }}><Logo size={130} f={f} /></div>
      {/* YouTube end-screen element slots (videos placed in YouTube Studio) */}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: 180 + i * 820, top: 360 + (1 - sp(f - 6 - i * 4, 12, 140)) * 700, width: 740, height: 416, border: `8px dashed ${C.ink}55`, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HANDF, fontSize: 54, color: `${C.ink}88` }}>{i === 0 ? "next story ▶" : "more stories ▶"}</div>
      ))}
      <div style={{ position: "absolute", left: 960, top: 860, transform: `translate(-50%,0) scale(${1 + Math.sin(f / 8) * 0.03})`, background: C.red, color: C.cream, fontFamily: TITLE, fontSize: 56, padding: "12px 46px", borderRadius: 60, border: `6px solid ${C.ink}`, boxShadow: `6px 6px 0 ${C.ink}` }}>SUBSCRIBE · @Pagesand</div>
      <div style={{ position: "absolute", left: 120, top: 920 }}><At x={100} y={150} s={0.5}><Person L={BERTHA} e="happy" arms="wave" f={f} /></At></div>
      <div style={{ position: "absolute", right: 120, top: 920 }}><At x={100} y={150} s={0.5}><Person L={KARL} e="happy" arms="wave" f={f + 10} flip /></At></div>
    </AbsoluteFill>
  );
};
