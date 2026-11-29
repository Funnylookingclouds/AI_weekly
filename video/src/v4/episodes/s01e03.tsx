/**
 * S01E03 – "1,800 Fake Applicants vs. 1 AI Detective" (The Unfolded Files, @pagesand).
 * Scene module: wires the episode JSON to the Studio v4 sets (pop-up book hub + 2.5D bank lobby)
 * and renders the episode-specific props (pages, counter, evidence cards, sticky note…).
 * Everything timed lives in s01e03.json; words in ../data/s01e03.words.json.
 */
import React from "react";
import { interpolate, spring, useCurrentFrame } from "remotion";
import { FONT } from "../../theme";
import { tornPath } from "../../presenter/kit";
import data from "./s01e03.json";
import words from "../data/s01e03.words.json";
import { EpData, EpisodeDef, PropSpec, SceneProps } from "../Episode";
import { PAL, HAND4, FPS4, clamp4, Word4 } from "../life";
import { ParallaxWorld25D } from "../ParallaxWorld25D";
import { Lighting } from "../DirectorCamera";
import { RoughOverlay, InkStamp, Fx } from "../RoughOverlay";
import { PopUpBookHub, PopUp, Candle, DeskBack, DeskTop, ChannelTag, NameTag } from "../PopUpBookHub";
import { LobbyBack, LobbyMid, LobbyFg, LobbyCues, MonitorStack, BlockedCounter, EvidenceCard, Bills, glitchPoint } from "../sets/BankLobby";

const ED = data as unknown as EpData;

// ------------------------------------------------------------------ book pages
const Card: React.FC<{ w: number; h: number; seed: string; children: React.ReactNode; fill?: string }> = ({ w, h, seed, children, fill = PAL.paper2 }) => (
  <>
    <svg width={w} height={h} style={{ position: "absolute" }}><path d={tornPath(w, h, seed, 16, 6)} fill={fill} stroke={PAL.ink} strokeWidth={4} /></svg>
    <div style={{ position: "relative", width: w, height: h }}>{children}</div>
  </>
);

const BankPopUp: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <PopUp at={at} x={110} y={40} w={300} h={300}>
      <svg width={300} height={300} style={{ position: "absolute" }}>
        <path d="M20 110 L150 30 L280 110 Z" fill="#efe6cf" stroke={PAL.ink} strokeWidth={5} />
        <text x={150} y={96} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={PAL.ink}>BANK</text>
        <rect x={30} y={110} width={240} height={180} fill="#e4d6b4" stroke={PAL.ink} strokeWidth={5} />
        {[50, 100, 200, 250].map((x) => <rect key={x} x={x - 10} y={120} width={20} height={165} fill="#f6eedb" stroke={PAL.ink} strokeWidth={3} />)}
        <rect x={115} y={170} width={70} height={115} rx={6} fill="#071a16" stroke={PAL.ink} strokeWidth={4} style={{ filter: `drop-shadow(0 0 ${14 + 10 * Math.abs(Math.sin(f / 9))}px #22d3ee)` }} />
        {[0, 1, 2].map((i) => <rect key={i} x={122 + i * 20} y={185} width={16} height={12} fill="#7df9ff" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 7 + i))} />)}
        {[0, 1, 2].map((i) => <rect key={i} x={122 + i * 20} y={205} width={16} height={12} fill="#7df9ff" opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 5 + i))} />)}
      </svg>
    </PopUp>
  );
};

const TitlePage: React.FC = () => (
  <PopUp at={5} x={14} y={30} w={270} h={230}>
    <Card w={270} h={230} seed="ttl">
      <div style={{ position: "absolute", top: 18, width: "100%", textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 27, color: PAL.ink, letterSpacing: 2, lineHeight: 1.05 }}>THE UNFOLDED<br />FILES</div>
      <div style={{ position: "absolute", top: 86, width: "100%", textAlign: "center", fontFamily: HAND4, fontSize: 30, color: PAL.red }}>Episode 3</div>
      <div style={{ position: "absolute", top: 124, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 23, color: PAL.ink, lineHeight: 1.05 }}>1,800 FAKE APPLICANTS<br /><span style={{ color: PAL.red }}>vs. 1 AI DETECTIVE</span></div>
    </Card>
  </PopUp>
);

