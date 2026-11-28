/**
 * AI Bounce Docs – 16:9 documentary format (pilot: "The History of AI", cold open + chapter 1).
 * Narrator carries the story; the cast comments from a paper commentary booth. Paper-cutout style,
 * live camera (push-in + whip-pan with motion blur), chapter cards, a timeline strip, illustrated
 * "archive" scenes (labelled ILLUSTRATION), lower-third captions.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, random, Easing } from "remotion";
import { FONT } from "../theme";
import { WORDS, FPS, TOTAL_SEC } from "../timing";
import { P, HAND, tornPath, clamp } from "../presenter/kit";
import { Toon, CAST, type CastId } from "../cast/cast";
import type { Expr } from "../cast/rig";
import { talk } from "../presenter/Bouncy";
import { Wordmark, Ball } from "../brand/Brand";
import { mix } from "../cast/room";

export const W = 1920, H = 1080;
const segStart = (id: string) => WORDS.find((w) => w.segment === id)!.start;
const segEnd = (id: string) => Math.max(...WORDS.filter((w) => w.segment === id).map((w) => w.end));
const wordAt = (id: string, txt: string) => WORDS.find((w) => w.segment === id && w.word.toLowerCase().replace(/[^a-z0-9]/g, "") === txt)!.start;
export const END_CARD = 150;
export const DOC_MAIN = Math.ceil(TOTAL_SEC * FPS);
export const DOC_DURATION = DOC_MAIN + END_CARD;

// ---------------------------------------------------------------- building blocks
export const Paper: React.FC<{ w: number; h: number; seed: string; fill?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, seed, fill = P.paper, style, children }) => (
  <div style={{ position: "absolute", width: w, height: h, filter: "drop-shadow(10px 16px 18px #0007)", ...style }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <path d={tornPath(w, h, seed + "o", 20, 10)} fill={P.paper2} />
      <path d={tornPath(w - 22, h - 22, seed + "i", 18, 7)} transform="translate(11 11)" fill={fill} />
    </svg>
    <div style={{ position: "absolute", inset: 0, fontFamily: FONT, color: P.ink }}>{children}</div>
  </div>
);

export const Grain: React.FC<{ o?: number }> = ({ o = 0.5 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
    <filter id="dgrain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={Math.floor(useCurrentFrame() / 5)} /><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.16 0" /></filter>
    <rect width={W} height={H} filter="url(#dgrain)" />
  </svg>
);

const Vignette: React.FC<{ k?: number }> = ({ k = 0.75 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 48%, transparent 55%, rgba(0,0,0,${k}) 100%)`, pointerEvents: "none" }} />;

export const Stamp: React.FC<{ at: number; text: string; color?: string; x: number; y: number; rot?: number; size?: number }> = ({ at, text, color = P.red, x, y, rot = -8, size = 64 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0) return null;
  const s = interpolate(f, [0, 6, 10], [2.4, 0.92, 1], clamp);
  return <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${s})`, border: `7px solid ${color}`, color, borderRadius: 12, padding: "4px 22px", fontFamily: FONT, fontWeight: 900, fontSize: size, letterSpacing: 3, background: "#fbf6eadd" }}>{text}</div>;
};

/** "ILLUSTRATION" label required on illustrative scenes */
export const IllustrationTag: React.FC = () => <div style={{ position: "absolute", right: 40, top: 120, padding: "6px 16px", background: "#0009", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 24, letterSpacing: 4, borderRadius: 6 }}>ILLUSTRATION</div>;

/** lower-third name plate */
export const NamePlate: React.FC<{ at: number; name: string; sub: string }> = ({ at, name, sub }) => {
  const f = useCurrentFrame() - at;
  const s = spring({ frame: f, fps: FPS, config: { damping: 14 } });
  if (f < 0) return null;
  return (
    <div style={{ position: "absolute", left: 80, top: 760, transform: `translateX(${(1 - s) * -700}px)` }}>
      <div style={{ background: P.ink, color: P.paper, fontFamily: FONT, fontWeight: 900, fontSize: 46, padding: "10px 26px", letterSpacing: 1 }}>{name}</div>
      <div style={{ background: P.mustard, color: P.ink, fontFamily: HAND, fontWeight: 700, fontSize: 38, padding: "2px 26px", display: "inline-block" }}>{sub}</div>
    </div>
  );
};

