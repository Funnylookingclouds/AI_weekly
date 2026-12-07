/** Pagesand style-shift pilot: "From 4 km/h to 412" – every era has its own look, light, narrator and music.
 * Ink wash (1769/1888) → silent film (1896–1913) → 1950s limited animation → 80s cel anime on VHS → Swiss motion graphics (today)
 * → cinematic close. Cold open flashes through all of them. */
import { HybridInsert, HybridSfx, insertLight } from "./hybrid";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { F, W, H, FPS, clamp, lerp, wf, sf, eraAt, eraStart, eraVoice, ERA_IDS, EraId, PILOT_DURATION, WORDS, Word, MISHAPS, META, rnd, roll, Easing, LAST_WORD, TRANS, ENDSCREEN, isSandy } from "./core";
import { Sandy, SANDY_FONT } from "./sandy";
import { InkDefs, InkEra, INK } from "./ink";
import { SilentDefs, SilentEra, SIL } from "./silent";
import { FiftiesEra, MC } from "./fifties";
import { EightiesEra, NEO, VHS } from "./eighties";
import { TodayEra, MOD, Hypercar } from "./today";
import { SeventiesEra, P70 } from "./seventies";
import { NinetiesEra, N90 } from "./nineties";
import { Y2KEra, Y2K, Wallpaper } from "./y2k";
import { CineEra } from "./cine";

export { PILOT_DURATION };

