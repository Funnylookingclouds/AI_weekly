/** MONTHLY #1 – "November in AI: Top 3" (ensemble, Studio v3). Voice: scripts/episodes/monthly-2026-11-en.* */
import React from "react";
import { interpolate } from "remotion";
import { C as T } from "../theme";
import { CHARACTERS } from "../presenter/characters";
import { seg, word, type Show } from "../presenter/Show";
import { P, HAND, PaperCard, Title, Source, Hand, Stamp, InkDoctor, InkHeart, BarPair, useTwos, clamp } from "../presenter/kit";
import { ComicBurst } from "../presenter/banana";

export const WEEK_LABEL = "NOV 2026";
export const SEG_COLOR: Record<string, string> = { hook: T.purple, n3: T.pink, n2: T.cyan, n1: T.amber, loop: T.purple };
const TAG = "AI BOUNCE · NOVEMBER 2026";
const FPS = 60;
const rel = (s: string, w: string, from: number, nth = 0) => Math.round((word(s, w, nth) - from) * FPS);

const BigNum: React.FC<{ n: number; label: string; color: string }> = ({ n, label, color }) => {
  const g = useTwos();
  const s = interpolate(g, [0, 10], [2.4, 1], clamp);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <div style={{ fontSize: 300, fontWeight: 900, lineHeight: 0.9, color, transform: `scale(${s}) rotate(-6deg)`, textShadow: `8px 10px 0 ${P.ink}` }}>#{n}</div>
      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>{label}</div>
    </div>
  );
};

// ---------------------------------------------------------------- hook
const Countdown: React.FC = () => {
  const g = useTwos();
  return (
    <PaperCard seed="mo0" rot={-1.2} tag={TAG}>
      <Title sub="the month in AI">November's Top 3</Title>
      <div style={{ display: "flex", justifyContent: "center", gap: 50, marginTop: 70 }}>
        {[3, 2, 1].map((n, i) => {
          const on = g > 18 + i * 14;
          return <div key={n} style={{ width: 230, height: 300, borderRadius: 26, border: `8px solid ${P.ink}`, background: on ? [P.red, P.teal, P.mustard][i] : P.paper2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 190, fontWeight: 900, color: on ? "#fff" : P.muted, transform: `translateY(${on ? 0 : 30}px) rotate(${(i - 1) * 4}deg)`, transition: "none" }}>{n}</div>;
        })}
      </div>
      <Hand size={52} color={P.teal} style={{ textAlign: "center", marginTop: 50 }}>in under a minute</Hand>
    </PaperCard>
  );
};