/** timeline strip along the top: 1950 → 2026, marker slides to `year` */
export const Timeline: React.FC<{ year: number; from: number }> = ({ year, from }) => {
  const f = useCurrentFrame();
  const k = interpolate(f - from, [0, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const years = [1950, 1956, 1966, 1973, 1997, 2012, 2016, 2022, 2026];
  const x = (y: number) => 160 + ((y - 1950) / 76) * 1600;
  const cur = 1950 + (year - 1950) * k;
  return (
    <div style={{ position: "absolute", left: 0, top: 22, width: W, height: 80, opacity: interpolate(f - from, [0, 12], [0, 1], clamp) }}>
      <svg width={W} height={80}>
        <path d={tornPath(1700, 46, "tl", 24, 5)} transform="translate(110 14)" fill={P.paper} opacity={0.92} />
        <line x1={160} y1={37} x2={1760} y2={37} stroke={P.ink} strokeWidth={4} />
        {years.map((y) => <g key={y}><circle cx={x(y)} cy={37} r={y <= cur ? 9 : 6} fill={y <= cur ? P.red : P.paper2} stroke={P.ink} strokeWidth={3} /><text x={x(y)} y={74} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill={P.ink}>{y}</text></g>)}
        <path d={`M${x(cur) - 14} 4 L${x(cur) + 14} 4 L${x(cur)} 24 Z`} fill={P.red} stroke={P.ink} strokeWidth={2} />
      </svg>
    </div>
  );
};

/** commentary booth: a cast member behind a paper desk with a mic (full = close-up, else corner) */
/** where each character's face sits inside the Toon viewBox (y units, viewBox is -300..300) */
export const FACE_Y: Record<CastId, number> = { pixel: 25, lumi: -25, chip: 0, cloudy: 0, wattson: 0 };

/** commentary close-ups: tight head-and-shoulders portrait (full) or a portrait-crop corner window */
export const Booth: React.FC<{ id: CastId; expr: Expr; seg: string; full?: boolean; t: number }> = ({ id, expr, seg, full, t }) => {
  const f = useCurrentFrame();
  const c = CAST.find((x) => x.id === id)!;
  const talking = WORDS.some((w) => w.segment === seg && t >= w.start - 0.05 && t <= w.end + 0.05);
  const tk = talking ? talk(WORDS, t) : {};
  const pop = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 150 } });
  if (full) {
    const S = 1500, k = S / 460;
    const push = 1 + Math.min(1, f / 200) * 0.07;
    return (
      <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse at 60% 40%, ${mix(c.accent, "#ffffff", 0.3)}, ${mix(c.accent, "#0b0d18", 0.8)} 75%)` }}>
        {/* out-of-focus studio lights (shallow depth of field) */}
        {[...Array(14)].map((_, i) => <div key={i} style={{ position: "absolute", left: random(`bk${id}${i}`) * W, top: random(`bt${id}${i}`) * H * 0.8, width: 80 + random(`bs${id}${i}`) * 160, height: 80 + random(`bs${id}${i}`) * 160, borderRadius: "50%", background: i % 2 ? "#fff6" : `${mix(c.accent, "#ffffff", 0.5)}88`, filter: "blur(18px)", opacity: 0.5 + 0.3 * Math.sin(f / 40 + i) }} />)}
        <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "60% 40%" }}>
          <div style={{ position: "absolute", left: 1080 - S / 2, top: 560 - (300 + FACE_Y[id]) * k + (1 - pop) * 300, filter: `drop-shadow(0 0 40px ${c.accent}aa)` }}>
            <Toon id={id} expr={expr} f={Math.round(t * FPS)} size={S} yaw={-0.22} {...tk} look={{ x: -0.35, y: 0 }} />
          </div>
        </AbsoluteFill>
        {/* blurred mic in the foreground */}
        <svg width={420} height={700} style={{ position: "absolute", left: 120, top: 520, filter: "blur(6px)" }}><line x1={200} y1={200} x2={170} y2={700} stroke="#111" strokeWidth={34} /><rect x={120} y={30} width={170} height={250} rx={85} fill="#222" stroke="#000" strokeWidth={8} transform="rotate(12 205 155)" /></svg>
        <div style={{ position: "absolute", left: 80, top: 130, padding: "8px 22px", background: P.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 4 }}>● {c.name} · COMMENTARY</div>
        <Vignette k={0.55} />
      </AbsoluteFill>
    );
  }
  const S = 860, k = S / 460;
  return (
    <div style={{ position: "absolute", right: 50, top: 470 + (1 - pop) * 600, width: 460, height: 520 }}>
      <Paper w={460} h={520} seed={`pip${id}`} fill={mix(c.accent, "#0b0d18", 0.5)}>
        <div style={{ position: "absolute", left: 14, top: 14, width: 432, height: 420, overflow: "hidden", borderRadius: 10, background: `radial-gradient(circle at 50% 40%, ${mix(c.accent, "#ffffff", 0.35)}, ${mix(c.accent, "#0b0d18", 0.7)})` }}>
          <div style={{ position: "absolute", left: 216 - S / 2, top: 220 - (300 + FACE_Y[id]) * k }}>
            <Toon id={id} expr={expr} f={Math.round(t * FPS)} size={S} yaw={-0.3} {...tk} look={{ x: -0.6, y: 0 }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 20, bottom: 22, right: 20, background: P.paper, borderRadius: 8, textAlign: "center", fontWeight: 900, fontSize: 30, letterSpacing: 4, padding: "6px 0" }}>{c.name} · COMMENTARY</div>
      </Paper>
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const Summer1956: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #f6c66b 0%, #f3a95b 55%, #d98a4f 100%)" }}>
      <div style={{ position: "absolute", left: 1400, top: 90 + Math.sin(f / 30) * 6, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, #fff3b0, #f5c542)", boxShadow: "0 0 90px #ffe08a" }} />
      <svg width={W} height={H} style={{ position: "absolute" }}><path d={tornPath(2100, 420, "hill", 40, 30)} transform="translate(-90 760)" fill="#6f9a52" /><path d={tornPath(2100, 300, "hill2", 40, 24)} transform="translate(-90 860)" fill="#557d3e" /></svg>
      {/* Dartmouth-ish hall */}
      <Paper w={620} h={380} seed="hall" fill="#e9d9bd" style={{ left: 120, top: 400 }}>
        <svg width={620} height={380}><path d="M40 140 L310 30 L580 140 Z" fill="#b4483b" stroke={P.ink} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={80 + i * 98} y={180} width={50} height={80} fill="#7a9fb5" stroke={P.ink} strokeWidth={4} />)}<rect x={280} y={280} width={60} height={90} fill={P.ink} /></svg>
      </Paper>
      {/* blackboard with the plan */}
      <Paper w={760} h={420} seed="plan" fill="#2f4a3a" style={{ left: 820, top: 330 }}>
        <div style={{ position: "absolute", left: 50, top: 40, color: "#f3ead6", fontFamily: HAND, fontSize: 64, lineHeight: 1.15 }}>
          SUMMER PROJECT:<br />☐ solve intelligence<br /><span style={{ fontSize: 50 }}>time needed: 2 months</span>
        </div>
      </Paper>
      {/* ten paper scientists */}
      {[...Array(10)].map((_, i) => {
        const hop = Math.abs(Math.sin((f + i * 9) / 10)) * 22;
        return (
          <svg key={i} width={90} height={170} style={{ position: "absolute", left: 160 + i * 150, top: 800 - hop }} viewBox="0 0 30 56">
            <circle cx={15} cy={9} r={7} fill="#f1d3b3" stroke={P.ink} strokeWidth={1.5} /><path d="M4 56 L6 22 Q15 16 24 22 L26 56 Z" fill={i % 2 ? "#e8e1d2" : "#d7dfe7"} stroke={P.ink} strokeWidth={1.5} />
            <path d="M6 26 L-2 12 M24 26 L32 12" stroke={P.ink} strokeWidth={2.5} strokeLinecap="round" />
          </svg>
        );
      })}
      <Stamp at={120} text="EASY!" x={1480} y={640} rot={10} size={70} />
      <IllustrationTag />
      <div style={{ position: "absolute", left: 80, top: 120, fontFamily: FONT, fontWeight: 900, fontSize: 120, color: "#fff", textShadow: "0 8px 0 #0005" }}>1956</div>
    </AbsoluteFill>
  );
};

export const Seventy: React.FC = () => {
  const f = useCurrentFrame();
  const yr = Math.round(interpolate(f, [0, 110], [1956, 2026], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
  const season = Math.floor((yr - 1956) * 4) % 4;
  const bg = ["#9bd27a", "#f6c66b", "#e08a4f", "#cfe3f3"][season];
  return (
    <AbsoluteFill style={{ background: bg }}>
      {[...Array(40)].map((_, i) => {
        const x = random(`p${i}`) * W, y = ((random(`q${i}`) * H + f * (4 + random(`r${i}`) * 4)) % (H + 100)) - 50;
        return <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 40, transform: `rotate(${f * 3 + i * 40}deg)` }}>{["🌱", "☀️", "🍂", "❄️"][season]}</div>;
      })}
      <Paper w={760} h={560} seed="cal" style={{ left: 580, top: 240 }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120, background: P.red, color: "#fff", fontWeight: 900, fontSize: 60, textAlign: "center", lineHeight: "120px", letterSpacing: 8 }}>SUMMER?</div>
        <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontWeight: 900, fontSize: 230, fontVariantNumeric: "tabular-nums" }}>{yr}</div>
      </Paper>
      <Stamp at={95} text="70 YEARS" x={240} y={300} rot={-10} size={80} />
      <Stamp at={140} text="STILL NOT DONE" color={P.teal} x={1180} y={800} rot={6} size={64} />
    </AbsoluteFill>
  );
};

export const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 9, stiffness: 150 } });
  const ids: CastId[] = ["wattson", "chip", "lumi", "pixel", "cloudy"];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2a2350, #0b0d18)" }}>
      {[...Array(60)].map((_, i) => <div key={i} style={{ position: "absolute", left: random(`s${i}`) * W, top: random(`t${i}`) * H, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: 0.3 + 0.5 * Math.abs(Math.sin(f / 20 + i)) }} />)}
      <Paper w={1100} h={560} seed="title" style={{ left: 410, top: 90 + (1 - s) * -900, transform: `rotate(${-2 + (1 - s) * -10}deg)` }}>
        <div style={{ position: "absolute", top: 36, width: "100%", textAlign: "center" }}>
          <span style={{ background: P.red, color: "#fff", fontWeight: 900, fontSize: 32, letterSpacing: 6, padding: "6px 20px" }}>AN AI BOUNCE DOCUMENTARY</span>
        </div>
        <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontWeight: 900, fontSize: 130, lineHeight: 0.95, letterSpacing: -3 }}>THE HISTORY<br />OF AI</div>
        <div style={{ position: "absolute", top: 400, width: "100%", textAlign: "center", fontFamily: HAND, fontSize: 56, color: P.teal }}>explained by people who are literally AI</div>
      </Paper>
      <div style={{ position: "absolute", left: 80, top: 60, transform: "scale(0.32)", transformOrigin: "0 0", opacity: interpolate(f, [10, 25], [0, 1], clamp) }}><div style={{ display: "flex", alignItems: "center", gap: 30 }}><Ball size={140} /><Wordmark /></div></div>
      {ids.map((id, k) => {
        const p = spring({ frame: f - 30 - k * 5, fps: FPS, config: { damping: 8, stiffness: 190 } });
        return <div key={id} style={{ position: "absolute", left: 300 + k * 290, top: 700 + (1 - p) * 500 }}><Toon id={id} expr={(["smug", "scared", "happy", "laugh", "happy"] as Expr[])[k]} f={f + k * 11} size={260} yaw={(k - 2) * -0.12} /></div>;
      })}
      <Audio src={staticFile("brand/jingle_intro.wav")} volume={0.85} />
    </AbsoluteFill>
  );
};

export const ChapterCard: React.FC<{ n: number; year: string; title: string }> = ({ n, year, title }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 10, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ background: "#1c1a2e" }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>{[...Array(12)].map((_, i) => <path key={i} d={tornPath(2200, 90, `st${i}`, 40, 14)} transform={`translate(-140 ${i * 95})`} fill={i % 2 ? "#24213a" : "#1f1c33"} />)}</svg>
      <Paper w={1240} h={600} seed={`ch${n}`} style={{ left: 340, top: 230, transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * 8 - 1.5}deg)` }}>
        <div style={{ position: "absolute", left: 70, top: 50, fontFamily: HAND, fontSize: 64, color: P.mustard }}>chapter {n}</div>
        <div style={{ position: "absolute", left: 60, top: 110, fontWeight: 900, fontSize: 260, lineHeight: 1, color: P.red, letterSpacing: -6 }}>{year}</div>
        <div style={{ position: "absolute", left: 70, top: 400, fontWeight: 900, fontSize: 92, letterSpacing: -1 }}>{title}</div>
      </Paper>
    </AbsoluteFill>
  );
};

