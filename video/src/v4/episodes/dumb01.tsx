/**
 * Pilot – "Dumb Idea, Big Money #1: The Pet Rock" (Studio v4 pop-up-book style).
 * 1975: Gary Dahl sold ordinary beach stones in a box with breathing holes + a training manual for $3.95.
 * Scenes: pop-up book (title + rock box) → 1975 bar diorama → packing room → back to the book with Bouncy.
 */
import React from "react";
import { spring, useCurrentFrame } from "remotion";
import { FONT } from "../../theme";
import data from "./dumb01.json";
import words from "../data/dumb01.words.json";
import { EpData, EpisodeDef, PropSpec, SceneProps, makeResolver } from "../Episode";
import { PAL, HAND4, FPS4, Word4, lips } from "../life";
import { ParallaxWorld25D } from "../ParallaxWorld25D";
import { Lighting } from "../DirectorCamera";
import { RoughOverlay } from "../RoughOverlay";
import { PopUpBookHub, PopUp, Candle, DeskBack, DeskTop } from "../PopUpBookHub";
import { TornCard } from "../sets/PrimeVault";
import { Bouncy } from "../../presenter/Bouncy";
import { PetRockBox, MoneyMeter, Gary, Friend, BarBack, BarMid, TipJar, PackBack, PackMid, Manual, MoneyRain } from "../sets/PetRock";

const ED = data as unknown as EpData;
const W = words as Word4[];
const R = makeResolver(W);
const SIT = R("n5:Sit"), STAY = R("n5:Stay"), INST = R("n5:Instantly");
type P = PropSpec & { at: number; until?: number; x?: number; y?: number; size?: number; w?: number; trouble?: "dog" | "cat"; tint?: string; price?: number | string; sold?: number | string };
const live = (f: number, p: P) => f >= p.at - 2 && (p.until === undefined || f <= p.until + 12);
const pick = (props: P[], f: number, kinds: string[]) => props.filter((p) => kinds.includes(p.kind) && live(f, p));

// ------------------------------------------------------------------ book
const TitlePage: React.FC = () => (
  <PopUp at={5} x={14} y={30} w={290} h={250}>
    <TornCard w={290} h={250} seed="pr1">
      <div style={{ position: "absolute", top: 16, width: "100%", textAlign: "center", fontFamily: "Georgia, serif", fontWeight: 900, fontSize: 28, color: PAL.ink, letterSpacing: 2, lineHeight: 1.05 }}>DUMB IDEA,<br />BIG MONEY</div>
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", fontFamily: HAND4, fontSize: 34, color: PAL.red }}>#1</div>
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: PAL.ink, lineHeight: 1 }}>THE<br /><span style={{ color: PAL.red }}>PET ROCK</span></div>
    </TornCard>
  </PopUp>
);
const BoxPage: React.FC<{ boxOpen: number }> = ({ boxOpen }) => {
  const f = useCurrentFrame();
  const o = boxOpen ? spring({ frame: f - boxOpen, fps: FPS4, config: { damping: 9, stiffness: 160 } }) : 0;
  return (
    <PopUp at={12} x={110} y={0} w={300} h={340}>
      <div style={{ position: "absolute", left: 0, top: 0 }}><PetRockBox w={300} open={o} rockUp={o} eyes={o} id="bkbx" /></div>
    </PopUp>
  );
};
const BookScene: React.FC<SceneProps> = ({ f, cam, props, fx }) => {
  const open = spring({ frame: f, fps: FPS4, config: { damping: 18, stiffness: 260 } });
  const ps = pick(props as P[], f, ["bouncy"]);
  const b1 = R("b1:^");
  const bl = lips(W, f / FPS4, "b");
  return (
    <>
      <ParallaxWorld25D
        cam={cam} bg="#1c120b"
        bgFar={<DeskBack />}
        mid={<Candle x={150} y={860} s={1.2} />}
        stage={
          <>
            <DeskTop />
            <PopUpBookHub open={open} left={<TitlePage />} right={<BoxPage boxOpen={f >= b1 ? b1 : 0} />} />
            {ps.map((p, i) => {
              const k = spring({ frame: f - p.at, fps: FPS4, config: { damping: 9, stiffness: 170 } });
              const mood = f >= R("b1:Crazy") ? "laugh" : "wow";
              return <div key={i} style={{ position: "absolute", left: p.x! - p.size! / 2, top: p.y! - p.size! - bl.stress * 20, transform: `scale(${k}) translateY(${(1 - k) * 200}px)`, transformOrigin: "50% 100%" }}><Bouncy size={p.size} mood={mood} open={bl.open} /></div>;
            })}
            <RoughOverlay fx={fx.stage} />
          </>
        }
        fg={<div style={{ position: "absolute", left: -40, top: 1560, width: 260, height: 300, borderRadius: "40% 40% 10% 10%", background: "radial-gradient(circle at 40% 30%, #3b4a5a, #0d1218)" }} />}
      />
      <Lighting spot={{ x: 230, y: -60 }} rim={0.22} warm="#ffcf8a" />
    </>
  );
};

