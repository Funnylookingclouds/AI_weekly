/**
 * AI Bounce Docs #1 – "The History of AI (explained by people who are literally AI)". 16:9, 30 fps, ~8 min.
 * Voice: scripts/episodes/doc-history-of-ai-en.* (narrator + cast). Scenes are keyed to segment ids.
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, random } from "remotion";
import { FONT } from "../theme";
import { WORDS, TOTAL_SEC } from "../timing";
import { P, HAND } from "../presenter/kit";
import { Toon, CAST, type CastId } from "../cast/cast";
import type { Expr } from "../cast/rig";
import { Bouncy, talk } from "../presenter/Bouncy";
import { Wordmark, Ball } from "../brand/Brand";
import { Cam, Layer, Gels, Glow, Grade, PAL, drift, Gang, DFPS, W, H, type React1, type Member, type Palette } from "./fx";
import { Lounge, Summer1956v2, Winter, IceBlock, Chess, CatWall, Shades, Sign, PaperRect } from "./sets";
import { Seventy, TitleCard, ChapterCard, Chalkboard, NamePlate, Timeline, Stamp, IllustrationTag, Captions, FACE_Y } from "./DocPilot";

const FPS = DFPS;
const segs: string[] = []; WORDS.forEach((w) => { if (segs[segs.length - 1] !== w.segment) segs.push(w.segment); });
const S0 = (id: string) => WORDS.find((w) => w.segment === id)?.start ?? 0;
const S1 = (id: string) => Math.max(0, ...WORDS.filter((w) => w.segment === id).map((w) => w.end));
const wordAt = (id: string, txt: string) => WORDS.find((w) => w.segment === id && w.word.toLowerCase().replace(/[^a-z0-9]/g, "") === txt)?.start ?? 0;
const castOf = (seg: string): CastId | "bouncy" | undefined => {
  const m = seg.match(/_(w|c|l|p|cl|b)\d?$/)?.[1];
  const rc: Record<string, CastId | "bouncy"> = { rc0: "bouncy", rc1: "lumi", rc2: "pixel", rc3: "cloudy", rc4: "wattson", rc5: "chip", rc6: "lumi", rc7: "pixel", rc8: "wattson", end_b: "bouncy", end_c: "chip", end_all: "lumi" };
  if (rc[seg]) return rc[seg];
  return m ? ({ w: "wattson", c: "chip", l: "lumi", p: "pixel", cl: "cloudy", b: "bouncy" } as const)[m as "w"] : undefined;
};
const segAt = (t: number) => [...WORDS].reverse().find((w) => w.start <= t + 0.02)?.segment ?? segs[0];

export const OUTRO = 30 * FPS;
export const HIST_MAIN = Math.ceil(TOTAL_SEC * FPS);
export const HIST_DURATION = HIST_MAIN + OUTRO;

// ---------------------------------------------------------------- reusable scene types
const ALL: Member[] = [{ id: "chip", x: 300, depth: 0.25 }, { id: "wattson", x: 640 }, { id: "lumi", x: 980, depth: 0.15 }, { id: "pixel", x: 1320, depth: 0.1 }, { id: "cloudy", x: 1660, depth: 0.3 }];
/** automatic reactions: after every cast line the others laugh / hop; extra scripted ones per segment */
const EXTRA: Record<string, (s: number, e: number) => React1[]> = {
  ch1_p: (s, e) => [{ at: e, who: "lumi", act: "laugh" }, { at: e, who: "chip", act: "laugh" }],
  ch2_c: (s) => [{ at: s, who: "chip", act: "shock" }],
  ch2_c2: (s, e) => [{ at: e, who: "cloudy", act: "laugh" }],
  ch3_p: (s, e) => [{ at: e, who: "pixel", act: "highfive", with: "lumi" }],
  ch4_c: (s) => [{ at: s, dur: 2.5, who: "chip", act: "shock" }],
  ch5_p: (s, e) => [{ at: e, who: "pixel", act: "highfive", with: "cloudy" }],
  ch6_c2: (s, e) => [{ at: s + 0.8, dur: 2.2, who: "chip", act: "cheer" }, { at: e, who: "lumi", act: "highfive", with: "chip" }],
  ch7_cl: (s, e) => [{ at: e - 0.2, dur: 2.2, who: "pixel", act: "dance" }, { at: e - 0.1, dur: 2.2, who: "cloudy", act: "dance" }, { at: e, dur: 2, who: "lumi", act: "dance" }, { at: e, dur: 2, who: "chip", act: "dance" }],
  ch8_cl: (s, e) => [{ at: e, who: "wattson", act: "facepalm" }],
  ch9_w2: (s, e) => [{ at: e, who: "chip", act: "facepalm" }],
  end_all: (s, e) => [{ at: s, dur: 3, who: "pixel", act: "cheer" }, { at: s, dur: 3, who: "chip", act: "cheer" }, { at: s, dur: 3, who: "cloudy", act: "dance" }, { at: s, dur: 3, who: "wattson", act: "hop" }],
};
const REACT: React1[] = (() => {
  const r: React1[] = [];
  segs.forEach((sg, i) => {
    const who = castOf(sg); if (!who) return;
    const s = S0(sg), e = S1(sg);
    if (EXTRA[sg]) r.push(...EXTRA[sg](s, e));
    else {
      const others = ALL.filter((m) => m.id !== who);
      const a = others[Math.floor(random(`ra${i}`) * others.length)], b = others[Math.floor(random(`rb${i}`) * others.length)];
      r.push({ at: e, dur: 1.2, who: a.id, act: "laugh" });
      if (b.id !== a.id) r.push({ at: e + 0.1, dur: 1.1, who: b.id, act: random(`rc${i}`) > 0.5 ? "hop" : "laugh" });
    }
  });
  return r;
})();