/** Illustrated archive: a paper-cutout figure writes on a chalkboard (generic silhouette, not a portrait) */
export const Chalkboard: React.FC<{ crossAt: number }> = ({ crossAt }) => {
  const f = useCurrentFrame();
  const q1 = "Can machines think?", q2 = "Can a machine FOOL you?";
  const n1 = Math.floor(interpolate(f, [20, 90], [0, q1.length], clamp));
  const cross = interpolate(f - crossAt, [0, 14], [0, 1], clamp);
  const n2 = Math.floor(interpolate(f - crossAt, [16, 90], [0, q2.length], clamp));
  const arm = Math.sin(f / 3) * (n1 < q1.length || (n2 > 0 && n2 < q2.length) ? 6 : 0);
  return (
    <AbsoluteFill style={{ background: "#d9c7a6", filter: "sepia(0.25)" }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>{[...Array(14)].map((_, i) => <line key={i} x1={i * 150} y1={0} x2={i * 150} y2={H} stroke="#0000000c" strokeWidth={50} />)}</svg>
      <Paper w={1240} h={640} seed="board" fill="#2e4637" style={{ left: 120, top: 150 }}>
        <div style={{ position: "absolute", left: 70, top: 90, color: "#f3ead6", fontFamily: HAND, fontSize: 110, lineHeight: 1.2 }}>
          <span style={{ position: "relative" }}>{q1.slice(0, n1)}
            {cross > 0 && <svg width={900} height={140} style={{ position: "absolute", left: -10, top: -10, overflow: "visible" }}><path d={`M0 70 L${880 * cross} ${60 + 20 * cross}`} stroke="#ff8a7a" strokeWidth={14} strokeLinecap="round" /></svg>}
          </span><br />
          <span style={{ color: "#ffe08a" }}>{q2.slice(0, n2)}</span>
        </div>
        <div style={{ position: "absolute", right: 40, bottom: 26, color: "#f3ead6aa", fontFamily: HAND, fontSize: 40 }}>Manchester, 1950</div>
      </Paper>
      {/* paper-cutout figure with chalk */}
      <svg width={420} height={760} viewBox="0 0 140 250" style={{ position: "absolute", left: 1400, top: 300 }}>
        <circle cx={70} cy={40} r={26} fill="#e9c9a6" stroke={P.ink} strokeWidth={3} />
        <path d="M44 32 Q70 6 96 32 L96 26 Q70 0 44 26 Z" fill="#4a3426" />
        <path d="M30 250 L36 92 Q70 70 104 92 L110 250 Z" fill="#6b5b4b" stroke={P.ink} strokeWidth={3} />
        <path d="M58 86 L70 120 L82 86" fill="#f3ead6" stroke={P.ink} strokeWidth={2} />
        <g transform={`rotate(${-35 + arm} 40 100)`}><path d="M40 100 L-20 70" stroke="#6b5b4b" strokeWidth={16} strokeLinecap="round" /><rect x={-34} y={60} width={16} height={8} fill="#fff" transform="rotate(-30 -26 64)" /></g>
      </svg>
      <IllustrationTag />
      <Grain o={0.7} />
      <Vignette k={0.6} />
    </AbsoluteFill>
  );
};

export const ImitationGame: React.FC = () => {
  const f = useCurrentFrame();
  const bubbles: [string, "L" | "R", number][] = [["Hi! Are you human?", "L", 10], ["Of course. I love… breathing.", "R", 50], ["What's 2+2?", "L", 100], ["4. Also: I am definitely not a robot.", "R", 140]];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #cfe3f3, #a9c9e3)" }}>
      <Paper w={1300} h={760} seed="imit" style={{ left: 90, top: 150 }}>
        <div style={{ position: "absolute", left: 60, top: 30, fontWeight: 900, fontSize: 64 }}>The Imitation Game</div>
        <div style={{ position: "absolute", left: 64, top: 108, fontFamily: HAND, fontSize: 44, color: P.mustard }}>human or machine? you decide.</div>
        <div style={{ position: "absolute", left: 60, top: 190, right: 60, bottom: 40, display: "flex", flexDirection: "column", gap: 22 }}>
          {bubbles.map(([txt, side, at], i) => {
            const s = spring({ frame: f - at, fps: FPS, config: { damping: 12 } });
            return f >= at ? (
              <div key={i} style={{ alignSelf: side === "L" ? "flex-start" : "flex-end", maxWidth: 760, transform: `scale(${s})`, transformOrigin: side === "L" ? "left" : "right", background: side === "L" ? "#fff" : "#d8f0e3", border: `5px solid ${P.ink}`, borderRadius: 30, padding: "16px 28px", fontWeight: 800, fontSize: 44 }}>
                {side === "R" && <span style={{ color: P.muted }}>? </span>}{txt}
              </div>
            ) : null;
          })}
        </div>
      </Paper>
      <Stamp at={250} text="PASSES ✓" color={P.green} x={980} y={760} rot={-8} size={66} />
    </AbsoluteFill>
  );
};

