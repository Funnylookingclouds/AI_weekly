/** Crazy Idea or Life Changer? #2 – "One Moment That Changed Everything: Penicillin" – hosted by Saga + Bouncy. */
import React from "react";
import { Audio, interpolate, staticFile } from "remotion";
import { C as T } from "../theme";
import { CHARACTERS } from "../presenter/characters";
import { word, seg, type Show } from "../presenter/Show";
import { P, HAND, PaperCard, Title, Source, Hand, Stamp, InkHeart, useTwos, clamp } from "../presenter/kit";
import { ComicBurst, VersusCard, ReplayOverlay } from "../presenter/banana";
import { Confetti } from "../presenter/Bouncy";
import { FPS, BigText, Mark, Arrow, Dish, Rewind } from "./idea_kit";

export const WEEK_LABEL = "MOMENT #1";
export const NO_INTRO = true;
export const OUTRO_LINE = "NEXT LIFE-CHANGING STORY LOADING…";
export const SEG_COLOR: Record<string, string> = { hook: T.purple, london: T.amber, back: T.cyan, killer: T.pink, nobel: T.amber, bouncy: T.purple };
const TAG = "AI BOUNCE · ONE MOMENT #1";
const SRC = "Science History Institute; NobelPrize.org; PBS";
const rel = (s: string, w: string, start: number, nth = 0) => Math.round((word(s, w, nth) - start) * FPS);

// ---------- hook ----------
const Hook: React.FC = () => {
  const g = useTwos();
  const lives = rel("hook", "lives", 0);
  return (
    <PaperCard seed="pn0" rot={-1} tag={TAG}>
      <Audio src={staticFile("brand/impact.wav")} volume={0.7} />
      <BigText size={92}>A messy desk<br /><Mark>saved millions</Mark><br />of lives</BigText>
      <div style={{ position: "absolute", left: 470, top: 340 }}><Dish s={330} mould={1} clear={interpolate(g, [lives, lives + 30], [0, 0.6], clamp)} seed="h" /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 892, height: 692 }}>
        <Arrow d="M120 380 C140 540 300 600 560 520" w={892} h={692} at={6} head={[560, 520, -20]} />
      </div>
      <Hand size={50} color={P.red} rot={-6} style={{ position: "absolute", left: 40, top: 590 }}>this mould ↗</Hand>
    </PaperCard>
  );
};

// ---------- London ----------
const L0 = seg("london");
const London: React.FC = () => (
  <PaperCard seed="pn1" rot={1} tag={TAG}>
    <Audio src={staticFile("brand/riser.wav")} volume={0.35} />
    <Rewind label="London, 1928" />
  </PaperCard>
);

const HD0 = word("london", "goes");
const Holiday: React.FC = () => {
  const g = useTwos();
  const leave = rel("london", "leaves", HD0);
  const walk = interpolate(g, [0, 70], [0, 420], clamp);
  return (
    <PaperCard seed="pn2" rot={-1.2} tag={TAG}>
      <Title sub="Alexander Fleming, summer 1928">Off on holiday!</Title>
      <div style={{ position: "absolute", left: 40 + walk, top: 160, fontSize: 130 }}>🧳</div>
      <div style={{ position: "absolute", left: 20, right: 20, top: 470, height: 26, background: "#8a6a3a", border: `4px solid ${P.ink}` }} />
      <div style={{ position: "absolute", left: 40, top: 330, display: "flex", gap: 20 }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ transform: `scale(${g >= leave + i * 6 ? 1 : 0})` }}><Dish s={170} mould={0} dots={26} seed={`l${i}`} /></div>)}
      </div>
      <Hand size={48} style={{ position: "absolute", left: 40, top: 520 }}>dishes of bacteria… left on the bench</Hand>
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

