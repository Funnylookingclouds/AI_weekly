/** Crazy Idea or Life Changer? #1 – "Dumb Idea, Big Money: The Pet Rock" – hosted by Rune + Bouncy. */
import React from "react";
import { Audio, interpolate, staticFile } from "remotion";
import { C as T } from "../theme";
import { CHARACTERS } from "../presenter/characters";
import { word, seg, type Show } from "../presenter/Show";
import { P, HAND, PaperCard, Title, Source, Hand, Stamp, useTwos, clamp } from "../presenter/kit";
import { ComicBurst, VersusCard } from "../presenter/banana";
import { Confetti } from "../presenter/Bouncy";
import { FPS, BigText, Mark, Arrow, Rock, PetBox, Bubble, Tick, MoneyRain } from "./idea_kit";

export const WEEK_LABEL = "IDEA #1";
export const NO_INTRO = true;
export const OUTRO_LINE = "NEXT CRAZY STORY LOADING…";
export const SEG_COLOR: Record<string, string> = { hook: T.purple, bar: T.amber, box: T.cyan, sales: T.pink, bouncy: T.purple };
const TAG = "AI BOUNCE · DUMB IDEA, BIG MONEY #1";
const SRC = "CBC Archives; Mental Floss; CNN Money (2015)";
const rel = (s: string, w: string, start: number, nth = 0) => Math.round((word(s, w, nth) - start) * FPS);

// ---------- hook ----------
const H0 = seg("hook");
const Hook: React.FC = () => {
  const g = useTwos();
  const box = rel("hook", "box", H0), price = rel("hook", "ninetyfive", H0);
  const drop = interpolate(g, [box, box + 10], [-500, 0], clamp);
  return (
    <PaperCard seed="pr0" rot={-1} tag={TAG}>
      <Audio src={staticFile("brand/impact.wav")} volume={0.7} />
      <BigText size={104}><Mark>$3.95…</Mark><br />FOR A ROCK?!</BigText>
      <div style={{ position: "absolute", left: 420, top: 300 }}>
        <div style={{ position: "absolute", left: 30, top: 60, opacity: g < box ? 1 : 0 }}><Rock s={300} eyes={false} /></div>
        <div style={{ position: "absolute", left: 0, top: drop }}><PetBox s={340} label="PET ROCK" /></div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 892, height: 692 }}>
        <Arrow d="M150 330 C170 470 280 540 410 470" w={892} h={692} at={4} head={[410, 470, -28]} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 470, transform: `rotate(-8deg) scale(${g >= price ? 1 : 0})` }}>
        <div style={{ padding: "12px 24px", background: P.mustard, border: `5px solid ${P.ink}`, borderRadius: 12, fontSize: 70, fontWeight: 900 }}>$3.95</div>
      </div>
      <ComicBurst text="WHAT?!" at={price + 6} x={690} y={260} size={0.8} color={P.red} />
      <Hand size={46} style={{ position: "absolute", left: 30, top: 610 }}>1975 · ordinary rocks</Hand>
    </PaperCard>
  );
};

