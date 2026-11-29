/**
 * Set: BANK LOBBY (S01E03 "1,800 Fake Applicants vs. 1 AI Detective").
 * 2.5D isometric cardstock bank lobby swarming with floating video-interview monitors.
 *   bgFar  – vault wall tiled with hundreds of tiny applicant screens (+ one origami Kip face: comment magnet)
 *   mid    – iso marble floor, pillars, counter, six big interview monitors (sync blink, unmask, glitch tear)
 *   stage  – characters, monitor stack, counter sign, evidence, falling monitor
 *   fg     – blurred velvet-rope stanchions + drifting paper scraps
 * All behaviour is keyed to resolved cue frames passed in from the episode JSON.
 */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, Easing } from "remotion";
import { FONT } from "../../theme";
import { tornPath } from "../../presenter/kit";
import { IsoBox, IsoFloor, iso } from "../ParallaxWorld25D";
import { PAL, HAND4, FPS4, W4, H4, clamp4 } from "../life";

export type LobbyCues = {
  syncBlink: number[]; unmask: number; scan: number; human: number; blocked: number; glitch: number;
  bills: number; turn: number; drop: number; wobble: number;
};

const SKIN = ["#f1d3b3", "#d9a77c", "#a8714a", "#7a4b2e", "#e8c4a0", "#c48a5c"];
const HAIR = ["#2b2622", "#5a3a1f", "#c9a24a", "#8a2a1a", "#3a3a3a", "#1d1916"];
const SHIRT = ["#1d6b73", "#b4483b", "#c98a1c", "#3c4a6b", "#4f7d3a", "#6b4a6b"];

/** one fake applicant on a screen; glitch = identical micro tear over the left eye */
export const ApplicantFace: React.FC<{ seed: number; w: number; h: number; blink: number; unmask: number; glitch: number; look?: number; detail?: boolean; x?: number; y?: number }> = ({ seed, w, h, blink, unmask, glitch, look = 0, detail = true, x = 0, y = 0 }) => {
  const r = (k: string) => random(`ap${seed}${k}`);
  const skin = SKIN[Math.floor(r("s") * SKIN.length)], hair = HAIR[Math.floor(r("h") * HAIR.length)], shirt = SHIRT[Math.floor(r("c") * SHIRT.length)];
  const hs = Math.floor(r("hs") * 3);
  const cx = x + w / 2, cy = y + h * 0.48, hr = h * 0.25;
  const bg = ["#d7e3e0", "#e6dcc6", "#d8d2e4", "#e3d3cf"][seed % 4];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={bg} />
      {detail && <rect x={x + w * 0.62} y={y + h * 0.12} width={w * 0.26} height={h * 0.3} fill="#0001" />}
      <path d={`M${cx - w * 0.36} ${y + h} Q${cx - w * 0.3} ${cy + hr * 1.2} ${cx} ${cy + hr * 1.15} Q${cx + w * 0.3} ${cy + hr * 1.2} ${cx + w * 0.36} ${y + h} Z`} fill={shirt} />
      <ellipse cx={cx} cy={cy} rx={hr * 0.85} ry={hr} fill={skin} />
      {hs === 0 && <path d={`M${cx - hr * 0.9} ${cy - hr * 0.1} Q${cx - hr} ${cy - hr * 1.3} ${cx} ${cy - hr * 1.15} Q${cx + hr} ${cy - hr * 1.3} ${cx + hr * 0.9} ${cy - hr * 0.1} Q${cx + hr * 0.4} ${cy - hr * 0.8} ${cx - hr * 0.9} ${cy - hr * 0.1} Z`} fill={hair} />}
      {hs === 1 && <path d={`M${cx - hr * 0.95} ${cy + hr * 0.8} Q${cx - hr * 1.15} ${cy - hr * 1.3} ${cx} ${cy - hr * 1.12} Q${cx + hr * 1.15} ${cy - hr * 1.3} ${cx + hr * 0.95} ${cy + hr * 0.8} L${cx + hr * 0.7} ${cy - hr * 0.3} Q${cx} ${cy - hr * 0.7} ${cx - hr * 0.7} ${cy - hr * 0.3} Z`} fill={hair} />}
      {hs === 2 && <ellipse cx={cx} cy={cy - hr * 0.8} rx={hr * 0.8} ry={hr * 0.35} fill={hair} />}
      {/* eyes (blink = all at once) */}
      {[-1, 1].map((s) => <ellipse key={s} cx={cx + s * hr * 0.35 + look * hr * 0.12} cy={cy - hr * 0.08} rx={hr * 0.11} ry={hr * 0.13 * (1 - blink * 0.92)} fill={PAL.ink} />)}
      <path d={`M${cx - hr * 0.3} ${cy + hr * 0.45} Q${cx} ${cy + hr * 0.62} ${cx + hr * 0.3} ${cy + hr * 0.45}`} stroke={PAL.ink} strokeWidth={Math.max(1.5, hr * 0.07)} fill="none" strokeLinecap="round" />
      {/* the mask slips: wireframe mesh shows through */}
      {unmask > 0 && (
        <g opacity={unmask}>
          <ellipse cx={cx + unmask * hr * 0.25} cy={cy} rx={hr * 0.85} ry={hr} fill="#06140f" />
          {[...Array(6)].map((_, i) => <ellipse key={i} cx={cx + unmask * hr * 0.25} cy={cy} rx={hr * 0.85 * (1 - i / 6)} ry={hr} fill="none" stroke="#39ff9c" strokeWidth={Math.max(1, hr * 0.03)} />)}
          {[...Array(6)].map((_, i) => <line key={i} x1={cx + unmask * hr * 0.25 - hr * 0.85} x2={cx + unmask * hr * 0.25 + hr * 0.85} y1={cy - hr + (i + 1) * (hr / 3.5)} y2={cy - hr + (i + 1) * (hr / 3.5)} stroke="#39ff9c" strokeWidth={Math.max(1, hr * 0.03)} />)}
        </g>
      )}
      {/* micro-glitch: the SAME tear on every fake */}
      {glitch > 0 && (
        <g opacity={glitch}>
          <rect x={cx - hr * 0.6} y={cy - hr * 0.2} width={hr * 0.55} height={hr * 0.16} fill="#ff2bd6" opacity={0.85} />
          <rect x={cx - hr * 0.5} y={cy - hr * 0.06} width={hr * 0.55} height={hr * 0.1} fill="#22e3ff" opacity={0.85} />
        </g>
      )}
      <rect x={x} y={y} width={w} height={h} fill="url(#v4scan)" opacity={0.35} />
    </g>
  );
};