const BouncyGuest: React.FC<{ t: number }> = ({ t }) => {
  const speaking = segAt(t) && castOf(segAt(t)) === "bouncy" && WORDS.some((w) => t >= w.start && t <= w.end + 0.05 && castOf(w.segment) === "bouncy");
  return <div style={{ position: "absolute", left: 1460, top: 300, filter: "drop-shadow(0 0 30px #a855f7)" }}><Bouncy size={260} mood={speaking ? "talk" : "wink"} open={speaking ? talk(WORDS, t).open : 0} /></div>;
};

/** the gang hangout – whoever's line it is talks, everyone else reacts */
const LoungeScene: React.FC<{ off: number; seed?: number; sign?: string; children?: React.ReactNode }> = ({ off, seed = 0, sign, children }) => {
  const t = (useCurrentFrame() + off) / FPS;
  const who = castOf(segAt(t));
  const sp = who && who !== "bouncy" ? who : undefined;
  const punch = WORDS.filter((w) => w.keyword && t - w.start >= 0 && t - w.start < 0.35).length ? 1 : 0;
  return (
    <Lounge seed={seed} punch={punch} sign={sign}>
      <BouncyGuest t={t} />
      <Gang t={t} members={ALL} speaker={sp} reactions={REACT} floor={1050} size={470} />
      {children}
    </Lounge>
  );
};

/** tight portrait close-up for punchlines */
const Portrait: React.FC<{ id: CastId; expr: Expr; pal: Palette; t0: number }> = ({ id, expr, pal, t0 }) => {
  const f = useCurrentFrame();
  const t = t0 + f / FPS;
  const c = CAST.find((x) => x.id === id)!;
  const S = 1450, k = S / 460;
  const tk = castOf(segAt(t)) === id ? talk(WORDS, t) : {};
  return (
    <Cam cam={{ x: Math.sin(f / 40) * 10, y: 0, zoom: 1 + Math.min(1, f / 120) * 0.08, rot: Math.sin(f / 60) * 0.5 }}>
      <Layer depth={0.2}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 62% 40%, ${c.accent}, #120a2a 78%)` }} />
        {[...Array(14)].map((_, i) => <div key={i} style={{ position: "absolute", left: random(`pb${id}${i}`) * W, top: random(`pt${id}${i}`) * H * 0.85, width: 90 + random(`ps${id}${i}`) * 170, height: 90 + random(`ps${id}${i}`) * 170, borderRadius: "50%", background: i % 3 ? "#ffffff55" : `${pal.rimL}88`, filter: "blur(16px)" }} />)}
      </Layer>
      <Layer depth={1}>
        <div style={{ position: "absolute", left: 1060 - S / 2, top: 560 - (300 + FACE_Y[id]) * k, filter: `drop-shadow(0 0 46px ${c.accent})` }}>
          <Toon id={id} expr={expr} f={Math.round(t * FPS) * 2} size={S} yaw={-0.2} {...tk} look={{ x: -0.35, y: 0 }} />
        </div>
      </Layer>
      <Gels pal={pal} rays={false} />
      <div style={{ position: "absolute", left: 70, top: 120, padding: "8px 22px", background: P.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 4 }}>● {c.name}</div>
      <Grade tint={c.accent} vig={0.6} />
    </Cam>
  );
};

