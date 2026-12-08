/** Thumbnails A/B for "Sticky & Pucky – The Puck That Broke Time" (1280×720). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT } from "../car/core";
import { CamRig, INK } from "../car3d/kit3d";
import { Stick } from "../car3d/stick";
import { Pucky } from "./Pucky";
import { Portal, IceDisc } from "./sets";
import { WoodPuck, RubberBall } from "./sets2";

const Scene: React.FC<{ mood: "shock" | "cocky" }> = ({ mood }) => (
  <ThreeCanvas width={1280} height={720} linear={false} gl={{ antialias: true }}>
    <CamRig c={{ pos: [-0.9, 1.1, 5.4], look: [-0.9, 0.95, 0], fov: 40 }} />
    <ambientLight intensity={1.3} />
    <directionalLight position={[3, 5, 6]} intensity={1.6} />
    <Portal pos={[-0.6, 1.2, -2.5]} open={1} f={20} size={5.2} />
    <IceDisc r={4} color="#a9c6de" />
    <Pucky pose={{ mood, armL: 1.9, armR: mood === "cocky" ? 1.9 : 1.4, legs: true, talk: mood === "shock" ? 0.8 : 0 }} pos={[-1.5, 0, 0.9]} f={10} scale={1.65} rot={[0, 0, 0.12]} />
    <Stick costume="sticky" pose={{ face: 1, mood: "strain", hockey: -2.3 }} pos={[-3.25, 0, -0.3]} h={2.0} f={0} />
    <WoodPuck pos={[0.05, 0.3, 1.2]} rot={[0.5, 0, 0.3]} s={1.3} />
    <RubberBall pos={[0.1, 1.9, 0.6]} cut={0.6} s={1.2} />
  </ThreeCanvas>
);
const Title: React.FC<{ l1: string; l2: string; sub: string }> = ({ l1, l2, sub }) => (
  <div style={{ position: "absolute", right: 40, top: 70, width: 600, textAlign: "center", transform: "rotate(-3deg)" }}>
    <div style={{ fontFamily: FONT.slab, fontSize: 92, lineHeight: 0.98, color: "#f2b632", WebkitTextStroke: `4px ${INK}`, textShadow: `7px 7px 0 ${INK}` }}>{l1}</div>
    <div style={{ fontFamily: FONT.slab, fontSize: 92, lineHeight: 0.98, color: "#fbf4e2", WebkitTextStroke: `4px ${INK}`, textShadow: `7px 7px 0 ${INK}` }}>{l2}</div>
    <div style={{ display: "inline-block", marginTop: 24, fontFamily: FONT.slab, fontSize: 46, background: "#d9483b", color: "#fbf4e2", padding: "6px 22px", border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}` }}>{sub}</div>
  </div>
);
const Bg: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 55%, #9a7aff 0%, #4a2ea0 30%, #1a0f3a 70%)" }}>
  <svg width={1280} height={720}>{[...Array(28)].map((_, i) => { const a = (i / 28) * Math.PI * 2; return <line key={i} x1={380} y1={400} x2={380 + Math.cos(a) * 1400} y2={400 + Math.sin(a) * 1400} stroke={i % 2 ? "#3fd0e0" : "#c8a0ff"} strokeWidth={i % 3 ? 3 : 8} opacity={0.35} />; })}</svg>
</AbsoluteFill>;
export const StickyThumbA: React.FC = () => <AbsoluteFill><Bg /><Scene mood="shock" /><Title l1="THE PUCK" l2="THAT BROKE TIME" sub="4,000 YEARS" /></AbsoluteFill>;
export const StickyThumbB: React.FC = () => <AbsoluteFill><Bg /><Scene mood="cocky" /><Title l1="WHO INVENTED" l2="THE PUCK?" sub="2000 BC – 2026" /></AbsoluteFill>;