// ------------------------------------------------------------------ 1975 bar
const BarScene: React.FC<SceneProps> = ({ f, cam, props, fx, cues }) => {
  const ps = props as P[];
  const rockUp = cues.rockUp as number;
  return (
    <>
      <ParallaxWorld25D
        cam={cam} bg="#2a160a"
        bgFar={<BarBack />}
        mid={<><BarMid /><RoughOverlay fx={fx.mid} /></>}
        stage={
          <>
            {pick(ps, f, ["tipjar"]).map((p, i) => <TipJar key={i} x={p.x!} y={p.y!} />)}
            {pick(ps, f, ["gary"]).map((p, i) => <Gary key={i} x={p.x!} y={p.y!} size={p.size!} pose={f >= rockUp ? "rock" : "talk"} />)}
            {pick(ps, f, ["friend"]).map((p, i) => <Friend key={i} x={p.x!} y={p.y!} size={p.size!} trouble={p.trouble!} at={p.at} tint={p.tint!} />)}
            <RoughOverlay fx={fx.stage} />
          </>
        }
        fg={<div style={{ position: "absolute", left: 820, top: 1480, width: 320, height: 520, borderRadius: "50% 50% 0 0", background: "radial-gradient(circle at 40% 30%, #5a3418, #1a0d05)", filter: "blur(6px)" }} />}
      />
      <Lighting spot={{ x: 560, y: -120 }} rim={0.35} warm="#ffb36b" rimL="#ff2d8a" rimR="#f59e0b" />
    </>
  );
};

// ------------------------------------------------------------------ packing room
const PackScene: React.FC<SceneProps> = ({ f, cam, props, fx, cues }) => {
  const ps = props as P[];
  const bo = cues.boxOpen as number;
  const o = spring({ frame: f - bo, fps: FPS4, config: { damping: 9, stiffness: 160 } });
  const pulse = (s: number) => (f >= s ? Math.exp(-(f - s) / 6) * Math.cos((f - s) / 2.2) : 0);
  const squash = pulse(SIT) + pulse(STAY);
  const sat = f >= SIT ? 1 : 0;
  return (
    <>
      <ParallaxWorld25D
        cam={cam} bg="#1e252b"
        bgFar={<PackBack />}
        mid={<><PackMid stack={cues.stack as number} /><RoughOverlay fx={fx.mid} /></>}
        stage={
          <>
            {pick(ps, f, ["manual"]).map((p, i) => <Manual key={i} at={p.at} x={p.x!} y={p.y!} />)}
            {pick(ps, f, ["bigbox"]).map((p, i) => (
              <div key={i} style={{ position: "absolute", left: p.x! - p.w! / 2, top: p.y! - p.w! * 1.12 + squash * 10 }}>
                <PetRockBox w={p.w!} open={o} rockUp={o * (1 - 0.18 * sat)} eyes={o} squash={squash} id="pkbx" />
              </div>
            ))}
            {f >= INST && f < R("n6:^") && <div style={{ position: "absolute", left: 610, top: 760, fontFamily: HAND4, fontWeight: 700, fontSize: 54, color: "#fde68a", transform: "rotate(6deg)" }}>good rock!</div>}
            {pick(ps, f, ["richgary"]).map((p, i) => <Gary key={i} x={p.x!} y={p.y!} size={p.size!} pose="rich" />)}
            <RoughOverlay fx={fx.stage} />
            <MoneyRain at={cues.rich as number} />
          </>
        }
      />
      <Lighting spot={{ x: 540, y: -120 }} rim={0.3} warm="#fde68a" rimL="#22d3ee" rimR="#f59e0b" />
    </>
  );
};

function renderProp(p0: PropSpec & { at: number; until?: number }, key: number): React.ReactNode {
  const p = p0 as P;
  if (p.kind === "meter") return <MoneyMeter key={key} at={p.at} until={p.until} price={typeof p.price === "string" ? R(p.price) : (p.price ?? 0)} sold={typeof p.sold === "string" ? R(p.sold) : (p.sold ?? 1e9)} y={140} />;
  return null;
}
export const DUMB01: EpisodeDef = { data: ED, words: W, scenes: { book: BookScene, bar: BarScene, pack: PackScene }, renderProp };