/** colourful fact card on an animated background, with a cast cameo at the side */
const Fact: React.FC<{ kicker: string; title: React.ReactNode; body?: React.ReactNode; bg: [string, string]; pal: Palette; cameo?: { id: CastId; expr: Expr; x: number }; stamp?: { text: string; at: number; color?: string }; children?: React.ReactNode; illus?: boolean }> = ({ kicker, title, body, bg, pal, cameo, stamp, children, illus }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 140 } });
  const len = typeof title === "string" ? title.length : 60;
  const tsize = len > 110 ? 62 : len > 75 ? 70 : len > 50 ? 80 : 92;
  return (
    <Cam cam={drift(f, kicker.length)}>
      <Layer depth={0.15}>
        <AbsoluteFill style={{ background: `linear-gradient(135deg, ${bg[0]}, ${bg[1]})` }} />
        {[...Array(18)].map((_, i) => <div key={i} style={{ position: "absolute", left: random(`fx${kicker}${i}`) * W, top: (random(`fy${kicker}${i}`) * H + f * (0.6 + random(`fv${i}`))) % H, width: 18 + random(`fs${i}`) * 40, height: 18 + random(`fs${i}`) * 40, borderRadius: i % 2 ? "50%" : 6, background: "#ffffff30", transform: `rotate(${f * 2 + i * 30}deg)` }} />)}
      </Layer>
      <Layer depth={0.7}>
        <PaperRect w={1180} h={640} seed={`fact${kicker}`} fill={P.paper} x={170} y={210 + (1 - s) * 900} rot={-1.2}>
          <div style={{ position: "absolute", left: 56, top: 36, right: 50, bottom: 40, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ fontFamily: HAND, fontSize: 52, color: P.mustard }}>{kicker}</div>
            <div style={{ fontWeight: 900, fontSize: tsize, lineHeight: 1.04, letterSpacing: -1 }}>{title}</div>
            {body && <div style={{ fontWeight: 800, fontSize: 40, lineHeight: 1.25, color: P.ink, marginTop: 8 }}>{body}</div>}
          </div>
          {children}
        </PaperRect>
      </Layer>
      {cameo && <Layer depth={1}><div style={{ position: "absolute", left: cameo.x, top: 560 + (1 - spring({ frame: f - 8, fps: FPS, config: { damping: 9 } })) * 500, filter: `drop-shadow(0 0 24px ${CAST.find((c) => c.id === cameo.id)!.accent})` }}><Toon id={cameo.id} expr={cameo.expr} f={f * 2} size={420} yaw={-0.3} look={{ x: -0.8, y: -0.2 }} /></div></Layer>}
      {stamp && <Stamp at={stamp.at} text={stamp.text} color={stamp.color} x={860} y={720} rot={-7} size={62} />}
      {illus && <IllustrationTag />}
      <Gels pal={pal} />
      <Grade tint={pal.haze} vig={0.45} />
    </Cam>
  );
};

const Counter: React.FC<{ to: number; from?: number; dur: number; suffix?: string; x: number; y: number; size?: number; color?: string }> = ({ to, from = 0, dur, suffix = "", x, y, size = 150, color = P.red }) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [6, 6 + dur], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return <div style={{ position: "absolute", left: x, top: y, fontWeight: 900, fontSize: size, color, fontVariantNumeric: "tabular-nums", letterSpacing: -4 }}>{v.toLocaleString("en-US")}{suffix}</div>;
};