// ------------------------------------------------------------------ cold open: a flash through every era, then the title sting
const ColdOpen: React.FC = () => {
  const f = useCurrentFrame();
  const S = "cold_01";
  const A = { years: wf(S, "years"), walking: wf(S, "walking"), four: wf(S, "four"), crashed: wf(S, "crashed"), blew: wf(S, "blew"), crushed: wf(S, "crushed"),
    failed: wf(S, "failed"), moose: wf(S, "moose"), ten: wf(S, "ten"), every: wf(S, "every"), better: wf(S, "better"), title: META.segments.find((x) => x.id === S)!.end * FPS + 4 };
  const looks = [
    { bg: INK.paper, fg: INK.ink, font: F.brush }, { bg: SIL.paper, fg: SIL.ink, font: F.fell }, { bg: MC.teal, fg: MC.cream, font: F.paci }, { bg: P70.orange, fg: P70.cream, font: F.groovy },
    { bg: NEO.purple, fg: "#fff", font: F.mono }, { bg: N90.bg2, fg: N90.yellow, font: F.bungee }, { bg: Y2K.sky1, fg: "#fff", font: F.pixel }, { bg: MOD.bg, fg: MOD.sig, font: F.grot },
  ];
  const years = ["1769", "1896", "1959", "1973", "1981", "1997", "2008", "2026"];
  const flash = f < A.years + 6 ? Math.min(7, Math.floor(f / ((A.years + 6) / 8))) : -1;
  const L = flash >= 0 ? looks[flash] : null;
  const shk = f >= A.ten && f < A.every ? Math.max(0, 1 - (f - A.ten) / 14) : 0;
  const stampK = (a: number) => interpolate(f - a, [0, 4, 8], [2.2, 0.95, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#050505", transform: `translate(${Math.sin(f * 2.3) * 22 * shk}px, ${Math.cos(f * 3.1) * 14 * shk}px)` }}>
      {L && <AbsoluteFill style={{ background: L.bg, alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: L.font, fontSize: flash === 6 ? 200 : 300, color: L.fg }}>{years[flash]}</div></AbsoluteFill>}
      {f >= A.years + 6 && f < A.walking && <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: F.grot, fontWeight: 700, fontSize: 280, color: "#fff", letterSpacing: -12, transform: `scale(${1.15 - lerp(f, A.years + 6, A.walking, 0, 0.15)})` }}>250 <span style={{ color: MOD.sig }}>YEARS</span></div></AbsoluteFill>}
      {f >= A.walking && f < A.four && <AbsoluteFill style={{ background: INK.paper, alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: F.brush, fontSize: 280, color: INK.ink, filter: "url(#inkEdge)" }}>4 km/h</div><div style={{ fontFamily: F.brush, fontSize: 60, color: INK.seal }}>walking pace</div></AbsoluteFill>}
      {f >= A.four && f < A.crashed && (
        <AbsoluteFill style={{ background: MOD.bg, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          {[...Array(12)].map((_, i) => { const k = ((f - A.four) * 0.06 + i / 12) % 1; return <div key={i} style={{ position: "absolute", left: -400 + k * 2800, top: 120 + i * 75, width: 380, height: i % 2 ? 3 : 8, background: MOD.sig, opacity: 0.8 }} />; })}
          <div style={{ fontFamily: F.grot, fontWeight: 700, fontSize: 300, color: "#fff", letterSpacing: -14 }}>{roll(f, A.four, A.four + 30, 4, 412)}<span style={{ fontSize: 110, color: MOD.sig }}> km/h</span></div>
        </AbsoluteFill>
      )}
      {f >= A.crashed && f < A.blew && <AbsoluteFill style={{ background: INK.paper, alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: F.brush, fontSize: 230, color: INK.seal, filter: "url(#inkEdge)", transform: `rotate(-6deg) scale(${stampK(A.crashed)})` }}>CRASH!</div></AbsoluteFill>}
      {f >= A.blew && f < A.crushed && <AbsoluteFill style={{ background: SIL.paper, alignItems: "center", justifyContent: "center", filter: "sepia(0.5)" }}><div style={{ fontFamily: F.lime, fontSize: 230, color: SIL.ink, transform: `rotate(4deg) scale(${stampK(A.blew)})` }}>BOOM!</div></AbsoluteFill>}
      {f >= A.crushed && f < A.failed && (
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${Y2K.sky1}, ${Y2K.sky2})`, alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 900, borderRadius: "14px 14px 6px 6px", overflow: "hidden", border: "3px solid #a8261a", background: Y2K.body, transform: `scale(${stampK(A.crushed)})`, boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }}>
            <div style={{ height: 60, background: "linear-gradient(180deg,#ff8a6a 0%,#e2452f 45%,#b52a17 100%)", fontFamily: F.aero, fontWeight: 900, fontSize: 32, color: "#fff", padding: "10px 20px" }}>Error</div>
            <div style={{ padding: "40px 40px 50px", fontFamily: F.aero, fontWeight: 900, fontSize: 90, color: Y2K.ink }}>✖ CRUSHED</div>
          </div>
        </AbsoluteFill>
      )}
      {f >= A.failed && f < A.ten && <AbsoluteFill style={{ background: N90.bg2, alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: F.bungee, fontSize: f >= A.moose ? 240 : 150, color: N90.yellow, textShadow: `8px 8px 0 ${N90.pink}, 0 0 40px ${N90.purple}`, transform: `rotate(-5deg)` }}>{f >= A.moose ? "MOOSE?!" : "FAILED"}</div></AbsoluteFill>}
      {f >= A.ten && f < A.every && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: F.slab, fontSize: 210, color: "#efe2c4", letterSpacing: 6, transform: `rotate(-4deg) scale(${stampK(A.ten)})`, textShadow: "8px 8px 0 #d9483b" }}>10 DISASTERS.</div>
        </AbsoluteFill>
      )}
      {f >= A.every && f < A.title && (() => {
        const k = Math.min(9, Math.floor((f - A.every) / 4));
        return <AbsoluteFill style={{ background: "#0d0b09", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", flexWrap: "wrap", width: 1400, gap: 20, justifyContent: "center" }}>{[...Array(10)].map((_, i) => <div key={i} style={{ width: 240, height: 120, border: "5px solid #d9483b", color: "#efe2c4", fontFamily: F.slab, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", opacity: i <= k ? 1 : 0.1, transform: `rotate(${(i % 3 - 1) * 3}deg)` }}>#{i + 1}</div>)}</div>
          {f >= A.better && <div style={{ position: "absolute", bottom: 170, fontFamily: F.slab, fontSize: 90, color: MOD.sig, letterSpacing: 8 }}>= BETTER CARS</div>}
        </AbsoluteFill>;
      })()}
      {f >= A.title && (
        <AbsoluteFill style={{ background: "#efe2c4", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: F.slab, fontSize: 52, letterSpacing: 18, color: "#d9483b", opacity: lerp(f, A.title, A.title + 8, 0, 1) }}>PAGESAND PRESENTS</div>
          <div style={{ fontFamily: F.slab, fontSize: 230, color: "#1f1b16", letterSpacing: 10, lineHeight: 1, transform: `scale(${interpolate(f - A.title - 6, [0, 5, 10], [1.8, 0.96, 1], clamp)})`, opacity: f >= A.title + 6 ? 1 : 0, textShadow: "10px 10px 0 #f2b632" }}>THE CAR</div>
          <div style={{ fontFamily: F.slab, fontSize: 58, color: "#1f6f78", letterSpacing: 8, marginTop: 20, opacity: lerp(f, A.title + 16, A.title + 26, 0, 1) }}>250 YEARS OF MISHAPS</div>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><g transform={`translate(1680 ${1000 + (1 - Math.min(1, Math.max(0, (f - A.title - 20) / 10))) * 500})`}><Sandy era="brand" f={f} s={0.9} wave /></g></svg>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 4px)", pointerEvents: "none", opacity: f >= A.title ? 0 : 1 }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ chapter cards (each era opens with one, in its own style)
const CHAP: Partial<Record<EraId, { n: number; years: string; t: string }>> = {
  ink: { n: 1, years: "1769 – 1888", t: "The Wagon That Hit a Wall" }, silent: { n: 2, years: "1896 – 1927", t: "Faster Than Walking (Barely)" }, fifties: { n: 3, years: "1950s – 60s", t: "Fins, Belts and a Book" },
  seventies: { n: 4, years: "1970s", t: "Peace, Love and Empty Tanks" }, eighties: { n: 5, years: "1980s", t: "The Future Arrives (and Goes Broke)" }, nineties: { n: 6, years: "1990s", t: "The Moose Test" },
  y2k: { n: 7, years: "2000s", t: "The Crusher and the Robots" }, today: { n: 8, years: "TODAY", t: "Then Versus Now" },
};
const ChapterCard: React.FC<{ era: EraId; f: number }> = ({ era, f }) => {
  const c = CHAP[era]; if (!c) return null;
  const a = eraStart(era) + (era === "ink" ? 6 : 14), b = eraVoice(era) - 4;
  if (f < a || f >= b) return null;
  const k = interpolate(f, [a, a + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const out = interpolate(f, [b - 8, b], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const title = c.t;
  const sty: Record<string, { bg: string; fg: string; acc: string; font: string; sub: string; extra?: React.CSSProperties }> = {
    ink: { bg: INK.paper, fg: INK.ink, acc: INK.seal, font: F.brush, sub: F.brush },
    silent: { bg: "#0d0a07", fg: SIL.light, acc: "#f3d27a", font: F.fell, sub: F.fell, extra: { border: `6px double ${SIL.light}` } },
    fifties: { bg: MC.teal, fg: MC.cream, acc: MC.mustard, font: F.paci, sub: F.fred },
    seventies: { bg: P70.orange, fg: P70.cream, acc: P70.brown, font: F.groovy, sub: F.groovy },
    eighties: { bg: NEO.night, fg: "#fff", acc: NEO.magenta, font: F.orb, sub: F.orb, extra: { textShadow: `0 0 20px ${NEO.magenta}, 0 0 50px ${NEO.magenta}` } },
    nineties: { bg: N90.bg2, fg: N90.yellow, acc: N90.pink, font: F.bungee, sub: F.bungee },
    y2k: { bg: Y2K.sky1, fg: "#fff", acc: "#ffe24a", font: F.aero, sub: F.pixel },
    today: { bg: MOD.bg, fg: MOD.fg, acc: MOD.sig, font: F.grot, sub: F.grot },
  };
  const S = sty[era];
  return (
    <AbsoluteFill style={{ background: S.bg, alignItems: "center", justifyContent: "center", transform: `translateY(${-out * H}px)` }}>
      <div style={{ fontFamily: S.sub, fontSize: 44, letterSpacing: 14, color: S.acc, opacity: k }}>CHAPTER {c.n}</div>
      <div style={{ fontFamily: S.font, fontWeight: era === "today" || era === "y2k" ? 900 : undefined, fontSize: era === "eighties" || era === "nineties" ? 92 : 120, color: S.fg, textAlign: "center", maxWidth: 1600, lineHeight: 1.1, marginTop: 18, transform: `scale(${0.6 + 0.4 * k})`, padding: era === "silent" ? "20px 50px" : undefined, ...(S.extra ?? {}) }}>{era === "eighties" || era === "nineties" || era === "today" ? title.toUpperCase() : title}</div>
      <div style={{ fontFamily: S.sub, fontSize: 52, letterSpacing: 10, color: S.acc, marginTop: 26, opacity: k }}>{c.years}</div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><g transform={`translate(1700 ${1060 + (1 - k) * 400})`}><Sandy era={era} f={f} s={0.7} wave /></g></svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ era-in transitions (first TRANS frames of each era)
const TransIn: React.FC<{ era: EraId; f: number }> = ({ era, f }) => {
  const k = f - eraStart(era);
  if (k < 0 || k > TRANS + 6) return null;
  if (era === "ink") { // an ink drop blooms open from black
    const r = interpolate(k, [0, 22], [0, 140], { ...clamp, easing: Easing.in(Easing.quad) });
    return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, transparent ${r}%, #050505 ${r + 3}%)` }} />;
  }
  if (era === "silent") { // film burn + leader countdown
    const burn = interpolate(k, [0, 8, 14], [0, 1, 0], clamp);
    return <>
      {k < 16 && <AbsoluteFill style={{ background: "#0a0806", alignItems: "center", justifyContent: "center", opacity: interpolate(k, [10, 16], [1, 0], clamp) }}>
        <svg width={600} height={600}><circle cx={300} cy={300} r={260} fill="none" stroke="#d8cfb8" strokeWidth={6} /><circle cx={300} cy={300} r={200} fill="none" stroke="#d8cfb8" strokeWidth={3} />
          <path d={`M300 300 L300 40 A260 260 0 ${k % 8 > 4 ? 1 : 0} 1 ${300 + Math.sin((k % 8) / 8 * Math.PI * 2) * 260} ${300 - Math.cos((k % 8) / 8 * Math.PI * 2) * 260} Z`} fill="#d8cfb8" opacity={0.25} />
          <text x={300} y={370} textAnchor="middle" fontFamily={F.fell} fontSize={220} fill="#d8cfb8">{3 - Math.min(2, Math.floor(k / 5))}</text></svg>
      </AbsoluteFill>}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 60% 40%, #fff3c4 0%, #ff9a2e 30%, #5a1a00 60%, transparent 75%)", opacity: burn, mixBlendMode: "screen" }} />
    </>;
  }
  if (era === "fifties") return <AbsoluteFill style={{ background: "#fff", opacity: interpolate(k, [0, 6], [1, 0], clamp) }} />;
  if (era === "eighties") { // CRT power-on
    const lineH = interpolate(k, [0, 6, 14], [2, 2, H], { ...clamp, easing: Easing.in(Easing.cubic) }), lineW = interpolate(k, [0, 6], [0, W], clamp);
    return k < 16 ? <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}><div style={{ width: lineW, height: lineH, background: k < 12 ? "#fff" : "transparent", boxShadow: "0 0 60px #fff" }} /></AbsoluteFill> : null;
  }
  if (era === "seventies") { // melting rainbow goo bands pour down over the screen
    const cols = [P70.pink, P70.orange, P70.mustard, P70.avocado, P70.teal];
    return <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs><filter id="goo"><feGaussianBlur stdDeviation="18" /><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -12" /></filter></defs>
      {cols.map((c, i) => { const y = interpolate(k, [i * 2.5, i * 2.5 + 24], [-1500, 1400], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        return <g key={i} filter="url(#goo)"><rect x={-40} y={y} width={W + 80} height={1200} fill={c} />{[...Array(16)].map((_, j) => <circle key={j} cx={j * 128 + 40} cy={y + 1200 + rnd(`dr${i}${j}`) * 90} r={40 + rnd(`dq${i}${j}`) * 40} fill={c} />)}</g>; })}
    </svg>;
  }
  if (era === "nineties") { // glitter explosion + strobe
    return <>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(k, [0, 2, 5, 7, 10, 18], [0, 1, 0.2, 0.9, 0.3, 0], clamp) }} />
      <svg width={W} height={H} style={{ position: "absolute" }}>{k < 26 && [...Array(70)].map((_, i) => { const a = rnd(`ga${i}`) * Math.PI * 2, d = k * (20 + rnd(`gd${i}`) * 40); return <path key={i} d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1 Z" transform={`translate(${960 + Math.cos(a) * d} ${540 + Math.sin(a) * d}) scale(${(1 - k / 26) * (16 + rnd(`gs${i}`) * 26)})`} fill={[N90.pink, N90.cyan, N90.yellow, "#fff"][i % 4]} />; })}</svg>
    </>;
  }
  if (era === "y2k") { // boot screen: loading bar on black → fade up
    return k < 22 ? <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", opacity: interpolate(k, [16, 22], [1, 0], clamp) }}>
      <div style={{ fontFamily: F.aero, fontWeight: 900, fontSize: 64, color: "#fff", fontStyle: "italic", letterSpacing: 2 }}>the 2000s<span style={{ color: "#ff8a3d", fontSize: 40, verticalAlign: "super" }}> ™</span></div>
      <div style={{ marginTop: 40, width: 300, height: 26, border: "3px solid #888", borderRadius: 6, overflow: "hidden", position: "relative" }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", top: 3, left: ((k * 14 + i * 26) % 340) - 40, width: 18, height: 14, borderRadius: 3, background: "linear-gradient(180deg,#9cf,#26f)" }} />)}
      </div>
    </AbsoluteFill> : null;
  }
  if (era === "today") { // digital glitch → white snap
    return <>
      {k < 8 && [...Array(14)].map((_, i) => <div key={i} style={{ position: "absolute", left: rnd(`tg${k}${i}`) * W, top: rnd(`th${k}${i}`) * H, width: 100 + rnd(`tw${k}${i}`) * 500, height: 20 + rnd(`tz${k}${i}`) * 80, background: [NEO.magenta, NEO.cyan, "#fff", "#000"][i % 4] }} />)}
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(k, [6, 8, 14], [0, 1, 0], clamp) }} />
    </>;
  }
  return <AbsoluteFill style={{ background: "#000", opacity: interpolate(k, [0, 24], [1, 0], clamp) }} />;
};

// ------------------------------------------------------------------ mishap stamps, each in its era's style
const MishapStamp: React.FC<{ f: number }> = ({ f }) => {
  const pos: Record<number, [number, number, number]> = { 1: [1000, 250, -6], 2: [760, 210, 5], 3: [960, 880, -4], 4: [760, 220, -7], 5: [900, 150, -5], 6: [720, 560, -6], 7: [330, 560, -6], 8: [1320, 640, -5], 9: [600, 850, 0], 10: [700, 880, 3] };
  return <>{MISHAPS().map((m) => {
    const k = f - m.at; if (k < 0 || k > 54) return null;
    const s = interpolate(k, [0, 4, 8], [2.4, 0.92, 1], clamp), o = interpolate(k, [44, 54], [1, 0], clamp);
    const [x, y, r] = pos[m.n];
    const sty: React.CSSProperties = m.era === "ink" ? { background: INK.seal, color: INK.paper, fontFamily: F.brush, boxShadow: `inset 0 0 0 6px ${INK.paper}`, mixBlendMode: "multiply", filter: "url(#inkEdge)" }
      : m.era === "silent" ? { background: SIL.light, color: SIL.ink, fontFamily: F.lime, border: `7px double ${SIL.ink}` }
      : m.era === "fifties" ? { background: "#d6342c", color: MC.cream, fontFamily: F.fred, fontWeight: 700, border: `6px solid ${MC.ink}`, borderRadius: 60 }
      : m.era === "seventies" ? { background: P70.rust, color: P70.cream, fontFamily: F.groovy, border: `6px solid ${P70.ink}`, borderRadius: 50, boxShadow: `10px 10px 0 ${P70.mustard}` }
      : m.era === "nineties" ? { background: N90.ink, color: N90.yellow, fontFamily: F.bungee, border: `5px solid ${N90.pink}`, boxShadow: `0 0 30px ${N90.pink}, 8px 8px 0 ${N90.cyan}` }
      : m.era === "y2k" ? { background: "linear-gradient(180deg,#ff8a6a 0%,#e2452f 50%,#b52a17 100%)", color: "#fff", fontFamily: F.aero, fontWeight: 900, border: "4px solid #fff", borderRadius: 16, boxShadow: "0 12px 30px rgba(0,0,0,0.4)" }
      : { background: "rgba(20,7,46,0.85)", color: "#fff", fontFamily: F.orb, fontWeight: 900, border: `4px solid #ff2d2d`, boxShadow: "0 0 30px #ff2d2d, inset 0 0 20px #ff2d2d" };
    return <div key={m.n} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${s})`, opacity: o, padding: "10px 34px", fontSize: 64, letterSpacing: 3, whiteSpace: "nowrap", ...sty }}>{m.era === "y2k" ? "⚠ " : ""}MISHAP #{m.n}</div>;
  })}</>;
};

// ------------------------------------------------------------------ captions, styled per era
type G = { s: number; e: number; words: Word[]; seg: string };
const GROUPS: G[] = (() => {
  const out: G[] = []; let cur: Word[] = [];
  WORDS.forEach((w, i) => {
    if (isSandy(w.segment) || w.segment === "end_cta") return;
    cur.push(w);
    const next = WORDS[i + 1];
    if (cur.length >= 3 || /[.,!?;:…]$/.test(w.display) || !next || next.segment !== w.segment || isSandy(next.segment)) { out.push({ s: cur[0].start, e: cur[cur.length - 1].end, words: cur, seg: w.segment }); cur = []; }
  });
  return out;
})();
const Captions: React.FC<{ f: number; light?: boolean }> = ({ f, light }) => {
  const t = f / FPS;
  const g = GROUPS.find((x) => t >= x.s - 0.05 && t <= x.e + 0.2);
  if (!g) return null;
  const era = g.seg.split("_")[0] as EraId;
  const base: React.CSSProperties = { position: "absolute", left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, pointerEvents: "none" };
  const st = (w: Word, on: boolean, act: boolean): React.CSSProperties => {
    if (light) return { fontFamily: F.brush, fontSize: 70, color: w.keyword ? "#f2b632" : "#fbf4e2", WebkitTextStroke: "9px #13110f", paintOrder: "stroke", opacity: on ? 1 : 0.5, borderBottom: act ? "5px solid #f2b632" : "5px solid transparent" } as React.CSSProperties;
    switch (era) {
      case "ink": return { fontFamily: F.brush, fontSize: 70, color: w.keyword ? INK.seal : INK.ink, opacity: on ? 0.95 : 0.35, borderBottom: act ? `5px solid ${INK.seal}` : "5px solid transparent" };
      case "silent": return { fontFamily: F.fell, fontSize: 60, color: w.keyword ? "#f3d27a" : SIL.light, opacity: on ? 1 : 0.45, borderBottom: act ? `3px solid ${SIL.light}` : "3px solid transparent" };
      case "fifties": return { fontFamily: F.fred, fontWeight: 700, fontSize: 60, color: w.keyword ? MC.salmon : MC.ink, opacity: on ? 1 : 0.4, borderBottom: act ? `6px solid ${MC.teal}` : "6px solid transparent" };
      case "eighties": return { fontFamily: F.orb, fontWeight: 700, fontSize: 56, color: "#fff", opacity: on ? 1 : 0.4, textShadow: `0 0 10px ${w.keyword ? NEO.cyan : NEO.magenta}, 0 0 24px ${w.keyword ? NEO.cyan : NEO.magenta}`, borderBottom: act ? `4px solid ${NEO.cyan}` : "4px solid transparent" };
      case "seventies": return { fontFamily: F.groovy, fontSize: 58, color: w.keyword ? P70.rust : P70.brown, opacity: on ? 1 : 0.4, borderBottom: act ? `5px solid ${P70.orange}` : "5px solid transparent" };
      case "nineties": return { fontFamily: F.bungee, fontSize: 54, color: w.keyword ? N90.yellow : "#fff", opacity: on ? 1 : 0.4, textShadow: `3px 3px 0 ${N90.pink}, 0 0 18px ${N90.purple}`, borderBottom: act ? `5px solid ${N90.cyan}` : "5px solid transparent" };
      case "y2k": return { fontFamily: F.aero, fontWeight: 900, fontSize: 56, color: w.keyword ? "#ffe24a" : "#fff", opacity: on ? 1 : 0.5, textShadow: "1px 2px 0 rgba(0,0,0,0.4)", borderBottom: act ? "4px solid #fff" : "4px solid transparent" };
      case "today": return { fontFamily: F.grot, fontWeight: 700, fontSize: 62, color: act ? MOD.bg : "#fff", background: act ? MOD.sig : "transparent", padding: "0 10px", opacity: on ? 1 : 0.4 };
      case "end": return { fontFamily: F.cin, fontSize: 46, letterSpacing: 6, color: w.keyword ? "#9cc6ff" : "#efeadf", opacity: on ? 1 : 0.35, textTransform: "uppercase" };
      default: return { fontFamily: F.grot, fontWeight: 700, fontSize: 62, color: w.keyword ? MOD.sig : "#fff", opacity: on ? 1 : 0.5, padding: "0 12px", background: "rgba(0,0,0,0.75)" };
    }
  };
  const wrap: Record<string, React.CSSProperties> = {
    ink: { top: 958 }, silent: { top: 975 }, seventies: { top: 950 }, nineties: { top: 960 }, y2k: { top: 965 }, fifties: { top: 950 }, eighties: { top: 965 }, today: { top: 955 }, end: { top: 978 }, cold: { top: 960 },
  };
  const box: Record<string, React.CSSProperties> = {
    silent: { background: "rgba(10,8,6,0.82)", padding: "4px 30px 10px", border: `2px solid ${SIL.light}` },
    seventies: { background: P70.cream, padding: "0 34px 8px", borderRadius: 40, border: `5px solid ${P70.ink}`, boxShadow: `7px 6px 0 ${P70.orange}` },
    y2k: { background: "linear-gradient(180deg, #7fb6ff 0%, #3a86f5 45%, #1747b8 100%)", padding: "2px 34px 8px", borderRadius: 30, border: "3px solid #fff", boxShadow: "0 8px 20px rgba(0,0,0,0.35)" },
    fifties: { background: MC.cream, padding: "2px 34px 8px", borderRadius: 60, border: `5px solid ${MC.ink}`, boxShadow: `7px 5px 0 ${MC.ink}` },
  };
  return (
    <div style={{ ...base, ...wrap[era] }}>
      <div style={{ display: "flex", gap: 18, alignItems: "baseline", ...(box[era] ?? {}) }}>
        {g.words.map((w, i) => <span key={i} style={st(w, t >= w.start - 0.03, t >= w.start && t <= w.end + 0.08)}>{w.display.replace(/^["“]|["”]$/g, "")}</span>)}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ Sandy pops in for her asides, with a speech bubble in the era's style
const SANDY_SEGS = META.segments.filter((x) => isSandy(x.id));
const SandyOverlay: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const seg = SANDY_SEGS.find((x) => f >= x.start * FPS - 10 && f <= x.end * FPS + 14);
  if (!seg) return null;
  const era = seg.id.split("_")[0] as EraId;
  const a = seg.start * FPS - 10, b = seg.end * FPS + 14;
  const inK = interpolate(f, [a, a + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) }), outK = interpolate(f, [b - 8, b], [0, 1], clamp);
  const words = WORDS.filter((w) => w.segment === seg.id);
  const talking = words.some((w) => t >= w.start && t <= w.end);
  const open = talking ? 0.4 + 0.6 * Math.abs(Math.sin(f * 0.9)) : 0;
  const font = SANDY_FONT[era] ?? F.fred;
  const dark = ["eighties", "nineties", "today", "end"].includes(era);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(1650 ${1020 + (1 - inK) * 420 + outK * 420})`}><Sandy era={era} f={f} s={0.92} open={open} look={-0.6} mood={seg.id === "y2k_sandy" || seg.id === "eighties_sandy" ? "smug" : "happy"} /></g>
      </svg>
      <div style={{ position: "absolute", right: 360, top: 620, maxWidth: 820, padding: "22px 34px", borderRadius: 30, background: dark ? "rgba(10,8,20,0.88)" : "#fffdf6", border: `5px solid ${dark ? "#fff" : "#1f1b16"}`, boxShadow: "8px 8px 0 rgba(0,0,0,0.25)",
        transform: `scale(${inK * (1 - outK)})`, transformOrigin: "100% 100%", display: "flex", flexWrap: "wrap", gap: "0 14px" }}>
        {words.map((w, i) => <span key={i} style={{ fontFamily: font, fontWeight: 700, fontSize: era === "nineties" || era === "eighties" ? 44 : 54, color: dark ? "#fff" : "#1f1b16", opacity: t >= w.start - 0.03 ? 1 : 0.3, borderBottom: t >= w.start && t <= w.end + 0.08 ? "5px solid #d9483b" : "5px solid transparent" }}>{w.display}</span>)}
        <div style={{ position: "absolute", right: -36, bottom: 30, width: 0, height: 0, borderTop: "20px solid transparent", borderBottom: "20px solid transparent", borderLeft: `38px solid ${dark ? "#fff" : "#1f1b16"}` }} />
      </div>
    </>
  );
};

const EndScreen: React.FC<{ f: number }> = ({ f }) => {
  const k = f - ENDSCREEN;
  if (k < 0) return null;
  const sp = (d: number) => interpolate(k - d, [0, 8, 12], [0, 1.08, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#efe2c4" }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(-45deg, rgba(31,27,22,0.04) 0 20px, transparent 20px 40px)" }} />
      <div style={{ position: "absolute", left: 960, top: 70, transform: `translateX(-50%) scale(${sp(0)})`, fontFamily: F.slab, fontSize: 110, letterSpacing: 10, color: "#1f1b16", textShadow: "6px 6px 0 #f2b632" }}>PAGESAND</div>
      <div style={{ position: "absolute", left: 960, top: 210, transform: `translateX(-50%)`, fontFamily: F.slab, fontSize: 40, letterSpacing: 8, color: "#1f6f78", opacity: sp(4) }}>THE STORY OF EVERYTHING</div>
      {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 170 + i * 830, top: 320, width: 750, height: 422, border: "8px dashed rgba(31,27,22,0.4)", borderRadius: 24, transform: `scale(${sp(6 + i * 4)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.slab, fontSize: 50, color: "rgba(31,27,22,0.5)" }}>{i === 0 ? "next story ▶" : "more stories ▶"}</div>)}
      <div style={{ position: "absolute", left: 960, top: 830, transform: `translateX(-50%) scale(${sp(14) * (1 + Math.sin(k / 8) * 0.03)})`, background: "#d9483b", color: "#fbf4e2", fontFamily: F.slab, fontSize: 58, padding: "14px 50px", borderRadius: 60, border: "6px solid #1f1b16", boxShadow: "6px 6px 0 #1f1b16", whiteSpace: "nowrap" }}>SUBSCRIBE · @Pagesand</div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(1760 ${1075 + (1 - sp(10)) * 300})`}><Sandy era="brand" f={f} s={0.62} wave open={(() => { const t = f / FPS; return WORDS.some((w) => w.segment === "end_cta" && t >= w.start && t <= w.end) ? 0.5 + 0.5 * Math.abs(Math.sin(f)) : 0; })()} /></g>
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ composition
const cue = (from: number, src: string, vol = 0.6, dur = 60) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={dur}><Audio src={staticFile(`pagesand/car/${src}.mp3`)} volume={vol} /></Sequence>;

export const CarHybrid: React.FC = () => <CarFull hybrid />;
export const CarFull: React.FC<{ hybrid?: boolean }> = ({ hybrid }) => {
  const f = useCurrentFrame();
  const era = eraAt(f);
  const E = (e: EraId) => eraStart(e);
  const sfx = [
    cue(wf("cold_01", "years") - 4, "impact", 0.5), cue(wf("cold_01", "four") - 2, "whoosh", 0.6), cue(wf("cold_01", "crashed"), "impact", 0.7), cue(wf("cold_01", "blew"), "impact", 0.6),
    cue(wf("cold_01", "crushed"), "crunch", 0.7), cue(wf("cold_01", "moose"), "tipover", 0.6), cue(wf("cold_01", "ten"), "impact", 0.9, 70), cue(wf("cold_01", "every"), "tick", 0.5),
    cue(Math.round(META.segments[0].end * FPS) + 4, "stamp", 0.8), cue(Math.round(META.segments[0].end * FPS) + 14, "ding", 0.6),
    cue(E("ink"), "sweep", 0.4), cue(wf("ink_01", "wall"), "impact", 0.7), cue(wf("ink_light", "explodes"), "impact", 0.9, 70), cue(wf("ink_patent", "born"), "ding", 0.5), cue(wf("ink_02", "shoemaker") + 2, "tick", 0.5, 80),
    cue(E("silent"), "burn", 0.7), cue(E("silent") + 10, "projector", 0.25, 2400), cue(wf("silent_02", "kicked"), "impact", 0.6), cue(wf("silent_rehook", "stop"), "impact", 0.6),
    cue(E("fifties"), "whoosh", 0.6), cue(E("fifties") + 4, "ding", 0.5), cue(wf("fifties_02", "free"), "ding", 0.6), cue(wf("fifties_nader", "bestseller"), "ding", 0.5),
    cue(E("seventies") - 2, "bloop", 0.7), cue(wf("seventies_01", "peace"), "bloop", 0.4), cue(wf("seventies_01", "vans") - 6, "whoosh", 0.5), cue(wf("seventies_01", "quadrupled") + 14, "impact", 0.5), cue(wf("seventies_01", "small"), "bloop", 0.5),
    cue(E("eighties"), "crt_on", 0.7), cue(wf("eighties_01", "bankrupt") - 4, "vhs_glitch", 0.7),
    cue(E("nineties"), "sparkle", 0.8), cue(E("nineties"), "impact", 0.5), cue(wf("nineties_01", "airbags"), "whoosh", 0.4), cue(wf("nineties_01", "cd"), "sparkle", 0.5), cue(wf("nineties_01", "swerves"), "whoosh", 0.5), cue(wf("nineties_01", "tips"), "tipover", 0.9), cue(wf("nineties_01", "electronic"), "sparkle", 0.5), cue(wf("nineties_01", "required"), "ding", 0.5), cue(wf("nineties_prius", "hybrid"), "sparkle", 0.5),
    cue(E("y2k"), "startup", 0.6, 100), cue(wf("y2k_01", "online") - 6, "dialup", 0.35, 50), cue(wf("y2k_01", "online") + 4, "ding", 0.4), cue(wf("y2k_01", "taken") + 14, "tick", 0.7), cue(wf("y2k_01", "crushed") - 2, "crunch", 0.9), cue(wf("y2k_01", "crushed") + 10, "vhs_glitch", 0.3),
    cue(wf("y2k_darpa", "robot"), "tick", 0.6), cue(wf("y2k_darpa", "nobody"), "vhs_glitch", 0.4), cue(sf("y2k_02"), "whoosh", 0.5), cue(wf("y2k_02", "back") + 6, "ding", 0.6),
    cue(E("today") - 2, "vhs_glitch", 0.5), cue(E("today") + 6, "impact", 0.6), cue(wf("today_01", "versus", 1), "whoosh", 0.6), cue(wf("today_01", "billion"), "impact", 0.5), cue(wf("today_robo", "robotaxis") - 6, "whoosh", 0.5), cue(wf("today_robo", "nobody"), "impact", 0.5),
    cue(E("end"), "riser", 0.4, 80), cue(wf("end_01", "today"), "sweep", 0.5), cue(wf("end_01", "ten"), "tick", 0.6), cue(sf("end_sandy"), "whoosh", 0.5), cue(ENDSCREEN, "ding", 0.6),
    ...MISHAPS().map((m) => cue(m.at, "stamp", 0.8)),
    ...SANDY_SEGS.map((x) => cue(Math.round(x.start * FPS) - 10, "bloop", 0.45)),
    ...ERA_IDS.filter((e) => CHAP[e]).map((e) => cue(eraStart(e) + 14, "stamp", 0.35)),
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <InkDefs /><SilentDefs />
      {era === "cold" && <ColdOpen />}
      {era === "ink" && <InkEra />}
      {era === "silent" && <SilentEra />}
      {era === "fifties" && <FiftiesEra />}
      {era === "seventies" && <SeventiesEra />}
      {era === "eighties" && <EightiesEra />}
      {era === "nineties" && <NinetiesEra />}
      {era === "y2k" && <Y2KEra />}
      {era === "today" && <TodayEra />}
      {era === "end" && <CineEra />}
      {hybrid && <HybridInsert f={f} />}
      <MishapStamp f={f} />
      <Captions f={f} light={!!hybrid && insertLight(f)} />
      <SandyOverlay f={f} />
      <ChapterCard era={era} f={f} />
      <EndScreen f={f} />
      {era === "eighties" && null}
      <TransIn era={era} f={f} />
      <div style={{ position: "absolute", right: 40, bottom: 26, fontFamily: F.slab, fontSize: 22, letterSpacing: 4, color: "#fff", opacity: era === "cold" || era === "end" ? 0 : 0.35, mixBlendMode: "difference" }}>PAGESAND</div>
      <Audio src={staticFile("pagesand/car/vo.mp3")} />
      <Audio src={staticFile("pagesand/car/music.mp3")} volume={(fr) => interpolate(fr, [0, 10, ENDSCREEN, ENDSCREEN + 60, PILOT_DURATION - 40, PILOT_DURATION], [0.9, 1, 1, 1.3, 1.3, 0], clamp)} />
      {sfx}
      {hybrid && <HybridSfx />}
    </AbsoluteFill>
  );
};
