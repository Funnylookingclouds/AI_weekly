/**
 * Studio v4 episode player (@pagesand – "The Unfolded Files").
 * Data-driven: an episode = JSON (shots, cues, fx, end card – all timed with word refs) + word timestamps
 * + a small scene module (which sets / pages / props exist). This player resolves the refs, runs the
 * <DirectorCamera/> shot list, places Margin & Kip with lip-sync, plays transitions (book slam, portal dive,
 * whip pan), distributes <RoughOverlay/> fx across the parallax planes, and renders captions + audio.
 *
 * Time refs: number (s) | "seg:^" segment start | "seg:$" segment end | "seg:word" | "seg:word#2" (+/- offset s)
 */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import { FONT } from "../theme";
import { PAL, FPS4, W4, H4, clamp4, lips, Word4 } from "./life";
import { Cam, PortalDive } from "./ParallaxWorld25D";
import { Anchors, CamShot, ShotKind, directorCam } from "./DirectorCamera";
import { Fx, InkDefs, RoughOverlay, stampShake } from "./RoughOverlay";
import { Margin, MarginMood, MarginPose } from "./rigs/Margin";
import { Kip, KipMood, KipPose } from "./rigs/Kip";

// ------------------------------------------------------------------ types
export type TRef = number | string;
type ActorSpec<M, P> = { x?: number; y?: number; size?: number; mood?: M; pose?: P; flip?: boolean; hide?: boolean; flatAt?: TRef; yaw?: number; leap?: { at: TRef; to: [number, number]; dur?: number } };
export type ShotSpec = {
  at: TRef; set: string; cam: ShotKind; page?: string; target?: "margin" | "kip"; focus?: [number, number]; z?: number;
  in?: "cut" | "slam" | "dive" | "whip"; portal?: [number, number];
  margin?: ActorSpec<MarginMood, MarginPose>; kip?: ActorSpec<KipMood, KipPose>;
};
export type FxSpec = (Omit<Fx, "at" | "until"> & { at: TRef; until?: TRef; plane?: "screen" | "stage" | "mid" });
export type PropSpec = { kind: string; at: TRef; until?: TRef; plane?: "stage" | "mid" | "screen"; [k: string]: unknown };
export type EpData = {
  id: string; series: string; episode: number; title: string; vo: boolean; voiceover?: string; music?: string; musicVolume?: number; tail: number;
  sets: Record<string, { margin: { x: number; y: number; size: number }; kip: { x: number; y: number; size: number } }>;
  shots: ShotSpec[]; cues: Record<string, TRef | TRef[]>; fx: FxSpec[]; props: PropSpec[];
  end?: { at: TRef; kicker: string; next: string };
};
export type ActorState = { margin: Required<Pick<ActorSpec<MarginMood, MarginPose>, "x" | "y" | "size" | "mood" | "pose">> & ActorSpec<MarginMood, MarginPose>; kip: Required<Pick<ActorSpec<KipMood, KipPose>, "x" | "y" | "size" | "mood" | "pose">> & ActorSpec<KipMood, KipPose> };
export type SceneProps = {
  f: number; shot: ShotSpec; cam: Cam; actors: React.ReactNode; fx: { mid: Fx[]; stage: Fx[] };
  cues: Record<string, number | number[]>; props: (PropSpec & { at: number; until?: number })[]; anchors: Anchors; R: (r: TRef) => number;
};
export type EpisodeDef = { data: EpData; words: Word4[]; scenes: Record<string, React.FC<SceneProps>>; renderProp?: (p: PropSpec & { at: number; until?: number }, key: number) => React.ReactNode };