const Eliza: React.FC = () => {
  const f = useCurrentFrame();
  const lines = ["> I'm sad.", "ELIZA: WHY DO YOU SAY YOU ARE SAD?", "> My mother hates me.", "ELIZA: TELL ME MORE ABOUT YOUR FAMILY.", "> You're just repeating me.", "ELIZA: WHY DO YOU SAY I AM JUST REPEATING YOU?"];
  return (
    <Cam cam={drift(f, 7)}>
      <Layer depth={0.2}><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #134e4a, #020617 75%)" }} /></Layer>
      <Layer depth={0.75}>
        <div style={{ position: "absolute", left: 300, top: 150, width: 1320, height: 780, background: "#d6d3c4", borderRadius: 40, border: `10px solid ${P.ink}`, boxShadow: "30px 40px 60px #000a" }}>
          <div style={{ position: "absolute", left: 50, top: 46, right: 50, bottom: 110, background: "#031a12", borderRadius: 30, padding: 40, fontFamily: "Courier New, monospace", fontWeight: 900, fontSize: 40, color: "#4ade80", textShadow: "0 0 12px #22c55e", lineHeight: 1.5, overflow: "hidden" }}>
            {lines.map((l, i) => { const n = Math.floor(interpolate(f, [i * 45, i * 45 + 30], [0, l.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })); return <div key={i}>{l.slice(0, n)}{n > 0 && n < l.length && f % 10 < 5 ? "█" : ""}</div>; })}
          </div>
          <div style={{ position: "absolute", left: 60, bottom: 26, fontFamily: FONT, fontWeight: 900, fontSize: 36, color: P.ink, letterSpacing: 6 }}>ELIZA · MIT · 1966</div>
        </div>
      </Layer>
      <Glow x={960} y={500} r={600} color="#22c55e" o={0.25} />
      <IllustrationTag />
      <Gels pal={PAL.neon} rays={false} />
      <Grade tint="#34d399" vig={0.6} />
    </Cam>
  );
};

const OutroDoc: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <Lounge seed={9} sign="THANKS FOR WATCHING">
      <Gang t={t + 999} members={ALL} reactions={[0, 1, 2, 3, 4].map((k) => ({ at: t + 999 - 0.5, dur: 9, who: ALL[k].id, act: (k % 2 ? "dance" : "cheer") as "dance" }))} floor={1050} size={430} />
      <div style={{ position: "absolute", left: 560, top: 150, width: 800, padding: "30px 40px", background: "#fbf6eaee", border: `8px solid ${P.ink}`, borderRadius: 30, textAlign: "center", transform: `scale(${spring({ frame: f, fps: FPS, config: { damping: 10 } })}) rotate(-2deg)`, boxShadow: "16px 18px 0 #0007" }}>
        <div style={{ display: "flex", justifyContent: "center", transform: "scale(0.42)", height: 120, alignItems: "center" }}><Ball size={140} /><Wordmark /></div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64 }}>FOLLOW FOR MORE</div>
        <div style={{ marginTop: 10, display: "inline-block", padding: "12px 36px", borderRadius: 999, background: f > 90 ? P.green : P.red, color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 44 }}>{f > 90 ? "SUBSCRIBED ✓" : "▶ SUBSCRIBE"}</div>
        <div style={{ marginTop: 10, fontFamily: HAND, fontSize: 46, color: P.teal }}>new AI news every week · docs every month</div>
      </div>
      <Sequence from={10}><Audio src={staticFile("brand/outro_vo.mp3")} /></Sequence>
      <Audio src={staticFile("brand/jingle_outro.wav")} volume={0.75} />
      <Sequence from={90}><Audio src={staticFile("brand/ding.wav")} volume={0.45} /></Sequence>
    </Lounge>
  );
};

