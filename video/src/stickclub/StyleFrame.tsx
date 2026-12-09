/** Style frame: AI Bounce joke short in the stickman (Sticky & Pucky) look – 1080×1920. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { F as FONT, Grain, Vignette } from "../pagesand/car/core";
import { CamRig, INK } from "../pagesand/car3d/kit3d";
import { Club3D, Audience3D, Table3D } from "./club3d";
import { Bouncy3D, Wattson3D } from "./cast3d";

export const StickClubStyle: React.FC<{ variant?: number }> = ({ variant = 0 }) => {
  const f = useCurrentFrame() + 40;
  const wide = variant === 0;
  return <AbsoluteFill style={{ background: "#0e0a14" }}>
    <ThreeCanvas width={1080} height={1920} shadows linear={false} gl={{ antialias: true }}>
      <CamRig c={wide ? { pos: [0, 1.75, 6.6], look: [0, 1.45, 0], fov: 52 } : { pos: [-0.4, 1.75, 4.3], look: [-0.85, 1.4, 2.3], fov: 40 }} />
      <color attach="background" args={["#0e0a14"]} />
      <ambientLight intensity={0.55} color="#c8b0ff" />
      <directionalLight position={[-4, 6, 6]} intensity={0.8} color="#ffe2c0" />
      <Club3D f={f} />
      <Bouncy3D pose={{ mood: wide ? "talk" : "laugh", talk: wide ? 0.6 : 0, armR: 1.4, armL: 1.2, mic: true, look: 0.2 }} pos={[0.25, 0.5, 0.1]} f={f} scale={1.15} />
      <Wattson3D pose={{ mood: "grumpy", talk: wide ? 0 : 0.7, charge: 0.4, armL: 1.6, armR: 0.3, look: 0.5 }} pos={[-0.95, 0.78, 2.3]} f={f} scale={0.85} yaw={0.45} />
      <Table3D pos={[-0.95, 0, 2.3]} />
      <Audience3D f={f} laugh={wide ? 0 : 1} />
    </ThreeCanvas>
    {/* topic chip + cue card (stickman tags) */}
    <div style={{ position: "absolute", left: 60, top: 140, transform: "rotate(-3deg)", background: "#f2b632", border: `6px solid ${INK}`, boxShadow: `8px 8px 0 ${INK}`, padding: "8px 26px", fontFamily: FONT.slab, fontSize: 52, color: INK }}>AI JOKES · CHATBOTS</div>
    {<div style={{ position: "absolute", left: 90, top: 245, transform: "rotate(2deg)", background: "#fbf4e2", border: `5px solid ${INK}`, boxShadow: `6px 6px 0 ${INK}`, padding: "4px 20px", fontFamily: FONT.slab, fontSize: 36, color: "#d9483b" }}>JOKE 2 / 3</div>}
    {!wide && <div style={{ position: "absolute", left: 700, top: 560, transform: "translate(-50%,-50%) rotate(-6deg) scale(0.6)" }}>
      <svg width={760} height={460} viewBox="-380 -230 760 460">{[...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 160} ${Math.sin(a) * 100} L${Math.cos(a + 0.17) * 360} ${Math.sin(a + 0.17) * 220} L${Math.cos(a + 0.34) * 160} ${Math.sin(a + 0.34) * 100}`} fill="#7be05a" stroke={INK} strokeWidth={7} />; })}
        <ellipse rx={300} ry={160} fill="#7be05a" stroke={INK} strokeWidth={9} /><text textAnchor="middle" y={30} fontFamily={FONT.slab} fontSize={96} fill="#1f1b16">HMPH!</text></svg></div>}
    <Grain id="gsc" o={0.2} /><Vignette a={0.55} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 20, padding: "0 70px" }}>
      {(wide ? ["That's", "how", "I", "know", "it's", "wrong."] : ["I", "want", "my", "charge", "back."]).map((w, i) => <span key={i} style={{ fontFamily: FONT.fred, fontWeight: 700, fontSize: 82, color: (wide ? i === 5 : i === 3) ? "#f2b632" : "#fff", WebkitTextStroke: "12px #1f1b16", paintOrder: "stroke", borderBottom: i === 2 ? `9px solid ${wide ? "#28d7f0" : "#7be05a"}` : "9px solid transparent" }}>{w}</span>)}
    </div>
    <div style={{ position: "absolute", right: 40, top: 60, fontFamily: FONT.slab, fontSize: 34, color: "#fbf4e2", opacity: 0.85, textShadow: `3px 3px 0 ${INK}` }}>AI BOUNCE</div>
  </AbsoluteFill>;
};