// ---------- the bar ----------
const B0 = seg("bar");
const Bar: React.FC = () => {
  const g = useTwos();
  const c = rel("bar", "complain", B0), joke = rel("bar", "joke", B0);
  return (
    <PaperCard seed="pr1" rot={1} tag={TAG}>
      <Title sub="a bar, 1975">Gary Dahl's bar joke</Title>
      <div style={{ display: "flex", flexDirection: "column", gap: 40, marginTop: 40 }}>
        <Bubble show={g >= c}>"My dog ate my shoes!" 🐶</Bubble>
        <div style={{ alignSelf: "flex-end" }}><Bubble show={g >= c + 25} tail="right">"My cat hates me!" 🐱</Bubble></div>
        <Bubble show={g >= joke} size={46}><span style={{ color: P.red }}>Gary:</span> "Get a ROCK." 🪨</Bubble>
      </div>
      <div style={{ position: "absolute", right: 30, bottom: 50, fontSize: 120 }}>🍺</div>
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

const PP0 = word("bar", "The");
const Perfect: React.FC = () => {
  const g = useTwos();
  const bop = Math.abs(Math.sin(g / 8));
  return (
    <PaperCard seed="pr2" rot={-1.5} tag={TAG}>
      <Title sub="the perfect pet?">The perfect pet</Title>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
          <Tick at={rel("bar", "food", PP0)}>No food</Tick>
          <Tick at={rel("bar", "walks", PP0)}>No walks</Tick>
          <Tick at={rel("bar", "mess", PP0)}>No mess</Tick>
        </div>
        <div style={{ transform: `translateY(${-bop * 20}px)` }}><Rock s={330} squash={1 - bop} /></div>
      </div>
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

// ---------- the box ----------
const X0 = seg("box");
const Box: React.FC = () => {
  const g = useTwos();
  const holes = rel("box", "breathing", X0), man = rel("box", "manual", X0);
  const bob = Math.sin(g / 6) * 4;
  return (
    <PaperCard seed="pr3" rot={1.2} tag={TAG}>
      <Title sub="beach stones + a box">The product</Title>
      <div style={{ position: "absolute", left: 10, top: 170, transform: `translateY(${bob}px)` }}><PetBox s={440} holes={g >= holes ? 6 : 0} /></div>
      {g >= holes && <Hand size={52} color={P.red} rot={-6} style={{ position: "absolute", left: 300, top: 170 }}>breathing holes!</Hand>}
      <div style={{ position: "absolute", right: 20, top: 210, width: 330, height: 400, background: P.paper2, border: `5px solid ${P.ink}`, borderRadius: 8, padding: 24, transform: `rotate(6deg) scale(${g >= man ? 1 : 0})`, boxShadow: "8px 10px 0 #0002" }}>
        <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.1 }}>PET ROCK<br />TRAINING MANUAL</div>
        <div style={{ height: 6, background: P.ink, margin: "16px 0" }} />
        {[...Array(6)].map((_, i) => <div key={i} style={{ height: 10, background: "#0002", margin: "16px 0", width: `${90 - (i % 3) * 18}%` }} />)}
      </div>
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

const S0 = word("box", "Sit");
const Train: React.FC = () => {
  const g = useTwos();
  const sit = 0, stay = rel("box", "Stay", S0), inst = rel("box", "Instantly", S0);
  return (
    <PaperCard seed="pr4" rot={-1} tag={TAG}>
      <Title sub="from the training manual">Commands</Title>
      <div style={{ display: "flex", flexDirection: "column", gap: 40, marginTop: 50 }}>
        <Tick at={sit + 18} size={80}>"Sit!"</Tick>
        <Tick at={stay + 18} size={80}>"Stay!"</Tick>
      </div>
      <div style={{ position: "absolute", right: 30, top: 220 }}><Rock s={340} /></div>
      {g >= inst && <div style={{ position: "absolute", left: 40, bottom: 70 }}><Stamp at={inst} color={P.green} rot={-6} size={70}>OBEYS INSTANTLY</Stamp></div>}
      <ComicBurst text="GOOD BOY!" at={inst + 8} x={640} y={170} size={0.75} />
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

// ---------- sales ----------
const Z0 = seg("sales");
const Sales: React.FC = () => {
  const g = useTwos();
  const n = Math.round(interpolate(g, [rel("sales", "about", Z0), rel("sales", "sold", Z0)], [0, 1500000], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }));
  const stack = Math.min(24, Math.floor(n / 62500));
  return (
    <PaperCard seed="pr5" rot={1} tag={TAG}>
      <Title sub="in just a few months (1975)">Pet Rocks sold</Title>
      <div style={{ fontSize: 150, fontWeight: 900, color: P.red, fontVariantNumeric: "tabular-nums", lineHeight: 1, marginTop: 20 }}>{n.toLocaleString("en-US")}</div>
      <Hand size={46}>about 1.5 million rocks</Hand>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 40, display: "flex", flexWrap: "wrap-reverse", gap: 6 }}>
        {[...Array(stack)].map((_, i) => <div key={i} style={{ width: 64, height: 50, background: "#d9b27a", border: `3px solid ${P.ink}`, borderRadius: 4 }} />)}
      </div>
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

const M0 = word("sales", "Gary");
const Millionaire: React.FC = () => {
  const g = useTwos();
  const mil = rel("sales", "millionaire", M0);
  return (
    <PaperCard seed="pr6" rot={-1.2} tag={TAG}>
      {g >= mil && <Audio src={staticFile("brand/ding.wav")} volume={0.5} />}
      <Title sub="the guy with the bar joke">Gary Dahl became…</Title>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 110 }}><Stamp at={mil} color={P.green} rot={-7} size={110}>A MILLIONAIRE</Stamp></div>
      <MoneyRain at={mil} />
      <ComicBurst text="KA-CHING!" at={mil + 4} x={660} y={520} size={0.8} />
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

// ---------- Bouncy ----------
const Q0 = seg("bouncy");
const Verdict: React.FC = () => {
  const g = useTwos();
  const cr = rel("bouncy", "Crazy", Q0), ge = rel("bouncy", "genius", Q0);
  return (
    <PaperCard seed="pr7" rot={1} tag={TAG}>
      <Title sub="you decide 👇">A rock made a millionaire</Title>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}>
        <VersusCard w={840} h={440}
          left={<div style={{ fontSize: 90, fontWeight: 900, color: P.red, transform: `scale(${g >= cr ? 1 : 0.3})`, opacity: g >= cr ? 1 : 0.3 }}>CRAZY?</div>}
          right={<div style={{ fontSize: 86, fontWeight: 900, color: P.teal, transform: `scale(${g >= ge ? 1 : 0.3})`, opacity: g >= ge ? 1 : 0.3 }}>GENIUS?</div>}
          leftLabel="🤪" rightLabel="🧠" />
      </div>
      <Confetti at={ge} n={40} />
      <div style={{ position: "absolute", left: 360, top: 560, fontFamily: HAND, fontSize: 40, color: P.muted }}>comment below</div>
    </PaperCard>
  );
};

const R = CHARACTERS.rune;
export const SHOW: Show = {
  presenter: R,
  plates: [
    { t: 0, C: Hook, mood: "curious", from: "top" },
    { t: B0, C: Bar, mood: "body", from: "left" },
    { t: PP0, C: Perfect, mood: "happy", from: "right" },
    { t: X0, C: Box, mood: "body", from: "left" },
    { t: S0, C: Train, mood: "happy", from: "right" },
    { t: Z0, C: Sales, mood: "curious", from: "top" },
    { t: M0, C: Millionaire, mood: "happy", from: "left" },
    { t: Q0, C: Verdict, mood: "happy", who: CHARACTERS.bouncy, bouncy: "wow", from: "right" },
  ],
};