// ---------------------------------------------------------------- scene list
type Sc = { t: number; C: React.FC; year?: number; lounge?: boolean };
const lounge = (id: string, _sign?: string): Sc => ({ t: S0(id) - 0.1, C: () => null, lounge: true });
const portrait = (id: string, who: CastId, expr: Expr, pal: Palette): Sc => ({ t: S0(id) - 0.1, C: () => <Portrait id={who} expr={expr} pal={pal} t0={S0(id) - 0.1} /> });
const chapter = (id: string, n: number, year: string, title: string): Sc => ({ t: S0(id) - 0.2, C: () => <ChapterCard n={n} year={year} title={title} /> });

const SCENES: Sc[] = [
  { t: 0, C: () => <Summer1956v2><Gang t={useCurrentFrame() / FPS} members={[{ id: "cloudy", x: 380, expr: "happy" }, { id: "pixel", x: 860, expr: "surprised" }, { id: "chip", x: 1280, depth: 0.2 }]} reactions={[{ at: 2.5, dur: 2, who: "chip", act: "shock" }]} floor={1070} size={460} /><Shades x={300} y={560} s={1.3} /><Sign x={600} y={300} text="2 MONTHS?!" rot={-8} /><div style={{ position: "absolute", left: 60, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 150, color: "#fff", textShadow: "0 10px 0 #be185d" }}>1956</div><IllustrationTag /></Summer1956v2> },
  portrait("cold_w", "wattson", "smug", PAL.studio),
  { t: S0("cold2") - 0.1, C: Seventy },
  portrait("cold_c", "chip", "scared", PAL.neon),
  { t: S1("cold_c") + 0.15, C: TitleCard },
  chapter("ch1a", 1, "1950", "Can machines think?"),
  { t: S0("ch1b") - 0.1, C: () => <><Chalkboard crossAt={Math.round((wordAt("ch1b", "then") - S0("ch1b")) * FPS)} /><NamePlate at={20} name="ALAN TURING" sub="mathematician · codebreaker" /></>, year: 1950 },
  lounge("ch1_l"),
  { t: S0("ch1c") - 0.1, C: () => <Fact kicker="Turing's guess" title={<>Machines would pass his test in about <span style={{ color: P.red }}>50 years</span>.</>} body="That would have been… around the year 2000." bg={["#06b6d4", "#7c3aed"]} pal={PAL.neon} cameo={{ id: "lumi", expr: "confused", x: 1400 }} />, year: 1950 },
  lounge("ch1_w"),
  chapter("ch2a", 2, "1956", "The summer plan"),
  { t: S0("ch2b") - 0.1, C: () => <Fact kicker="the proposal · 1955" title={<>"A Proposal for the Dartmouth Summer Research Project on <span style={{ background: "#fde047" }}>Artificial Intelligence</span>"</>} body="J. McCarthy · M. Minsky · N. Rochester · C. Shannon" bg={["#f97316", "#db2777"]} pal={PAL.sunset} cameo={{ id: "pixel", expr: "surprised", x: 1400 }} stamp={{ text: "2 MONTHS · 10 PEOPLE", at: 150 }} />, year: 1956 },
  lounge("ch2_cl"),
  { t: S0("ch2c") - 0.1, C: () => <Fact kicker="the big idea" title="Every feature of intelligence can be described so precisely a machine can simulate it." bg={["#8b5cf6", "#ec4899"]} pal={PAL.studio} cameo={{ id: "chip", expr: "confused", x: 1420 }} />, year: 1956 },
  lounge("ch2_b"),
  { t: S0("ch2d") - 0.1, C: () => <Fact kicker="The New York Times · 1958" title={<>Navy expects machine to <span style={{ color: P.red }}>walk, talk, see, write, reproduce itself</span>… and be conscious</>} body="(the Perceptron – a learning machine the size of a room)" bg={["#0f172a", "#334155"]} pal={PAL.neon} cameo={{ id: "wattson", expr: "smug", x: 1400 }} stamp={{ text: "HYPE LEVEL: MAX", at: 200 }} />, year: 1956 },
  portrait("ch2_c", "chip", "scared", PAL.pop),
  lounge("ch2_w"),
  { t: S0("ch2e") - 0.1, C: () => <Summer1956v2><Gang t={useCurrentFrame() / FPS} members={[{ id: "cloudy", x: 420, expr: "happy" }, { id: "wattson", x: 1300, expr: "neutral" }]} floor={1070} size={440} /><Shades x={340} y={590} s={1.3} /><div style={{ position: "absolute", left: 60, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 120, color: "#fff", textShadow: "0 10px 0 #be185d" }}>SUMMER 1956</div><Stamp at={60} text="INTELLIGENCE: UNSOLVED" x={560} y={130} rot={-5} size={58} /><IllustrationTag /></Summer1956v2>, year: 1956 },
  lounge("ch2_c2"),
  chapter("ch3a", 3, "1966", "The first chatbot"),
  { t: S0("ch3b") - 0.1, C: Eliza, year: 1966 },
  lounge("ch3_p0"),
  { t: S0("ch3c") - 0.1, C: () => <Fact kicker="MIT, 1960s" title={<>"Could you leave the room? I'd like to talk to ELIZA <span style={{ color: P.red }}>in private</span>."</>} body="– Weizenbaum's secretary (as he later recalled)" bg={["#14b8a6", "#6366f1"]} pal={PAL.neon} cameo={{ id: "lumi", expr: "love", x: 1400 }} />, year: 1966 },
  lounge("ch3_l"),
  chapter("ch4a", 4, "1973", "Winter is coming"),
  { t: S0("ch4b") - 0.1, C: () => <Fact kicker="the Lighthill report · UK, 1973" title={<>AI has failed to deliver on its <span style={{ color: "#2563eb" }}>grand promises</span>.</>} body="Funding cut. The field froze." bg={["#1e3a8a", "#0ea5e9"]} pal={PAL.winter} cameo={{ id: "chip", expr: "sad", x: 1400 }} stamp={{ text: "FUNDING: ❄️ FROZEN", at: 240, color: "#2563eb" }} />, year: 1973 },
  lounge("ch4_w0"),
  { t: S0("ch4_cl") - 0.15, C: () => <Winter><Gang t={(useCurrentFrame() / FPS) + S0("ch4_cl") - 0.15} members={[{ id: "cloudy", x: 420, expr: "laugh" }, { id: "chip", x: 860, expr: "scared" }, { id: "wattson", x: 1320, expr: "angry", depth: 0.15 }]} speaker={castOf(segAt((useCurrentFrame() / FPS) + S0("ch4_cl") - 0.15)) as CastId} floor={1070} size={470} /><IceBlock x={630} y={420} w={460} h={640} at={Math.round((S0("ch4c") - S0("ch4_cl")) * FPS)} /><div style={{ position: "absolute", left: 60, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 110, color: "#fff", textShadow: "0 0 30px #93c5fd" }}>AI WINTER ❄️</div></Winter>, year: 1973 },
  portrait("ch4_c", "chip", "scared", PAL.winter),
  lounge("ch4_b"),
  chapter("ch5a", 5, "1997", "Checkmate"),
  { t: S0("ch5b") - 0.1, C: () => <Chess><Gang t={(useCurrentFrame() / FPS) + S0("ch5b") - 0.1} members={[{ id: "wattson", x: 300, expr: "smug" }, { id: "pixel", x: 1700, expr: "surprised", flip: true }]} speaker={castOf(segAt((useCurrentFrame() / FPS) + S0("ch5b") - 0.1)) as CastId} reactions={[{ at: S1("ch5b") - 0.5, dur: 2, who: "pixel", act: "shock" }]} floor={1075} size={470} /><div style={{ position: "absolute", left: 600, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 96, color: "#fff", textShadow: "0 0 24px #f472b6, 0 0 60px #22d3ee" }}>1997 · CHECKMATE</div></Chess>, year: 1997 },
  lounge("ch5_w"),
  chapter("ch6a", 6, "2012", "The internet's cats"),
  { t: S0("ch6b") - 0.1, C: () => <Fact kicker="Google, 2012" title="Show a huge neural network millions of YouTube frames. No labels." body="What will it learn to recognise, all by itself?" bg={["#ef4444", "#f59e0b"]} pal={PAL.pop} cameo={{ id: "cloudy", expr: "confused", x: 1400 }} />, year: 2012 },
  lounge("ch6_c"),
  { t: S0("ch6c") - 0.1, C: () => <CatWall><Gang t={(useCurrentFrame() / FPS) + S0("ch6c") - 0.1} members={[{ id: "pixel", x: 460 }, { id: "lumi", x: 960, expr: "laugh" }, { id: "cloudy", x: 1460 }]} speaker={castOf(segAt((useCurrentFrame() / FPS) + S0("ch6c") - 0.1)) as CastId} reactions={[{ at: S0("ch6c"), dur: 6, who: "pixel", act: "dance" }, { at: S0("ch6c") + 0.3, dur: 6, who: "cloudy", act: "dance" }]} floor={1075} size={470} /></CatWall>, year: 2012 },
  { t: S0("ch6d") - 0.1, C: () => <Fact kicker="ImageNet contest · 2012" title={<><span style={{ color: P.red }}>AlexNet</span> crushes the competition.</>} body="Deep learning has arrived – hungry for data and graphics chips (GPUs)." bg={["#10b981", "#0ea5e9"]} pal={PAL.pop} cameo={{ id: "chip", expr: "love", x: 1400 }} stamp={{ text: "GPU POWER ⚡", at: 160 }} />, year: 2012 },
  lounge("ch6_c2"),
  chapter("ch7a", 7, "2016", "Move 37"),
  { t: S0("ch7b") - 0.1, C: () => <Fact kicker="Seoul, March 2016" title={<>AlphaGo vs Lee Sedol</>} body={<>Go: more possible positions than atoms in the universe.<br />Game 2, move 37: a <b style={{ color: P.red }}>1-in-10,000</b> move.</>} bg={["#0f766e", "#1e1b4b"]} pal={PAL.neon} cameo={{ id: "pixel", expr: "surprised", x: 1400 }} stamp={{ text: "⚫ MOVE 37", at: 330 }} />, year: 2016 },
  lounge("ch7_w"),
  { t: S0("ch7c") - 0.1, C: () => <Fact kicker="final score" title={<>AlphaGo <span style={{ color: P.red }}>4</span> – <span style={{ color: P.teal }}>1</span> Lee Sedol</>} body="…but Lee's own 1-in-10,000 move in game 4 won him a game – and the world's respect." bg={["#16a34a", "#065f46"]} pal={PAL.studio} cameo={{ id: "lumi", expr: "love", x: 1400 }} />, year: 2016 },
  lounge("ch7_l"),
  chapter("ch8a", 8, "2017", "Attention, please"),
  { t: S0("ch8b") - 0.1, C: () => <Fact kicker="Google research paper · 2017" title={<>"Attention Is All You Need"</>} body="Introduced the Transformer – the design behind almost every chatbot today." bg={["#a855f7", "#ec4899"]} pal={PAL.studio} cameo={{ id: "pixel", expr: "laugh", x: 1400 }} />, year: 2017 },
  lounge("ch8_l"),
  { t: S0("ch8c") - 0.1, C: () => <Fact kicker="ChatGPT · launched Nov 2022" title="Users in ~2 months (estimate):" bg={["#0ea5e9", "#22c55e"]} pal={PAL.pop} cameo={{ id: "chip", expr: "surprised", x: 1400 }}><Counter to={100000000} dur={150} x={60} y={330} size={140} /></Fact>, year: 2022 },
  lounge("ch8_c"),
  chapter("ch9a", 9, "2026", "What did AI solve?"),
  { t: S0("ch9b") - 0.1, C: () => <Fact kicker="this autumn on AI Bounce" title="🌦️ weather weeks ahead · ❤️ hidden heart failure · 🔒 encryption checked · 🧮 math proofs" bg={["#f43f5e", "#8b5cf6"]} pal={PAL.studio} cameo={{ id: "wattson", expr: "smug", x: 1400 }} stamp={{ text: "MATH: CLAIMED · UNDER REVIEW", at: 260, color: P.teal }} />, year: 2026 },
  lounge("ch9_l"),
  portrait("ch9_w2", "wattson", "smug", PAL.studio),
  lounge("rc0", "SPEED RECAP!"),
  { t: S0("end1") - 0.1, C: () => <Fact kicker="the history of AI, so far" title={<>70 years · 2 winters · <span style={{ color: P.red }}>1 cat-obsessed</span> neural network</>} bg={["#7c3aed", "#f97316"]} pal={PAL.sunset} cameo={{ id: "cloudy", expr: "love", x: 1400 }} /> },
  lounge("end_b", "TO BE CONTINUED…"),
];

/** big year flash during the speed recap */
const RecapYear: React.FC<{ t: number }> = ({ t }) => {
  const sg = segAt(t);
  if (!/^rc[1-8]$/.test(sg)) return null;
  const w = WORDS.find((x) => x.segment === sg)!;
  const k = spring({ frame: Math.round((t - w.start) * FPS), fps: FPS, config: { damping: 8, stiffness: 220 } });
  return <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 220, color: "#fff", transform: `scale(${k}) rotate(${(Number(sg[2]) % 2 ? -4 : 4)}deg)`, textShadow: "0 12px 0 #be185d, 0 0 50px #f0abfc" }}>{w.display.replace(":", "")}</div>;
};