// ---------------------------------------------------------------- #3 brain tumors
const N3A = () => seg("n3");
const Tumor: React.FC = () => {
  const g = useTwos();
  const from = N3A();
  const beat = rel("n3", "beat", from);
  return (
    <PaperCard seed="mo3" rot={1} tag={TAG}>
      <BigNum n={3} label={<>Brain-tumor<br />diagnosis</> as unknown as string} color={P.red} />
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 40, marginTop: 40 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 210, height: 210, borderRadius: "50%", border: `8px solid ${P.ink}`, background: `radial-gradient(circle at 40% 40%, #f9a8d4, #be185d)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, fontWeight: 900, color: "#fff" }}>AI</div>
          <div style={{ fontSize: 40, fontWeight: 900, marginTop: 10 }}>AI</div>
        </div>
        <div style={{ fontSize: 80, fontWeight: 900, color: P.red, opacity: g > beat ? 1 : 0 }}>&gt;</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 80px)", gap: 6 }}>
          {[...Array(8)].map((_, i) => <div key={i} style={{ opacity: g > 8 + i * 3 ? 1 : 0 }}><InkDoctor s={80} fade={g > beat + 10 ? 0.55 : 0} /></div>)}
          <div style={{ gridColumn: "1 / 5", textAlign: "center", fontSize: 34, fontWeight: 900 }}>8 specialists</div>
        </div>
      </div>
      <Source>AMP 2026 conference test (Mayo Clinic) · 100 cases · not peer-reviewed</Source>
    </PaperCard>
  );
};
const N3B = () => word("n3", "ninetyseven");
const Ninety: React.FC = () => {
  const g = useTwos();
  const v = Math.round(interpolate(g, [0, 40], [0, 97], clamp));
  const from = N3B();
  return (
    <PaperCard seed="mo3b" rot={-1} tag={TAG}>
      <Title sub="#3 · brain tumors · 52 tumor types">AI got it right</Title>
      <div style={{ textAlign: "center", fontSize: 330, fontWeight: 900, color: P.red, lineHeight: 1, marginTop: 30 }}>{v}%</div>
      <div style={{ position: "absolute", right: 30, bottom: 90 }}><Stamp at={rel("n3", "not", from)} size={50} color={P.red} rot={-8}>NOT PEER-REVIEWED</Stamp></div>
      <Source>Inside Precision Medicine · AMP 2026</Source>
    </PaperCard>
  );
};

// ---------------------------------------------------------------- #2 heart failure
const HeartCard: React.FC = () => {
  const g = useTwos();
  return (
    <PaperCard seed="mo2" rot={1.2} tag={TAG}>
      <BigNum n={2} label={<>Hidden heart<br />failure</> as unknown as string} color={P.teal} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 50, marginTop: 30 }}>
        <InkHeart s={230} beat={1 + Math.abs(Math.sin(g / 8)) * 0.08} />
        <div style={{ width: 320, height: 240, borderRadius: 20, background: "#0f172a", border: `8px solid ${P.ink}`, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 50, top: 20, width: 220, height: 220, borderRadius: "50% 50% 0 0", background: "radial-gradient(ellipse at 50% 100%, #94a3b8aa, transparent 70%)", clipPath: "polygon(50% 100%, 0 0, 100% 0)" }} />
          <div style={{ position: "absolute", left: 14, top: 10, fontSize: 24, fontWeight: 900, color: "#5eead4" }}>ULTRASOUND</div>
        </div>
      </div>
      <Hand size={46} color={P.teal} style={{ textAlign: "center", marginTop: 20 }}>one routine scan</Hand>
      <Source>Journal of Cardiac Failure · Nov 2026 focus issue (HFpEF)</Source>
    </PaperCard>
  );
};
const HeartBars: React.FC = () => (
  <PaperCard seed="mo2b" rot={-1} tag={TAG}>
    <Title sub="#2 · cases of hidden heart failure found">AI vs. the standard score</Title>
    <div style={{ marginTop: 30 }}><BarPair a={78} b={48} la="AI + scan" lb="clinical score" ta="78%" tb="48%" H={360} /></div>
    <Source>Journal of Cardiac Failure · Nov 2026 focus issue</Source>
  </PaperCard>
);

// ---------------------------------------------------------------- #1 Riemann
const Riemann: React.FC = () => {
  const g = useTwos();
  return (
    <PaperCard seed="mo1" rot={-1.2} tag={TAG}>
      <BigNum n={1} label={<>The Riemann<br />Hypothesis</> as unknown as string} color={P.mustard} />
      <div style={{ textAlign: "center", marginTop: 50, fontFamily: HAND, fontSize: 110, color: P.ink }}>ζ(s) = 0 → Re(s) = ½</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 30, marginTop: 30 }}>
        {["1859", "→", "2026"].map((s, i) => <div key={i} style={{ fontSize: 70, fontWeight: 900, color: i === 1 ? P.muted : P.ink, opacity: g > 10 + i * 8 ? 1 : 0 }}>{s}</div>)}
      </div>
      <Hand size={46} color={P.red} style={{ textAlign: "center", marginTop: 10 }}>a 167-year-old mystery</Hand>
      <Source>Wikipedia · Nature · Scientific American</Source>
    </PaperCard>
  );
};
const N1B = () => word("n1", "a", 1);
const LeanCheck: React.FC = () => {
  const g = useTwos();
  const lines = ["lemma zeta_zero_line …", "theorem critical_strip …", "lemma langlands_bridge …", "theorem riemann_hypothesis …", "…  millions of steps"];
  return (
    <PaperCard seed="mo1b" rot={1} tag={TAG}>
      <Title sub="#1 · proof made with the AI Claude">Full computer check</Title>
      <div style={{ marginTop: 30, background: "#0f172a", borderRadius: 18, border: `6px solid ${P.ink}`, padding: "26px 30px", fontFamily: "Courier New, monospace", fontSize: 38, color: "#e2e8f0", lineHeight: 1.6 }}>
        {lines.map((l, i) => <div key={i} style={{ opacity: g > i * 12 ? 1 : 0.15 }}><span style={{ color: g > i * 12 + 8 ? "#4ade80" : "#475569" }}>{g > i * 12 + 8 ? "✓ " : "· "}</span>{l}</div>)}
      </div>
      <div style={{ position: "absolute", right: 40, bottom: 80 }}><Stamp at={70} size={52} color={P.green} rot={-6}>LEAN VERIFIED ✓</Stamp></div>
      <Source>Lean FRO & Mathlib Initiative (Nov 21) · ILLUSTRATION of Lean code</Source>
    </PaperCard>
  );
};
const N1C = () => word("n1", "human");
const HumanReview: React.FC = () => {
  const from = N1C();
  return (
    <PaperCard seed="mo1c" rot={-1} tag={TAG}>
      <Title sub="#1 · the verdict so far">Computers ✓ · Humans …?</Title>
      <div style={{ display: "flex", justifyContent: "center", gap: 70, marginTop: 50 }}>
        <div style={{ textAlign: "center" }}><div style={{ fontSize: 200 }}>💻</div><div style={{ fontSize: 60, fontWeight: 900, color: P.green }}>✓ agree</div></div>
        <div style={{ textAlign: "center" }}><div style={{ fontSize: 200 }}>🧐</div><div style={{ fontSize: 60, fontWeight: 900, color: P.mustard }}>still reading</div></div>
      </div>
      <div style={{ position: "absolute", left: 40, bottom: 90 }}><Stamp at={rel("n1", "human", from) + 20} size={50} color={P.red} rot={-7}>HUMAN REVIEW: ONGOING</Stamp></div>
      <ComicBurst text="SQUINT…" at={rel("n1", "squinting", from)} x={640} y={180} color={P.mustard} size={0.7} dur={70} />
      <Source>Science · Nature · IEEE Spectrum (Dec 2026)</Source>
    </PaperCard>
  );
};

// ---------------------------------------------------------------- loop
const Recap: React.FC = () => {
  const g = useTwos();
  return (
    <PaperCard seed="mo4" rot={1} tag={TAG}>
      <Title sub="one month">November in AI</Title>
      <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 60 }}>
        {[["🧠", "tumors"], ["❤️", "hearts"], ["🔢", "primes"]].map(([e, l], i) => (
          <div key={l} style={{ textAlign: "center", opacity: g > i * 10 ? 1 : 0, transform: `translateY(${g > i * 10 ? 0 : 40}px)` }}>
            <div style={{ fontSize: 170 }}>{e}</div>
            <div style={{ fontSize: 50, fontWeight: 900 }}>{l}</div>
          </div>
        ))}
      </div>
      <Hand size={50} color={P.teal} style={{ textAlign: "center", marginTop: 40 }}>see you next month!</Hand>
    </PaperCard>
  );
};

const TN = { hook: "#8b5cf6", n3: "#ec4899", n2: "#06b6d4", n1: "#f59e0b", doubt: "#ef4444" };
export const SHOW: Show = {
  presenter: CHARACTERS.wattson,
  stage: true,
  poster: { title: "November's biggest AI breakthroughs", kicker: "MONTHLY · TOP 3 · NOVEMBER 2026" },
  plates: [
    { t: 0, C: Countdown, mood: "body", tint: TN.hook, chip: "NOVEMBER · TOP 3", cast: [{ id: "chip", expr: "surprised" }, { id: "lumi", expr: "happy", talk: true }, { id: "pixel", expr: "surprised" }] },
    { t: seg("n3"), C: Tumor, mood: "body", tint: TN.n3, chip: "#3 · MEDICINE", cast: [{ id: "pixel", expr: "surprised", talk: true }, { id: "cloudy", expr: "surprised" }] },
    { t: word("n3", "ninetyseven"), C: Ninety, mood: "body", tint: TN.n3, chip: "#3 · MEDICINE", cast: [{ id: "pixel", expr: "happy", talk: true }, { id: "wattson", expr: "smug" }] },
    { t: seg("n2"), C: HeartCard, mood: "body", tint: TN.n2, chip: "#2 · MEDICINE", cast: [{ id: "cloudy", expr: "happy", talk: true }, { id: "lumi", expr: "surprised" }] },
    { t: word("n2", "found"), C: HeartBars, mood: "body", tint: TN.n2, chip: "#2 · MEDICINE", cast: [{ id: "cloudy", expr: "love", talk: true }, { id: "lumi", expr: "happy" }] },
    { t: seg("n1"), C: Riemann, mood: "body", tint: TN.n1, chip: "#1 · MATH", cast: [{ id: "wattson", expr: "neutral", talk: true }, { id: "chip", expr: "surprised" }, { id: "pixel", expr: "surprised" }] },
    { t: N1B(), C: LeanCheck, mood: "body", tint: TN.n1, chip: "#1 · MATH", cast: [{ id: "wattson", expr: "surprised", talk: true }, { id: "pixel", expr: "laugh" }] },
    { t: N1C(), C: HumanReview, mood: "body", tint: TN.doubt, chip: "#1 · MATH", cast: [{ id: "wattson", expr: "smug", talk: true }, { id: "chip", expr: "confused" }] },
    { t: seg("loop"), C: Recap, mood: "body", tint: TN.hook, chip: "RECAP", cast: [{ id: "wattson", expr: "smug" }, { id: "lumi", expr: "laugh" }, { id: "chip", expr: "happy", talk: true }, { id: "pixel", expr: "laugh" }, { id: "cloudy", expr: "laugh" }] },
  ],
};