const CODES = ["US", "JP", "KR", "AU", "CA", "FR", "DE", "IT", "NL", "NZ", "UK"];
const AlertPage: React.FC<{ at: number; pen: number }> = ({ at, pen }) => (
  <>
    <PopUp at={at} x={70} y={20} w={390} h={230}>
      <Card w={390} h={230} seed="alrt">
        <div style={{ position: "absolute", top: 22, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: PAL.red, letterSpacing: 3 }}>JOINT ALERT</div>
        <div style={{ position: "absolute", top: 76, width: "100%", textAlign: "center", fontFamily: HAND4, fontSize: 38, color: PAL.ink }}>31 July 2026 · 11 countries</div>
        <div style={{ position: "absolute", top: 128, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 25, color: PAL.ink, lineHeight: 1.15 }}>North Korean IT workers<br />+ real-time deepfakes</div>
      </Card>
    </PopUp>
    {CODES.map((c, i) => (
      <PopUp key={c} at={pen + i * 4} x={22 + (i % 6) * 72} y={i < 6 ? 300 : 380} w={64} h={70}>
        <svg width={64} height={70} style={{ position: "absolute" }}><line x1={6} y1={0} x2={6} y2={70} stroke={PAL.ink} strokeWidth={4} /><path d="M8 4 L60 18 L8 34 Z" fill={[PAL.red, PAL.teal, PAL.mustard][i % 3]} stroke={PAL.ink} strokeWidth={3} /></svg>
        <div style={{ position: "absolute", left: 10, top: 7, fontFamily: FONT, fontWeight: 900, fontSize: 15, color: "#fff" }}>{c}</div>
      </PopUp>
    ))}
  </>
);

// ------------------------------------------------------------------ scenes
const BookScene: React.FC<SceneProps> = ({ f, shot, cam, actors, R }) => {
  const s0 = R(shot.at);
  const first = shot.page === "title";
  const open = first ? spring({ frame: f, fps: FPS4, config: { damping: 18, stiffness: 260 } }) : 1;
  const alertStart = R("m2:^");
  const turn = shot.page === "alert" ? interpolate(f, [alertStart, alertStart + 16], [0, 1], clamp4) : 0;
  return (
    <>
      <ParallaxWorld25D
        cam={cam} bg="#1c120b"
        bgFar={<DeskBack />}
        mid={<><Candle x={150} y={860} s={1.2} /><div style={{ position: "absolute", left: 830, top: 610, width: 300, height: 90, background: "#5a2a16", borderRadius: 6, boxShadow: "0 -70px 0 -6px #2f4a3a, 0 -140px 0 -14px #6b4a1c" }} /></>}
        stage={
          <>
            <DeskTop />
            <PopUpBookHub open={open} turn={turn}
              left={<TitlePage />} leftAfter={<AlertPage at={alertStart + 10} pen={R("m2:eleven")} />}
              right={<BankPopUp at={first ? 14 : alertStart} />} />
            {first && <><NameTag x={400} y={1585} text="MARGIN" /><NameTag x={830} y={1520} text="KIP" rot={4} /></>}
            <ChannelTag x={720} y={1030} at={s0 === 0 ? 8 : -1} />
            {actors}
          </>
        }
        fg={<div style={{ position: "absolute", left: -40, top: 1560, width: 260, height: 300, borderRadius: "40% 40% 10% 10%", background: "radial-gradient(circle at 40% 30%, #3b4a5a, #0d1218)" }} />}
      />
      <Lighting spot={{ x: 230, y: -60 }} rim={0.22} warm="#ffcf8a" />
    </>
  );
};

const LobbyScene: React.FC<SceneProps> = ({ f, cam, actors, fx, cues, props, anchors }) => {
  const c = cues as unknown as LobbyCues;
  const pr = (plane: string) => props.filter((p) => (p.plane ?? "stage") === plane && f >= p.at - 2 && (p.until === undefined || f <= p.until + 12));
  const thread = fx.mid.map((e) => (e.k === "thread" ? { ...e, pts: [0, 1, 2, 5, 4, 3].map(glitchPoint) } : e)) as Fx[];
  const stack = props.find((p) => p.kind === "stack") as PropSpec & { x: number; y: number };
  return (
    <>
      <ParallaxWorld25D
        cam={cam} bg="#120d14"
        bgFar={<LobbyBack cues={c} />}
        mid={<><LobbyMid cues={c} kipX={anchors.kip.x} />{pr("mid").map(renderProp)}<RoughOverlay fx={thread} /></>}
        stage={
          <>
            {stack && <MonitorStack x={stack.x} y={stack.y} wobble={c.wobble} drop={c.drop} />}
            {actors}
            {stack && <MonitorStack x={stack.x} y={stack.y} wobble={c.wobble} drop={c.drop} part="drop" />}
            {pr("stage").filter((p) => p.kind !== "stack").map(renderProp)}
            <RoughOverlay fx={fx.stage} />
          </>
        }
        fg={<LobbyFg />}
      />
      <Lighting spot={{ x: 540, y: -120 }} rim={0.45} />
    </>
  );
};

