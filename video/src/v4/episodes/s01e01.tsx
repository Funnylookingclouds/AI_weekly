/**
 * S01E01 – "The Midnight Math Panic" (The Unfolded Files, @pagesand).
 * The Lean-verified Riemann Hypothesis proof (Levent Alpöge + Claude, released 20 Nov 2026, certified by the
 * Lean FRO + Mathlib Initiative 21 Nov) – and why knowing where primes hide is not a key to the internet's locks.
 * Scene module: pop-up book hub (title + padlock portal) → 2.5D Prime Vault.
 */
import React from "react";
import { spring, useCurrentFrame } from "remotion";
import { FONT } from "../../theme";
import data from "./s01e01.json";
import words from "../data/s01e01.words.json";
import { EpData, EpisodeDef, PropSpec, SceneProps, makeResolver } from "../Episode";
import { PAL, HAND4, FPS4, Word4 } from "../life";
import { ParallaxWorld25D } from "../ParallaxWorld25D";
import { Lighting } from "../DirectorCamera";
import { RoughOverlay } from "../RoughOverlay";
import { PopUpBookHub, PopUp, Candle, DeskBack, DeskTop, ChannelTag, NameTag } from "../PopUpBookHub";
import { VaultBack, VaultMid, VaultFg, VaultCues, PaperTower, LeanMonitor, GiantPadlock, Sticky, PaperMouse, TornCard } from "../sets/PrimeVault";

const ED = data as unknown as EpData;
const OK_FRAME = makeResolver(words as Word4[])(ED.cues.ok as string); // Lean monitor turns green

// ------------------------------------------------------------------ book pages
const TitlePage: React.FC = () => (
  <>
    <PopUp at={5} x={14} y={30} w={270} h={230}>
      <TornCard w={270} h={230} seed="t01">
        <div style={{ position: "absolute", top: 18, width: "100%", textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 27, color: PAL.ink, letterSpacing: 2, lineHeight: 1.05 }}>THE UNFOLDED<br />FILES</div>
        <div style={{ position: "absolute", top: 86, width: "100%", textAlign: "center", fontFamily: HAND4, fontSize: 30, color: PAL.red }}>Episode 1</div>
        <div style={{ position: "absolute", top: 126, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: PAL.ink, lineHeight: 1.05 }}>THE MIDNIGHT<br /><span style={{ color: PAL.red }}>MATH PANIC</span></div>
      </TornCard>
    </PopUp>
    <PopUp at={12} x={300} y={60} w={150} h={200}>
      <svg width={150} height={200} style={{ position: "absolute" }}>
        {[...Array(8)].map((_, i) => <rect key={i} x={10 + (i % 2) * 4} y={200 - (i + 1) * 24} width={130} height={24} fill={i % 2 ? "#f6eedb" : "#ece0c2"} stroke={PAL.ink} strokeWidth={3} />)}
        <text x={75} y={32} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={PAL.red}>17M LINES</text>
      </svg>
    </PopUp>
  </>
);

const PadlockPopUp: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  return (
    <PopUp at={at} x={120} y={30} w={280} h={320}>
      <svg width={280} height={320} style={{ position: "absolute" }}>
        <path d="M70 140 L70 90 Q70 20 140 20 Q210 20 210 90 L210 140" fill="none" stroke={PAL.ink} strokeWidth={34} />
        <path d="M70 140 L70 90 Q70 20 140 20 Q210 20 210 90 L210 140" fill="none" stroke="#a8a29e" strokeWidth={22} />
        <rect x={30} y={130} width={220} height={180} rx={22} fill="#b8892e" stroke={PAL.ink} strokeWidth={6} />
        {[0, 1, 2].map((i) => <circle key={i} cx={70 + i * 70} cy={290} r={10} fill="#7a5410" stroke={PAL.ink} strokeWidth={3} />)}
        <circle cx={140} cy={200} r={26} fill="#2b0a06" style={{ filter: `drop-shadow(0 0 ${16 + 12 * Math.abs(Math.sin(f / 8))}px #ef4444)` }} />
        <path d="M128 214 L152 214 L146 262 L134 262 Z" fill="#2b0a06" style={{ filter: "drop-shadow(0 0 14px #ef4444)" }} />
        <circle cx={140} cy={200} r={12} fill="#ff6b4a" opacity={0.6 + 0.4 * Math.sin(f / 5)} />
      </svg>
    </PopUp>
  );
};

