/** Concept sketches for the documentary v2 look (colour, light, 2.5D, the cast having fun together). */
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import { Gang } from "./fx";
import { Lounge, Summer1956v2, Winter, IceBlock, Chess, CatWall, Shades, Sign, Toon } from "./sets";

const L = 60; // frames per sketch (30 fps)
const T = () => useCurrentFrame() / 30;
const Label: React.FC<{ n: number; text: string }> = ({ n, text }) => (
  <div style={{ position: "absolute", left: 40, bottom: 36, padding: "8px 22px", background: "#000a", color: "#fff", fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 3, borderRadius: 8 }}>SKETCH {n} · {text}</div>
);

const S1: React.FC = () => { const t = T(); return (
  <Lounge><Gang t={t} speaker="wattson" floor={1020} size={503} members={[{ id: "chip", x: 300, depth: 0.25 }, { id: "wattson", x: 690, expr: "smug" }, { id: "lumi", x: 1060, depth: 0.2 }, { id: "pixel", x: 1380, depth: 0.1 }, { id: "cloudy", x: 1700, depth: 0.35 }]}
    reactions={[{ at: 0, dur: 4, who: "chip", act: "laugh" }, { at: 0.2, dur: 1.6, who: "lumi", act: "highfive", with: "pixel" }, { at: 0, dur: 4, who: "cloudy", act: "dance" }]} /><Label n={1} text="THE LOUNGE · GANG REACTS" /></Lounge>
); };
const S2: React.FC = () => { const t = T(); return (
  <Summer1956v2>
    <Gang t={t} speaker="pixel" floor={1070} size={461} members={[{ id: "cloudy", x: 360, expr: "happy" }, { id: "pixel", x: 820, expr: "surprised" }, { id: "chip", x: 1240, depth: 0.2 }]} reactions={[{ at: 0, dur: 4, who: "chip", act: "shock" }]} />
    <Shades x={290} y={600} s={1.3} /><Sign x={600} y={300} text="2 MONTHS?!" rot={-8} />
    <div style={{ position: "absolute", left: 60, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 150, color: "#fff", textShadow: "0 10px 0 #be185d, 0 0 40px #fff3" }}>1956</div>
    <Label n={2} text="1956 · TIME TRAVELLERS" />
  </Summer1956v2>
); };
const S3: React.FC = () => { const t = T(); return (
  <Winter>
    <Gang t={t} speaker="cloudy" floor={1060} size={475} members={[{ id: "cloudy", x: 420, expr: "laugh" }, { id: "chip", x: 860, expr: "scared" }, { id: "wattson", x: 1300, expr: "angry", depth: 0.15 }]} />
    <IceBlock x={630} y={420} w={460} h={620} at={0} />
    <div style={{ position: "absolute", left: 60, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 110, color: "#fff", textShadow: "0 0 30px #93c5fd" }}>AI WINTER ❄️</div>
    <Label n={3} text="THE AI WINTERS" />
  </Winter>
); };
const S4: React.FC = () => { const t = T(); return (
  <Chess>
    <Gang t={t} speaker="wattson" floor={1075} size={475} members={[{ id: "wattson", x: 300, expr: "smug" }, { id: "pixel", x: 1700, expr: "surprised", flip: true }]} reactions={[{ at: 0, dur: 4, who: "pixel", act: "shock" }]} />
    <div style={{ position: "absolute", left: 640, top: 60, fontFamily: FONT, fontWeight: 900, fontSize: 96, color: "#fff", textShadow: "0 0 24px #f472b6, 0 0 60px #22d3ee" }}>1997 · CHECKMATE</div>
    <Label n={4} text="DEEP BLUE · NEON CHESS" />
  </Chess>
); };
const S5: React.FC = () => { const t = T(); return (
  <CatWall>
    <Gang t={t} speaker="lumi" floor={1075} size={475} members={[{ id: "pixel", x: 460 }, { id: "lumi", x: 960, expr: "laugh" }, { id: "cloudy", x: 1460 }]} reactions={[{ at: 0, dur: 4, who: "pixel", act: "dance" }, { at: 0.3, dur: 4, who: "cloudy", act: "dance" }]} />
    <Label n={5} text="2012 · THE CAT DISCOVERY" />
  </CatWall>
); };

export const SKETCH_LEN = L * 5;
export const DocSketches: React.FC = () => (
  <AbsoluteFill>
    {[S1, S2, S3, S4, S5].map((C, i) => <Sequence key={i} from={i * L} durationInFrames={L}><C /></Sequence>)}
  </AbsoluteFill>
);
void Toon;