// ------------------------------------------------------------------ props
type P = PropSpec & { at: number; until?: number; x?: number; y?: number; text?: string };
function renderProp(p0: PropSpec & { at: number; until?: number }, key: number): React.ReactNode {
  const p = p0 as P;
  switch (p.kind) {
    case "sticky": return (
      <div key={key} style={{ position: "absolute", left: p.x, top: p.y, width: 230, height: 200, background: "#f6e27a", transform: "rotate(-6deg)", boxShadow: "6px 10px 0 #0004", padding: 16, fontFamily: HAND4, fontSize: 30, lineHeight: 1.05, color: PAL.ink }}>{p.text}</div>
    );
    case "tag": return <div key={key} style={{ position: "absolute", left: p.x, top: p.y, transform: "rotate(4deg)", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: PAL.paper, opacity: 0.7, letterSpacing: 1 }}>@pagesand</div>;
    case "counter": return <BlockedCounter key={key} at={p.at} x={p.x!} y={p.y!} />;
    case "phone": return (
      <EvidenceCard key={key} at={p.at} until={p.until} x={p.x!} y={p.y!} seed="ph" rot={-5}>
        <div style={{ position: "absolute", top: 20, left: 28, fontFamily: HAND4, fontSize: 34, color: PAL.red }}>application form · phone</div>
        <div style={{ position: "absolute", top: 84, left: 34, fontFamily: "Courier New, monospace", fontWeight: 900, fontSize: 38, color: PAL.ink, whiteSpace: "nowrap" }}>+1 (555) 014-2266</div>
        <div style={{ position: "absolute", top: 160, left: 40, fontFamily: HAND4, fontSize: 32, color: PAL.ink, whiteSpace: "nowrap" }}>a US local would write "1 (555)…"</div>
        <svg width={460} height={230} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}><g><RoughCircleInline at={p.at + 14} cx={56} cy={107} r={29} /></g></svg>
      </EvidenceCard>
    );
    case "diploma": return (
      <EvidenceCard key={key} at={p.at} until={p.until} x={p.x!} y={p.y!} seed="dp" rot={4} from={-1} w={480} h={250}>
        <div style={{ position: "absolute", top: 24, width: "100%", textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 38, color: PAL.ink }}>DIPLOMA</div>
        <div style={{ position: "absolute", top: 82, width: "100%", textAlign: "center", fontFamily: HAND4, fontSize: 38, color: PAL.ink }}>B.Sc. Advanced Cloud Wizardry</div>
        <div style={{ position: "absolute", top: 132, width: "100%", textAlign: "center", fontFamily: FONT, fontSize: 22, color: "#7a6f62" }}>(made-up example)</div>
        <InkStamp at={p.at + 16} text="COURSE NOT OFFERED" x={240} y={200} rot={-8} size={34} />
      </EvidenceCard>
    );
    case "bills": return <Bills key={key} at={p.at} until={p.until!} />;
    case "wikipage": return <WikiPage key={key} at={p.at} x={p.x!} y={p.y!} />;
  }
  return null;
}

const RoughCircleInline: React.FC<{ at: number; cx: number; cy: number; r: number }> = ({ at, cx, cy, r }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at, at + 14], [0, 1], clamp4);
  if (f < at) return null;
  return <ellipse cx={cx} cy={cy} rx={r * 1.2} ry={r} fill="none" stroke={PAL.red} strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} transform={`rotate(-8 ${cx} ${cy})`} />;
};

/** the single outdated wiki page that flutters down (cliffhanger for Part 4) */
const WikiPage: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const k = (f - at) / FPS4;
  const yy = -500 + Math.min(1, k / 1.3) * (y + 500);
  return (
    <div style={{ position: "absolute", left: x + Math.sin(k * 5) * 80, top: yy, transform: `rotate(${Math.sin(k * 4) * 18}deg) rotateX(${Math.sin(k * 6) * 30}deg)`, width: 330, height: 420 }}>
      <Card w={330} h={420} seed="wiki" fill="#fffdf6">
        <div style={{ position: "absolute", top: 22, left: 26, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: PAL.ink }}>INTERNAL WIKI</div>
        <div style={{ position: "absolute", top: 62, left: 26, fontFamily: HAND4, fontSize: 28, color: PAL.red }}>last edited: 2019</div>
        {[...Array(8)].map((_, i) => <div key={i} style={{ position: "absolute", top: 120 + i * 32, left: 26, width: 200 + ((i * 53) % 80), height: 10, background: "#2b262233", borderRadius: 5 }} />)}
      </Card>
    </div>
  );
};

export const S01E03: EpisodeDef = { data: ED, words: words as Word4[], scenes: { book: BookScene, lobby: LobbyScene }, renderProp };