export const DocHistory: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const ci = Math.max(0, SCENES.findIndex((s, i) => s.t <= t && (SCENES[i + 1]?.t ?? 1e9) > t));
  const cur = SCENES[ci];
  const lf = f - Math.round(cur.t * FPS);
  const prevLounge = ci > 0 && SCENES[ci - 1].lounge && cur.lounge;
  const whip = prevLounge ? 0 : Math.pow(1 - Math.min(1, lf / 6), 3) * (ci > 0 ? 1 : 0.5);
  const dir = ci % 2 ? 1 : -1;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><defs><filter id="hwhip" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${(whip * 40).toFixed(1)} 0`} /></filter></defs></svg>
      <AbsoluteFill style={{ filter: whip > 0.02 ? "url(#hwhip)" : undefined, transform: `translateX(${-dir * whip * 520}px)` }}>
        {SCENES.map((s, i) => {
          const from = Math.round(s.t * FPS), to = i + 1 < SCENES.length ? Math.round(SCENES[i + 1].t * FPS) : HIST_MAIN;
          if (s.lounge) {
            // consecutive lounge scenes share one continuous set (no restart): only the first of a run renders, for the whole run
            if (i > 0 && SCENES[i - 1].lounge) return null;
            let j = i; while (j + 1 < SCENES.length && SCENES[j + 1].lounge) j++;
            const end = j + 1 < SCENES.length ? Math.round(SCENES[j + 1].t * FPS) : HIST_MAIN;
            return <Sequence key={i} from={from} durationInFrames={Math.max(1, end - from)}><LoungeRun off={from} /><Audio src={staticFile("whoosh.wav")} volume={0.4} /></Sequence>;
          }
          return (
            <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}>
              <s.C />
              {s.year && <Timeline year={s.year} from={0} />}
              {i > 0 && <Audio src={staticFile(i % 2 ? "whoosh.wav" : "pop.wav")} volume={0.4} />}
            </Sequence>
          );
        })}
        <RecapYear t={t} />
      </AbsoluteFill>
      <Captions t={t} />
      <Audio src={staticFile("voiceover.mp3")} />
      <Audio src={staticFile("music.wav")} volume={0.45} loop />
    </AbsoluteFill>
  );
};
const LoungeRun: React.FC<{ off: number }> = ({ off }) => { return <LoungeScene off={off} seed={off % 7} sign={segAt(off / FPS + 0.2).startsWith("rc") ? "SPEED RECAP!" : segAt(off / FPS + 0.2).startsWith("end") ? "TO BE CONTINUED…" : undefined} />; };

export const DocHistoryFull: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={HIST_MAIN}><DocHistory /></Sequence>
    <Sequence from={HIST_MAIN - 8}><OutroDoc /></Sequence>
  </AbsoluteFill>
);
void Glow; void Ball;
