/** Model sheet for Margin & Kip (Still "V4Rigs"). */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Margin, MarginMood, MarginPose } from "./rigs/Margin";
import { Kip, KipMood, KipPose } from "./rigs/Kip";
import { PAL, HAND4 } from "./life";

const M: [MarginMood, MarginPose, number][] = [["neutral", "hip", 0], ["sceptical", "write", 0], ["stern", "stamp", 0.6], ["shocked", "point", 0.8], ["smug", "hip", 0]];
const K: [KipMood, KipPose, number, number][] = [["happy", "idle", 0, 0], ["curious", "point", 0.3, 0], ["panic", "panic", 0.6, 0], ["determined", "balance", 0, 0], ["shocked", "cheer", 0, 0], ["sad", "wave", 0, 0.8]];
export const RigSheet: React.FC = () => {
  const f = useCurrentFrame() + 30;
  return (
    <AbsoluteFill style={{ background: PAL.paper }}>
      {M.map(([m, p, o], i) => (
        <div key={i} style={{ position: "absolute", left: 40 + i * 400, top: 40 }}>
          <Margin f={f} size={780} mood={m} pose={p} open={o} id={`m${i}`} />
          <div style={{ fontFamily: HAND4, fontSize: 44, textAlign: "center", width: 390 }}>{m} · {p}</div>
        </div>
      ))}
      {K.map(([m, p, o, fl], i) => (
        <div key={i} style={{ position: "absolute", left: 60 + i * 330, top: 930 }}>
          <Kip f={f} size={480} mood={m} pose={p} open={o} flat={fl} yaw={(i - 2.5) * 0.25} id={`k${i}`} />
          <div style={{ fontFamily: HAND4, fontSize: 44, textAlign: "center", width: 300 }}>{m} · {p}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
