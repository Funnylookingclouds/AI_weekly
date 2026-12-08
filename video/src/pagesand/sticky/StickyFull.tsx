/** Sticky & Pucky – full special: pilot (cold open + bone skates) up to the second slapshot, then part 2. */
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { StickyPilot, PILOT_CUT } from "./StickyPilot";
import { StickyPart2, PART2_DURATION } from "./StickyPart2";

export const STICKY_FULL_DURATION = PILOT_CUT + PART2_DURATION;
export const StickyFull: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={PILOT_CUT + 40}><StickyPilot full /></Sequence>
    <Sequence from={PILOT_CUT}><StickyPart2 /></Sequence>
  </AbsoluteFill>
);