/** six big interview monitors in mid-plane coordinates (also used for thread pins) */
export const BIG_MON = [
  { x: 70, y: 380, w: 250, h: 190, s: 3 }, { x: 410, y: 300, w: 260, h: 200, s: 11 }, { x: 760, y: 380, w: 250, h: 190, s: 7 },
  { x: 90, y: 660, w: 230, h: 175, s: 21 }, { x: 430, y: 620, w: 230, h: 175, s: 5 }, { x: 760, y: 660, w: 230, h: 175, s: 17 },
];
/** the glitch point (left eye) of each big monitor, in mid-plane coordinates */
export const glitchPoint = (i: number) => { const m = BIG_MON[i]; const fh = m.h - 36, hr = fh * 0.25; return [m.x + m.w / 2 - 0.33 * hr, m.y + 18 + fh * 0.48 - 0.1 * hr] as [number, number]; };

const blinkFrom = (f: number, cues: number[]) => cues.reduce((b, c) => Math.max(b, f >= c && f < c + 10 ? Math.sin(((f - c) / 10) * Math.PI) : 0), 0);

export const LobbyBack: React.FC<{ cues: LobbyCues }> = ({ cues }) => {
  const f = useCurrentFrame();
  const blink = blinkFrom(f, cues.syncBlink);
  const COLS = 13, ROWS = 12, TW = 92, TH = 70;
  const scanY = interpolate(f, [cues.scan, cues.scan + 70], [-100, ROWS * (TH + 14) + 100], clamp4);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #120d14 0%, #1d1520 50%, #2a1d16 100%)" }} />
      <svg width={W4 + 300} height={H4} style={{ position: "absolute", left: -150 }}>
        <defs><pattern id="v4scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" /></pattern></defs>
        {[...Array(ROWS)].flatMap((_, r) => [...Array(COLS)].map((__, c) => {
          const i = r * COLS + c; const x = 20 + c * (TW + 12), y = 40 + r * (TH + 14);
          const off = f >= cues.blocked && random(`bx${i}`) < interpolate(f, [cues.blocked, cues.blocked + 80], [0, 0.75], clamp4);
          const kip = i === 58;
          return (
            <g key={i} opacity={0.88}>
              <rect x={x - 4} y={y - 4} width={TW + 8} height={TH + 8} rx={4} fill="#0c0a0a" />
              {kip ? (
                <g><rect x={x} y={y} width={TW} height={TH} fill="#e6dcc6" /><polygon points={`${x + TW / 2 - 18},${y + 18} ${x + TW / 2 + 18},${y + 18} ${x + TW / 2 + 22},${y + 44} ${x + TW / 2},${y + 58} ${x + TW / 2 - 22},${y + 44}`} fill="#1c9a96" stroke={PAL.ink} strokeWidth={2} /><polygon points={`${x + TW / 2 - 22},${y + 20} ${x + TW / 2},${y + 6} ${x + TW / 2 + 22},${y + 20}`} fill={PAL.mustard} /><circle cx={x + TW / 2 - 8} cy={y + 32} r={5} fill="#fff" /><circle cx={x + TW / 2 + 8} cy={y + 32} r={5} fill="#fff" /></g>
              ) : (
                <ApplicantFace seed={i + 100} w={TW} h={TH} x={x} y={y} blink={blink} unmask={0} glitch={0} detail={false} />
              )}
              {off && <g><line x1={x + 8} y1={y + 8} x2={x + TW - 8} y2={y + TH - 8} stroke="#e23b2b" strokeWidth={7} /><line x1={x + TW - 8} y1={y + 8} x2={x + 8} y2={y + TH - 8} stroke="#e23b2b" strokeWidth={7} /></g>}
            </g>
          );
        }))}
        {f >= cues.scan && f < cues.scan + 80 && <g><rect x={0} y={40 + scanY - 30} width={W4 + 300} height={60} fill="#22d3ee" opacity={0.25} /><line x1={0} x2={W4 + 300} y1={40 + scanY} y2={40 + scanY} stroke="#7df9ff" strokeWidth={6} style={{ filter: "drop-shadow(0 0 12px #22d3ee)" }} /></g>}
      </svg>
      <div style={{ position: "absolute", left: 60, top: 1050, fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#fff6", letterSpacing: 6 }}>ILLUSTRATION</div>
    </AbsoluteFill>
  );
};

export const LobbyMid: React.FC<{ cues: LobbyCues; kipX?: number }> = ({ cues, kipX = 760 }) => {
  const f = useCurrentFrame();
  const blink = blinkFrom(f, cues.syncBlink);
  const unmask = f >= cues.unmask ? (interpolate(f, [cues.unmask, cues.unmask + 8], [0, 1], clamp4) * (0.75 + 0.25 * Math.sin(f / 2))) * interpolate(f, [cues.unmask + 70, cues.unmask + 90], [1, 0], clamp4) : 0;
  const glitch = f >= cues.glitch ? (Math.floor(f / 3) % 4 !== 0 ? 1 : 0.3) : 0;
  return (
    <AbsoluteFill>
      {/* floor */}
      <svg width={W4} height={H4} viewBox={`${-W4 / 2} -1000 ${W4} ${H4}`} style={{ position: "absolute" }}>
        <g transform="translate(0 -40)"><IsoFloor n={8} m={8} a="#e9e0cc" b="#cdbf9f" s={120} /></g>
        <g transform="translate(0 -40)">
          <IsoBox i={0} j={0} w={0.6} d={0.6} h={4.5} top="#f3ead6" left="#d6c7a4" right="#b9a77f" />
          <IsoBox i={7.4} j={0} w={0.6} d={0.6} h={4.5} top="#f3ead6" left="#d6c7a4" right="#b9a77f" />
          <IsoBox i={0} j={7.4} w={0.6} d={0.6} h={4.5} top="#f3ead6" left="#d6c7a4" right="#b9a77f" />
          {/* teller counter */}
          <IsoBox i={2} j={3.2} w={4} d={0.9} h={0.9} top="#8a5a2b" left="#6b4220" right="#4a2c15" />
        </g>
        {(() => { const p = iso(4, 3.6, 0.9, 120); return <text x={p.x} y={p.y - 990 + 1000 - 60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={PAL.paper} letterSpacing={4}>INTERVIEWS →</text>; })()}
      </svg>
      {/* big floating monitors */}
      <svg width={W4} height={H4} style={{ position: "absolute" }}>
        {BIG_MON.map((m, i) => {
          const bob = Math.sin(f / 30 + i * 1.7) * 8;
          const turnK = interpolate(f, [cues.turn, cues.turn + 12], [0, 1], clamp4);
          const look = turnK * (kipX > m.x + m.w / 2 ? 1 : -1) * 1.5;
          return (
            <g key={i} transform={`translate(0 ${bob})`}>
              <line x1={m.x + m.w / 2} y1={0} x2={m.x + m.w / 2} y2={m.y} stroke="#0008" strokeWidth={3} />
              <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={14} fill="#1b1714" stroke={PAL.ink} strokeWidth={5} />
              <ApplicantFace seed={m.s} w={m.w - 36} h={m.h - 36} x={m.x + 18} y={m.y + 18} blink={blink} unmask={unmask} glitch={glitch} look={look} />
              <circle cx={m.x + m.w - 26} cy={m.y + 30} r={7} fill="#ef4444" opacity={Math.floor(f / 30) % 2 ? 1 : 0.3} />
              <text x={m.x + 26} y={m.y + m.h - 22} fontFamily={FONT} fontWeight={900} fontSize={18} fill="#fff" opacity={0.85}>● LIVE · #{[204, 711, 1337, 88, 512, 1024][i]}</text>
              <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={14} fill="none" stroke="#7df9ff" strokeWidth={2} opacity={0.25} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** the split-flap counter sign "SUSPECTED FAKES BLOCKED" (stage plane) */
export const BlockedCounter: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const f = useCurrentFrame();
  if (f < at - 4) return null;
  const k = spring({ frame: f - at, fps: FPS4, config: { damping: 12, stiffness: 120 } });
  const n = Math.round(interpolate(f, [at + 6, at + 80], [0, 1800], { ...clamp4, easing: Easing.out(Easing.cubic) }));
  const digits = n.toLocaleString("en-US").padStart(5, " ");
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: "50% 0" }}>
      <svg width={560} height={250} style={{ position: "absolute" }}><path d={tornPath(560, 250, "ctr", 18, 7)} fill={PAL.paper2} stroke={PAL.ink} strokeWidth={4} /></svg>
      <div style={{ position: "relative", width: 560, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 3, color: PAL.ink }}>SUSPECTED FAKES BLOCKED</div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          {[...digits, "+"].map((d, i) => <div key={i} style={{ width: 66, height: 96, background: "#1b1714", color: "#f3ead6", fontFamily: FONT, fontWeight: 900, fontSize: 76, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, boxShadow: "inset 0 -48px 0 #0004, 0 4px 0 #0005", opacity: d === " " ? 0.3 : 1 }}>{d}</div>)}
        </div>
        <div style={{ fontFamily: HAND4, fontSize: 34, color: PAL.red, marginTop: 6 }}>Amazon · since April 2024</div>
      </div>
    </div>
  );
};

/** evidence card that slaps in from the side (stage plane) */
export const EvidenceCard: React.FC<{ at: number; until?: number; x: number; y: number; rot?: number; from?: number; children: React.ReactNode; w?: number; h?: number; seed: string }> = ({ at, until, x, y, rot = -4, from = 1, children, w = 460, h = 230, seed }) => {
  const f = useCurrentFrame();
  if (f < at || (until !== undefined && f > until + 10)) return null;
  const k = spring({ frame: f - at, fps: FPS4, config: { damping: 11, stiffness: 150 } });
  const out = until !== undefined ? interpolate(f, [until, until + 10], [0, 1], clamp4) : 0;
  return (
    <div style={{ position: "absolute", left: x + (1 - k) * 700 * from + out * 800 * from, top: y, transform: `rotate(${rot + (1 - k) * 20 * from}deg)` }}>
      <svg width={w} height={h} style={{ position: "absolute", filter: "drop-shadow(8px 12px 0 #0005)" }}><path d={tornPath(w, h, seed, 16, 6)} fill={PAL.paper2} stroke={PAL.ink} strokeWidth={4} /></svg>
      <div style={{ position: "relative", width: w, height: h }}>{children}</div>
    </div>
  );
};

/** the monitor stack Kip balances on + the monitor that drops on him (stage plane) */
export const MonitorStack: React.FC<{ x: number; y: number; wobble: number; drop: number; part?: "stack" | "drop" }> = ({ x, y, wobble, drop, part = "stack" }) => {
  const f = useCurrentFrame();
  const wob = f >= wobble ? Math.sin((f - wobble) / 3) * 4 * Math.max(0, 1 - (f - wobble) / 90) : 0;
  const dk = interpolate(f, [drop - 14, drop], [0, 1], { ...clamp4, easing: Easing.in(Easing.quad) });
  const box = (bx: number, by: number, w: number, h: number, k: string, face = true) => (
    <g key={k}>
      <rect x={bx} y={by} width={w} height={h} rx={10} fill="#2a2420" stroke={PAL.ink} strokeWidth={5} />
      <rect x={bx + 12} y={by + 12} width={w - 24} height={h - 30} rx={4} fill={face ? "#0c1a16" : "#0c1a16"} />
      <rect x={bx + 12} y={by + 12} width={w - 24} height={h - 30} fill="url(#v4scan)" opacity={0.5} />
      {face && <text x={bx + w / 2} y={by + h / 2 + 4} textAnchor="middle" fontFamily="Courier New, monospace" fontWeight={900} fontSize={22} fill="#39ff9c">NO SIGNAL</text>}
    </g>
  );
  return (
    <svg width={W4} height={H4} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {part === "stack" && <g transform={`rotate(${wob} ${x} ${y})`}>
        {box(x - 120, y - 150, 240, 150, "a")}
        {box(x - 100, y - 290, 200, 140, "b")}
      </g>}
      {part === "drop" && f >= drop - 14 && <g transform={`translate(0 ${-1100 + dk * 1100}) rotate(${f >= drop ? Math.sin((f - drop) / 2) * 3 * Math.max(0, 1 - (f - drop) / 20) : -8} ${x} ${y - 430})`}>{box(x - 140, y - 520, 280, 180, "drop", false)}</g>}
    </svg>
  );
};

/** paper bills fluttering toward the right edge (stage plane) */
export const Bills: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const f = useCurrentFrame();
  if (f < at || f > until) return null;
  return (
    <>
      {[...Array(14)].map((_, i) => {
        const t0 = at + i * 5, k = (f - t0) / 70;
        if (k < 0 || k > 1) return null;
        const sx = BIG_MON[i % 6].x + 100, sy = BIG_MON[i % 6].y + 80;
        const x = sx + (1250 - sx) * k, y = sy - Math.sin(k * Math.PI) * 160 + k * 120 + Math.sin(f / 5 + i) * 18;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 110, height: 54, background: "#9cc28a", border: `4px solid ${PAL.ink}`, borderRadius: 4, transform: `rotate(${Math.sin(f / 6 + i) * 40}deg) scaleY(${Math.cos(f / 4 + i)})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#2f5a26" }}>$</div>;
      })}
    </>
  );
};

/** fg plane: velvet-rope stanchions + paper scraps (blurred by the plane) */
export const LobbyFg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {[[-60, 1500], [980, 1560]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 70, height: 520, background: "linear-gradient(90deg, #b8892e, #f2cb4c, #8a6a1e)", borderRadius: 30 }} />)}
      <svg width={W4} height={H4} style={{ position: "absolute" }}><path d="M0 1560 Q300 1700 560 1600 T1100 1620" stroke="#8a1d2a" strokeWidth={34} fill="none" /></svg>
      {[...Array(6)].map((_, i) => <div key={i} style={{ position: "absolute", left: (random(`sc${i}`) * 1200 + f * (0.6 + i * 0.1)) % 1300 - 100, top: 200 + random(`sy${i}`) * 1200 + Math.sin(f / 30 + i) * 40, width: 50, height: 64, background: PAL.paper2, transform: `rotate(${f * (i % 2 ? 1 : -1) + i * 40}deg)`, opacity: 0.8 }} />)}
    </AbsoluteFill>
  );
};