// ---------- back ----------
const K0 = seg("back");
const Back: React.FC = () => {
  const g = useTwos();
  const m = rel("back", "mould", K0);
  return (
    <PaperCard seed="pn3" rot={1} tag={TAG}>
      <Title sub="September 1928">He comes back…</Title>
      <div style={{ position: "absolute", left: 40, top: 160, width: 230, background: "#fff", border: `5px solid ${P.ink}`, borderRadius: 10, textAlign: "center", transform: "rotate(-5deg)" }}>
        <div style={{ background: P.red, color: "#fff", fontWeight: 900, fontSize: 40, padding: 6 }}>SEPT</div>
        <div style={{ fontSize: 120, fontWeight: 900 }}>1928</div>
      </div>
      <div style={{ position: "absolute", left: 340, top: 140 }}><Dish s={480} mould={interpolate(g, [m - 30, m + 10], [0, 1.4], clamp)} seed="b" /></div>
      {g >= m && <Hand size={56} color={P.green} rot={-8} style={{ position: "absolute", left: 60, top: 470 }}>mould! 🤢</Hand>}
      <ComicBurst text="EWW!" at={m + 4} x={180} y={600} size={0.6} color={P.green} />
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

const TR0 = word("back", "Most");
const Trash: React.FC = () => {
  const g = useTwos();
  const look = rel("back", "looked", TR0);
  const zoom = interpolate(g, [look, look + 20], [1, 1.25], clamp);
  return (
    <PaperCard seed="pn4" rot={-1} tag={TAG}>
      <Title sub="most people would…">Throw it away?</Title>
      <div style={{ position: "absolute", left: 40, top: 200, fontSize: 200, opacity: g >= look ? 0.3 : 1 }}>🗑️</div>
      {g >= look && <div style={{ position: "absolute", left: 30, top: 240 }}><Stamp at={look} color={P.red} rot={-12} size={80}>NOPE</Stamp></div>}
      <div style={{ position: "absolute", left: 360, top: 150, transform: `scale(${zoom})`, transformOrigin: "50% 50%" }}>
        <Dish s={420} mould={1.4} seed="b" />
        {g >= look && <div style={{ position: "absolute", left: 160, top: 120, fontSize: 200, transform: "rotate(-20deg)" }}>🔍</div>}
      </div>
      {g >= look && <Hand size={52} style={{ position: "absolute", left: 40, top: 520 }}>Fleming looked closer</Hand>}
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

const Z0 = word("back", "Around");
const Zone: React.FC = () => {
  const g = useTwos();
  const gone = rel("back", "gone", Z0);
  const clear = interpolate(g, [rel("back", "bacteria", Z0), gone + 10], [0, 1], clamp);
  return (
    <PaperCard seed="pn5" rot={1.2} tag={TAG}>
      <Title sub="around the mould…">The bacteria were GONE</Title>
      <div style={{ position: "absolute", left: 180, top: 120 }}><Dish s={560} mould={1.4} clear={clear} dots={90} seed="z" /></div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 892, height: 692 }}><ReplayOverlay cx={480} cy={400} at={gone} /></div>
      <Hand size={46} color={P.teal} style={{ position: "absolute", left: 20, top: 590 }}>clear zone = no germs</Hand>
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

// ---------- killer ----------
const G0 = seg("killer");
const Killer: React.FC = () => {
  const g = useTwos();
  const pen = rel("killer", "penicillin", G0);
  return (
    <PaperCard seed="pn6" rot={-1} tag={TAG}>
      <Title sub="the mould made a…">Germ killer!</Title>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 26 }}>
        <VersusCard w={840} h={360} left={<div style={{ fontSize: 120 }}>🍄</div>} right={<div style={{ fontSize: 120 }}>🦠</div>} leftLabel="mould" rightLabel="germs" />
      </div>
      {g >= pen && <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center" }}><Stamp at={pen} color={P.teal} rot={-4} size={96}>PENICILLIN</Stamp></div>}
      <ComicBurst text="ZAP!" at={rel("killer", "killer", G0)} x={640} y={170} size={0.65} />
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

// ---------- nobel ----------
const N0 = seg("nobel");
const Medicine: React.FC = () => {
  const g = useTwos();
  const yrs = Math.round(interpolate(g, [rel("nobel", "twelve", N0), rel("nobel", "later", N0) + 10], [0, 12], clamp));
  const anti = rel("nobel", "antibiotic", N0);
  const beat = 1 + Math.max(0, Math.sin(g / 6)) * 0.08;
  return (
    <PaperCard seed="pn7" rot={1} tag={TAG}>
      <Title sub="Florey, Chain & team – early 1940s">From mould to medicine</Title>
      <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 30 }}>
        <div><div style={{ fontSize: 150, fontWeight: 900, color: P.red, lineHeight: 1 }}>+{yrs}</div><Hand size={48}>years later</Hand></div>
        <div style={{ fontSize: 200 }}>💊</div>
        <div style={{ opacity: g >= anti ? 1 : 0.2 }}><InkHeart s={200} beat={g >= anti ? beat : 1} /></div>
      </div>
      {g >= anti && <div style={{ position: "absolute", left: 30, top: 470 }}><Stamp at={anti} color={P.green} rot={-5} size={74}>THE FIRST ANTIBIOTIC</Stamp></div>}
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

const NB0 = word("nobel", "In");
const Nobel: React.FC = () => {
  const g = useTwos();
  const pr = rel("nobel", "Nobel", NB0);
  const s = g >= pr ? interpolate(g - pr, [0, 6, 12], [0.3, 1.15, 1], clamp) : 0.3;
  return (
    <PaperCard seed="pn8" rot={-1.2} tag={TAG}>
      {g >= pr && <Audio src={staticFile("brand/ding.wav")} volume={0.5} />}
      <Title sub="Fleming, Florey & Chain">1945</Title>
      <div style={{ position: "absolute", left: 0, right: 0, top: 140, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
        <svg width={360} height={420} viewBox="0 0 360 420">
          <path d="M120 0 L180 150 L240 0" stroke={P.red} strokeWidth={40} fill="none" />
          <circle cx={180} cy={270} r={140} fill="#e8b93a" stroke={P.ink} strokeWidth={8} />
          <circle cx={180} cy={270} r={108} fill="none" stroke="#a87a16" strokeWidth={5} />
          <text x={180} y={292} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={60} fill={P.ink}>NOBEL</text>
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center", fontSize: 60, fontWeight: 900, opacity: g >= pr ? 1 : 0 }}>NOBEL PRIZE IN MEDICINE</div>
      <Confetti at={pr} n={40} />
      <Source>{SRC}</Source>
    </PaperCard>
  );
};

// ---------- Bouncy ----------
const Q0 = seg("bouncy");
const Ask: React.FC = () => {
  const g = useTwos();
  const q = rel("bouncy", "Would", Q0);
  return (
    <PaperCard seed="pn9" rot={1} tag={TAG}>
      <BigText size={84} color={P.ink}>All because of<br /><Mark>a messy desk!</Mark></BigText>
      <div style={{ position: "absolute", left: 60, top: 300 }}><Dish s={300} mould={1.4} clear={0.8} seed="q" /></div>
      <div style={{ position: "absolute", left: 400, top: 330, opacity: g >= q ? 1 : 0, transform: `rotate(-4deg) scale(${g >= q ? 1 : 0.5})` }}>
        <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>Would YOU<br />have noticed?</div>
        <div style={{ fontFamily: HAND, fontSize: 120, color: P.red }}>?!</div>
      </div>
      <div style={{ position: "absolute", left: 420, top: 600, fontFamily: HAND, fontSize: 40, color: P.muted }}>comment below 👇</div>
    </PaperCard>
  );
};

export const SHOW: Show = {
  presenter: CHARACTERS.saga,
  plates: [
    { t: 0, C: Hook, mood: "serious", from: "top" },
    { t: L0, C: London, mood: "curious", from: "left" },
    { t: HD0, C: Holiday, mood: "happy", from: "right" },
    { t: K0, C: Back, mood: "body", from: "left" },
    { t: TR0, C: Trash, mood: "curious", from: "right" },
    { t: Z0, C: Zone, mood: "curious", from: "top" },
    { t: G0, C: Killer, mood: "happy", from: "left" },
    { t: N0, C: Medicine, mood: "body", from: "right" },
    { t: NB0, C: Nobel, mood: "happy", from: "top" },
    { t: Q0, C: Ask, mood: "happy", who: CHARACTERS.bouncy, bouncy: "wow", from: "right" },
  ],
};