// ------------------------------------------------------------------ time refs
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const makeResolver = (words: Word4[]) => (r: TRef): number => {
  if (typeof r === "number") return Math.round(r * FPS4);
  const m = r.match(/^(\w+):([^#]*?)(?:#(\d+))?([+-]\d*\.?\d+)?$/);
  if (!m) throw new Error(`bad time ref ${r}`);
  const [, seg, w, nth, off] = m;
  const ws = words.filter((x) => x.segment === seg);
  if (!ws.length) throw new Error(`no segment ${seg}`);
  let t: number;
  if (w === "^") t = ws[0].start;
  else if (w === "$") t = ws[ws.length - 1].end;
  else { const hit = ws.filter((x) => norm(x.word).startsWith(norm(w)))[Number(nth ?? 0)]; if (!hit) throw new Error(`no word ${w} in ${seg}`); t = hit.start; }
  return Math.round((t + Number(off ?? 0)) * FPS4);
};

export const episodeLength = (ep: EpisodeDef) => Math.ceil((ep.words[ep.words.length - 1].end + ep.data.tail) * FPS4);

// ------------------------------------------------------------------ captions (lower third, 2–3 words)
const ACCENT: Record<string, string> = { m: PAL.red, k: "#1fb5ad", n: "#f2c14e", b: "#22d3ee" };
const Captions: React.FC<{ words: Word4[]; t: number }> = ({ words, t }) => {
  const chunks: Word4[][] = []; let cur: Word4[] = [];
  words.forEach((w, i) => { cur.push(w); const nx = words[i + 1]; if (/[.,?!:]$/.test(w.word) || cur.length >= 3 || !nx || nx.segment !== w.segment) { chunks.push(cur); cur = []; } });
  const i = chunks.findIndex((c, j) => t >= c[0].start - 0.06 && t < (chunks[j + 1]?.[0].start ?? 999) - 0.06);
  const c = chunks[i];
  if (!c || t > c[c.length - 1].end + 0.35) return null;
  const acc = ACCENT[c[0].segment[0]] ?? PAL.mustard;
  const pop = interpolate(t - c[0].start, [-0.06, 0.04, 0.12], [0.7, 1.08, 1], clamp4);
  return (
    <div style={{ position: "absolute", top: 1500, left: 60, right: 170, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0 22px", transform: `scale(${pop})` }}>
      {c.map((w, j) => {
        const on = t >= w.start - 0.02 && t <= w.end + 0.08;
        return (
          <span key={j} style={{ position: "relative", fontFamily: FONT, fontSize: 82, fontWeight: 900, color: w.keyword ? "#f2c14e" : "#fff", WebkitTextStroke: "14px #120c08", paintOrder: "stroke fill", textShadow: "0 7px 0 #000", opacity: t >= w.start - 0.03 ? 1 : 0.55 }}>
            {w.display.replace(/[,:]$/, "").replace(/^\.\.\./, "")}
            {on && <span style={{ position: "absolute", left: 4, right: 4, bottom: -6, height: 10, borderRadius: 5, background: acc, boxShadow: "0 3px 0 #000" }} />}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ the player
export const EpisodePlayer: React.FC<{ ep: EpisodeDef }> = ({ ep }) => {
  const f = useCurrentFrame();
  const { data, words } = ep;
  const R = makeResolver(words);
  const t = f / FPS4;
  const shots = data.shots.map((s) => ({ ...s, start: R(s.at) }));
  const cues = Object.fromEntries(Object.entries(data.cues).map(([k, v]) => [k, Array.isArray(v) ? v.map(R) : R(v)]));
  const props = data.props.map((p) => ({ ...p, at: R(p.at), until: p.until !== undefined ? R(p.until) : undefined }));
  const fxAll = data.fx.map((e) => ({ ...e, at: R(e.at), until: e.until !== undefined ? R(e.until) : undefined }) as Fx & { plane?: string });
  const fx = { mid: fxAll.filter((e) => e.plane === "mid"), stage: fxAll.filter((e) => e.plane === "stage"), screen: fxAll.filter((e) => !e.plane || e.plane === "screen") };

  // actor state per shot (inherits from the previous shot, set defaults on set change)
  const states: ActorState[] = [];
  shots.forEach((s, i) => {
    const d = data.sets[s.set];
    const prev = i > 0 && shots[i - 1].set === s.set ? states[i - 1] : { margin: { ...d.margin, mood: "neutral" as MarginMood, pose: "hip" as MarginPose }, kip: { ...d.kip, mood: "happy" as KipMood, pose: "idle" as KipPose } };
    states.push({ margin: { ...prev.margin, ...s.margin }, kip: { ...prev.kip, ...s.kip } } as ActorState);
  });
  const anchorsFor = (s: CamShot) => { const i = shots.findIndex((x) => x.start === s.start && x.set === s.set); const st = states[Math.max(0, i)]; return { margin: st.margin, kip: st.kip }; };
  const punches = words.filter((w) => w.keyword).map((w) => Math.round(w.start * FPS4));
  const camShots: CamShot[] = shots.map((s) => ({ start: s.start, set: s.set, cam: s.cam, target: s.target, focus: s.focus, z: s.z }));
  const stampAts = fx.screen.filter((e) => e.k === "stamp").map((e) => e.at).concat(fx.stage.filter((e) => e.k === "stamp").map((e) => e.at));
  const shake = stampAts.reduce((a, s) => a + stampShake(f, s), 0);

  const renderShot = (idx: number, frame: number) => {
    const s = shots[idx];
    const { cam } = directorCam(frame, camShots.filter((x, j) => j === idx || (j === idx - 1 && shots[j].set === s.set && (!s.in || s.in === "cut"))), anchorsFor, punches);
    const st = states[idx];
    const ml = lips(words, frame / FPS4, "m"), kl = lips(words, frame / FPS4, "k");
    const hop = (talking: boolean, stress: number) => (talking ? -stress * 22 : 0);
    const flatK = st.kip.flatAt != null ? spring({ frame: frame - R(st.kip.flatAt), fps: FPS4, config: { damping: 8, stiffness: 260 } }) : 0;
    const actors = (
      <>
        {!st.margin.hide && (
          <div style={{ position: "absolute", left: st.margin.x - st.margin.size * 0.25, top: st.margin.y - st.margin.size * 0.98 + hop(ml.talking, ml.stress) }}>
            <Margin f={frame} size={st.margin.size} mood={st.margin.mood} pose={st.margin.pose} open={ml.open} round={ml.round} stress={ml.stress} flip={st.margin.flip} id={`mg${s.set}`} look={kl.talking ? { x: st.kip.x > st.margin.x ? 0.9 : -0.9, y: 0 } : undefined} />
          </div>
        )}
        {!st.kip.hide && (() => {
          // optional leap: arc from the anchor to `to`, shrinking into it (e.g. headfirst into a portal)
          let kx = st.kip.x, ky = st.kip.y, ks = 1, kr = 0;
          if (st.kip.leap) {
            const la = R(st.kip.leap.at), ld = Math.round((st.kip.leap.dur ?? 0.5) * FPS4);
            const lk = Math.max(0, Math.min(1, (frame - la) / ld));
            if (lk > 0) { kx += (st.kip.leap.to[0] - kx) * lk; ky += (st.kip.leap.to[1] - ky) * lk - Math.sin(lk * Math.PI) * 150; ks = 1 - 0.75 * lk; kr = lk * 200; }
          }
          return (
          <div style={{ position: "absolute", left: kx - st.kip.size * (320 / 510) / 2, top: ky - st.kip.size * 0.96 + hop(kl.talking, kl.stress), transform: `scale(${ks}) rotate(${kr}deg)`, transformOrigin: "50% 60%" }}>
            <Kip f={frame} size={st.kip.size} mood={flatK > 0.5 ? "shocked" : st.kip.mood} pose={st.kip.pose} open={kl.open} round={kl.round} stress={kl.stress} flat={Math.min(1, flatK)} flip={st.kip.flip} yaw={st.kip.yaw ?? -0.3} id={`kp${s.set}`} look={ml.talking ? { x: st.margin.x < st.kip.x ? -0.9 : 0.9, y: -0.2 } : undefined} />
          </div>
          ); })()}
      </>
    );
    const Scene = ep.scenes[s.set];
    return <Scene f={frame} shot={s} cam={cam} actors={actors} fx={{ mid: fx.mid, stage: fx.stage }} cues={cues} props={props} anchors={{ margin: st.margin, kip: st.kip }} R={R} />;
  };

  let idx = 0; shots.forEach((s, i) => { if (f >= s.start) idx = i; });
  const cur = shots[idx];
  // transitions
  let view: React.ReactNode = renderShot(idx, f);
  const DIVE = 16, WHIP = 12;
  const next = shots[idx + 1];
  if (next && next.in === "dive" && f >= next.start - DIVE) {
    const k = (f - (next.start - DIVE)) / DIVE;
    view = <PortalDive k={k} px={next.portal?.[0] ?? W4 / 2} py={next.portal?.[1] ?? H4 / 2} from={renderShot(idx, f)} to={renderShot(idx + 1, next.start)} />;
  }
  let whipBlur = 0, whipX = 0;
  if (cur.in === "whip") { const k = (f - cur.start) / WHIP; if (k < 1) { whipBlur = (1 - k) * 40; whipX = (1 - Easing.out(Easing.cubic)(k)) * -260; } }
  if (next && next.in === "whip" && f >= next.start - 6) { const k = (f - (next.start - 6)) / 6; whipBlur = k * 40; whipX = k * 260; }
  const slam = cur.in === "slam" ? interpolate(f - cur.start, [0, 3, 10], [1.25, 0.97, 1], clamp4) : 1;
  const endAt = data.end ? R(data.end.at) : 1e9;
  const endK = f >= endAt ? spring({ frame: f - endAt, fps: FPS4, config: { damping: 11, stiffness: 160 } }) : 0;
  const sfx = shots.filter((s, i) => i > 0 && s.set !== shots[i - 1].set || s.in === "slam").map((s) => (s.in === "dive" ? s.start - DIVE : s.start));
  return (
    <AbsoluteFill style={{ background: "#0b0712", overflow: "hidden" }}>
      <InkDefs />
      <svg width={0} height={0} style={{ position: "absolute" }}><defs><filter id="v4whip" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${whipBlur.toFixed(1)} 0`} /></filter></defs></svg>
      <AbsoluteFill style={{ transform: `translate(${shake + whipX}px, ${shake * 0.6}px) scale(${slam})`, filter: whipBlur > 0.5 ? "url(#v4whip)" : undefined }}>{view}</AbsoluteFill>
      <RoughOverlay fx={fx.screen} />
      {ep.renderProp && props.filter((p) => p.plane === "screen" && f >= p.at - 2 && (p.until === undefined || f <= p.until + 12)).map((p, i) => ep.renderProp!(p, i))}
      {/* cliffhanger card (cut mid-revelation) */}
      {endK > 0 && (
        <AbsoluteFill style={{ background: `rgba(120,20,12,${0.35 * Math.min(1, endK)})` }}>
          <div style={{ position: "absolute", left: W4 / 2, top: 720, transform: `translate(-50%,-50%) rotate(-7deg) scale(${interpolate(endK, [0, 1], [2.6, 1])})`, border: `12px double ${PAL.red}`, borderRadius: 18, padding: "14px 40px", background: "#fbf6eaee", color: PAL.red, fontFamily: FONT, fontWeight: 900, fontSize: 92, letterSpacing: 4, textAlign: "center", lineHeight: 1, whiteSpace: "nowrap", filter: "url(#v4inkrough)" }}>
            {data.end?.kicker}
            <div style={{ fontSize: 40, letterSpacing: 2, marginTop: 10 }}>{data.end?.next}</div>
          </div>
        </AbsoluteFill>
      )}
      <Captions words={words} t={t} />
      {/* audio */}
      {data.vo && data.voiceover && <Audio src={staticFile(data.voiceover)} />}
      <Audio src={staticFile(data.music ?? "music.wav")} volume={data.musicVolume ?? 0.16} />
      {sfx.map((s, i) => <Sequence key={`w${i}`} from={Math.max(0, s)} durationInFrames={60}><Audio src={staticFile("whoosh.wav")} volume={0.5} /></Sequence>)}
      {stampAts.map((s, i) => <Sequence key={`p${i}`} from={s} durationInFrames={40}><Audio src={staticFile("pop.wav")} volume={0.55} /></Sequence>)}
      {data.end && <Sequence from={endAt} durationInFrames={60}><Audio src={staticFile("pop.wav")} volume={0.8} /></Sequence>}
    </AbsoluteFill>
  );
};