export const GroupChat: React.FC = () => {
  const f = useCurrentFrame();
  const msgs: [string, string, number][] = [["Mom", "who ate my sandwich", 0], ["Dad", "not me", 14], ["🤖 Toaster", "As a human, I also did not eat it.", 30], ["Mom", "...", 60]];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg, #f4d3e6, #d9c8f3)" }}>
      <div style={{ position: "absolute", left: 420, top: 110, width: 560, height: 820, background: "#1b1b1f", borderRadius: 60, padding: 26, boxShadow: "20px 30px 40px #0006", transform: `rotate(-4deg) translateY(${interpolate(f, [0, 14], [400, 0], clamp)}px)` }}>
        <div style={{ background: "#f6f2ea", width: "100%", height: "100%", borderRadius: 40, padding: "30px 24px", fontFamily: FONT }}>
          <div style={{ textAlign: "center", fontWeight: 900, fontSize: 34, marginBottom: 24 }}>FAMILY CHAT 👨‍👩‍👧</div>
          {msgs.map(([who, txt, at], i) => f >= at && (
            <div key={i} style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: P.muted }}>{who}</div>
              <div style={{ display: "inline-block", background: who.includes("🤖") ? "#ffe9a8" : "#fff", border: `4px solid ${P.ink}`, borderRadius: 22, padding: "10px 18px", fontWeight: 800, fontSize: 32 }}>{txt}</div>
            </div>
          ))}
        </div>
      </div>
      <Stamp at={70} text="TURING TEST: FAILED" x={1000} y={260} rot={8} size={52} />
    </AbsoluteFill>
  );
};