const BookScene: React.FC<SceneProps> = ({ f, cam, actors, R }) => {
  const open = spring({ frame: f, fps: FPS4, config: { damping: 18, stiffness: 260 } });
  return (
    <>
      <ParallaxWorld25D
        cam={cam} bg="#1c120b"
        bgFar={<DeskBack />}
        mid={<Candle x={150} y={860} s={1.2} />}
        stage={
          <>
            <DeskTop />
            <PopUpBookHub open={open} left={<TitlePage />} right={<PadlockPopUp at={14} />} />
            <NameTag x={400} y={1585} text="MARGIN" /><NameTag x={830} y={1520} text="KIP" rot={4} />
            <ChannelTag x={720} y={1030} at={8} />
            {actors}
          </>
        }
        fg={<div style={{ position: "absolute", left: -40, top: 1560, width: 260, height: 300, borderRadius: "40% 40% 10% 10%", background: "radial-gradient(circle at 40% 30%, #3b4a5a, #0d1218)" }} />}
      />
      <Lighting spot={{ x: 230, y: -60 }} rim={0.22} warm="#ffcf8a" />
    </>
  );
};

const VaultScene: React.FC<SceneProps> = ({ f, cam, actors, fx, cues, props }) => {
  const c = cues as unknown as VaultCues;
  const live = (p: PropSpec & { at: number; until?: number }) => f >= p.at - 2 && (p.until === undefined || f <= p.until + 12);
  const pr = (plane: string, behind?: boolean) => props.filter((p) => (p.plane ?? "stage") === plane && !!p.behind === !!behind && live(p));
  const tower = props.find((p) => p.kind === "tower") as PropSpec & { x: number; y: number };
  return (
    <>
      <ParallaxWorld25D
        cam={cam} bg="#0c1018"
        bgFar={<VaultBack cues={c} />}
        mid={<><VaultMid cues={c} />{pr("mid").map(renderProp)}<RoughOverlay fx={fx.mid} /></>}
        stage={
          <>
            {pr("stage", true).map(renderProp)}
            {tower && <PaperTower x={tower.x} y={tower.y} topple={c.topple} />}
            {actors}
            {tower && <PaperTower x={tower.x} y={tower.y} topple={c.topple} part="rain" />}
            {pr("stage").filter((p) => p.kind !== "tower").map(renderProp)}
            <RoughOverlay fx={fx.stage} />
          </>
        }
        fg={<VaultFg />}
      />
      <Lighting spot={{ x: 540, y: -120 }} rim={0.4} warm="#fde68a" rimL="#a855f7" rimR="#22d3ee" />
    </>
  );
};

type P = PropSpec & { at: number; until?: number; x?: number; y?: number; text?: string };
function renderProp(p0: PropSpec & { at: number; until?: number }, key: number): React.ReactNode {
  const p = p0 as P;
  switch (p.kind) {
    case "sticky": return <Sticky key={key} x={p.x!} y={p.y!} text={p.text!} />;
    case "tag": return <div key={key} style={{ position: "absolute", left: p.x, top: p.y, transform: "rotate(4deg)", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: PAL.paper, opacity: 0.7 }}>@pagesand</div>;
    case "padlock": return <GiantPadlock key={key} at={p.at} until={p.until} x={p.x!} y={p.y!} />;
    case "mouse": return <PaperMouse key={key} x={p.x!} y={p.y!} />;
    case "lean": return <LeanMonitor key={key} at={p.at} until={p.until} ok={OK_FRAME} x={p.x!} y={p.y!} />;
  }
  return null;
}
export const S01E01: EpisodeDef = { data: ED, words: words as Word4[], scenes: { book: BookScene, vault: VaultScene }, renderProp };