export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2a2350, #0b0d18)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${0.55 * spring({ frame: f, fps: FPS, config: { damping: 10 } })})` }}><div style={{ display: "flex", alignItems: "center", gap: 30 }}><Ball size={140} /><Wordmark bounceIn /></div></div>
      <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 900, fontSize: 70, color: "#fff" }}>FULL DOCUMENTARY <span style={{ color: "#3fe0d0" }}>COMING SOON</span></div>
      <div style={{ marginTop: 14, fontFamily: HAND, fontSize: 54, color: "#ffe08a" }}>8½ minutes · 70 years · 2 AI winters · 1 cat</div>
      <Audio src={staticFile("brand/jingle_outro.wav")} volume={0.75} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- captions (16:9 lower third)
type Chunk = { words: typeof WORDS; start: number; end: number };
const CH: Chunk[] = (() => {
  const out: Chunk[] = []; let cur: typeof WORDS = [];
  WORDS.forEach((w, i) => {
    if (w.display) cur.push(w);
    const brk = /[.,:;!?]$/.test(w.word) || cur.length >= 4 || i === WORDS.length - 1 || WORDS[i + 1]?.segment !== w.segment;
    if (brk && cur.length) { out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end }); cur = []; }
  });
  return out;
})();
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = CH.findIndex((c, k) => t >= c.start - 0.05 && t < (CH[k + 1]?.start ?? 1e9) - 0.05);
  const c = CH[i];
  if (!c || t > c.end + 0.5) return null;
  return (
    <div style={{ position: "absolute", left: 300, right: 300, top: 968, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 20px", fontFamily: FONT }}>
      {c.words.map((w, k) => {
        const on = t >= w.start - 0.02, act = on && t < w.end + 0.06;
        return <span key={k} style={{ fontSize: 64, fontWeight: 900, color: w.keyword ? "#3fe0d0" : "#fff", WebkitTextStroke: "11px #0a0a0a", paintOrder: "stroke fill", textShadow: "0 6px 0 #000", opacity: on ? 1 : 0.55, transform: `scale(${act ? 1.06 : 1})`, display: "inline-block" }}>{w.display.replace(/[,:;]+$/, "")}</span>;
      })}
    </div>
  );
};

// ---------------------------------------------------------------- timeline of scenes
type Scene = { t: number; C: React.FC; booth?: { id: CastId; expr: Expr; seg: string; full?: boolean }; timeline?: number };

export const DocPilot: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const TITLE = segEnd("c1") + 0.15, CH1 = segStart("ch1a");
  const CROSS = Math.round((wordAt("ch1b", "then") - segStart("ch1b")) * FPS);
  const SC: Scene[] = [
    { t: 0, C: Summer1956 },
    { t: segStart("w1") - 0.1, C: () => null, booth: { id: "wattson", expr: "smug", seg: "w1", full: true } },
    { t: segStart("cold2") - 0.1, C: Seventy },
    { t: segStart("c1") - 0.1, C: () => null, booth: { id: "chip", expr: "scared", seg: "c1", full: true } },
    { t: TITLE, C: TitleCard },
    { t: CH1 - 0.2, C: () => <ChapterCard n={1} year="1950" title="Can machines think?" />, timeline: 1950 },
    { t: segStart("ch1b") - 0.1, C: () => <><Chalkboard crossAt={CROSS} /><NamePlate at={30} name="ALAN TURING" sub="mathematician · codebreaker" /></>, timeline: 1950 },
    { t: segStart("l1") - 0.1, C: ImitationGame, booth: { id: "lumi", expr: "happy", seg: "l1" }, timeline: 1950 },
    { t: segStart("p1") - 0.1, C: GroupChat, booth: { id: "pixel", expr: "laugh", seg: "p1" }, timeline: 1950 },
  ];
  const ci = Math.max(0, SC.findIndex((s, i) => s.t <= t && (SC[i + 1]?.t ?? 1e9) > t));
  const lf = f - Math.round(SC[ci].t * FPS);
  const whip = Math.pow(1 - Math.min(1, lf / 10), 3) * (ci > 0 ? 1 : 0.6);
  const dir = ci % 2 ? 1 : -1;
  const push = 1 + 0.04 * Math.min(1, lf / 240);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><defs><filter id="dwhip" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${(whip * 40).toFixed(1)} 0`} /></filter></defs></svg>
      <AbsoluteFill style={{ filter: whip > 0.02 ? "url(#dwhip)" : undefined, transform: `translateX(${-dir * whip * 500}px) scale(${push})` }}>
        {SC.map((s, i) => {
          const from = Math.round(s.t * FPS), to = i + 1 < SC.length ? Math.round(SC[i + 1].t * FPS) : DOC_MAIN;
          return (
            <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
              <s.C />
              {s.booth && <Booth {...s.booth} t={t} />}
              {s.timeline && <Timeline year={s.timeline} from={0} />}
              {i > 0 && <Audio src={staticFile(i % 2 ? "whoosh.wav" : "pop.wav")} volume={0.45} />}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Captions t={t} />
      <Audio src={staticFile("voiceover.mp3")} />
      <Audio src={staticFile("music.wav")} volume={0.55} />
    </AbsoluteFill>
  );
};

export const DocPilotFull: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={DOC_MAIN}><DocPilot /></Sequence>
    <Sequence from={DOC_MAIN - 10}><EndCard /></Sequence>
  </AbsoluteFill>
);
